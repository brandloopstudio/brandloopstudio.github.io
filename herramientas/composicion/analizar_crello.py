"""Base de datos de composición para Brandloop, sacada de Crello (cyberagent/crello en Hugging Face, CC BY 4.0).

Crello trae ~20 mil plantillas reales de redes sociales con la caja de cada elemento (texto, imagen, forma, fondo).
Este script toma los posts de Instagram (verticales y cuadrados), mide cómo reparten el espacio y guarda el resumen
en app/composicion.json, que usan el diseñador de piezas y «¿Dónde mira la gente?».

Qué mide, por pieza (todo relativo al lienzo):
  - margen: distancia mínima de textos y logos al borde
  - ocupacion: parte del área útil (dentro del margen) que cubren textos, imágenes y formas, sin contar el fondo
  - hueco: el rectángulo vacío más grande dentro del área útil (lo que se ve como «espacio grande sin nada»)
  - encima: parte del área de texto que cae sobre una imagen
  - tercios: cuánto contenido hay en el tercio de arriba, el del medio y el de abajo

Correr (necesita acceso a huggingface.co):
  python3 -m pip install datasets
  python3 herramientas/composicion/analizar_crello.py
Prueba sin red:  python3 herramientas/composicion/analizar_crello.py --prueba
"""
import json, sys, statistics as st
from pathlib import Path

FONDO = {"coloredBackground"}
TEXTO = {"textElement"}
IMAGEN = {"imageElement", "maskElement"}
FORMATOS = ("instagram post",)  # Crello: "Instagram post"; se filtra además por proporción 4:5 a 1:1


def cajas(muestra):
    W, H = float(muestra["canvas_width"]), float(muestra["canvas_height"])
    n = int(muestra.get("length") or len(muestra["type"]))
    # algunas versiones de Crello guardan las cajas normalizadas (0..1) y otras en píxeles
    norm = all(abs(float(v)) <= 1.5 for k in ("left", "top", "width", "height") for v in muestra[k][:n])
    out = []
    for i in range(n):
        t = muestra["type"][i]
        x, y, w, h = (float(muestra[k][i]) for k in ("left", "top", "width", "height"))
        if norm:
            x, w, y, h = x * W, w * W, y * H, h * H
        if w <= 0 or h <= 0:
            continue
        # recorta al lienzo y normaliza a 0..1
        x0, y0, x1, y1 = max(0, x) / W, max(0, y) / H, min(W, x + w) / W, min(H, y + h) / H
        if x1 > x0 and y1 > y0:
            out.append((t, (x0, y0, x1, y1)))
    return W, H, out


def area(b):
    return max(0.0, b[2] - b[0]) * max(0.0, b[3] - b[1])


def inter(a, b):
    return area((max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])))


def rejilla(boxes, m, n=60):
    """Ocupación en una rejilla n×n del área útil (dentro del margen m)."""
    g = [[False] * n for _ in range(n)]
    for b in boxes:
        for j in range(n):
            yc = m + (j + 0.5) * (1 - 2 * m) / n
            if not (b[1] <= yc <= b[3]):
                continue
            for i in range(n):
                xc = m + (i + 0.5) * (1 - 2 * m) / n
                if b[0] <= xc <= b[2]:
                    g[j][i] = True
    return g


def mayor_hueco(g):
    """Rectángulo vacío más grande de la rejilla (fracción del área útil)."""
    n = len(g); alt = [0] * n; best = 0
    for fila in g:
        for i in range(n):
            alt[i] = 0 if fila[i] else alt[i] + 1
        pila = []
        for i in range(n + 1):
            h = alt[i] if i < n else 0
            ini = i
            while pila and pila[-1][1] >= h:
                ini, hh = pila.pop()
                best = max(best, hh * (i - ini))
            pila.append((ini, h))
    return best / (n * n)


def medir(muestra, m=60 / 1080):
    W, H, els = cajas(muestra)
    cont = [b for t, b in els if t not in FONDO and area(b) < 0.95]
    textos = [b for t, b in els if t in TEXTO]
    imgs = [b for t, b in els if t in IMAGEN and area(b) < 0.85]
    if not cont or not textos:
        return None
    g = rejilla(cont, m)
    occ = sum(map(sum, g)) / (len(g) ** 2)
    marg = min(min(b[0], b[1], 1 - b[2], 1 - b[3]) for b in textos)
    enc = sum(inter(t, i) for t in textos for i in imgs) / max(1e-9, sum(map(area, textos)))
    ter = []
    for k in range(3):
        y0, y1 = k / 3, (k + 1) / 3
        ter.append(sum(inter(b, (0, y0, 1, y1)) for b in cont))
    tot = sum(ter) or 1
    return {"ratio": round(H / W, 3), "ocupacion": occ, "hueco": mayor_hueco(g), "margen": marg, "encima": min(1.0, enc),
            "tercios": [x / tot for x in ter], "n_textos": len(textos), "n_imagenes": len(imgs)}


def percentiles(v):
    v = sorted(v)
    q = lambda p: round(v[min(len(v) - 1, int(p * (len(v) - 1)))], 3)
    return {"p10": q(.1), "p25": q(.25), "mediana": q(.5), "p75": q(.75), "p90": q(.9)}


def resumir(medidas, fuente):
    out = {"fuente": fuente, "piezas": len(medidas)}
    for k in ("ocupacion", "hueco", "margen", "encima"):
        out[k] = percentiles([x[k] for x in medidas])
    out["sin_texto_encima"] = round(sum(1 for x in medidas if x["encima"] < 0.06) / len(medidas), 3)
    out["tercios_mediana"] = [round(st.median(x["tercios"][i] for x in medidas), 3) for i in range(3)]
    # reglas que usa la app: el hueco máximo aceptable es el p75 de las plantillas reales,
    # y la ocupación mínima es el p25 (más vacío que eso ya es raro en piezas profesionales)
    out["reglas"] = {"hueco_max": out["hueco"]["p75"], "ocupacion_min": out["ocupacion"]["p25"]}
    return out


def main():
    if "--prueba" in sys.argv:
        demo = {"canvas_width": 1080, "canvas_height": 1350, "length": 3, "type": ["coloredBackground", "textElement", "imageElement"],
                "left": [0, 80, 560], "top": [0, 200, 640], "width": [1080, 440, 440], "height": [1350, 300, 560]}
        print(json.dumps(resumir([medir(demo)], "prueba"), indent=1)); return
    from datasets import load_dataset  # requiere huggingface.co
    medidas = []
    for split in ("train", "validation", "test"):
        ds = load_dataset("cyberagent/crello", split=split)
        f = ds.features
        tipo = getattr(getattr(f.get("type"), "feature", None), "int2str", None)   # en algunas versiones el tipo es una etiqueta numérica
        formato = getattr(f.get("format"), "int2str", None)
        for s in ds:
            if tipo and s["type"] and isinstance(s["type"][0], int):
                s = {**s, "type": [tipo(t) for t in s["type"]]}
            fmt = str(formato(s["format"]) if formato and isinstance(s.get("format"), int) else s.get("format", "")).lower()
            r = float(s["canvas_height"]) / float(s["canvas_width"])
            if not any(f in fmt for f in FORMATOS) and not (0.99 <= r <= 1.34):
                continue
            x = medir(s)
            if x:
                medidas.append(x)
    res = resumir(medidas, "Crello (cyberagent/crello, CC BY 4.0), posts de Instagram 1:1 a 3:4")
    Path(__file__).resolve().parents[2].joinpath("app", "composicion.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
    print(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
