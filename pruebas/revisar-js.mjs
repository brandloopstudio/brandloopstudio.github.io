// Revisa que cada <script> en línea de un HTML sea JavaScript válido (sin correrlo).
import { readFileSync } from "node:fs";
import vm from "node:vm";
let fallas = 0;
for (const f of process.argv.slice(2)) {
  const s = readFileSync(f, "utf8");
  const re = /<script(?![^>]*\bsrc=)(?![^>]*type="(?:application\/(?:ld\+)?json|text\/template)")[^>]*>([\s\S]*?)<\/script>/g;
  let m, n = 0;
  while ((m = re.exec(s))) { n++; try { new vm.Script(m[1], { filename: `${f}#${n}` }); } catch (e) { fallas++; console.log(`FALLA: ${f} script ${n}: ${e.message}`); } }
  console.log(`${f}: ${n} scripts revisados`);
}
process.exit(fallas ? 1 : 0);
