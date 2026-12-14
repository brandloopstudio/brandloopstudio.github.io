"""Mide cómo usan el espacio unas piezas de referencia (capturas o tableros de posts) y guarda las reglas en app/composicion.json.

Sirve para los posts que Lu elige como buen diseño. Cada argumento es una imagen, con su cuadrícula si es un tablero:
  python3 herramientas/composicion/medir_referencias.py tablero.png:3x4 otro.png:3x3@20,91,716,1248 post-suelto.png
  (@x0,y0,x1,y1 recorta antes de partir, para quitar títulos o bordes del tablero)

Cada pieza se lleva a 1080×1350 y se mide igual que en «¿Dónde mira la gente?»:
  - hueco: el rectángulo vacío más grande dentro del margen de 80 px, en una retícula de 40×40
  - ocupacion: parte de esa retícula con contenido (texto, foto, objeto)
  - margen: distancia típica del contenido al borde izquierdo
  - sangra: si una foto u objeto sale por algún borde
Se considera «contenido» una celda con textura o bordes; un fondo liso o un degradado suave cuenta como vacío.
Es una medición por píxeles, aproximada: sirve para fijar límites, no para juzgar una pieza sola.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

W, H, N, M = 1080, 1350, 40, 80


def recortar_borde(t):
    """quita las separaciones lisas del tablero en las orillas (como mucho un 4 % por lado, para no comerse el fondo de la pieza)"""
    a = t.astype(float)
    def cortes(lineas, n):
        tope = max(1, int(n * 0.04))
        ini = 0
        while ini < tope and lineas[ini].std() < 6:
            ini += 1
        fin = n
        while n - fin < tope and lineas[fin - 1].std() < 6:
            fin -= 1
        return ini, fin
    r0, r1 = cortes(a, a.shape[0])
    c0, c1 = cortes(a.T, a.shape[1])
    return t[r0:r1, c0:c1]


def piezas(arg):
    ruta, _, resto = arg.partition(":")
    cuad, _, caja = resto.partition("@")
    im = Image.open(ruta).convert("L")
    if caja:
        im = im.crop(tuple(int(v) for v in caja.split(",")))
    nc, nr = (int(v) for v in cuad.lower().split("x")) if cuad else (1, 1)
    a = np.asarray(im)
    xs = np.linspace(0, a.shape[1], nc + 1).round().astype(int)
    ys = np.linspace(0, a.shape[0], nr + 1).round().astype(int)
    for j in range(nr):
        for i in range(nc):
            t = recortar_borde(a[ys[j]:ys[j + 1], xs[i]:xs[i + 1]])
            t = t[2:-2, 2:-2] if min(t.shape) > 20 else t
            yield Path(ruta).name, j * nc + i + 1, np.asarray(Image.fromarray(t).resize((W, H), Image.BILINEAR)).astype(float)


def contenido(t, x0, y0, x1, y1, nx, ny):
    gy, gx = np.gradient(t)
    g = np.hypot(gx, gy)
    occ = np.zeros((ny, nx), bool)
    cw, ch = (x1 - x0) / nx, (y1 - y0) / ny
    for j in range(ny):
        for i in range(nx):
            sl = (slice(int(y0 + j * ch), int(y0 + (j + 1) * ch)), slice(int(x0 + i * cw), int(x0 + (i + 1) * cw)))
            occ[j, i] = t[sl].std() > 9 or (g[sl] > 14).mean() > 0.06
    return occ


def hueco(occ):
    n = occ.shape[0]
    alt, best = np.zeros(occ.shape[1], int), 0
    for j in range(n):
        alt = np.where(occ[j], 0, alt + 1)
        pila = []
        for i in range(len(alt) + 1):
            h = alt[i] if i < len(alt) else 0
            ini = i
            while pila and pila[-1][1] >= h:
                a, hh = pila.pop()
                ini = a
                best = max(best, hh * (i - a))
            pila.append((ini, h))
    return best / occ.size


def medir(t):
    occ = contenido(t, M, M, W - M, H - M, N, N)
    F = 60
    oc = contenido(t, 0, 0, W, H, F, F)
    sangra = any(v > 0.25 for v in (oc[:, 0].mean(), oc[:, -1].mean(), oc[0].mean(), oc[-1].mean()))
    izq = [int(np.argmax(r)) * W / F for r in oc if r.any() and not r[0]]
    return {"hueco": round(hueco(occ), 3), "ocupacion": round(float(occ.mean()), 3), "sangra": sangra,
            "margen": round(float(np.percentile(izq, 10))) if izq else None}


def resumen(ms, fuente):
    q = lambda k, p: round(float(np.percentile([m[k] for m in ms if m[k] is not None], p)), 3)
    return {
        "fuente": fuente,
        "piezas": len(ms),
        "medidas": {"hueco": {"p50": q("hueco", 50), "p75": q("hueco", 75), "p90": q("hueco", 90)},
                    "ocupacion": {"p25": q("ocupacion", 25), "p50": q("ocupacion", 50)},
                    "margen_px": {"p50": round(q("margen", 50)), "p75": round(q("margen", 75))},
                    "sangra": round(sum(m["sangra"] for m in ms) / len(ms), 2)},
        # el límite de huecos deja pasar 9 de cada 10 referencias: marca solo lo que se sale de ese estilo
        "reglas": {"hueco_max": round(q("hueco", 90) + 0.005, 2), "ocupacion_min": round(q("ocupacion", 25), 2)},
    }


def main(args):
    salida = Path(__file__).resolve().parents[2] / "app" / "composicion.json"
    fuente = "Referencias de diseño elegidas por Lu"
    if args and args[0].startswith("--fuente="):
        fuente, args = args[0].split("=", 1)[1], args[1:]
    if not args:
        print(__doc__)
        return 1
    ms = []
    for a in args:
        for nombre, n, t in piezas(a):
            m = medir(t)
            ms.append(m)
            print(nombre, n, m)
    r = resumen(ms, fuente)
    salida.write_text(json.dumps(r, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(r, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
