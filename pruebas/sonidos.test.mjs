// El sonido de un aviso sale del tono de la frase, una vez por aviso, y la bocina lo apaga todo.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import vm from "node:vm";
function monta() {
  const alm = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; }, son = [], w = { localStorage: alm(), sessionStorage: alm(), navigator: { userActivation: { hasBeenActive: true } }, document: { currentScript: { src: "https://x/oficina/sonidos.js" } }, console, setTimeout, Promise, JSON, Math };
  w.fetch = async (u) => ({ ok: true, arrayBuffer: async () => u.split("/sonidos/")[1] });
  w.AudioContext = class { state = "running"; currentTime = 0; destination = {}; decodeAudioData(a, ok) { ok({ de: a }); } createBufferSource() { return { connect() {}, start() { son.push(this.buffer.de); } }; } createGain() { return { gain: {}, connect() {} }; } };
  w.window = w; vm.runInNewContext(readFileSync("app/oficina/sonidos.js", "utf8"), w); return { S: w.BLSonido, son, w };
}
test("cada tono con su sonido, y lo informativo no suena", async () => { const { S, son } = monta(); await S.aviso("buena", "a"); await S.aviso("neutra", "b"); await S.aviso("delicada", "c"); await S.aviso(undefined, "d"); assert.deepEqual(son, ["buena.mp3", "atender.mp3", "atender.mp3"]); });
test("una sola vez por aviso", async () => { const { S, son } = monta(); await S.aviso("buena", "a"); await S.aviso("buena", "a"); assert.equal(son.length, 1); });
test("con la bocina apagada no suena, y luego sí", async () => { const { S, son } = monta(); S.pon(false); await S.aviso("neutra", "a"); assert.equal(son.length, 0); S.pon(true); await S.aviso("neutra", "a"); assert.equal(son.length, 1); });
test("antes de que la persona toque algo, callado y sin error", async () => { const { S, son, w } = monta(); w.navigator.userActivation.hasBeenActive = false; await S.aviso("buena", "a"); assert.equal(son.length, 0); });
