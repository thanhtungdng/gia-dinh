/* Phần tính và nội dung Rubik, chép nguyên từ app Góc riêng (ca-nhan, bản 2732682): khoirubik.js, luatrubik.js, giairubik.js, bairubik.js. Màn hình ở xem-rubik.js. */
/* Hình học và cách quay của các khối rubik: lập phương 2–5 tầng, tam giác (pyraminx), megaminx, lăng trụ 6 cạnh. Không dùng thư viện, chạy được cả trong node.
   Cách dựng: lấy khối đặc, cắt bằng các mặt phẳng của các lớp thành từng mảnh. Mỗi mảnh nhớ hình gốc và phép quay hiện tại, nên khối đổi hình (lăng trụ) cũng vẽ đúng.
   K = KHOI.tao('333'); tt = K.xong() là trạng thái (mỗi mảnh một ma trận 3×3); K.quay(tt, "R U R'"); K.ve(tt, …) ra SVG */
(() => {
const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], co = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const cong = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], nhanS = (a, k) => [a[0] * k, a[1] * k, a[2] * k], chuan = a => nhanS(a, 1 / Math.hypot(...a)), tb = A => nhanS(A.reduce((x, y) => cong(x, y), [0, 0, 0]), 1 / A.length);
const DV = [1, 0, 0, 0, 1, 0, 0, 0, 1], ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const nhanM = (a, b) => { const r = Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; }, chuyen = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
/* quay quanh n một góc (độ) thuận chiều kim đồng hồ khi nhìn từ ngoài vào mặt có hướng n */
function maQuay(n, g) { const r = -g * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), t = 1 - c, [x, y, z] = n; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; }
const SS = 1e-6;
/* ---------- Khối đặc = danh sách mặt { n, mau (null là mặt trong), P: các đỉnh }. ---------- */
function khoiTu(mat, lon) {   // giao của các nửa không gian n·x ≤ d
  let K = [[[1, 0, 0]], [[-1, 0, 0]], [[0, 1, 0]], [[0, -1, 0]], [[0, 0, 1]], [[0, 0, -1]]].map(([n]) => { const u = Math.abs(n[1]) > .5 ? [1, 0, 0] : [0, 1, 0], v = co(n, u), c = nhanS(n, lon); return { n, mau: null, P: [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => cong(cong(c, u, a * lon), v, b * lon)) }; });
  for (const { n, d, mau } of mat) K = cat(K, n, d, mau)[0]; return K;
}
function cat(K, n, d, mau = null) {   // chia theo mặt phẳng n·x = d: [phần trong, phần ngoài]
  const A = [], B = [], G = [];
  for (const f of K) { const a = [], b = [], N = f.P.length; for (let i = 0; i < N; i++) { const p = f.P[i], q = f.P[(i + 1) % N], x = cham(p, n) - d, y = cham(q, n) - d; if (x <= SS) a.push(p); if (x >= -SS) b.push(p); if (x < -SS && y > SS || x > SS && y < -SS) { const g = cong(p, cong(q, p, -1), x / (x - y)); a.push(g); b.push(g); G.push(g); } else if (Math.abs(x) <= SS) G.push(p); } if (a.length > 2) A.push({ ...f, P: a }); if (b.length > 2) B.push({ ...f, P: b }); }
  const duoi = X => X.some(f => f.P.some(p => Math.abs(cham(p, n) - d) > SS)) ? X.filter(f => f.P.some(p => Math.abs(cham(p, n) - d) > SS)) : null, a = duoi(A), b = duoi(B); if (!a || !b) return [a, b];
  const P = []; G.forEach(g => { if (!P.some(p => Math.hypot(...cong(p, g, -1)) < 1e-5)) P.push(g); }); const c = tb(P), u = chuan(cong(P[0], c, -1)), v = co(n, u), goc = p => Math.atan2(cham(cong(p, c, -1), v), cham(cong(p, c, -1), u)); P.sort((x, y) => goc(x) - goc(y));
  a.push({ n, mau, P }); b.push({ n: nhanS(n, -1), mau: null, P: P.slice().reverse() }); return [a, b];
}
const LP = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] }, HANG = { U: [[1, 0, 0], [0, 0, 1]], R: [[0, 0, -1], [0, -1, 0]], F: [[1, 0, 0], [0, -1, 0]], D: [[1, 0, 0], [0, 0, -1]], L: [[0, 0, 1], [0, -1, 0]], B: [[-1, 0, 0], [0, -1, 0]] };
const NHO = {};
function tao(ma) {
  if (NHO[ma]) return NHO[ma]; const N = /^\d+$/.test(ma) ? ma.length && +ma[0] : 0; let mat, truc, cap, goc, thu = 1, nua = 1.5;   // truc: mặt → hướng, cap: các vị trí cắt dọc mỗi hướng tính từ ngoài vào
  if (N) { nua = N / 2; mat = Object.entries(LP).map(([m, n]) => ({ n, d: nua, mau: m })); truc = LP; cap = Array.from({ length: N - 1 }, (_, i) => nua - 1 - i); goc = 90; thu = 1.5 / nua; }
  else if (ma === 'lang') { const c = Math.sqrt(3) / 2, k = 1.45; mat = [['U', [0, 1, 0], 1.28], ['D', [0, -1, 0], 1.28], ['F', [0, 0, 1], k], ['B', [0, 0, -1], k], ['X', [c, 0, .5], k], ['Y', [c, 0, -.5], k], ['Z', [-c, 0, -.5], k], ['W', [-c, 0, .5], k]].map(([mau, n, d]) => ({ mau, n, d })); truc = LP; cap = [.5, -.5]; goc = 90; }
  else if (ma === 'tam') { const dU = [0, 1, 0], a = Math.sqrt(8) / 3, y = -1 / 3, V = { U: dU, L: [-a * Math.sin(Math.PI / 3), y, a / 2], R: [a * Math.sin(Math.PI / 3), y, a / 2], B: [0, y, -a] }; truc = V;   // đỉnh; mặt đối diện đỉnh có hướng ngược lại
    mat = [['F', 'B'], ['D', 'U'], ['L', 'R'], ['R', 'L']].map(([mau, v]) => ({ mau, n: nhanS(V[v], -1), d: .85 })); cap = [.85 * 3 - .85 * 4 / 3, .85 * 3 - .85 * 8 / 3]; goc = 120; }
  else if (ma === 'mega') { const t = Math.atan(2), v = (d, tr) => [Math.sin(t) * Math.sin(d * Math.PI / 180), tr * Math.cos(t), Math.sin(t) * Math.cos(d * Math.PI / 180)]; truc = { U: [0, 1, 0], F: v(0, 1), R: v(72, 1), BR: v(144, 1), BL: v(216, 1), L: v(288, 1), DR: v(36, -1), DBR: v(108, -1), DB: v(180, -1), DBL: v(252, -1), DL: v(324, -1), D: [0, -1, 0] }; mat = Object.entries(truc).map(([mau, n]) => ({ mau, n, d: 1.42 })); cap = [.97]; goc = 72; }
  /* cắt: mỗi mặt phẳng một lần, mỗi mảnh nhớ nằm phía nào của từng mặt phẳng */
  const MP = []; for (const n of Object.values(truc)) for (const d of cap) if (!MP.some(p => Math.abs(cham(p.n, n) + 1) < SS && Math.abs(p.d + d) < SS)) MP.push({ n, d });
  let M = [{ K: khoiTu(mat, 9), s: [] }]; for (const p of MP) M = M.flatMap(({ K, s }) => { const [a, b] = cat(K, p.n, p.d); return [a && { K: a, s: s.concat(-1) }, b && { K: b, s: s.concat(1) }].filter(Boolean); });
  const Hx = Object.values(truc).map(chuan);
  M = M.filter(m => m.K.some(f => f.mau)).map(({ K, s }, id) => { const g = ma === 'lang' ? [0, 1, 2].map(i => { let x = 0; MP.forEach((p, j) => { const k = Math.abs(p.n[i]) > .5 ? 1 : 0; if (k) x += s[j] * Math.sign(p.n[i]) / 2; }); return x; }) : tb(K.filter(f => f.mau).flatMap(f => f.P)); const mau = K.filter(f => f.mau);
    return { id, s, g, K: K.map(f => { const c = tb(f.P); return { n: f.n, mau: f.mau, P: f.P, c, nho: f.mau ? f.P.map(p => { const v = cong(p, c, -1), l = Math.hypot(...v); return cong(c, v, 1 - (ma === 'mega' ? .06 : ma === 'tam' ? .11 : .125) / l); }) : null }; }), mau: mau.map(f => f.mau), loai: 'tcg'[Math.min(mau.length, 3) - 1] }; });
  /* ô màu, đánh số cố định. Lập phương: theo mặt U R F D L B, trái sang phải, trên xuống dưới */
  let O = M.flatMap(m => m.K.map((f, j) => f.mau && { m: m.id, j, mau: f.mau, c: f.c, n: f.n }).filter(Boolean));
  if (N) O = O.map(o => { const [r, d] = HANG[o.mau], x = Math.round(cham(o.c, r) + nua - .5), y = Math.round(cham(o.c, d) + nua - .5); return { ...o, i: 'URFDLB'.indexOf(o.mau) * N * N + y * N + x }; }).sort((a, b) => a.i - b.i);
  O.forEach((o, i) => { o.i = i; M[o.m].K[o.j].o = i; });
  const khoa = v => v.map(x => Math.round(x * 50) + 0).join(), VT = {}, SL = {}; O.forEach(o => VT[khoa(o.c) + '|' + khoa(o.n)] = o.i); M.forEach(m => SL[khoa(m.g)] = m.id);
  const tim = (B, v) => { const k = khoa(v); if (k in B) return B[k]; const r = v.map(x => Math.round(x * 50)); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const h = [r[0] + a, r[1] + b, r[2] + c].map(x => x + 0).join(); if (h in B) return B[h]; } };
  const oTai = (c, n) => { const a = tim(VT, c) !== undefined; for (let d = 0; d < 1; d++) { const k = khoa(c) + '|' + khoa(n); if (k in VT) return VT[k]; } return O.find(o => Math.hypot(...cong(o.c, c, -1)) < .03 && cham(o.n, n) > .9).i; };
  /* ---------- Nước quay: { n, lo, hi: khoảng lớp dọc n, g: góc } ---------- */
  const DIN = {};
  function nuoc(t) {
    if (DIN[t]) return DIN[t]; let n, lo = -99, hi = 99, g, x;
    if (N || ma === 'lang') {
      const c = N ? cap : [.5, -.5], n0 = N || 3;
      if (x = /^(\d?)([URFDLB])(w?)([2']?)$/.exec(t)) { const k = x[3] ? +(x[1] || 2) : x[1] ? +x[1] : 1; n = LP[x[2]]; lo = k >= n0 ? -99 : c[k - 1]; if (!x[3] && x[1]) hi = c[k - 2]; g = x[4]; }
      else if (x = /^([MESxyz])([2']?)$/.exec(t)) { const S = { M: 'L', E: 'D', S: 'F', x: 'R', y: 'U', z: 'F' }; n = LP[S[x[1]]]; if (/[MES]/.test(x[1])) { hi = N && N % 2 === 0 ? nua - 1 : .5; lo = -hi; } g = x[2]; }
      g = g === '2' ? 180 : g ? -90 : 90;
    } else if (ma === 'tam') { x = /^([ULRBulrb])('?)$/.exec(t); if (x) { const k = x[1].toUpperCase(); n = truc[k]; lo = x[1] === k ? cap[1] : cap[0]; g = x[2] ? -120 : 120; } }
    else { x = /^(DBL|DBR|DB|DL|DR|BL|BR|[URFLD])(2?)('?)$/.exec(t); if (x) { n = truc[x[1]]; lo = cap[0]; g = 72 * (x[2] ? 2 : 1) * (x[3] ? -1 : 1); } else if (x = /^y(2?)('?)$/.exec(t)) { n = truc.U; g = 72 * (x[1] ? 2 : 1) * (x[2] ? -1 : 1); } }
    if (!n) throw new Error('Không hiểu nước ' + t + ' của khối ' + ma); return DIN[t] = { t, n, lo, hi, g, R: maQuay(n, g) };
  }
  const tach = s => Array.isArray(s) ? s : s.replace(/[()]/g, ' ').split(/\s+/).filter(Boolean), nguoc = s => tach(s).slice().reverse().map(t => /^.*2$/.test(t) && goc === 90 ? t : t.endsWith("'") ? t.slice(0, -1) : t + "'");
  const trong = (q, g) => { const x = cham(g, q.n); return x > q.lo + SS && x < q.hi - SS; };
  const xong = () => M.map(() => DV), quay = (tt, s) => tach(s).reduce((a, t) => { const q = nuoc(t); return a.map((R, i) => trong(q, ap(R, M[i].g)) ? nhanM(q.R, R) : R); }, tt);
  /* màu tại từng vị trí: mau[i] = ô gốc nào đang nằm ở vị trí i (chỉ dùng cho khối không đổi hình) */
  const oDang = tt => { const r = Array(O.length); O.forEach(o => { r[oTai(ap(tt[o.m], o.c), ap(tt[o.m], o.n))] = o.i; }); return r; };
  const HV = {}, hoanVi = t => HV[t] || (HV[t] = oDang(quay(xong(), t))), quayO = (f, s) => tach(s).reduce((a, t) => hoanVi(t).map(i => a[i]), f);
  const slot = (tt, i) => { const g = ap(tt[i], M[i].g); const k = tim(SL, g); return k === undefined ? M.reduce((a, m) => Math.hypot(...cong(m.g, g, -1)) < Math.hypot(...cong(M[a].g, g, -1)) ? m.id : a, 0) : k; };
  /* ---------- Vẽ: thứ tự trước sau tính chính xác theo các mặt phẳng cắt ---------- */
  const TO = { lang: 37, mega: 40, tam: 34 }[ma] || 30 * thu, XA = 11 / thu, LECH = ma === 'tam' ? [0, .45, 0] : [0, 0, 0];
  const GOC = ma === 'tam' ? { a: 28, b: 16 } : ma === 'mega' ? { a: 12, b: 30 } : ma === 'lang' ? { a: 24, b: 30 } : { a: 33, b: 29 }, GOCS = ma === 'tam' ? { a: 208, b: -30 } : { a: GOC.a + 180, b: -GOC.b };
  /* mau: i (số ô gốc) → màu; nhin: { a, b }; dang: { t: nước, p: phần đã quay 0…1 } */
  function ve(tt, mau, nhin = GOC, dang = null, lop = 'rb-svg', khung = '-82 -84 164 168') {
    const a = nhin.a * Math.PI / 180, b = nhin.b * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), V = [ca, 0, -sa, -sb * sa, cb, -sb * ca, cb * sa, sb, cb * ca], mat0 = ap(chuyen(V), [0, 0, XA]);
    const q = dang && nuoc(dang.t), Rq = q && maQuay(q.n, q.g * dang.p), ds = tt.map((R, i) => { const g = ap(R, M[i].g), l = !q ? 0 : cham(g, q.n) <= q.lo + SS ? -1 : cham(g, q.n) >= q.hi - SS ? 1 : 0; return { i, l, s: M[slot(tt, i)].s }; });
    const matQ = q ? ap(chuyen(Rq), mat0) : mat0, phia = m => MP.map(p => cham(m, p.n) > p.d ? 1 : -1), p0 = phia(mat0), p1 = q ? phia(matQ) : p0, c0 = q ? cham(mat0, q.n) : 0;
    const bac = l => l === 0 ? 2 : l < 0 ? (c0 < q.lo ? 3 : 1) : (c0 > q.hi ? 3 : 1);
    ds.sort((x, y) => { if (x.l !== y.l) return bac(x.l) - bac(y.l); const P = q && x.l === 0 ? p1 : p0; for (let k = 0; k < MP.length; k++) if (x.s[k] !== y.s[k]) return x.s[k] === P[k] ? 1 : -1; return 0; });
    const ch = v => { const w = ap(V, v), s = TO * XA / (XA - w[2]); return (w[0] * s).toFixed(1) + ' ' + ((-w[1] - LECH[1] * -1) * s).toFixed(1); }, D = P => 'M' + P.map(ch).join('L') + 'z'; let h = '';
    for (const { i, l } of ds) { const R = q && l === 0 ? nhanM(Rq, tt[i]) : tt[i]; let den = '', o = ''; for (const f of M[i].K) { const n = ap(R, f.n), c = ap(R, f.c); if (cham(cong(mat0, c, -1), n) <= 0) continue; den += D(f.P.map(p => ap(R, p))); if (f.mau) { const m = mau(f.o); o += `<path d="${D(f.nho.map(p => ap(R, cong(p, f.n, .004))))}" fill="${m}" stroke="${m}"/>`; } } if (den) h += `<path d="${den}" class="d"/>${o}`; }
    return `<svg viewBox="${khung}" class="${lop}" aria-hidden="true">${h}</svg>`;
  }
  /* chiếu một điểm ra khung vẽ; tia từ mắt qua điểm (x, y) của khung vẽ chạm mảnh nào: { i, p: điểm chạm, n: hướng mặt } */
  const khungN = nhin => { const a = nhin.a * Math.PI / 180, b = nhin.b * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return [ca, 0, -sa, -sb * sa, cb, -sb * ca, cb * sa, sb, cb * ca]; };
  const chieu = (v, nhin) => { const w = ap(khungN(nhin), v), s = TO * XA / (XA - w[2]); return [w[0] * s, (LECH[1] - w[1]) * s]; };
  function tro(tt, nhin, [x, y]) {
    const V = chuyen(khungN(nhin)), mat0 = ap(V, [0, LECH[1], XA]), d = ap(V, [x / TO, -y / TO, -XA]); let gan = null;
    M.forEach((m, i) => { const r = chuyen(tt[i]), o = ap(r, mat0), e = ap(r, d); for (const f of m.K) { const k = cham(e, f.n); if (k > -SS) continue; const t = cham(cong(f.c, o, -1), f.n) / k; if (gan && t >= gan.t) continue; const p = cong(o, e, t); if (m.K.every(g => cham(cong(p, g.c, -1), g.n) < 1e-4)) gan = { t, i, p: ap(tt[i], p), n: ap(tt[i], f.n) }; } });
    return gan;
  }
  return NHO[ma] = { ma, N, M, O, truc, mat, nuoc, tach, nguoc, xong, quay, oDang, quayO, hoanVi, slot, ve, chieu, tro, GOC, GOCS };
}
const X = { tao, maQuay, cham, cong, ap, chuan, nhanS, tb, co, HANG, LP }; if (typeof module !== 'undefined') module.exports = X; else window.KHOI = X;
})();
/* Khối rubik 3×3: cách quay, kiểm màu đã nhập, tìm lời giải ngắn (hai pha kiểu Kociemba). Không có giao diện, chạy được cả trong node.
   Khối là mảng 54 ô, xếp theo mặt U R F D L B, mỗi mặt 9 ô đọc trái sang phải, trên xuống dưới khi nhìn thẳng vào mặt đó. Giá trị ô là chữ của mặt có tâm cùng màu. */
(() => {
const MAT = 'URFDLB';
// mỗi mặt: hướng ra ngoài, hướng sang phải, hướng xuống dưới (x phải, y lên, z về phía người xem)
const HUONG = { U: [[0, 1, 0], [1, 0, 0], [0, 0, 1]], R: [[1, 0, 0], [0, 0, -1], [0, -1, 0]], F: [[0, 0, 1], [1, 0, 0], [0, -1, 0]], D: [[0, -1, 0], [1, 0, 0], [0, 0, -1]], L: [[-1, 0, 0], [0, 0, 1], [0, -1, 0]], B: [[0, 0, -1], [-1, 0, 0], [0, -1, 0]] };
const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], co = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const O = []; for (const m of MAT) { const [n, r, d] = HUONG[m]; for (let i = 0; i < 9; i++) O.push({ m, n, p: n.map((x, k) => x + r[k] * (i % 3 - 1) + d[k] * (Math.floor(i / 3) - 1)) }); }
const khoa = (p, n) => p.join() + '|' + n.join(), VT = {}; O.forEach((o, i) => VT[khoa(o.p, o.n)] = i);
const quayV = (v, n) => { const s = cham(v, n), c = co(v, n); return v.map((_, k) => c[k] + n[k] * s + 0); };   // một phần tư vòng, thuận chiều kim đồng hồ khi nhìn vào mặt n
const DI = {};   // DI[nước][ô đích] = ô nguồn
for (const m of MAT) { const n = HUONG[m][0], q = O.map((_, i) => i); O.forEach((o, i) => { if (cham(o.p, n) === 1) q[VT[khoa(quayV(o.p, n), quayV(o.n, n))]] = i; }); const q2 = q.map(i => q[i]); DI[m] = q; DI[m + '2'] = q2; DI[m + "'"] = q2.map(i => q[i]); }
const XONG = [...MAT].flatMap(m => Array(9).fill(m));
const tach = s => Array.isArray(s) ? s : s.split(/\s+/).filter(Boolean);
const quay = (f, s) => tach(s).reduce((a, m) => DI[m].map(i => a[i]), f);
const nguoc = s => tach(s).slice().reverse().map(m => m[1] === '2' ? m : m[1] ? m[0] : m + "'");

/* ---------- Mảnh góc, mảnh cạnh ---------- */
const GOC = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
const CANH = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
const mGoc = GOC.map(a => a.map(i => XONG[i]).join('')), mCanh = CANH.map(a => a.map(i => XONG[i]).join(''));
const le = p => { let n = 0; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) n ^= 1; return n; };
/* Đọc khối ra các mảnh. Trả về { k } hoặc { loi, o: các ô đáng ngờ, mat: các mặt quanh mảnh đó } */
function doc(f) {
  const dem = {}; f.forEach(x => dem[x] = (dem[x] || 0) + 1); if (f.some(x => !MAT.includes(x))) return { loi: 'thieu' };
  for (const m of MAT) if (dem[m] !== 9) return { loi: 'dem', dem };
  const k = { cp: [], co: [], ep: [], eo: [] };
  for (const [ten, VTM, M, p, o] of [['canh', CANH, mCanh, 'ep', 'eo'], ['goc', GOC, mGoc, 'cp', 'co']]) for (let i = 0; i < VTM.length; i++) {
    const s = VTM[i].map(x => f[x]); let thay = -1, x = 0; for (; x < s.length; x++) { thay = M.indexOf(s.slice(x).concat(s.slice(0, x)).join('')); if (thay >= 0) break; }
    const mat = [...M[i]], oo = VTM[i]; if (thay < 0) return { loi: 'manh', ten, o: oo, mat }; const tr = k[p].indexOf(thay); if (tr >= 0) return { loi: 'trung', ten, o: oo.concat(VTM[tr]), mat, mat2: [...M[tr]] };
    k[p][i] = thay; k[o][i] = x;
  }
  if (k.co.reduce((a, b) => a + b) % 3) return { loi: 'xoaygoc' }; if (k.eo.reduce((a, b) => a + b) % 2) return { loi: 'latcanh' }; if (le(k.cp) !== le(k.ep)) return { loi: 'doicho' };
  return { k };
}
const nhan = (a, b) => ({ cp: b.cp.map(i => a.cp[i]), co: b.cp.map((i, j) => (a.co[i] + b.co[j]) % 3), ep: b.ep.map(i => a.ep[i]), eo: b.ep.map((i, j) => (a.eo[i] + b.eo[j]) % 2) });
const NUOC = [...MAT].flatMap(m => [m, m + '2', m + "'"]), KN = NUOC.map(m => doc(quay(XONG, m)).k);
function ngauNhien() {   // trộn đều mọi thế có thể gặp
  const tron = n => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const k = { cp: tron(8), ep: tron(12), co: [], eo: [] }; if (le(k.cp) !== le(k.ep)) [k.ep[0], k.ep[1]] = [k.ep[1], k.ep[0]];
  let s = 0; for (let i = 0; i < 7; i++) s += k.co[i] = Math.floor(Math.random() * 3); k.co[7] = (30 - s) % 3; s = 0; for (let i = 0; i < 11; i++) s += k.eo[i] = Math.floor(Math.random() * 2); k.eo[11] = s % 2; return raO(k);
}
function raO(k) { const f = XONG.slice(); GOC.forEach((a, i) => a.forEach((_, j) => f[a[(j + k.co[i]) % 3]] = mGoc[k.cp[i]][j])); CANH.forEach((a, i) => a.forEach((_, j) => f[a[(j + k.eo[i]) % 2]] = mCanh[k.ep[i]][j])); return f; }

/* ---------- Tìm lời giải. Pha 1 đưa về nhóm chỉ cần U, D, R2, L2, F2, B2; pha 2 giải nốt ---------- */
const GT = [1, 1, 2, 6, 24, 120, 720, 5040], P2 = [0, 1, 2, 9, 10, 11, 4, 7, 13, 16];   // các nước của pha 2 trong NUOC
const soHV = p => { let r = 0; for (let i = 0; i < p.length; i++) { let n = 0; for (let j = i + 1; j < p.length; j++) if (p[j] < p[i]) n++; r += n * GT[p.length - 1 - i]; } return r; };
const hvSo = (r, n) => { const a = Array.from({ length: n }, (_, i) => i), p = []; for (let i = n - 1; i >= 0; i--) { p.push(a.splice(Math.floor(r / GT[i]), 1)[0]); r %= GT[i]; } return p; };
const soTw = co => { let r = 0; for (let i = 0; i < 7; i++) r = r * 3 + co[i]; return r; }, soFl = eo => { let r = 0; for (let i = 0; i < 11; i++) r = r * 2 + eo[i]; return r; };
let B = null;
function dungBang() {   // khoảng nửa giây, chỉ làm một lần
  const LT = [], sl = new Int16Array(4096).fill(-1); for (let m = 0; m < 4096; m++) { let n = 0; for (let i = 0; i < 12; i++) n += m >> i & 1; if (n === 4) { sl[m] = LT.length; LT.push(m); } }
  const bang = (N, ms, f) => { const T = new Uint16Array(N * ms.length); for (let i = 0; i < N; i++) { const g = f(i); for (let j = 0; j < ms.length; j++) T[i * ms.length + j] = g(KN[ms[j]]); } return T; }, M18 = NUOC.map((_, i) => i);
  const tw = bang(2187, M18, r => { const c = Array(8); let s = 0; for (let i = 6; i >= 0; i--) { s += c[i] = r % 3; r = Math.floor(r / 3); } c[7] = (30 - s) % 3; return m => soTw(m.cp.map((i, j) => (c[i] + m.co[j]) % 3)); });
  const fl = bang(2048, M18, r => { const c = Array(12); let s = 0; for (let i = 10; i >= 0; i--) { s += c[i] = r & 1; r >>= 1; } c[11] = s % 2; return m => soFl(m.ep.map((i, j) => (c[i] + m.eo[j]) % 2)); });
  const sc = bang(495, M18, r => { const x = LT[r]; return m => { let y = 0; m.ep.forEach((i, j) => { if (x >> i & 1) y |= 1 << j; }); return sl[y]; }; });
  const cp = bang(40320, P2, r => { const p = hvSo(r, 8); return m => soHV(m.cp.map(i => p[i])); }), ep = bang(40320, P2, r => { const p = hvSo(r, 8); return m => soHV(m.ep.slice(0, 8).map(i => p[i])); });
  const sp = bang(24, P2, r => { const p = hvSo(r, 4); return m => soHV(m.ep.slice(8).map(i => p[i - 8])); });
  const xa = (T, N, S, K, n, s0) => { const A = new Int8Array(N * K).fill(-1); let q = [s0]; A[s0] = 0; for (let d = 1; q.length; d++) { const r = []; for (const x of q) { const a = Math.floor(x / K), b = x % K; for (let j = 0; j < n; j++) { const y = T[a * n + j] * K + S[b * n + j]; if (A[y] < 0) { A[y] = d; r.push(y); } } } q = r; } return A; };
  const s0 = sl[0b111100000000]; return { sl, s0, tw, fl, sc, cp, ep, sp, xT: xa(tw, 2187, sc, 495, 18, s0), xF: xa(fl, 2048, sc, 495, 18, s0), xC: xa(cp, 40320, sp, 24, 10, 0), xE: xa(ep, 40320, sp, 24, 10, 0) };
}
/* f: khối hợp lệ. Trả về danh sách nước. Dừng khi được ≤ dat nước (tìm thêm một chút xem có ngắn hơn), hoặc hết ms mà đã có lời giải */
function giai(f, dat = 20, ms = 1200) {
  const k0 = doc(f).k; if (!k0) return null; B = B || dungBang(); const { tw, fl, sc, cp, ep, sp, xT, xF, xC, xE } = B, t0 = Date.now(), ds = []; let tot = null, han = 31, het = false, dem = 0;
  const du = () => tot && Date.now() - t0 > (han <= dat ? 150 : ms);
  const bo = (a, b) => a === b || a === b + 3;   // không quay lại cùng mặt; hai mặt đối nhau chỉ quay theo một thứ tự
  const pha2 = (c, e, s, con, truoc) => { if (!c && !e && !s) return true; const h = Math.max(xC[c * 24 + s], xE[e * 24 + s]); if (h > con) return false;
    for (let j = 0; j < 10; j++) { const m = P2[j], mm = Math.floor(m / 3); if (bo(truoc, mm)) continue; ds.push(m); if (pha2(cp[c * 10 + j], ep[e * 10 + j], sp[s * 10 + j], con - 1, mm)) return true; ds.pop(); } return false; };
  const sang2 = truoc => { const k = ds.reduce((a, m) => nhan(a, KN[m]), k0), c = soHV(k.cp), e = soHV(k.ep.slice(0, 8)), s = soHV(k.ep.slice(8).map(x => x - 8)), n = ds.length;
    for (let d = Math.max(xC[c * 24 + s], xE[e * 24 + s]); d <= Math.min(10 + (tot ? 0 : 8), han - 1 - n); d++) if (pha2(c, e, s, d, truoc)) { tot = ds.slice(); han = tot.length; ds.length = n; break; } if (du()) het = true; };
  const pha1 = (t, l, s, con, truoc) => { if (het || (++dem & 1023) === 0 && du()) { het = true; return; } if (!con) { if (!t && !l && s === B.s0) sang2(truoc); return; }
    for (let m = 0; m < 18 && !het; m++) { const mm = Math.floor(m / 3); if (bo(truoc, mm)) continue; const a = tw[t * 18 + m], b = fl[l * 18 + m], c = sc[s * 18 + m]; if (Math.max(xT[a * 495 + c], xF[b * 495 + c]) >= con) continue; ds.push(m); pha1(a, b, c, con - 1, mm); ds.pop(); } };
  let la = 0; k0.ep.forEach((x, i) => { if (x > 7) la |= 1 << i; }); const t = soTw(k0.co), l = soFl(k0.eo), s = B.sl[la];
  for (let d = 0; d < han && !het; d++) { if (Math.max(xT[t * 495 + s], xF[l * 495 + s]) <= d) pha1(t, l, s, d, -9); if (du()) het = true; }
  return tot.map(m => NUOC[m]);
}
const X = { MAT, HUONG, O, GOC, CANH, XONG, quay, nguoc, tach, doc, ngauNhien, giai, chuanBi: () => { B = B || dungBang(); } };
if (typeof module !== 'undefined') module.exports = X; else window.LUATRB = X;
})();
/* Đề xáo cho mọi khối, tìm lời giải cho 2×2 và khối tam giác từ màu đã tô (3×3 ở luatrubik.js). Không có giao diện, chạy được cả trong node. */
(() => {
const nut = typeof module !== 'undefined', KH = nut ? require('./khoirubik.js') : window.KHOI, L3 = nut ? require('./luatrubik.js') : window.LUATRB;
const ngau = n => Math.floor(Math.random() * n);
/* Tìm sâu dần trên mảng ô màu. bang: các bảng [khóa(f), Map khóa → số nước còn lại ít nhất] */
function timSau(f, HV, xongKhoa, bang, max) {
  const di = [], ten = Object.keys(HV), h = g => { let m = 0; for (const [k, B] of bang) { const x = B.get(k(g)); if (x === undefined) return 99; if (x > m) m = x; } return m; };
  const t = (g, con, truoc) => { if (h(g) > con) return false; if (!con) return xongKhoa(g); for (const m of ten) { if (m[0] === truoc) continue; di.push(m); if (t(HV[m].map(i => g[i]), con - 1, m[0])) return true; di.pop(); } return false; };
  for (let d = h(f); d <= max; d++) if (t(f, d, '')) return di; return null;
}
function loang(goc, HV, khoa) { const B = new Map([[khoa(goc), 0]]); let q = [goc]; for (let d = 1; q.length; d++) { const r = []; for (const f of q) for (const m in HV) { const g = HV[m].map(i => f[i]), k = khoa(g); if (!B.has(k)) { B.set(k, d); r.push(g); } } q = r; } return B; }
const demMau = (f, M, n) => { const d = {}; f.forEach(x => d[x] = (d[x] || 0) + 1); return M.some(m => d[m] !== n) ? { loi: 'dem', dem: d, n } : null; };

/* ---------- 2×2: không có tâm, nên lấy góc sau-dưới-trái làm chuẩn rồi chỉ quay U, R, F ---------- */
const G2 = [[3, 4, 9], [2, 8, 17], [0, 16, 21], [1, 20, 5], [13, 11, 6], [12, 19, 10], [14, 23, 18], [15, 7, 22]], T2 = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'], DOI = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' };
let B2 = null;
function bang2() {
  if (B2) return B2; const K = KH.tao('222'), HV = {}, goc = K.O.map(o => o.mau); for (const m of ['U', 'R', 'F']) for (const s of ['', '2', "'"]) HV[m + s] = K.hoanVi(m + s);
  const moi = A => g => { let s = ''; for (const a of G2) { const x = [...A].findIndex(j => { const t = T2[j]; return a.every(i => t.includes(g[i])) && a.length === 3; }); s += x < 0 ? '.' : x + '' + a.findIndex(i => g[i] === T2[A[x]][0]); } return s; };
  return B2 = { HV, goc, bang: [[0, 1, 2], [3, 4, 5]].map(A => { const k = moi(A); return [k, loang(goc, HV, k)]; }) };
}
function giai2(f) {
  const loi = demMau(f, [...'URFDLB'], 4); if (loi) return loi;
  for (let i = 0; i < 8; i++) { const s = G2[i].map(x => f[x]), t = s.join(''); if (!T2.some(u => (u + u).includes(t))) return { loi: 'manh', ten: 'goc', o: G2[i] }; for (let j = 0; j < i; j++) if (G2[j].map(x => f[x]).sort().join() === s.slice().sort().join()) return { loi: 'trung', ten: 'goc', o: G2[i].concat(G2[j]) }; }
  const [a, b, c] = G2[6].map(i => f[i]), D = { [a]: 'D', [b]: 'B', [c]: 'L', [DOI[a]]: 'U', [DOI[b]]: 'F', [DOI[c]]: 'R' }, g = f.map(x => D[x]); let s = 0; G2.forEach(a => { s += a.findIndex(i => 'UD'.includes(g[i])); }); if (s % 3) return { loi: 'xoaygoc' };
  const { HV, goc, bang } = bang2(), d = timSau(g, HV, x => x.every((v, i) => v === goc[i]), bang, 11); return d ? { giai: d } : { loi: 'xoaygoc' };
}
const xong2 = f => [0, 4, 8, 12, 16, 20].every(i => [1, 2, 3].every(j => f[i + j] === f[i]));

/* ---------- Tam giác: 4 đỉnh nhỏ tính riêng, còn lại tìm sâu dần ---------- */
let BT = null;
function bangT() {
  if (BT) return BT; const K = KH.tao('tam'), HV = {}, goc = K.O.map(o => o.mau); for (const m of 'URLB') for (const s of ['', "'"]) HV[m + s] = K.hoanVi(m + s);
  const canh = K.M.filter(m => m.loai === 'c').map(m => K.O.filter(o => o.m === m.id).map(o => o.i)), g3 = K.M.filter(m => m.loai === 'g').map(m => ({ id: m.id, g: m.g, o: K.O.filter(o => o.m === m.id).map(o => o.i) }));
  const dinh = {}; for (const v of 'URLB') { const A = g3.filter(m => KH.cham(m.g, KH.chuan(K.truc[v])) > .5).sort((a, b) => KH.cham(b.g, K.truc[v]) - KH.cham(a.g, K.truc[v])); dinh[v] = { nho: A[0].o, tam: A[1].o }; }
  const oC = canh.flat(), oT = Object.values(dinh).flatMap(x => x.tam), kC = g => oC.map(i => g[i]).join(''), kT = g => oT.map(i => g[i]).join(''); return BT = { K, HV, goc, canh, dinh, bang: [[kC, loang(goc, HV, kC)], [kT, loang(goc, HV, kT)]] };
}
const MAT3 = { U: 'D', R: 'L', L: 'R', B: 'F' };   // mặt đối diện mỗi đỉnh
function giaiT(f) {
  const loi = demMau(f, [...'FLRD'], 9); if (loi) return loi; const { K, HV, goc, canh, dinh, bang } = bangT(), D = {}, xoay = {};
  const thuTu = (A, g) => A.slice().sort((a, b) => 'FLRD'.indexOf(goc[a]) - 'FLRD'.indexOf(goc[b])).map(i => g[i]).join('');
  for (const v in dinh) { const { nho, tam } = dinh[v], c = tam.map(i => f[i]); if (new Set(c).size < 3) return { loi: 'manh', ten: 'tam', o: tam }; if (new Set(nho.map(i => f[i])).size < 3 || nho.some(i => !c.includes(f[i]))) return { loi: 'manh', ten: 'dinh', o: nho }; const th = [...'FLRD'].find(x => !c.includes(x)); if (Object.values(D).includes(MAT3[v]) || D[th]) return { loi: 'manh', ten: 'tam', o: tam }; D[th] = MAT3[v]; }
  const g = f.map(x => D[x]), dung = { };
  for (const v in dinh) for (const [t, A] of Object.entries(dinh[v])) { const k = [goc, ...["", "'"].map(s => K.quayO(goc, (t === 'nho' ? v.toLowerCase() : v) + s))].map(x => thuTu(A, x)).indexOf(thuTu(A, g)); if (k < 0) return { loi: 'manh', ten: t === 'nho' ? 'dinh' : 'tam', o: A }; if (t === 'nho') xoay[v] = k; }
  for (let i = 0; i < 6; i++) { const s = canh[i].map(x => g[x]).sort().join(''); if (s[0] === s[1]) return { loi: 'manh', ten: 'canh', o: canh[i] }; for (let j = 0; j < i; j++) if (canh[j].map(x => g[x]).sort().join('') === s) return { loi: 'trung', ten: 'canh', o: canh[i].concat(canh[j]) }; }
  const oN = new Set(Object.values(dinh).flatMap(x => x.nho)), d = bang[0][1].has(bang[0][0](g)) && timSau(g, HV, x => x.every((v, i) => oN.has(i) || v === goc[i]), bang, 12); if (!d) return { loi: 'latcanh' };
  /* đỉnh nhỏ quay theo lớp lớn, nên tính lại sau khi giải xong phần chính */
  const h = K.quayO(g, d), cuoi = []; for (const v in dinh) { const A = dinh[v].nho, k = [goc, K.quayO(goc, v.toLowerCase()), K.quayO(goc, v.toLowerCase() + "'")].map(x => thuTu(A, x)).indexOf(thuTu(A, h)); if (k) cuoi.push(v.toLowerCase() + (k === 1 ? "'" : '')); } return { giai: d.concat(cuoi) };
}
const xongT = f => { const { goc } = bangT(), m = {}; return f.every((x, i) => (m[goc[i]] = m[goc[i]] || x) === x); };

/* ---------- Đề xáo ---------- */
function xao(ma) {
  const day = (A, D, n) => { const r = []; let t = '', t2 = ''; while (r.length < n) { const m = A[ngau(A.length)], k = m.replace(/^\d?|w$/g, '').replace(/^3/, ''); if (k === t || k === t2 && DOI[k] === t) continue; r.push(m + D[ngau(D.length)]); t2 = t; t = k; } return r; }, L = [...'URFDLB'];
  if (ma === '333' || ma === 'lang') { for (;;) { const s = L3.giai(L3.ngauNhien(), 22, 250); if (s.length > 3) return L3.nguoc(s); } }
  if (ma === '222') return day([...'URF'], ['', '2', "'"], 11); if (ma === 'tam') return day([...'URLB'], ['', "'"], 10).concat([...'urlb'].flatMap(x => [[], [x], [x + "'"]][ngau(3)]));
  if (ma === 'mega') return day(['U', 'F', 'R', 'L', 'BL', 'BR', 'DL', 'DR', 'DBL', 'DBR', 'DB', 'D'], ['', "'", '2', "2'"], 50);
  return ma === '444' ? day(L.concat('Uw', 'Rw', 'Fw'), ['', '2', "'"], 40) : day(L.concat('Uw', 'Rw', 'Fw', 'Dw', 'Lw', 'Bw'), ['', '2', "'"], 60);
}
const X = { giai2, giaiT, xong2, xongT, xao, chuanBi: m => m === '222' ? bang2() : m === 'tam' ? bangT() : L3.chuanBi() }; if (nut) module.exports = X; else window.GIAIRB = X;
})();
/* Nội dung phần Rubik: 7 khối, từng bước, bảng công thức, khối hỏng, xoay nhanh, hỏi đáp, kỷ lục. Không có giao diện.
   Mỗi bước: t tên, s tóm tắt, y cách làm, d hình đích, c các trường hợp [tên, công thức, khi nào dùng], m lưu ý.
   d là mảng màu theo ô của khối (chữ của mặt, 'x' là ô xám) hoặc hàm nhận khối rồi trả về mảng đó. Hình đầu mỗi trường hợp dựng ngược từ d, nên hình và công thức luôn khớp nhau.
   Công thức đã kiểm bằng mô phỏng: /mnt/project-files/ca-nhan-rubik/kiem.js */
(() => {
const nut = typeof module !== 'undefined', KH = nut ? require('./khoirubik.js') : window.KHOI, L3 = nut ? require('./luatrubik.js') : window.LUATRB, { XONG } = L3;
const lap = (s, n) => Array(n).fill(s).join(' ');
/* tô màu theo điều kiện: f(mảnh, ô) trả về true (giữ màu), chữ của màu khác, hoặc rỗng (ô xám) */
const to = f => K => K.O.map(o => { const x = f(K.M[o.m], o); return x === true ? o.mau : x || 'x'; });
const co = (m, ...A) => A.some(x => m.mau.includes(x)), tren = m => m.g[1] > .5;

/* ---------- 3×3 ---------- */
const TAM = [4, 13, 22, 31, 40, 49], DUOI = [27, 28, 29, 30, 31, 32, 33, 34, 35, 15, 16, 17, 24, 25, 26, 42, 43, 44, 51, 52, 53], GIUA = [12, 14, 21, 23, 39, 41, 48, 50];
const che = A => XONG.map((x, i) => TAM.includes(i) || A.includes(i) ? x : 'x'), A1 = "R U R' U'", A4 = "U R U' R' U' F' U F", A4T = "U' L' U L U F U' F'", A5 = "F R U R' U' F'", A6 = "R U R' U R U2 R' U", A7 = "U R U' L' U R' U' L", A8 = "R' D' R D";
const hoa = che([]); [1, 3, 5, 7].forEach(i => hoa[i] = 'D');
const B333 = [
  { t: 'Bông hoa trắng', s: 'Đưa bốn cạnh trắng lên quanh tâm vàng', d: hoa,
    y: 'Tìm từng mảnh cạnh có màu trắng (mảnh hai màu) và đưa lên mặt trên, sao cho ô trắng nằm cạnh tâm vàng. Chưa cần để ý màu còn lại.',
    c: [['Trắng ở bên phải', "F'", 'Cạnh nằm ở tầng giữa, ô trắng ở mặt phải.'], ['Trắng ở mặt trước', 'R', 'Cạnh nằm ở tầng giữa, ô trắng ở mặt trước.'], ['Trắng úp xuống đáy', 'F2', 'Cạnh nằm ở tầng dưới, ô trắng ở mặt đáy. Bấm Xem mặt khuất để thấy.'], ['Trắng hướng ra trước, tầng trên', "F U' R U", 'Cạnh đã ở tầng trên nhưng ô trắng quay ra ngoài.'], ['Trắng hướng ra trước, tầng dưới', "F' U' R U", 'Cạnh ở tầng dưới, ô trắng quay ra ngoài.']],
    m: ['Trước khi quay một mặt lên, xoay mặt trên để chỗ sắp đưa tới chưa có ô trắng. Nếu không, cánh hoa đã xong sẽ bị đẩy ra.', 'Cạnh nằm ở mặt khác thì xoay cả khối cho nó về phía trước, tâm vàng vẫn ở trên.'] },
  { t: 'Chữ thập trắng', s: 'Lật từng cánh hoa xuống đáy', d: che([28, 30, 32, 34, 25, 16, 43, 52]),
    y: 'Nhìn màu còn lại của từng cánh hoa. Xoay mặt trên cho màu đó trùng với ô tâm bên cạnh, rồi quay mặt ấy nửa vòng để đưa cạnh xuống đáy.',
    c: [['Đã trùng màu tâm', 'F2', 'Màu bên của cánh hoa giống tâm mặt trước.'], ['Chưa trùng màu', 'U F2', 'Xoay mặt trên cho tới khi trùng, rồi mới lật xuống. Ở ví dụ này cần xoay một nấc.']],
    m: ['Làm lần lượt đủ bốn cánh. Xong thì đáy có chữ thập trắng và bốn cạnh đều trùng màu tâm.'] },
  { t: 'Bốn góc trắng', s: 'Hoàn thành tầng dưới', d: che(DUOI),
    y: 'Tìm mảnh góc có màu trắng ở tầng trên. Xoay mặt trên để góc nằm ngay phía trên chỗ của nó (chỗ nằm giữa hai tâm trùng với hai màu còn lại của góc). Cầm khối để góc ở phía trước bên phải, rồi lặp lại bốn nước R U R\' U\' tới khi góc vào đúng.',
    c: [['Trắng quay sang phải', A1, 'Làm 1 lần.'], ['Trắng quay lên trên', lap(A1, 3), 'Làm 3 lần.'], ['Trắng quay ra trước', lap(A1, 5), 'Làm 5 lần.'], ['Đã ở đáy nhưng xoay sai', lap(A1, 2), 'Góc nằm đúng chỗ mà ô trắng chưa úp xuống. Làm 2 hoặc 4 lần, tới khi đúng.']],
    m: ['Không cần nhớ số lần, cứ lặp lại và dừng khi góc nằm đúng, ô trắng úp xuống đáy.', 'Hết góc trắng ở tầng trên mà đáy chưa xong thì có góc nằm sai chỗ ở đáy. Cầm góc đó ở phía trước bên phải, làm bốn nước này một lần để đưa nó lên.'] },
  { t: 'Bốn cạnh tầng giữa', s: 'Hoàn thành hai tầng dưới', d: che(DUOI.concat(GIUA)),
    y: 'Tìm cạnh ở tầng trên không có màu vàng. Xoay mặt trên cho màu bên của nó trùng với tâm mặt trước, tạo thành một vạch dọc. Ô còn lại ở mặt trên cho biết cạnh phải sang phải hay sang trái.',
    c: [['Đưa sang phải', A4, 'Ô ở mặt trên trùng màu tâm bên phải.'], ['Đưa sang trái', A4T, 'Ô ở mặt trên trùng màu tâm bên trái.']],
    m: ['Cạnh đã ở tầng giữa nhưng sai chỗ hoặc ngược màu: cầm nó ở phía trước bên phải, làm công thức Đưa sang phải một lần để đẩy nó lên, rồi đưa về đúng chỗ.'] },
  { t: 'Chữ thập vàng', s: 'Bốn cạnh vàng quay lên trên', d: (f => { [1, 3, 5, 7].forEach(i => f[i] = 'U'); return f; })(che(DUOI.concat(GIUA))),
    y: 'Chỉ nhìn các ô vàng ở cạnh của mặt trên, bỏ qua bốn góc. Cầm khối đúng như hình rồi làm công thức.',
    c: [['Vạch ngang', A5, 'Ba ô vàng nằm ngang. Làm 1 lần.'], ['Góc vuông', lap(A5, 2), 'Hai cạnh vàng ở phía sau và bên trái. Làm 2 lần.'], ['Chỉ có tâm', A5 + ' U2 ' + lap(A5, 2), 'Không cạnh nào vàng. Làm 1 lần, xoay mặt trên nửa vòng, rồi làm 2 lần.']],
    m: ['Mặt trên đã có chữ thập vàng thì bỏ qua bước này.'] },
  { t: 'Cạnh vàng trùng màu tâm', s: 'Xếp bốn cạnh tầng trên đúng chỗ', d: che(DUOI.concat(GIUA, [1, 3, 5, 7, 10, 19, 37, 46])),
    y: 'Xoay mặt trên cho tới khi có ít nhất hai cạnh trùng màu tâm bên dưới. Nếu cả bốn đều trùng thì sang bước sau.',
    c: [['Hai cạnh trùng nằm kề nhau', A6, 'Cầm khối để hai cạnh đã trùng ở phía sau và bên phải.'], ['Hai cạnh trùng nằm đối nhau', A6 + ' U2 ' + A6 + " U'", 'Làm công thức một lần ở hướng nào cũng được. Sau đó xoay mặt trên sẽ có hai cạnh kề nhau trùng màu, làm tiếp như trường hợp kề nhau.']],
    m: ['Nước U cuối công thức chỉ để xoay mặt trên về đúng vị trí.'] },
  { t: 'Đưa góc vàng về đúng chỗ', s: 'Góc đúng chỗ, chưa cần đúng chiều', d: L3.quay(XONG, L3.nguoc(lap(A8, 2) + " U' " + lap(A8, 4) + ' U')),
    y: 'Một góc là đúng chỗ khi ba màu của nó trùng với ba mặt quanh nó, dù đang bị xoay. Cầm khối để góc đã đúng chỗ ở phía trước bên phải, rồi làm công thức để ba góc kia đổi chỗ cho nhau.',
    c: [['Một góc đúng, làm 1 lần', A7, 'Góc trước bên phải đứng yên, ba góc còn lại chạy vòng.'], ['Một góc đúng, làm 2 lần', lap(A7, 2), 'Làm 1 lần chưa đúng hết thì giữ nguyên cách cầm và làm thêm lần nữa.']],
    m: ['Không góc nào đúng chỗ: làm công thức một lần ở hướng bất kỳ, sẽ có một góc đúng.', 'Cả bốn góc đều đúng chỗ thì sang bước cuối.'] },
  { t: 'Xoay góc vàng lên trên', s: 'Bước cuối, khối hoàn chỉnh', d: XONG,
    y: 'Cầm khối để một góc chưa đúng chiều ở phía trước bên phải, tầng trên. Lặp lại R\' D\' R D tới khi ô vàng của góc đó quay lên trên. Sau đó chỉ xoay mặt trên để đưa góc sai tiếp theo vào đúng vị trí này và làm lại.',
    c: [['Hai góc kề nhau', lap(A8, 2) + " U' " + lap(A8, 4) + ' U', "Góc đầu cần 2 lần, góc sau cần 4 lần. Nước U' ở giữa là để đưa góc tiếp theo tới."], ['Hai góc chéo nhau', lap(A8, 2) + ' U2 ' + lap(A8, 4) + ' U2', 'Giống trên, nhưng xoay mặt trên nửa vòng để đưa góc kia tới.']],
    m: ['Giữa chừng hai tầng dưới trông như bị rối, đó là bình thường. Cứ làm tiếp, không đổi cách cầm.', 'Mỗi góc luôn phải làm trọn cả bốn nước, kể cả nước D cuối, rồi mới xoay mặt trên.', 'Góc cuối xong thì xoay mặt trên cho trùng màu là hoàn thành.'] }
];
/* ---------- 2×2 ---------- */
const B222 = [
  { t: 'Tầng trắng', s: 'Bốn góc trắng ở đáy, màu bên khớp nhau', d: to(m => !tren(m)),
    y: 'Khối này chỉ có góc, không có tâm. Chọn một góc có màu trắng, đặt ở đáy, ô trắng úp xuống. Ba góc trắng còn lại lắp vào cạnh nó sao cho màu hai bên khớp nhau. Đưa góc cần lắp lên ngay phía trên chỗ của nó, ở phía trước bên phải, rồi lặp R U R\' U\'.',
    c: [['Trắng quay sang phải', A1, 'Làm 1 lần.'], ['Trắng quay lên trên', lap(A1, 3), 'Làm 3 lần.'], ['Trắng quay ra trước', lap(A1, 5), 'Làm 5 lần.']],
    m: ['Phải để ý màu bên: hai góc trắng cạnh nhau phải cùng màu ở mặt chung. Trắng kín mà màu bên lệch thì chưa đúng.', 'Góc trắng nằm ở đáy nhưng sai: làm R U R\' U\' một lần để đưa nó lên rồi lắp lại.'] },
  { t: 'Đưa góc vàng về đúng chỗ', s: 'Góc đúng chỗ, chưa cần đúng chiều', d: K => K.quayO(K.O.map(o => o.mau), K.nguoc(lap(A8, 2) + " U' " + lap(A8, 4) + ' U')),
    y: 'Góc đúng chỗ khi ba màu của nó trùng với ba mặt quanh nó, dù đang bị xoay. Xoay mặt trên để có nhiều góc đúng chỗ nhất, rồi chọn công thức.',
    c: [['Một góc đúng', A7, 'Giữ góc đúng ở trước bên phải. Ba góc kia chạy vòng. Chưa được thì làm thêm một lần, không đổi cách cầm.'], ['Hai góc kề nhau cần đổi', "L F' L' D' L' D F", 'Giữ hai góc cần đổi chỗ ở phía trước.'], ['Hai góc chéo nhau cần đổi', "F L F L' D' L' D", 'Giữ hai góc cần đổi ở trước bên phải và sau bên trái.']],
    m: ['Bốn góc đều đúng chỗ thì sang bước sau.'] },
  { t: 'Xoay góc vàng lên trên', s: 'Bước cuối', d: to(() => true),
    y: 'Để một góc chưa đúng chiều ở phía trước bên phải, tầng trên. Lặp R\' D\' R D tới khi ô vàng của góc đó quay lên. Chỉ xoay mặt trên để đưa góc sai tiếp theo tới vị trí này rồi làm lại.',
    c: [['Hai góc kề nhau', lap(A8, 2) + " U' " + lap(A8, 4) + ' U', "Góc đầu 2 lần, góc sau 4 lần. Nước U' ở giữa đưa góc tiếp theo tới."], ['Hai góc chéo nhau', lap(A8, 2) + ' U2 ' + lap(A8, 4) + ' U2', 'Xoay mặt trên nửa vòng để đưa góc kia tới.']],
    m: ['Giữa chừng tầng dưới trông như bị rối, cứ làm tiếp, không đổi cách cầm.', 'Mỗi góc làm trọn cả bốn nước rồi mới xoay mặt trên.'] }
];

/* ---------- 4×4, 5×5 ---------- */
const chiTam = (...A) => to(m => m.mau.length === 1 && A.includes(m.mau[0])), cap = (a, b) => m => m.mau.length === 2 && co(m, a) && co(m, b), tamDu = to(m => m.mau.length === 1);
const LAT = "R U R' F R' F' R", hetCanh = to(() => true), canhUF = to(m => m.mau.length === 1 || cap('U', 'F')(m)), canhUL = to(m => m.mau.length === 1 || cap('U', 'L')(m)), vangLen = to((m, o) => !tren(m) || m.mau.length === 1 || m.mau.length === 2 && o.mau === 'U');
const LATCANH = "Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'", DOICANH = '2R2 U2 2R2 Uw2 2R2 Uw2 U2', LE5 = "Rw U2 x Rw U2 Rw U2 3Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'";
const B444 = [
  { t: 'Hai tâm đối nhau', s: 'Tâm trắng và tâm vàng', d: chiTam('U', 'D'),
    y: 'Tâm của 4×4 gồm bốn ô rời. Ghép hai ô vàng thành một thanh, rồi ghép hai thanh lại. Xong tâm vàng thì úp xuống, làm tâm trắng ở mặt đối diện.',
    c: [['Ghép hai thanh', "Rw U2 Rw'", 'Mỗi mặt có một thanh dọc ở cột phải: một ở trên, một ở trước.'], ['Thiếu một ô, ở dưới', "Rw U Rw'", 'Mặt trên đã có ba ô, ô còn lại ở mặt trước, hàng dưới.'], ['Thiếu một ô, ở trên', "Rw U' Rw'", 'Mặt trên đã có ba ô, ô còn lại ở mặt trước, hàng trên.']],
    m: ['Nguyên tắc: đưa lên, xoay mặt trên, hạ xuống. Hạ xuống là để trả lại các tâm đã xong.', 'Ô cần lấy nằm ở cột trái thì xoay mặt trước cho nó sang cột phải rồi mới làm.'] },
  { t: 'Bốn tâm còn lại', s: 'Đúng thứ tự màu quanh khối', d: tamDu,
    y: 'Cầm khối để tâm trắng ở một bên, tâm vàng ở bên kia (trái và phải). Ghép bốn tâm còn lại bằng đúng cách trên: các nước Rw chỉ làm tâm trắng, vàng xoay tại chỗ chứ không hỏng.',
    c: [['Ghép hai thanh', "Rw U2 Rw'", 'Đưa thanh lên, xoay, hạ xuống.'], ['Hai tâm cuối thiếu một ô', "Rw U Rw'", 'Cách này vẫn dùng được khi chỉ còn hai tâm.']],
    m: ['Thứ tự màu phải đúng: với tâm vàng ở trên và xanh lá ở trước thì cam ở bên phải, xanh dương ở sau, đỏ ở bên trái. Nếu sai, tới cuối sẽ có góc không khớp.', 'Khối của bạn có cách xếp màu khác thì nhìn một mảnh góc để biết ba màu nào đi cùng nhau.'] },
  { t: 'Ghép cạnh', s: 'Mỗi cặp mảnh cạnh cùng màu thành một cạnh', d: canhUL,
    y: 'Có 24 mảnh cạnh, ghép thành 12 cạnh đôi. Đưa hai mảnh cùng màu về hai bên mặt trước, một mảnh ở hàng trên, một mảnh ở hàng dưới. Xoay hai lớp trên để ghép, cất cạnh vừa ghép lên tầng trên, rồi xoay trả lại.',
    c: [['Hai mảnh khác hàng', "Uw' R U R' Uw", 'Một mảnh bên trái hàng trên, một mảnh bên phải hàng dưới, cùng màu hướng ra trước.'], ['Cần lật một mảnh trước', LAT + " Uw' R U R' Uw", 'Hai mảnh ở cùng hàng. Bảy nước đầu lật cạnh bên phải, sau đó ghép như trường hợp kia.']],
    m: ['Trước khi làm, xoay mặt trên để chỗ sắp cất (phía trên bên phải) đang là một cạnh chưa ghép. Cạnh ở đó sẽ bị đưa xuống.', 'Nước Uw cuối là để trả các tâm về đúng chỗ.'] },
  { t: 'Hai cạnh cuối', s: 'Khi chỉ còn hai cạnh chưa ghép', d: hetCanh,
    y: 'Đưa hai cạnh còn lại về bên trái và bên phải mặt trước. Xoay hai lớp, lật cạnh bên phải, rồi xoay trả lại.',
    c: [['Xoay, lật, trả lại', "Uw' " + LAT + ' Uw', 'Dùng khi ghép được một cạnh thì cạnh kia cũng tự khớp.']],
    m: ['Chưa đúng thế này thì lật riêng cạnh bên phải bằng ' + LAT + ' rồi nhìn lại.'] },
  { t: 'Giải tiếp như 3×3', s: 'Chỉ quay các mặt ngoài', d: hetCanh, di: '333',
    y: 'Bốn ô tâm giờ coi như một tâm, hai mảnh cạnh coi như một cạnh. Từ đây chỉ quay lớp ngoài cùng và giải đúng như khối 3×3. Nếu gặp tình huống không bao giờ có ở 3×3 thì xem hai bước sau.', m: ['Khoảng một nửa số lần giải sẽ gặp lỗi lật cạnh, một nửa gặp lỗi đổi cạnh. Hai lỗi độc lập với nhau.'] },
  { t: 'Lỗi lật một cạnh', s: 'Số cạnh vàng quay lên là 1 hoặc 3', d: vangLen,
    y: 'Ở bước chữ thập vàng, nếu có một hoặc ba cạnh vàng quay lên thì đây là lỗi riêng của 4×4. Cầm cạnh bị lật ở phía trước, làm công thức, rồi giải tiếp như thường.',
    c: [['Một cạnh bị lật', LATCANH, 'Cạnh ở phía trước, tầng trên đang ngược.']],
    m: ['Nước x là xoay cả khối về phía sau, như quay R nhưng cả khối đi theo.', 'Công thức này làm xáo các cạnh và góc của tầng trên, nên dùng nó trước khi xếp tầng trên.'] },
  { t: 'Lỗi đổi hai cạnh', s: 'Chỉ còn hai cạnh, hoặc hai góc, cần đổi chỗ', d: hetCanh,
    y: 'Giải gần xong mà chỉ còn đúng hai cạnh, hoặc đúng hai góc, cần đổi chỗ cho nhau: đây cũng là lỗi riêng của 4×4.',
    c: [['Đổi cạnh trước và cạnh sau', DOICANH, '2R2 là quay nửa vòng chỉ lớp thứ hai từ phải, lớp ngoài đứng yên.']],
    m: ['Hai cạnh cần đổi nằm kề nhau, hoặc hai góc cần đổi: cứ làm công thức này một lần rồi xếp lại tầng trên như 3×3, lần này sẽ ra.'] }
];
const B555 = [
  { t: 'Hai tâm đối nhau', s: 'Mỗi tâm 9 ô, ô giữa cố định', d: chiTam('U', 'D'),
    y: 'Ô chính giữa mỗi mặt không đổi chỗ, nên màu mặt đã có sẵn. Ghép thanh giữa trước (ba ô đi qua ô chính giữa), rồi ghép từng thanh bên cạnh. Làm tâm vàng, sau đó tới tâm trắng đối diện.',
    c: [['Ghép thanh bên', "Rw U2 Rw'", 'Thanh ba ô ở mặt trước cột phải, chỗ trống ở mặt trên.'], ['Thiếu một ô góc, ở dưới', "Rw U Rw'", 'Mặt trên chỉ thiếu một ô ở góc.'], ['Thiếu một ô góc, ở trên', "Rw U' Rw'", 'Mặt trên chỉ thiếu một ô ở góc.']],
    m: ['Ô tâm có hai loại: ô góc và ô cạnh của tâm. Hai loại không đổi chỗ cho nhau được.', 'Đưa lên, xoay mặt trên, hạ xuống: giống 4×4.'] },
  { t: 'Bốn tâm còn lại', s: 'Giữ tâm trắng và vàng ở hai bên', d: tamDu,
    y: 'Cầm tâm trắng và vàng ở trái và phải, làm lần lượt bốn tâm còn lại theo cách trên.',
    c: [['Ghép thanh bên', "Rw U2 Rw'", 'Thanh ở mặt trước lên mặt trên.'], ['Đổi một ô góc của tâm', "2R U 2L' U' 2R' U 2L U'", 'Khi chỉ còn hai tâm: đổi vòng ba ô góc, các tâm khác giữ nguyên.'], ['Đổi một ô cạnh của tâm', "M' U' 2L' U M U' 2L U", 'Khi chỉ còn hai tâm: đổi vòng ba ô cạnh của tâm.']],
    m: ['Hai tâm cuối là phần khó nhất của 5×5. Mỗi lần đổi vòng ba ô, lặp lại tới khi hết.', 'M là lớp giữa, quay theo chiều của L. 2L là chỉ lớp thứ hai từ trái.'] },
  { t: 'Ghép cạnh', s: 'Mỗi cạnh gồm ba mảnh', d: canhUL,
    y: 'Mỗi cạnh có một mảnh giữa và hai mảnh bên. Đưa mảnh cùng màu về hai bên mặt trước, xoay lớp để ghép, cất cạnh xong lên tầng trên, rồi trả lại.',
    c: [['Ghép mảnh bên phía trên', "Uw' R U R' Uw", 'Mảnh ở bên trái, hàng trên. Hai mảnh kia đã ghép ở bên phải.'], ['Ghép mảnh bên phía dưới', "Dw R U R' Dw'", 'Mảnh ở bên trái, hàng dưới.', canhUF]],
    m: ['Mảnh bị ngược màu thì lật cạnh bên phải bằng ' + LAT + ' trước khi ghép.', 'Ghép được 8 cạnh đầu khá dễ, 4 cạnh cuối cần tính trước chỗ cất.'] },
  { t: 'Hai cạnh cuối', s: 'Xoay, lật, trả lại, và lỗi lẻ', d: hetCanh,
    y: 'Đưa hai cạnh chưa xong về hai bên mặt trước. Lặp lại kiểu xoay, lật, trả lại tới khi xong, hoặc tới khi chỉ còn một cạnh có hai mảnh bên bị ngược.',
    c: [['Đổi mảnh hàng trên', "Uw' " + LAT + ' Uw', 'Mảnh hàng trên của hai cạnh bị đổi cho nhau.'], ['Đổi mảnh hàng dưới', 'Dw ' + LAT + " Dw'", 'Mảnh hàng dưới của hai cạnh bị đổi cho nhau.'], ['Đổi mảnh giữa', "Uw' Dw " + LAT + " Uw Dw'", 'Chỉ mảnh giữa bị đổi.'], ['Lỗi lẻ: hai mảnh bên bị ngược', LE5, 'Chỉ còn một cạnh sai. Giữ nó ở phía trước, tầng trên.']],
    m: ['Lỗi lẻ gặp khoảng một nửa số lần giải, không phải do làm sai.', '3Rw là quay ba lớp bên phải cùng lúc.'] },
  { t: 'Giải tiếp như 3×3', s: 'Chỉ quay các mặt ngoài', d: hetCanh, di: '333',
    y: 'Từ đây chỉ quay lớp ngoài cùng và giải đúng như khối 3×3. Khác với 4×4, 5×5 không còn lỗi nào ở đoạn này, vì mỗi mặt và mỗi cạnh đều có mảnh giữa cố định.' }
];

/* ---------- Tam giác ---------- */
const laDinh = (K, m) => m.loai === 'g' && Math.hypot(...m.g) > 1.3, tam3 = f => K => to((m, o) => f(m, o, laDinh(K, m)))(K);
const BTAM = [
  { t: 'Bốn đỉnh nhỏ', s: 'Xoay cho khớp mảnh ngay bên dưới', d: tam3((m, o, dinh) => m.loai === 'g'),
    y: 'Mỗi đỉnh nhỏ chỉ xoay tại chỗ. Xoay từng đỉnh cho ba màu của nó trùng với mảnh ba màu ngay dưới.',
    c: [['Xoay đỉnh trên', "u", 'Chữ thường là chỉ xoay đỉnh nhỏ.'], ['Xoay nhiều đỉnh', "r l' u", 'Mỗi đỉnh một nước, làm đỉnh nào trước cũng được.']],
    m: ['Đỉnh nhỏ không ảnh hưởng tới mảnh nào khác.'] },
  { t: 'Bốn mảnh tâm', s: 'Mỗi mặt có ba ô tâm cùng màu', d: tam3(m => m.loai === 'g'),
    y: 'Mảnh ba màu ngay dưới mỗi đỉnh cũng chỉ xoay tại chỗ, kéo theo đỉnh. Chọn mặt đáy là màu vàng: xoay ba góc dưới cho màu vàng úp xuống đáy, sau đó xoay góc trên cho khớp.',
    c: [['Một góc lệch', 'R', 'Chữ hoa là xoay cả tầng hai lớp quanh đỉnh đó.'], ['Hai góc lệch', "L' U", 'Xoay lần lượt từng góc.']],
    m: ['Không tìm được vàng ở ba góc dưới thì đổi mặt: đỉnh trên phải là đỉnh không có màu vàng.'] },
  { t: 'Ba cạnh đáy', s: 'Hoàn thành tầng dưới', d: tam3(m => m.loai === 'g' || co(m, 'D')),
    y: 'Tìm mảnh cạnh có màu vàng ở ba cạnh phía trên. Xoay cả khối để chỗ cần lắp ở cạnh đáy phía trước, rồi đưa cạnh xuống.',
    c: [['Ở bên trái, vàng quay sang trái', "R U' R' U", 'Ô còn lại hướng ra trước, trùng màu mặt trước.'], ['Ở bên phải, vàng quay sang phải', "L' U L U'", 'Ô còn lại hướng ra trước, trùng màu mặt trước.'], ['Ở bên phải, vàng quay ra trước', "U' R U R'", 'Ô còn lại ở mặt bên phải.'], ['Ở bên trái, vàng quay ra trước', "U L' U' L", 'Ô còn lại ở mặt bên trái.']],
    m: ['Cạnh vàng nằm ở đáy nhưng sai chỗ hoặc ngược: làm một trong các công thức này để đẩy nó lên trên, rồi lắp lại.', 'Cạnh ở mặt sau thì xoay cả tầng trên để đưa nó ra trước. Các mảnh tâm lệch tạm thời, nhớ xoay trả lại.'] },
  { t: 'Ba cạnh cuối', s: 'Còn nhiều nhất ba cạnh sai', d: tam3(() => true),
    y: 'Xoay cả khối quanh đỉnh trên cho tới khi ba cạnh còn lại giống một trong các hình dưới. Chỉ có năm kiểu.',
    c: [['Đổi vòng, kiểu một', "R' U' R U' R' U' R", 'Ba cạnh đúng chiều, chỉ sai chỗ.'], ['Đổi vòng, kiểu hai', "R' U R U R' U R", 'Ba cạnh đúng chiều, đổi vòng theo hướng kia.'], ['Hai cạnh bị lật', "R' L R L' U L' U' L", 'Cạnh sau đã đúng, hai cạnh phía trước ngược màu.'], ['Đổi vòng và lật hai, kiểu một', "R' U' L' U L R", 'Xoay khối tới khi khớp hình.'], ['Đổi vòng và lật hai, kiểu hai', "R' L' U' L U R", 'Xoay khối tới khi khớp hình.']],
    m: ['Không có kiểu chỉ lật một cạnh hay ba cạnh. Gặp vậy là khối từng bị tháo lắp sai.'] }
];

/* ---------- Megaminx. G: cầm lại khối, mặt nào (theo tên gốc) nằm ở U và F ---------- */
function camLai(K, u, f) {   // trả về mảng: vị trí i đang là ô gốc nào
  const T = K.truc, { cham, co: cx, ap } = KH, det = (a, b, c) => cham(a, cx(b, c)), ke = (a, b) => Math.abs(cham(T[a], T[b]) - 1 / Math.sqrt(5)) < 1e-6, r = Object.keys(T).find(x => ke(x, u) && ke(x, f) && Math.sign(det(T[u], T[f], T[x])) === Math.sign(det(T.U, T.F, T.R)));
  const A = [T[u], T[f], T[r]], B = [T.U, T.F, T.R], d = det(...A), nd = [cx(A[1], A[2]), cx(A[2], A[0]), cx(A[0], A[1])], R = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R.push((B[0][i] * nd[0][j] + B[1][i] * nd[1][j] + B[2][i] * nd[2][j]) / d);
  const g = Array(K.O.length), gan = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .02; K.O.forEach(o => { const c = ap(R, o.c), n = ap(R, o.n); g[K.O.find(p => gan(p.c, c) && gan(p.n, n)).i] = o.i; }); return g;
}
const mg = (u, f, dk) => K => { const g = camLai(K, u, f); return g.map(i => { const o = K.O[i], m = K.M[o.m], x = m.mau.length === 1 || dk(m, o); return x === true ? o.mau : x || 'x'; }); };
const DAY = ['DL', 'DR', 'DBR', 'DB', 'DBL'], nD = m => m.mau.filter(x => DAY.includes(x)).length, mSao = m => co(m, 'D') && m.mau.length === 2, mDay = m => co(m, 'D'), m2 = m => mDay(m) || m.mau.length === 2 && nD(m) === 2, m3 = m => m2(m) || nD(m) === 2, m4 = m => m3(m) || nD(m) === 1 && m.mau.length === 2, m5 = m => m4(m) || nD(m) === 1, m6 = m => !co(m, 'U');
const A4P = "U' F' U F U R U' R'", E1 = "F R U R' U' F'", E2 = "F U R U' R' F'", EP = "R U R' U R U2' R' U", CP = "L' U2 R U2' L U2 R' U2'", CO = "R' DR' R DR";
const BMEGA = [
  { t: 'Ngôi sao trắng', s: 'Năm cạnh quanh tâm trắng', d: mg('D', 'DL', mSao),
    y: 'Cầm mặt trắng ở trên. Đưa từng mảnh cạnh có màu trắng lên quanh tâm trắng, màu còn lại phải trùng với tâm của mặt bên. Cách đưa lên giống bước đầu của 3×3.',
    c: [['Trắng ở bên phải', "F'", 'Cạnh nằm giữa mặt trước và mặt phải, ô trắng ở mặt phải.'], ['Trắng ở mặt trước', "U' R U", 'Ô trắng ở mặt trước. Xoay mặt trên tránh chỗ, đưa lên, rồi xoay lại.']],
    m: ['Khối có 12 mặt nên luôn có nhiều chỗ trống, không lo làm hỏng. Cứ đưa cạnh tới cạnh mặt trước rồi làm.', 'Năm cạnh phải đúng thứ tự màu. Đặt cạnh đầu tiên xong, các cạnh sau nhìn theo tâm mặt bên.'] },
  { t: 'Năm góc trắng', s: 'Hoàn thành mặt trắng', d: mg('F', 'DL', mDay),
    y: 'Úp mặt trắng xuống dưới. Cầm khối để góc cần lắp nằm ở phía dưới, giữa mặt trước và mặt phải, còn mặt phía trên là mặt chưa giải. Đưa góc trắng lên trên chỗ đó rồi lặp R U R\' U\'.',
    c: [['Trắng quay sang phải', A1, 'Làm 1 lần.'], ['Trắng quay lên trên', lap(A1, 3), 'Làm 3 lần.'], ['Trắng quay ra trước', lap(A1, 5), 'Làm 5 lần.']],
    m: ['Giống hệt góc trắng của 3×3. Cứ lặp tới khi góc vào đúng.'] },
  { t: 'Tầng hai', s: 'Năm cạnh nối lên từ các góc trắng', d: mg('F', 'DL', m2),
    y: 'Năm cạnh này nằm giữa các mặt kề mặt trắng. Cầm như bước trước: chỗ cần lắp là cạnh đứng giữa mặt trước và mặt phải, mặt chưa giải ở trên. Dùng đúng công thức cạnh giữa của 3×3.',
    c: [['Đưa sang phải', A4, 'Màu hướng ra trước trùng tâm mặt trước.'], ['Đưa từ bên phải sang', A4P, 'Màu ở mặt phải trùng tâm mặt phải.']],
    m: ['Cạnh nằm đúng chỗ nhưng ngược màu: làm một công thức để đẩy nó ra, rồi lắp lại.'] },
  { t: 'Năm góc thấp', s: 'Góc nằm trên đỉnh các cạnh tầng hai', d: mg('U', 'F', m3),
    y: 'Từ đây để mặt xám ở trên, mặt trắng ở đáy. Năm góc này thuộc hai mặt dưới và một mặt trên. Quay mặt phải một nấc để chỗ cần lắp nằm đúng dưới góc trước bên phải, lắp như 3×3, rồi quay trả lại.',
    c: [['Ô màu đáy quay sang phải', 'R ' + A1 + " R'", 'Lắp 1 lần.'], ['Ô màu đáy quay lên trên', 'R ' + lap(A1, 3) + " R'", 'Lắp 3 lần.'], ['Ô màu đáy quay ra trước', 'R ' + lap(A1, 5) + " R'", 'Lắp 5 lần.']],
    m: ['Mẹo chung cho cả phần giữa: quay một mặt để đưa chỗ cần lắp về vị trí quen thuộc ở trước bên phải, làm công thức 3×3, rồi quay trả lại.'] },
  { t: 'Mười cạnh vành giữa', s: 'Cạnh giữa các mặt dưới và các mặt trên', d: mg('U', 'F', m4),
    y: 'Mười cạnh này chạy ziczac quanh khối. Vẫn dùng mẹo quay một mặt để đưa chỗ cần lắp về cạnh đứng trước bên phải.',
    c: [['Cạnh dưới của mặt phải', 'R ' + A4 + " R'", 'Quay R, lắp cạnh, quay trả lại.'], ['Cạnh dưới của mặt trước', "F' " + A4P + ' F', "Quay F', lắp cạnh từ bên phải, quay trả lại."]],
    m: ['Các cạnh đã xong không bị hỏng, vì công thức chỉ đụng mặt trên và cạnh đứng trước bên phải.'] },
  { t: 'Năm góc và năm cạnh trên', s: 'Chỉ còn mặt xám', d: mg('U', 'F', m6),
    y: 'Lắp năm góc ở vành giữa, rồi năm cạnh đứng phía trên chúng. Chỗ cần lắp đã nằm sẵn ở trước bên phải nên làm đúng như hai tầng đầu của 3×3.',
    c: [['Góc, màu đáy sang phải', A1, 'Lặp tới khi góc vào đúng. Cạnh ngay trên nó sẽ lắp sau.'], ['Cạnh, đưa sang phải', A4, 'Màu hướng ra trước trùng tâm mặt trước.'], ['Cạnh, đưa từ bên phải', A4P, 'Màu ở mặt phải trùng tâm mặt phải.']],
    m: ['Lắp góc trước, cạnh sau ở từng chỗ. Xong một chỗ thì xoay cả khối sang chỗ kế.'] },
  { t: 'Ngôi sao xám', s: 'Năm cạnh xám quay lên trên', d: mg('U', 'F', (m, o) => m6(m) || m.mau.length === 2 && o.mau === 'U'),
    y: 'Chỉ nhìn ô xám ở năm cạnh của mặt trên. Số cạnh chưa quay lên luôn là 0, 2 hoặc 4.',
    c: [['Hai cạnh sai không kề nhau', E1, 'Giữ một cạnh sai ở phía trước, cạnh kia ở phía sau bên phải.'], ['Hai cạnh sai kề nhau', E2, 'Giữ hai cạnh sai ở phía trước và bên phải.'], ['Bốn cạnh sai', E1 + ' U2 ' + E1, 'Làm một công thức sẽ còn hai cạnh sai. Xoay cho giống một trong hai hình kia rồi làm tiếp.']],
    m: ['Nhiều nhất là hai lần.'] },
  { t: 'Cạnh xám đúng chỗ', s: 'Năm cạnh trùng màu tâm bên', d: mg('U', 'F', m => m6(m) || m.mau.length === 2),
    y: 'Xoay mặt trên để có nhiều cạnh trùng màu nhất. Công thức đổi vòng ba cạnh: phía trước, bên trái và sau bên trái. Hai cạnh ở bên phải và sau bên phải đứng yên.',
    c: [['Đổi vòng ba cạnh', EP, 'Giữ hai cạnh đã đúng ở bên phải và sau bên phải.'], ['Đổi vòng ngược lại', "U' R U2 R' U' R U' R'", 'Cùng cách cầm, ba cạnh chạy chiều kia.']],
    m: ['Chưa có hai cạnh đúng kề nhau thì cứ làm một lần, xoay mặt trên rồi nhìn lại. Nhiều nhất là ba lần.'] },
  { t: 'Góc xám đúng chỗ', s: 'Chưa cần đúng chiều', d: mg('U', 'F', m => true),
    y: 'Góc đúng chỗ khi ba màu của nó trùng ba mặt quanh nó. Công thức đổi vòng ba góc, hai góc ở trước bên phải và góc kế nó phía sau đứng yên.',
    c: [['Đổi vòng ba góc', CP, 'Giữ hai góc đã đúng ở hai đầu cạnh giữa mặt trên và mặt phải.'], ['Đổi vòng ngược lại', "U2 R U2' L' U2 R' U2' L", 'Cùng cách cầm, ba góc chạy chiều kia.']],
    m: ['Chưa có hai góc đúng nằm kề nhau thì làm một lần rồi nhìn lại. Nhiều nhất là ba lần.'] },
  { t: 'Xoay góc xám lên trên', s: 'Bước cuối', d: mg('U', 'F', m => true),
    y: 'Giữ góc sai ở trước bên phải, tầng trên. Lặp R\' DR\' R DR tới khi ô xám quay lên. DR là mặt ở phía dưới, nằm giữa mặt trước và mặt phải. Rồi chỉ xoay mặt trên để đưa góc sai tiếp theo tới.',
    c: [['Hai góc kề nhau', lap(CO, 2) + " U' " + lap(CO, 4) + ' U', 'Góc đầu 2 lần, góc sau 4 lần.'], ['Ba góc', lap(CO, 2) + " U' " + lap(CO, 2) + " U' " + lap(CO, 2) + ' U2', 'Mỗi góc 2 lần.']],
    m: ['Giữa chừng phần dưới trông như bị rối, cứ làm tiếp, không đổi cách cầm.'] }
];

/* ---------- Lăng trụ 6 cạnh: bên trong là 3×3, chỉ khác vỏ ---------- */
const lt = f => to((m, o) => m.mau.length === 1 && 'UDFB'.includes(m.mau[0]) || Math.hypot(...m.g) < 1.1 || f(m, o)), lDay = m => m.g[1] < -.5, lGiua = m => m.g[1] < .5, lCanh = m => m.g.filter(Boolean).length === 2;
const BLANG = [
  { t: 'Nhận biết mảnh', s: 'Khối 3×3 bên trong, vỏ 6 cạnh', d: to(() => true),
    y: 'Khối này quay đúng như 3×3: mỗi mặt quay từng phần tư vòng, có 8 góc, 12 cạnh, 6 tâm. Quay mặt trên một phần tư vòng là khối đã méo, đó là bình thường. Cầm mặt lục giác vàng ở trên, lục giác trắng ở dưới, một mặt phẳng hướng ra trước. Bên trái và bên phải là hai sống nhọn.',
    c: [['Quay mặt trên', 'U', 'Một phần tư vòng làm khối méo đi.'], ['Quay mặt phải', 'R', 'Sống nhọn ở giữa nằm ngang ra.'], ['Nửa vòng', 'U2', 'Sau nửa vòng, khối trở lại hình lăng trụ.']],
    m: ['Mảnh tâm trái và phải có hai màu (sống nhọn). Tâm trước và sau có một màu.', 'Cạnh phía trước và sau của mặt lục giác có hai màu. Cạnh bên trái và phải có ba màu. Góc đều có ba màu.'] },
  { t: 'Chữ thập trắng', s: 'Bốn cạnh quanh tâm lục giác trắng', d: lt(m => lDay(m) && lCanh(m)),
    y: 'Ghép bốn cạnh vào quanh tâm trắng ở đáy. Hai cạnh trước, sau là mảnh hai màu, hai cạnh trái, phải là mảnh ba màu có góc nhọn. Màu bên phải trùng với mặt bên.',
    c: [['Cạnh ngay trên chỗ của nó', 'F2', 'Trắng quay lên, màu bên trùng mặt trước.'], ['Cạnh ba màu', 'R2', 'Làm tương tự với mảnh có góc nhọn ở bên phải.']],
    m: ['Xoay lệch tâm trái hoặc phải lúc này cũng không sao, bước cuối sẽ sửa.'] },
  { t: 'Bốn góc trắng', s: 'Hoàn thành tầng dưới', d: lt(lDay),
    y: 'Giống 3×3: đưa góc lên ngay trên chỗ của nó ở trước bên phải, rồi lặp R U R\' U\' tới khi vào đúng. Nhìn màu để biết góc nào vào đâu, đừng nhìn hình dáng khi khối đang méo.',
    c: [['Trắng quay sang phải', A1, 'Làm 1 lần.'], ['Trắng quay lên trên', lap(A1, 3), 'Làm 3 lần.'], ['Trắng quay ra trước', lap(A1, 5), 'Làm 5 lần.']] },
  { t: 'Bốn cạnh tầng giữa', s: 'Hoàn thành hai tầng dưới', d: lt(lGiua),
    y: 'Bốn cạnh đứng này có hai màu mặt bên, không có vàng. Dùng đúng công thức tầng giữa của 3×3.',
    c: [['Đưa sang phải', A4, 'Từ trên phía trước xuống cạnh đứng bên phải.'], ['Đưa sang trái', A4T, 'Từ trên phía trước xuống cạnh đứng bên trái.']] },
  { t: 'Chữ thập vàng', s: 'Bốn cạnh vàng quay lên trên', d: lt((m, o) => lGiua(m) || lCanh(m) && o.mau === 'U'),
    y: 'Nhìn ô vàng của bốn cạnh ở mặt trên, như 3×3.',
    c: [['Vạch ngang', A5, 'Hai cạnh trái, phải đã vàng. Làm 1 lần.'], ['Góc vuông', lap(A5, 2), 'Hai cạnh vàng ở phía sau và bên trái. Làm 2 lần.'], ['Chưa cạnh nào', A5 + ' U2 ' + lap(A5, 2), 'Làm 1 lần, xoay mặt trên nửa vòng, rồi làm 2 lần.']] },
  { t: 'Cạnh vàng đúng chỗ', s: 'Màu bên trùng mặt bên', d: lt(m => lGiua(m) || lCanh(m)),
    y: 'Xoay mặt trên tới khi có ít nhất hai cạnh đúng màu, rồi làm như 3×3.',
    c: [['Hai cạnh đúng nằm kề nhau', A6, 'Giữ hai cạnh đúng ở phía sau và bên phải.'], ['Hai cạnh đúng nằm đối nhau', A6 + ' U2 ' + A6 + " U'", 'Làm một lần, xoay mặt trên, rồi làm lại.']] },
  { t: 'Góc vàng đúng chỗ', s: 'Chưa cần đúng chiều', d: lt(() => true),
    y: 'Giữ góc đã đúng chỗ ở trước bên phải, làm công thức để ba góc kia chạy vòng.',
    c: [['Làm 1 lần', A7, 'Góc trước bên phải đứng yên.'], ['Làm 2 lần', lap(A7, 2), 'Chưa đúng hết thì làm thêm một lần, giữ nguyên cách cầm.']],
    m: ['Không góc nào đúng chỗ thì làm một lần ở hướng bất kỳ.'] },
  { t: 'Xoay góc vàng lên trên', s: 'Như bước cuối của 3×3', d: lt(() => true),
    y: 'Giữ góc sai ở trước bên phải, lặp R\' D\' R D tới khi ô vàng quay lên. Chỉ xoay mặt trên để đưa góc sai tiếp theo tới.',
    c: [['Hai góc kề nhau', lap(A8, 2) + " U' " + lap(A8, 4) + ' U', 'Góc đầu 2 lần, góc sau 4 lần.']] },
  { t: 'Xoay tâm bị lệch', s: 'Việc không có ở 3×3', d: to(() => true),
    y: 'Mọi mảnh đã đúng mà sống nhọn bên phải (hoặc bên trái) nằm ngang hay đảo màu: tâm đó bị xoay lệch. Xoay cả khối để tâm lệch ở bên phải rồi làm.',
    c: [['Lệch nửa vòng', lap("F R F' R", 5), 'Hai màu của sống nhọn bị đổi bên. Lặp F R F\' R năm lần.'], ['Lệch một phần tư', "M E' M' U M E M' U'", 'Sống nhọn nằm ngang. M là lớp giữa quay theo chiều L, E là lớp giữa nằm ngang quay theo chiều D.'], ['Lệch một phần tư, chiều kia', "U M E' M' U' M E M'", 'Sống nhọn nằm ngang, hai màu ngược lại với hình trước.']],
    m: ['Tâm trước, sau, trên, dưới cũng có thể bị xoay nhưng nhìn không thấy, nên không cần sửa.'] }
];

/* ---------- Danh sách khối ---------- */
const MAU6 = { U: '#f7d331', D: '#ffffff', F: '#22a05a', B: '#2a62cf', R: '#f58a1f', L: '#cb262d' }, KYC = 'Chữ cái là mặt cần quay, thuận chiều kim đồng hồ khi nhìn thẳng vào mặt đó. Dấu phẩy trên là ngược chiều. Số 2 là nửa vòng.';
const KHOIS = {
  333: { ten: '3×3', s: '8 bước', b: B333, mau: MAU6, xao: "R U2 F' L D", cam: 'Cầm tâm vàng ở trên, tâm trắng ở dưới suốt 8 bước.', ky: ['R', 'L', 'U', 'D', 'F', 'B'], kyd: KYC + ' Công thức nâng cao còn dùng Rw (hai lớp bên phải cùng lúc), M (lớp giữa, theo chiều L), x và y (xoay cả khối theo chiều R và U).', giai: 1 },
  222: { ten: '2×2', s: '3 bước', b: B222, mau: MAU6, xao: "R U' F", cam: 'Khối chỉ có 8 góc, giải như các góc của 3×3.', ky: ['R', 'L', 'U', 'D', 'F', 'B'], kyd: KYC, giai: 1 },
  444: { ten: '4×4', s: '7 bước', b: B444, mau: MAU6, xao: "Rw U' F Uw2 R", cam: 'Ý chính: ghép tâm, ghép cạnh, rồi giải như 3×3.', ky: ['R', 'Rw', '2R', 'U', 'Uw', 'F', 'L', 'Lw', 'D', 'B'], kyd: KYC + ' Rw là quay hai lớp bên phải cùng lúc. 2R là chỉ lớp thứ hai.' },
  555: { ten: '5×5', s: '5 bước', b: B555, mau: MAU6, xao: "3Rw U Fw' Rw2 U", cam: 'Ý chính: ghép tâm, ghép cạnh, rồi giải như 3×3.', ky: ['R', 'Rw', '3Rw', '2R', 'U', 'Uw', 'F', 'Lw', 'Dw', 'M'], kyd: KYC + ' Rw là hai lớp bên phải, 3Rw là ba lớp. 2R là chỉ lớp thứ hai. M là lớp chính giữa, theo chiều L.' },
  tam: { ten: 'Tam giác', ten2: 'Pyraminx', s: '4 bước', b: BTAM, mau: { F: '#22a05a', L: '#cb262d', R: '#2a62cf', D: '#f7d331' }, xao: "R U' L B u r'", cam: 'Để một mặt phẳng hướng ra trước, mặt vàng ở đáy.', ky: ['U', 'L', 'R', 'B', 'u', 'l', 'r', 'b'], kyd: 'Mỗi chữ là một đỉnh: U trên, L trái, R phải, B sau. Chữ hoa quay hai lớp quanh đỉnh, chữ thường chỉ quay đỉnh nhỏ. Mỗi nước là một phần ba vòng, thuận chiều kim đồng hồ khi nhìn từ đỉnh vào.', giai: 1 },
  mega: { ten: 'Megaminx', ten2: '12 mặt', s: '10 bước', b: BMEGA, xa: '#4b5062', mau: { U: '#b4b9c6', F: '#22a05a', R: '#cb262d', BR: '#2a62cf', BL: '#f7d331', L: '#7a3fb5', DR: '#f2aecb', DBR: '#9bd34a', DB: '#f58a1f', DBL: '#5cc3ee', DL: '#efe0a8', D: '#ffffff' }, xao: "R U' L DR BR2 U", cam: 'Phần lớn là công thức 3×3, chỉ nhiều mảnh hơn.', ky: ['U', 'F', 'R', 'L', 'BR', 'BL', 'DR', 'DL', 'D'], kyd: 'Mỗi nước quay một phần năm vòng, thuận chiều kim đồng hồ khi nhìn thẳng vào mặt. Số 2 là hai phần năm vòng. BR, BL là hai mặt phía sau ở trên, DR, DL là hai mặt phía dưới ở trước.' },
  lang: { ten: 'Lăng trụ 6 cạnh', s: '9 bước', b: BLANG, mau: { ...MAU6, X: '#f58a1f', Y: '#7a3fb5', Z: '#cb262d', W: '#ee9cc0' }, xao: 'R2 U2 F2', cam: 'Một khối 3×3 khoác vỏ lục giác. Biết 3×3 là giải được.', ky: ['R', 'L', 'U', 'D', 'F', 'B', 'M', 'E'], kyd: KYC + ' M là lớp giữa đứng, theo chiều L. E là lớp giữa nằm, theo chiều D.' }
};

/* ---------- Bảng công thức ---------- */
const F2L = [[0, 'lên trên', "F' U' F R U R'"], [0, 'lên trên', "R U R' F' U' F"], [0, 'lên trên', "R U2 R2 F R F'"], [0, 'lên trên', "F' U2 F2 R' F' R"], [0, 'lên trên', "R U2 R' U' R U R'"], [0, 'lên trên', "F' U2 F U F' U' F"], [0, 'lên trên', "F R' F' R U R U R'"], [0, 'lên trên', "R' F R F' U' F' U' F"], [0, 'ra trước', "F' U F"], [0, 'ra trước', "R U2 R'"], [0, 'ra trước', "F' U' F"], [0, 'ra trước', "R U R' U R U R'"], [0, 'ra trước', "F' U2 F U2 F' U F"], [0, 'ra trước', "R U' R' U R U R'"], [0, 'ra trước', "F' U F U2 R U R'"], [0, 'ra trước', "F' U' F U2 F' U F"], [0, 'ra trước', "F' U2 F U' R U R'"], [0, 'ra trước', "F' U F U F' U' F"], [0, 'sang bên', "R U R'"], [0, 'sang bên', "R U R' U' R U2 R'"], [0, 'sang bên', "R U2 R' U' R U2 R'"], [0, 'sang bên', "F' U F U' F' U' F"], [0, 'sang bên', "R U2 R' U F' U' F"], [0, 'sang bên', "R U' R' U2 F' U' F"], [1, 'lên trên', "F' U2 F R U R'"], [1, 'lên trên', "R2 U2 R2 U' R2 U' R2"], [1, 'ra trước', "R U R' F R' F' R"], [1, 'ra trước', "R U2 R' U R U R'"], [1, 'sang bên', "F' U' F R' F R F'"], [1, 'sang bên', "R U' R' U' R U2 R'"], [2, 'ra trước', "F' U2 F R U2 R'"], [2, 'ra trước', "R U' R' F' U' F"], [2, 'sang bên', "F' U F R U R'"], [2, 'sang bên', "R U2 R' F' U2 F"], [2, 'xuống đáy', "R' F R F' R U R'"], [2, 'xuống đáy', "F R' F' R F' U' F"], [3, 'ra trước', "F' U F U2 F' U' F R U R'"], [3, 'ra trước', "F R' F' R2 U2 R' U' R U R'"], [3, 'sang bên', "R U' R' U2 R U R' F' U' F"], [3, 'sang bên', "R' F R F2 U2 F U F' U' F"], [3, 'xuống đáy', "R' F R F' R' U2 R2 U R2 U R"]];
const OLL = ["R U2 R2 F R F' U2 R' F R F'", "Rw U Rw' U2 Rw U2 R' U2 R U' Rw'", "F U R U' R' F' U F R U R' U' F'", "F U R U' R' F' U' F R U R' U' F'", "Lw' U2 L U L' U Lw", "Rw U2 R' U' R U' Rw'", "Rw U R' U R U2 Rw'", "Lw' U' L U' L' U2 Lw", "R U R' U' R' F R2 U R' U' F'", "R U R' U R' F R F' R U2 R'", "Rw U R' U R' F R F' R U2 Rw'", "Rw R2 U' R U' R' U2 R U' R Rw'", "F U R U' R2 F' R U R U' R'", "R' F R U R' F' R F U' F'", "Lw' U' Lw L' U' L U Lw' U Lw", "Rw U Rw' R U R' U' Rw U' Rw'", "R U R' U R' F R F' U2 R' F R F'", "Rw U R' U R U2 Rw2 U' R U' R' U2 Rw", "Rw' R U R U R' U' Rw R2 F R F'", "Rw U R' U' M2 U R U' R' U' M'", "R U2 R' U' R U R' U' R U' R'", "R U2 R2 U' R2 U' R2 U2 R", "R2 D' R U2 R' D R U2 R", "Rw U R' U' Rw' F R F'", "F' Rw U R' U' Rw' F R", "R U2 R' U' R U' R'", "R U R' U R U2 R'", "Rw U R' U' Rw' R U R U' R'", "R U R' U' R U' R' F' U' F R U R'", "F R' F R2 U' R' U' R U R' F2", "R' U' F U R U' R' F' R", "L U F' U' L' U L F L'", "R U R' U' R' F R F'", "R U R2 U' R' F R U R U' F'", "R U2 R2 F R F' R U2 R'", "L' U' L U' L' U L U L F' L' F", "F R' F' R U R U' R'", "R U R' U R U' R' U' R' F R F'", "L F' L' U' L U F U' L'", "R' F R U R' U' F' U R", "R U R' U R U2 R' F R U R' U' F'", "R' U' R U' R' U2 R F R U R' U' F'", "F' U' L' U L F", "F U R U' R' F'", "F R U R' U' F'", "R' U' R' F R F' U R", "F' L' U' L U L' U' L U F", "F R U R' U' R U R' U' F'", "Rw U' Rw2 U Rw2 U Rw2 U' Rw", "Rw' U Rw2 U' Rw2 U' Rw2 U Rw'", "F U R U' R' U R U' R' F'", "R U R' U R U' B U' B' R'", "Lw' U2 L U L' U' L U L' U Lw", "Rw U2 R' U' R U R' U' R U' Rw'", "R' F R U R U' R2 F' R2 U' R' U R U R'", "Rw U Rw' U R U' R' U R U' R' Rw U' Rw'", "R U R' U' M' U R U' Rw'"];
const PLL = {Aa: "x R' U R' D2 R U' R' D2 R2 x'", Ab: "x R2 D2 R U R' D2 R U' R x'", E: "x' R U' R' D R U R' D' R U R' D R U' R' D' x", F: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R", Ga: "R2 U R' U R' U' R U' R2 U' D R' U R D'", Gb: "R' U' R U D' R2 U R' U R U' R U' R2 D", Gc: "R2 U' R U' R U R' U R2 U D' R U' R' D", Gd: "R U R' U' D R2 U' R U' R' U R' U R2 D'", H: "M2 U M2 U2 M2 U M2", Ja: "L' U' L F L' U' L U L F' L2 U L", Jb: "R U R' F' R U R' U' R' F R2 U' R'", Na: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'", Nb: "R' U R U' R' F' U' F R U R' F R' F' R U' R", Ra: "R U' R' U' R U R D R' U' R D' R' U2 R'", Rb: "R' U2 R U2 R' F R U R' U' R' F' R2", T: "R U R' U' R' F R2 U' R' U' R U R' F'", Ua: "M2 U M U2 M' U M2", Ub: "M2 U' M U2 M' U' M2", V: "R' U R' U' R D' R' D R' U D' R2 U' R2 D R2", Y: "F R U' R' U' R U R' F' R U R' U' R' F R F'", Z: "M' U M2 U M2 U M' U2 M2"};
const OLLN = [['Chưa có chữ thập', [1, 2, 3, 4, 17, 18, 19, 20]], ['Đã có chữ thập', [21, 22, 23, 24, 25, 26, 27]], ['Chữ T', [33, 45]], ['Hình vuông', [5, 6]], ['Chữ C', [34, 46]], ['Chữ W', [36, 38]], ['Góc đã xong', [28, 57]], ['Chữ P', [31, 32, 43, 44]], ['Chữ I', [51, 52, 55, 56]], ['Con cá', [9, 10, 35, 37]], ['Nước cờ mã', [13, 14, 15, 16]], ['Hình khác', [29, 30, 41, 42]], ['Chữ L', [47, 48, 49, 50, 53, 54]], ['Tia chớp', [7, 8, 11, 12, 39, 40]]];
const PLLN = [['Chỉ đổi cạnh', ['Ua', 'Ub', 'H', 'Z']], ['Chỉ đổi góc', ['Aa', 'Ab', 'E']], ['Đổi hai góc kề và hai cạnh', ['T', 'F', 'Ja', 'Jb', 'Ra', 'Rb']], ['Đổi hai góc chéo và hai cạnh', ['V', 'Y', 'Na', 'Nb']], ['Đổi vòng ba góc và ba cạnh', ['Ga', 'Gb', 'Gc', 'Gd']]];
const F2N = ['Góc và cạnh đều ở tầng trên', 'Góc ở trên, cạnh ở chỗ cần lắp', 'Góc ở đáy, cạnh ở tầng trên', 'Cả hai ở chỗ cần lắp nhưng sai'];
const dO = to((m, o) => !tren(m) || o.mau === 'U'), dF = to(m => !tren(m) || m.mau.length === 1), hai = to(() => true);
/* mỗi bảng: ten, s, khoi, kieu hình (tren: nhìn từ trên, khoi: hình khối), d: hình đích, nhom: [tên nhóm, [[mã, tên, công thức]]] */
const BANG = {
  hai: { ten: 'Rút gọn tầng cuối', s: '16 công thức, nên học đầu tiên', khoi: '333', kieu: 'tren', d: dO, y: 'Chia tầng cuối thành bốn chặng nhỏ: chữ thập vàng, kín mặt vàng, xếp góc, xếp cạnh. Học 16 công thức này là bỏ được cách lặp đi lặp lại của người mới.',
    nhom: [['Chặng 1: chữ thập vàng', [['h45', 'Vạch ngang', A5], ['h44', 'Góc vuông', E2], ['h2', 'Chỉ có tâm', A5 + ' ' + 'U2 ' + E2]]], ['Chặng 2: kín mặt vàng', [21, 22, 23, 24, 25, 26, 27].map(i => ['h' + i, 'OLL ' + i, OLL[i - 1]])], ['Chặng 3: xếp góc', [['hT', 'Hai góc kề cần đổi', PLL.T, hai], ['hY', 'Hai góc chéo cần đổi', PLL.Y, hai]]], ['Chặng 4: xếp cạnh', ['Ua', 'Ub', 'H', 'Z'].map(k => ['h' + k, 'Kiểu ' + k, PLL[k], hai])]] },
  f2l: { ten: 'F2L, hai tầng đầu', s: '41 trường hợp', khoi: '333', kieu: 'khoi', d: dF, y: 'Lắp góc và cạnh cùng một lượt thay vì làm từng mảnh. Hình lấy chỗ trống ở trước bên phải, trắng ở đáy. Nên hiểu cách ghép đôi trước, rồi mới nhớ công thức.', nhom: F2N.map((t, n) => [t, F2L.filter(x => x[0] === n).map((x, i) => ['f' + n + (i + 1), `${F2L.indexOf(x) + 1}. Trắng ${x[1]}`, x[2]])]) },
  oll: { ten: 'OLL, kín mặt vàng', s: '57 công thức', khoi: '333', kieu: 'tren', d: dO, y: 'Một công thức làm cả mặt trên thành màu vàng. Hình nhìn từ trên xuống, vạch quanh khung là ô vàng nằm ở mặt bên. Số thứ tự theo cách đánh số thông dụng.', nhom: OLLN.map(([t, A]) => [t, A.map(i => ['o' + i, 'OLL ' + i, OLL[i - 1]])]) },
  pll: { ten: 'PLL, xếp tầng cuối', s: '21 công thức', khoi: '333', kieu: 'tren', d: hai, y: 'Mặt trên đã vàng kín, một công thức đưa mọi mảnh về đúng chỗ. Nhận ra kiểu nào bằng các vạch màu quanh khung.', nhom: PLLN.map(([t, A]) => [t, A.map(k => ['p' + k, 'Kiểu ' + k, PLL[k]])]) },
  o22: { ten: '2×2 nhanh', s: '12 công thức, cách Ortega', khoi: '222', kieu: 'khoi', d: hai, y: 'Ba chặng: làm kín một mặt trắng (màu bên chưa cần khớp), làm kín mặt vàng, rồi xếp cả hai tầng bằng một công thức.',
    nhom: [['Làm kín mặt vàng', [['Một góc đúng, kiểu một', OLL[26]], ['Một góc đúng, kiểu hai', OLL[25]], ['Không góc nào, kiểu H', 'R2 U2 R U2 R2'], ['Không góc nào, kiểu Pi', "F R U R' U' R U R' U' F'"], ['Hai góc kề, kiểu U', A5], ['Hai góc kề, kiểu T', OLL[32]], ['Hai góc chéo', OLL[36]]].map((x, i) => ['q' + i, ...x, to((m, o) => !tren(m) ? o.mau === 'D' : o.mau === 'U')])],
      ['Xếp cả hai tầng', [['Tầng trên đổi hai góc kề', PLL.Jb], ['Tầng trên đổi hai góc chéo', PLL.Y], ['Cả hai tầng đổi góc kề', "R2 U' B2 U2 R2 U' R2"], ['Cả hai tầng đổi góc chéo', 'R2 F2 R2'], ['Trên đổi kề, dưới đổi chéo', "R U' R F2 R' U R'"]].map((x, i) => ['r' + i, ...x])]] },
  to: { ten: '4×4 và 5×5', s: 'Lỗi lẻ và hai cạnh cuối', khoi: '444', kieu: 'khoi', d: hetCanh, y: 'Các công thức chỉ dùng cho khối lớn. Phần còn lại giải như 3×3.',
    nhom: [['4×4', [['t1', 'Lật một cạnh', LATCANH, vangLen], ['t2', 'Đổi hai cạnh đối nhau', DOICANH], ['t3', 'Hai cạnh cuối', "Uw' " + LAT + ' Uw'], ['t4', 'Lật một cạnh, giữ nguyên phần khác', "Rw2 R2 B2 U2 Lw L' U2 Rw' R U2 Rw R' U2 F2 Rw R' F2 Lw' L B2 Rw2 R2"]]], ['5×5', [['t5', 'Đổi mảnh hàng trên', "Uw' " + LAT + ' Uw'], ['t6', 'Đổi mảnh hàng dưới', 'Dw ' + LAT + " Dw'"], ['t7', 'Đổi mảnh giữa', "Uw' Dw " + LAT + " Uw Dw'"], ['t8', 'Hai mảnh bên bị ngược', LE5], ['t9', 'Đổi cả hai mảnh bên, cạnh trước và sau', 'Rw2 F2 U2 Rw2 U2 F2 Rw2']].map(x => [...x, hetCanh, '555'])]] }
};

/* ---------- Bài đọc ---------- */
const HONG = [
  ['Một góc bị xoay tại chỗ', 'Mọi mảnh đã đúng, riêng một góc đúng chỗ mà sai chiều.', 'Nắm góc đó vặn một phần ba vòng cho đúng màu. Khối loại xoay nhanh vặn được bằng tay mà không cần tháo. Không vặn nổi thì tháo như hai trường hợp dưới.', "Xoay R' D' R D mà góc cuối không lên được, hoặc xong mọi góc rồi vẫn còn một góc sai.", '333', f => { [f[8], f[9], f[20]] = [f[9], f[20], f[8]]; }],
  ['Một cạnh bị lật', 'Ở chữ thập vàng chỉ có một hoặc ba cạnh vàng quay lên.', 'Quay mặt trên lệch khoảng 45 độ, nậy nhẹ cạnh sai ra, lật lại rồi ấn vào. Với 4×4 thì đây không phải khối hỏng, xem bước Lỗi lật một cạnh.', 'Chữ thập vàng làm mãi không ra.', '333', f => { [f[7], f[19]] = [f[19], f[7]]; }],
  ['Hai mảnh bị đổi chỗ', 'Chỉ còn đúng hai cạnh, hoặc đúng hai góc, nằm sai chỗ của nhau.', 'Tháo hai mảnh đó ra rồi lắp đổi chỗ. Với 4×4 thì đây là lỗi bình thường, xem bước Lỗi đổi hai cạnh. Với lăng trụ 6 cạnh, kiểm lại màu trước, vì dễ nhầm hai mảnh gần giống nhau.', 'Tầng cuối còn hai mảnh sai, làm công thức nào cũng không hết.', '333', f => { [f[19], f[10]] = [f[10], f[19]]; }]
];
const HONGY = ['Khối hỏng thường do từng bị tháo ra lắp lại, bị rơi, hoặc có người bóc dán lại nhãn màu. Chỉ quay thôi thì không bao giờ ra ba dấu hiệu dưới đây (trừ 4×4).', 'Lắp ngẫu nhiên các mảnh của 3×3 thì chỉ 1 trong 12 trường hợp giải được. Vì vậy tháo ra rồi thì lắp lại ở trạng thái đã giải xong là chắc nhất.', 'Muốn biết chắc khối 3×3, 2×2 hay tam giác có hỏng không, tô màu vào phần Tìm lời giải, app sẽ báo.'];
const NHANH = [
  ['Cách cầm', ['Ngón cái đặt ở mặt trước, ngón giữa và áp út ở mặt sau. Ngón trỏ để tự do vì nó làm việc nhiều nhất.', 'Nước R quay bằng cổ tay phải, không đổi chỗ các ngón.', 'Quay đủ nấc rồi mới sang nước sau. Quay nhanh mà lệch thì khối bị kẹt.']],
  ['Dùng ngón tay', ['U: ngón trỏ phải kéo góc sau bên phải về phía mình.', "U': ngón trỏ trái kéo góc sau bên trái về phía mình.", 'U2: ngón trỏ rồi ngón giữa của tay phải, kéo liền hai cái.', "F: ngón trỏ phải đẩy, hoặc ngón cái phải gạt lên. F': ngón cái phải gạt xuống.", "D': ngón áp út tay phải kéo. D: ngón áp út tay trái kéo.", "R U R' U' là cụm gặp nhiều nhất. Tập cụm này tới khi chạy liền một mạch rồi mới học công thức dài."]],
  ['Mẹo giảm thời gian', ['Chậm mà không dừng thì nhanh hơn quay vội rồi ngồi tìm. Trong lúc tay làm mảnh này, mắt tìm mảnh kế.', 'Làm chữ thập trắng ngay ở đáy, bỏ bước bông hoa. Được phép nhìn khối 15 giây trước khi bấm giờ, dùng lúc đó để tính chữ thập.', 'Hạn chế xoay cả khối. Mỗi lần xoay là mất dấu các mảnh đang theo dõi.', 'Tra dầu silicon chuyên cho rubik và chỉnh lò xo nếu khối nặng tay.']]
];
const LICH = [['Trên 2 phút', 'Giải trơn tru 8 bước, không nhìn công thức.'], ['1 tới 2 phút', 'Tập các cụm nước bằng ngón tay, làm chữ thập trắng ở đáy.'], ['45 giây tới 1 phút', 'Học Rút gọn tầng cuối, 16 công thức. Bắt đầu hiểu cách ghép đôi F2L.'], ['30 tới 45 giây', 'Dùng F2L cho mọi lần giải, học đủ 21 công thức PLL.'], ['20 tới 30 giây', 'Học dần 57 công thức OLL. Tập nhìn trước, không dừng giữa các đôi.'], ['Dưới 20 giây', 'Giảm số nước của chữ thập và F2L, nhận ra công thức ngay khi vừa xong bước trước.']];
const HOI = [
  ['Bắt đầu', [['Nên học khối nào trước?', '3×3. Cách giải 3×3 dùng lại được cho 2×2, 4×4, 5×5, lăng trụ 6 cạnh và phần lớn Megaminx. Khối tam giác thì học riêng, ngắn và dễ.'], ['Mất bao lâu để giải được lần đầu?', 'Tùy người. Nếu mỗi lần học một bước và làm tới khi không cần nhìn thì nhiều người xong trong vài buổi. Đây là ước lượng chung, không phải số liệu đo được.'], ['Có cần giỏi toán không?', 'Không. Chỉ cần nhận ra hình và nhớ vài công thức ngắn.'], ['Phải nhớ bao nhiêu công thức?', 'Cách cho người mới chỉ cần khoảng 6 công thức ngắn. Cách nhanh (CFOP) có 41 trường hợp F2L, 57 OLL và 21 PLL, nhưng không cần học hết mới nhanh.']]],
  ['Khi đang giải', [['Lỡ quay nhầm một nước thì sao?', 'Nhớ nước vừa quay thì quay ngược lại. Không nhớ thì nhìn lại từ bước đầu: bước nào còn đúng thì làm tiếp từ bước sau nó.'], ['Sao hình của tôi không giống hình nào?', 'Thường là cầm sai hướng. Xoay cả khối quanh trục đứng rồi so lại bốn hướng. Vẫn không giống thì bước trước chưa xong.'], ['Sao làm đúng công thức mà hỏng hết?', 'Hay gặp nhất là đổi cách cầm giữa chừng, hoặc quay nhầm chiều của L và B. Hai mặt này phải tưởng tượng nhìn thẳng vào nó rồi mới tính chiều.'], ['Khối của tôi màu khác hình?', 'Chỉ cần đổi tên màu trong đầu: màu nào ở trên, ở dưới. Với 4×4, cần biết đúng thứ tự màu quanh khối, xem ở một mảnh góc.'], ['Làm đúng hết mà vẫn không ra?', 'Có thể khối hỏng. Xem phần Khối hỏng.']]],
  ['Các loại khối', [['4×4 khác 3×3 ở đâu?', '4×4 không có tâm cố định và có hai lỗi không bao giờ gặp ở 3×3: một cạnh bị lật và hai cạnh đổi chỗ. Cả hai đều có công thức riêng.'], ['Vì sao 5×5 không có lỗi đổi hai cạnh?', 'Vì mỗi cạnh của 5×5 có một mảnh giữa, các mảnh giữa hoạt động đúng như 3×3.'], ['Megaminx có khó hơn không?', 'Nhiều mảnh hơn nên lâu hơn, còn công thức gần như của 3×3.'], ['Lăng trụ 6 cạnh méo đi, có hỏng không?', 'Không. Nó đổi hình khi quay, giải xong sẽ về lại lăng trụ.'], ['Còn 6×6, 7×7?', 'Giải giống 4×4 và 5×5: ghép tâm, ghép cạnh, rồi làm như 3×3. Chỉ tốn thời gian hơn.']]],
  ['Mua và giữ khối', [['Nên chọn khối thế nào?', 'Khối có nam châm giúp các lớp tự vào nấc, dễ quay cho người mới. Loại nhựa màu sẵn bền hơn loại dán nhãn.'], ['Có cần tra dầu không?', 'Không bắt buộc. Dùng dầu silicon dành cho rubik khi khối bắt đầu rít. Không dùng dầu máy hay dầu ăn vì có thể làm hỏng nhựa.'], ['Khối quay nặng hoặc lỏng quá?', 'Nhiều khối có ốc dưới nắp tâm. Vặn đều cả sáu ốc, mỗi lần một phần tư vòng.']]],
  ['Chuyện thú vị', [['3×3 có bao nhiêu cách xáo?', '43.252.003.274.489.856.000, khoảng 43 tỷ tỷ.'], ['Ít nhất bao nhiêu nước là giải được?', 'Mọi khối 3×3 đều giải được trong 20 nước trở xuống. Điều này được chứng minh năm 2010 bằng máy tính. Với 2×2 là 11 nước, với tam giác là 11 nước nếu không tính các đỉnh nhỏ.'], ['Ai làm ra khối rubik?', 'Ernő Rubik, người Hungary, làm ra năm 1974.']]]
];
const KYLUC = { ngay: '19/12/2026', nguon: 'https://en.wikipedia.org/wiki/List_of_world_records_in_speedcubing', wca: 'https://www.worldcubeassociation.org/results/records', A: [['3×3', '2,51', 'Xuanyi Geng, 10/2026', '3,51', 'Yiheng Wang, 6/2026'], ['2×2', '0,39', 'Ziyu Ye, 10/2025', '0,83', 'Teodor Zajder, 12/2026'], ['4×4', '15,18', 'Tymon Kolasiński, 12/2025', '18,46', 'Tymon Kolasiński, 1/2026'], ['5×5', '29,49', 'Tymon Kolasiński, 5/2026', '32,09', 'Timofei Tarasenko, 10/2026'], ['Tam giác', '0,70', 'Clem Tucker, 11/2026', '1,14', 'Lingkun Jiang, 12/2025'], ['Megaminx', '21,04', 'Ziyu Wu, 5/2026', '23,40', 'Timofei Tarasenko, 8/2026']] };

const X = { KHOIS, BANG, HONG, HONGY, NHANH, LICH, HOI, KYLUC, hinhDich: (ma, d) => { const K = KH.tao(ma); return typeof d === 'function' ? d(K) : d; } }; if (nut) module.exports = X; else window.BAIRB = X;
})();
