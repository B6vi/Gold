// ===== إزالة خلفية الصورة: تشتغل داخل جهاز صاحب المحل، والصورة ما تنرسل لأي خدمة =====
// النموذج U²-Netp (رخصة Apache 2.0) والمشغّل ONNX Runtime Web (رخصة MIT) بمجلد vendor
import * as ort from './vendor/ort.wasm.min.mjs';
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL('./vendor/', import.meta.url).href;
const N = 320, MEAN = [.485, .456, .406], STD = [.229, .224, .225];
let session;
const load = () => session ||= ort.InferenceSession.create(new URL('./vendor/u2netp.onnx', import.meta.url).href, { executionProviders: ['wasm'] }).catch(e => { session = null; throw e });
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const breathe = () => new Promise(r => setTimeout(r, 30));

// يشغّل النموذج على جزء من الصورة ويرجع قناع N×N
async function look(im, x, y, w, h) {
  const s = await load(), g = canvas(N, N).getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h, 0, 0, N, N);
  const d = g.getImageData(0, 0, N, N).data, a = new Float32Array(3 * N * N);
  for (let i = 0; i < N * N; i++) for (let c = 0; c < 3; c++) a[c * N * N + i] = (d[i * 4 + c] / 255 - MEAN[c]) / STD[c];
  const out = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', a, [1, 3, N, N]) }), y0 = out[s.outputNames[0]].data;
  let lo = Infinity, hi = -Infinity; for (const v of y0) { if (v < lo) lo = v; if (v > hi) hi = v }
  return Float32Array.from(y0, v => (v - lo) / (hi - lo || 1));
}
// يمد القناع الصغير على مكانه بالصورة، ويحتفظ بالقيمة الأعلى
function spread(into, W, H, m, x, y, w, h) {
  const x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y)), x1 = Math.min(W, Math.ceil(x + w)), y1 = Math.min(H, Math.ceil(y + h));
  for (let j = y0; j < y1; j++) {
    const v = Math.min(N - 1, Math.max(0, (j + .5 - y) / h * N - .5)), v0 = v | 0, v1 = Math.min(N - 1, v0 + 1), fv = v - v0;
    for (let i = x0; i < x1; i++) {
      const u = Math.min(N - 1, Math.max(0, (i + .5 - x) / w * N - .5)), u0 = u | 0, u1 = Math.min(N - 1, u0 + 1), fu = u - u0;
      const p = (m[v0 * N + u0] * (1 - fu) + m[v0 * N + u1] * fu) * (1 - fv) + (m[v1 * N + u0] * (1 - fu) + m[v1 * N + u1] * fu) * fv, k = j * W + i;
      if (p > into[k]) into[k] = p;
    }
  }
}
function blur(a, W, H, r) {
  const t = new Float32Array(a.length), o = new Float32Array(a.length), q = 1 / (2 * r + 1), at = (v, n) => v < 0 ? 0 : v >= n ? n - 1 : v;
  for (let j = 0; j < H; j++) { let s = 0; const b = j * W; for (let i = -r; i <= r; i++) s += a[b + at(i, W)]; for (let i = 0; i < W; i++) { t[b + i] = s * q; s += a[b + at(i + r + 1, W)] - a[b + at(i - r, W)] } }
  const s = new Float64Array(W); for (let j = -r; j <= r; j++) { const b = at(j, H) * W; for (let i = 0; i < W; i++) s[i] += t[b + i] }
  for (let j = 0; j < H; j++) { const b = j * W, n = at(j + r + 1, H) * W, l = at(j - r, H) * W; for (let i = 0; i < W; i++) { o[b + i] = s[i] * q; s[i] += t[n + i] - t[l + i] } }
  return o;
}
// يلصق حافة القناع بحافة القطعة الحقيقية (guided filter)
function snap(a, g, W, H) {
  const f = x => blur(x, W, H, 6), mul = (x, y) => x.map((v, i) => v * y[i]), mg = f(g), ma = f(a), gg = f(mul(g, g)), ga = f(mul(g, a)), A = new Float32Array(a.length), B = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) { A[i] = (ga[i] - mg[i] * ma[i]) / (gg[i] - mg[i] * mg[i] + 1e-3); B[i] = ma[i] - A[i] * mg[i] }
  const a2 = f(A), b2 = f(B); return a.map((_, i) => a2[i] * g[i] + b2[i]);
}
const isGold = (r, g, b) => { const m = Math.max(r, g, b); return m > 130 && r > b * 1.6 && g > b * 1.25 && g > r * .6 };
// يشيل البقايا المنفصلة اللي ما بيها ذهب، إذا الصورة بيها ذهب أصلاً
function sweep(m, d, W, H) {
  const S = 4, w = Math.ceil(W / S), h = Math.ceil(H / S), on = new Uint8Array(w * h), id = new Int32Array(w * h), gold = [0], size = [0];
  for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) if (m[j * W + i] > 40) on[(j / S | 0) * w + (i / S | 0)] = 1;
  for (let s = 0; s < on.length; s++) if (on[s] && !id[s]) {
    const n = gold.length, st = [s]; gold.push(0); size.push(0); id[s] = n;
    while (st.length) {
      const p = st.pop(), x = p % w, y = p / w | 0, k = (Math.min(H - 1, y * S + 1) * W + Math.min(W - 1, x * S + 1)) * 4; size[n]++; if (isGold(d[k], d[k + 1], d[k + 2])) gold[n]++;
      for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (a >= 0 && b >= 0 && a < w && b < h && on[b * w + a] && !id[b * w + a]) { id[b * w + a] = n; st.push(b * w + a) }
    }
  }
  const all = gold.reduce((a, b) => a + b, 0), area = size.reduce((a, b) => a + b, 0); if (all < area * .02) return;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = id[(j / S | 0) * w + (i / S | 0)]; if (!n || gold[n] < Math.max(3, size[n] * .01)) m[j * W + i] = 0 }
}
// يرجع قناع بحجم الصورة (0 خلفية، 255 قطعة)، أو null إذا ما انعرفت القطعة
export async function cut(im) {
  const W = im.width, H = im.height, a = new Float32Array(W * H);
  await load(); await breathe();
  const first = await look(im, 0, 0, W, H); spread(a, W, H, first, 0, 0, W, H); await breathe();
  // نظرة ثانية أقرب على مكان القطعة، حتى ما تضيع القطع الصغيرة
  let x0 = N, y0 = N, x1 = 0, y1 = 0; first.forEach((v, i) => { if (v > .2) { const x = i % N, y = i / N | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1) } });
  if (x1 <= x0) return null;
  const p = N * .03, bx = Math.max(0, x0 - p) / N * W, by = Math.max(0, y0 - p) / N * H, bw = Math.min(N, x1 + p) / N * W - bx, bh = Math.min(N, y1 + p) / N * H - by;
  if (bw * bh < W * H * .9) { spread(a, W, H, await look(im, bx, by, bw, bh), bx, by, bw, bh); await breathe() }
  const d = im.getContext('2d').getImageData(0, 0, W, H).data, g = new Float32Array(W * H);
  for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114) / 255;
  const m = Uint8ClampedArray.from(snap(a, g, W, H), v => (v - .25) / .4 * 255); sweep(m, d, W, H);
  let n = 0; for (const v of m) if (v > 128) n++;
  return n < W * H * .01 || n > W * H * .95 ? null : m;
}
// القطعة وحدها على خلفية الموقع، بنص الصورة وبمقاس البطاقة 5:6
export function place(im, mask) {
  const W = im.width, H = im.height, c = canvas(W, H), g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const px = g.getImageData(0, 0, W, H), col = new Uint32Array(W), row = new Uint32Array(H);
  for (let i = 0; i < mask.length; i++) { px.data[i * 4 + 3] = mask[i]; if (mask[i] > 90) { col[i % W]++; row[i / W | 0]++ } }
  g.putImageData(px, 0, 0);
  const ends = (l, n) => { const k = Math.max(2, n * .004), a = l.findIndex(v => v > k); return a < 0 ? null : [a, l.findLastIndex(v => v > k) + 1] }, X = ends(col, H), Y = ends(row, W); if (!X || !Y) return null;
  const w = X[1] - X[0], h = Y[1] - Y[0], cw = Math.max(w * 1.14, h * 1.14 * 5 / 6), k = Math.min(1250, Math.max(cw, 800)) / cw, o = canvas(Math.round(cw * k), Math.round(cw * k * 6 / 5)), q = o.getContext('2d');
  const bg = q.createRadialGradient(o.width / 2, o.height * .42, 0, o.width / 2, o.height / 2, o.height * .75); bg.addColorStop(0, '#fbf5ea'); bg.addColorStop(1, '#e6d8c0');
  q.fillStyle = bg; q.fillRect(0, 0, o.width, o.height); q.imageSmoothingQuality = 'high';
  q.drawImage(c, X[0], Y[0], w, h, (o.width - w * k) / 2, (o.height - h * k) / 2, w * k, h * k);
  return o.toDataURL('image/jpeg', .86);
}
