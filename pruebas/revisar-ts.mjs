// Revisa la sintaxis de las funciones (TypeScript de Deno) sin Deno: quita los tipos con Node y pide `node --check`.
import { stripTypeScriptTypes } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path"; import { tmpdir } from "node:os";
const dir = mkdtempSync(join(tmpdir(), "revisar-ts-")); let fallas = 0;
for (const f of process.argv.slice(2)) {
  try { const js = stripTypeScriptTypes(readFileSync(f, "utf8")); const out = join(dir, f.replace(/[\/]/g, "_") + ".mjs"); writeFileSync(out, js); execFileSync(process.execPath, ["--check", out], { stdio: "pipe" }); console.log("ok   " + f); }
  catch (e) { fallas++; console.log("FALLA " + f + ": " + String(e.stderr || e.message).split("\n").slice(0, 6).join("\n")); }
}
process.exit(fallas ? 1 : 0);
