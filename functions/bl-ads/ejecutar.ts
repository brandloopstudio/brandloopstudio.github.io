// Brandloop · agente de pauta: aplicar un plan en Meta sin que el total suba en ningún momento.
//  1. Se vuelve a leer cada presupuesto justo antes: si alguien lo cambió, no se toca nada.
//  2. Primero se baja y se comprueba; solo entonces se sube. Si no se pudo bajar, no se sube.
//  3. Si falla la subida, se regresa lo que se bajó; si tampoco se puede, queda gastando menos y se dice.
//     La que se paró porque ya no generaba NO se vuelve a encender por eso: su dinero queda guardado.
import type { Ajuste } from "./reparto.ts";
import type { Meta } from "./meta.ts";

export type Resultado = { estado: "hecho" | "sin_cambio" | "a_medias"; nota: string; aplicados: string[] };
const msg = (e: any) => String(e?.message || e).slice(0, 160);

export async function ejecutar(meta: Meta, ajustes: Ajuste[]): Promise<Resultado> {
  const aplicados: string[] = [];
  for (const a of ajustes) { // alguien pudo cambiarlo en Meta desde que se leyó
    let v; try { v = await meta.presupuesto(a.id); } catch (e) { return { estado: "sin_cambio", nota: "No se pudo confirmar el presupuesto en Meta. " + msg(e), aplicados }; }
    if (a.encender ? v.diario !== a.despues : !a.pausar && (v.diario !== a.antes || !v.activa)) return { estado: "sin_cambio", nota: `Alguien cambió «${a.nombre}» en Meta mientras tanto. Se vuelve a calcular en la próxima revisión.`, aplicados };
  }
  const quedo = async (a: Ajuste) => { const v = await meta.presupuesto(a.id); return a.pausar ? !v.activa : a.encender ? v.activa : v.diario === a.despues; };
  const pone = async (a: Ajuste) => { let e: any = null; try { a.pausar ? await meta.pausar(a.id) : a.encender ? await meta.encender(a.id) : await meta.poner(a.id, a.despues!); } catch (x) { e = x; } if (await quedo(a)) { aplicados.push(a.id); return; } throw e || new Error("Meta no guardó el cambio"); };
  const bajan = ajustes.filter((a) => a.pausar || (!a.encender && a.despues! < a.antes!)), suben = ajustes.filter((a) => a.encender || (!a.pausar && a.despues! > a.antes!));
  const fallas: string[] = [];
  for (const a of bajan) try { await pone(a); } catch (e) { fallas.push(`«${a.nombre}»: ${msg(e)}`); if (suben.length) return { estado: "sin_cambio", nota: `No se pudo bajar ${fallas[0]}. No se subió ninguna.`, aplicados }; }
  for (const a of suben) try { await pone(a); } catch (e) {
    // solo se regresa lo que se bajó si es seguro que esta no subió: si no, el total subiría
    if (a.encender || bajan.some((b) => b.pausar)) return { estado: aplicados.length ? "a_medias" : "sin_cambio", nota: a.encender ? `No se pudo volver a encender «${a.nombre}»: ${msg(e)}. Se gasta menos, no más.` : `Se paró la que ya no generaba, pero no se pudo confirmar la subida de «${a.nombre}»: ${msg(e)}. El total no subió.`, aplicados };
    let quieta = false; try { quieta = (await meta.presupuesto(a.id)).diario === a.antes; } catch { /* no se sabe */ }
    if (!quieta) return { estado: "a_medias", nota: `No se pudo confirmar si subió «${a.nombre}»: ${msg(e)}. La otra quedó más baja y el total no subió.`, aplicados };
    const regreso = await Promise.all(bajan.map(async (b) => { try { await meta.poner(b.id, b.antes!); return (await meta.presupuesto(b.id)).diario === b.antes; } catch { return false; } }));
    return regreso.every(Boolean) ? { estado: "sin_cambio", nota: `No se pudo subir «${a.nombre}»: ${msg(e)}. Todo quedó como estaba.`, aplicados: [] }
      : { estado: "a_medias", nota: `No se pudo subir «${a.nombre}»: ${msg(e)}. La otra quedó más baja, así que se gasta menos.`, aplicados };
  }
  if (fallas.length) return { estado: aplicados.length ? "a_medias" : "sin_cambio", nota: "No se pudo cambiar " + fallas.join("; "), aplicados };
  return { estado: "hecho", nota: "", aplicados };
}
// Deshacer es el mismo camino al revés: se baja primero la que se subió, y después se enciende la que se paró.
// `ahora` es el presupuesto que tiene hoy: si después le sumaron más, baja hasta donde estaba antes del cambio.
export const alReves = (as: Ajuste[], ahora: (id: string) => number | null): Ajuste[] => as.flatMap((a): Ajuste[] => {
  if (a.pausar) return [{ ...a, pausar: undefined, encender: true, antes: null, despues: a.antes }];
  const hoy = ahora(a.id); return a.antes == null || hoy == null || (a.despues! > a.antes && hoy <= a.antes) ? [] : [{ ...a, antes: hoy, despues: a.antes }];
});
