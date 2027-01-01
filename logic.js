/* Luật và máy chơi của mục Trò chơi logic. File này không đụng tới giao diện hay số liệu gia đình.
   Cờ vua (g:'v'): bàn 64 ô, ô 0 = a8. Quân 1 Tốt 2 Mã 3 Tượng 4 Xe 5 Hậu 6 Vua, Trắng dương, Đen âm.
   Cờ tướng (g:'t'): bàn 90 giao điểm, điểm 0 = góc trên trái bên Đen. Quân 1 Tốt 2 Mã 3 Tượng 4 Xe 5 Pháo 6 Tướng 7 Sĩ, Đỏ dương. */
(function (root) {
'use strict';
var rnd = Math.random, chon = function (L) { return L[Math.floor(rnd() * L.length)]; };
var tron = function (L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; };

/* ---------- Bước đi tính sẵn cho hai bàn cờ ---------- */
function bang(R, C, D, xa) {   // từ mỗi ô, theo từng hướng: danh sách ô đi tới; xa = số bước tối đa
  var T = []; for (var i = 0; i < R * C; i++) { var L = []; D.forEach(function (d) { var r = Math.floor(i / C) + d[0], c = i % C + d[1], A = [], n = 0; while (r >= 0 && r < R && c >= 0 && c < C && n < xa) { A.push(r * C + c); r += d[0]; c += d[1]; n++; } if (A.length) L.push(A); }); T.push(L); } return T;
}
var THANG = [[-1, 0], [1, 0], [0, -1], [0, 1]], CHEO = [[-1, -1], [-1, 1], [1, -1], [1, 1]], NGUA = [[-2, -1], [-2, 1], [2, -1], [2, 1], [-1, -2], [1, -2], [-1, 2], [1, 2]];
var phang = function (T) { return T.map(function (L) { return L.map(function (A) { return A[0]; }); }); };
var vX = bang(8, 8, THANG, 8), vC = bang(8, 8, CHEO, 8), vM = phang(bang(8, 8, NGUA, 1)), vK = phang(bang(8, 8, THANG.concat(CHEO), 1));
var tX = bang(10, 9, THANG, 10);
var trongCung = function (i) { var r = Math.floor(i / 9), c = i % 9; return c >= 3 && c <= 5 && (r <= 2 || r >= 7); };
var tM = [], tMn = [], tT = [], tS = [], tG = [];   // tM: [đích, ô cản]; tMn: [ô mã đứng, ô cản] nhìn từ ô bị ăn; tT: tượng [đích, mắt]
(function () {
  for (var i = 0; i < 90; i++) {
    var r = Math.floor(i / 9), c = i % 9, M = [], N = [], T = [], S = [], G = [], trong = function (a, b) { return a >= 0 && a < 10 && b >= 0 && b < 9; };
    NGUA.forEach(function (d) {
      var a = r + d[0], b = c + d[1]; if (!trong(a, b)) return;
      M.push([a * 9 + b, (r + (Math.abs(d[0]) === 2 ? d[0] / 2 : 0)) * 9 + c + (Math.abs(d[1]) === 2 ? d[1] / 2 : 0)]);
      N.push([a * 9 + b, (a - (Math.abs(d[0]) === 2 ? d[0] / 2 : 0)) * 9 + b - (Math.abs(d[1]) === 2 ? d[1] / 2 : 0)]);
    });
    CHEO.forEach(function (d) {
      var a = r + 2 * d[0], b = c + 2 * d[1]; if (trong(a, b) && (r < 5) === (a < 5)) T.push([a * 9 + b, (r + d[0]) * 9 + c + d[1]]);
      a = r + d[0]; b = c + d[1]; if (trong(a, b) && trongCung(i) && trongCung(a * 9 + b)) S.push(a * 9 + b);
    });
    THANG.forEach(function (d) { var a = r + d[0], b = c + d[1]; if (trong(a, b) && trongCung(i) && trongCung(a * 9 + b)) G.push(a * 9 + b); });
    tM.push(M); tMn.push(N); tT.push(T); tS.push(S); tG.push(G);
  }
})();

/* ---------- Thế cờ ---------- */
var CHU = { v: ' pnbrqk', t: ' pnbrcka' };   // FEN; cờ tướng: n mã, b tượng, r xe, c pháo, k tướng, a sĩ
function docFen(g, fen, dua) {
  var P = fen.split(' '), b = [], C = g === 'v' ? 8 : 9;
  P[0].split('/').forEach(function (h) { h.split('').forEach(function (x) { if (/\d/.test(x)) for (var k = 0; k < Number(x); k++) b.push(0); else { var q = x.toLowerCase(), n = CHU[g].indexOf(q); if (g === 't' && q === 'h') n = 2; if (g === 't' && q === 'e') n = 3; b.push(x === q ? -n : n); } }); });
  var s = { g: g, b: Int8Array.from(b), t: P[1] === 'b' ? -1 : 1, c: 0, e: -1, h: Number(P[4]) || 0, dua: !!dua };
  if (g === 'v') { 'KQkq'.split('').forEach(function (x, i) { if ((P[2] || '').indexOf(x) >= 0) s.c |= 1 << i; }); if (/^[a-h][36]$/.test(P[3] || '')) s.e = (8 - Number(P[3][1])) * C + P[3].charCodeAt(0) - 97; }
  return s;
}
function raFen(s) {
  var C = s.g === 'v' ? 8 : 9, h = '', n = 0;
  for (var i = 0; i < s.b.length; i++) { if (i && i % C === 0) { if (n) h += n; n = 0; h += '/'; } var p = s.b[i]; if (!p) { n++; continue; } if (n) h += n; n = 0; var x = CHU[s.g][Math.abs(p)]; h += p > 0 ? x.toUpperCase() : x; } if (n) h += n;
  var c = s.g === 'v' ? 'KQkq'.split('').filter(function (x, k) { return s.c >> k & 1; }).join('') || '-' : '-';
  return h + ' ' + (s.t > 0 ? 'w' : 'b') + ' ' + c + ' ' + (s.e >= 0 ? String.fromCharCode(97 + s.e % 8) + (8 - (s.e >> 3)) : '-') + ' ' + s.h + ' 1';
}
var DAU = { v: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', t: 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1' };
var chep = function (s) { return { g: s.g, b: s.b.slice(), t: s.t, c: s.c, e: s.e, h: s.h, dua: s.dua }; };

/* ---------- Nước đi: số nguyên = từ | đến << 7 | phong cấp << 14 ---------- */
var tu = function (m) { return m & 127; }, den = function (m) { return m >> 7 & 127; }, phong = function (m) { return m >> 14 & 7; };
var nuoc = function (a, b, p) { return a | b << 7 | (p || 0) << 14; };

function sinhV(s, an) {   // cờ vua, chưa loại nước để Vua bị chiếu; an = chỉ nước ăn quân và phong cấp
  var b = s.b, t = s.t, L = [], i, j, k, A, q;
  for (i = 0; i < 64; i++) {
    var p = b[i] * t; if (p <= 0) continue;
    if (p === 1) {
      var d = -8 * t, r = i >> 3, c = i & 7, cuoi = t > 0 ? 1 : 6, goc = t > 0 ? 6 : 1, len = function (to) { if (r === cuoi) { if (s.dua) L.push(nuoc(i, to, 5)); else for (var u = 5; u >= 2; u--) L.push(nuoc(i, to, u)); } else L.push(nuoc(i, to)); };
      j = i + d;
      if (!b[j] && (!an || r === cuoi)) { len(j); if (!an && r === goc && !b[j + d]) L.push(nuoc(i, j + d)); }
      if (c > 0 && (b[j - 1] * t < 0 || (j - 1 === s.e))) len(j - 1);
      if (c < 7 && (b[j + 1] * t < 0 || (j + 1 === s.e))) len(j + 1);
    } else if (p === 2 || p === 6) {
      A = p === 2 ? vM[i] : vK[i]; for (k = 0; k < A.length; k++) { q = b[A[k]] * t; if (an ? q < 0 : q <= 0) L.push(nuoc(i, A[k])); }
      if (p === 6 && !an && s.c) {   // nhập thành: chưa đi, ô giữa trống, Vua không đứng và không đi qua ô bị chiếu
        var h = t > 0 ? 56 : 0, cg = t > 0 ? s.c : s.c >> 2;
        if (i === h + 4) {
          if (cg & 1 && !b[h + 5] && !b[h + 6] && b[h + 7] === 4 * t && !biAn(s, h + 4, -t) && !biAn(s, h + 5, -t)) L.push(nuoc(i, h + 6));
          if (cg & 2 && !b[h + 3] && !b[h + 2] && !b[h + 1] && b[h] === 4 * t && !biAn(s, h + 4, -t) && !biAn(s, h + 3, -t)) L.push(nuoc(i, h + 2));
        }
      }
    } else {
      if (p !== 3) truot(vX[i]); if (p !== 4) truot(vC[i]);
    }
  }
  function truot(H) { for (var x = 0; x < H.length; x++) for (var y = 0, D = H[x]; y < D.length; y++) { var v = b[D[y]] * t; if (v > 0) break; if (v < 0) { L.push(nuoc(i, D[y])); break; } if (!an) L.push(nuoc(i, D[y])); } }
  return L;
}
function sinhT(s, an) {
  var b = s.b, t = s.t, L = [], i, k, A, x, y, D, v;
  var len = function (to) { v = b[to] * t; if (an ? v < 0 : v <= 0) L.push(nuoc(i, to)); };
  for (i = 0; i < 90; i++) {
    var p = b[i] * t; if (p <= 0) continue;
    if (p === 1) { var r = Math.floor(i / 9), c = i % 9; if (t > 0 ? r > 0 : r < 9) len(i - 9 * t); if (t > 0 ? r < 5 : r > 4) { if (c > 0) len(i - 1); if (c < 8) len(i + 1); } }
    else if (p === 2 || p === 3) { A = p === 2 ? tM[i] : tT[i]; for (k = 0; k < A.length; k++) if (!b[A[k][1]]) len(A[k][0]); }
    else if (p === 6 || p === 7) { A = p === 6 ? tG[i] : tS[i]; for (k = 0; k < A.length; k++) len(A[k]); }
    else for (x = 0; x < tX[i].length; x++) {
      D = tX[i][x]; y = 0;
      while (y < D.length && !b[D[y]]) { if (!an) L.push(nuoc(i, D[y])); y++; }
      if (p === 5) { y++; while (y < D.length && !b[D[y]]) y++; }
      if (y < D.length && b[D[y]] * t < 0) L.push(nuoc(i, D[y]));
    }
  }
  return L;
}
function biAn(s, o, ai) {   // ô o có bị bên ai ăn được không
  var b = s.b, k, x, y, D, p, A;
  if (s.g === 'v') {
    var c = o & 7, j = o + 8 * ai; if (j >= 0 && j < 64) { if (c > 0 && b[j - 1] === ai) return true; if (c < 7 && b[j + 1] === ai) return true; }
    A = vM[o]; for (k = 0; k < A.length; k++) if (b[A[k]] === 2 * ai) return true;
    A = vK[o]; for (k = 0; k < A.length; k++) if (b[A[k]] === 6 * ai) return true;
    for (x = 0; x < vX[o].length; x++) for (y = 0, D = vX[o][x]; y < D.length; y++) { p = b[D[y]] * ai; if (p) { if (p === 4 || p === 5) return true; break; } }
    for (x = 0; x < vC[o].length; x++) for (y = 0, D = vC[o][x]; y < D.length; y++) { p = b[D[y]] * ai; if (p) { if (p === 3 || p === 5) return true; break; } }
    return false;
  }
  for (x = 0; x < tX[o].length; x++) for (y = 0, D = tX[o][x], k = 0; y < D.length; y++) { p = b[D[y]] * ai; if (!p) continue; if (!k) { if (p === 4 || (p === 6 && Math.abs(D[y] - o) % 9 === 0 && b[o] === -6 * ai)) return true; k = 1; } else { if (p === 5) return true; break; } }   // hai Tướng nhìn thẳng mặt cũng tính là bị ăn
  A = tMn[o]; for (k = 0; k < A.length; k++) if (b[A[k][0]] === 2 * ai && !b[A[k][1]]) return true;
  var r = Math.floor(o / 9), q = o % 9; x = o + 9 * ai; if (x >= 0 && x < 90 && b[x] === ai) return true;
  if (ai > 0 ? r < 5 : r > 4) { if (q > 0 && b[o - 1] === ai) return true; if (q < 8 && b[o + 1] === ai) return true; }
  A = tG[o]; for (k = 0; k < A.length; k++) if (b[A[k]] === 6 * ai) return true;
  A = tS[o]; for (k = 0; k < A.length; k++) if (b[A[k]] === 7 * ai) return true;
  A = tT[o]; for (k = 0; k < A.length; k++) if (b[A[k][0]] === 3 * ai && !b[A[k][1]]) return true;
  return false;
}
var vuaO = function (s, t) { return s.b.indexOf(6 * t); };
var chieu = function (s, t) { if (s.dua) return false; var o = vuaO(s, t); return o >= 0 && biAn(s, o, -t); };
var QN = new Uint8Array(64).fill(15); QN[56] = 13; QN[60] = 12; QN[63] = 14; QN[0] = 7; QN[4] = 3; QN[7] = 11;
function di(s, m) {   // đi thẳng trên s, trả về phần để đi lại
  var b = s.b, a = tu(m), z = den(m), p = b[a], u = { m: m, an: b[z], c: s.c, e: s.e, h: s.h, x: -1 };
  b[z] = p; b[a] = 0; s.h = u.an || (s.g === 'v' && Math.abs(p) === 1) ? 0 : s.h + 1; s.e = -1;
  if (s.g === 'v') {
    if (p === s.t) {
      if (z === u.e && !u.an) { u.x = z + 8 * s.t; u.an = b[u.x]; b[u.x] = 0; s.h = 0; }
      if (Math.abs(z - a) === 16 && !s.dua) { var c = z & 7; if ((c > 0 && b[z - 1] === -s.t) || (c < 7 && b[z + 1] === -s.t)) s.e = (a + z) / 2; }
      if (phong(m)) b[z] = phong(m) * s.t;
    } else if (p === 6 * s.t && Math.abs(z - a) === 2) { if (z > a) { b[z - 1] = b[z + 1]; b[z + 1] = 0; } else { b[z + 1] = b[z - 2]; b[z - 2] = 0; } }
    s.c &= QN[a] & QN[z];
  }
  s.t = -s.t; return u;
}
function lui(s, u) {
  var b = s.b, a = tu(u.m), z = den(u.m); s.t = -s.t; s.c = u.c; s.e = u.e; s.h = u.h;
  b[a] = phong(u.m) ? s.t : b[z];
  if (u.x >= 0) { b[z] = 0; b[u.x] = u.an; } else b[z] = u.an;
  if (s.g === 'v' && b[a] === 6 * s.t && Math.abs(z - a) === 2) { if (z > a) { b[z + 1] = b[z - 1]; b[z - 1] = 0; } else { b[z - 2] = b[z + 1]; b[z + 1] = 0; } }
}
var sinh = function (s, an) { return s.g === 'v' ? sinhV(s, an) : sinhT(s, an); };
function hopLe(s, o) {   // mọi nước đúng luật, o: chỉ của quân ở ô o
  return sinh(s).filter(function (m) { if (o !== undefined && tu(m) !== o) return false; if (s.dua) return true; var u = di(s, m), ok = !chieu(s, -s.t); lui(s, u); return ok; });
}
var khoa = function (s) { return String.fromCharCode.apply(null, Array.from(s.b, function (x) { return x + 65; })) + s.t + s.c + '.' + s.e; };

/* Kết thúc ván. ls = khóa các thế đã qua kể cả thế hiện tại, ch = từng nước đi có chiếu không (cùng độ dài trừ 1).
   Trả null hoặc { thang: 1, -1 hoặc 0 (hòa), vi: mã lý do } */
function het(s, ls, ch) {
  var t = s.t, i, n = 0, dem = [0, 0];
  if (s.dua) {
    for (i = 0; i < 8; i++) { if (s.b[i] > 0) return { thang: 1, vi: 'toi' }; if (s.b[56 + i] < 0) return { thang: -1, vi: 'toi' }; }
    for (i = 0; i < 64; i++) if (s.b[i]) dem[s.b[i] > 0 ? 0 : 1]++;
    if (!dem[0] || !dem[1]) return { thang: dem[0] ? 1 : -1, vi: 'hetquan' };
    if (!sinh(s).length) return { thang: dem[0] === dem[1] ? 0 : dem[0] > dem[1] ? 1 : -1, vi: 'tac' };
    return null;
  }
  if (!hopLe(s).length) return chieu(s, t) ? { thang: -t, vi: 'chieuhet' } : s.g === 'v' ? { thang: 0, vi: 'hetnuoc' } : { thang: -t, vi: 'hetnuoc' };
  if (ls) {
    var k = ls[ls.length - 1], dau = -1; for (i = ls.length - 1; i >= 0; i--) if (ls[i] === k) { n++; dau = i; if (n === 3) break; }
    if (n === 3) {
      if (s.g === 't' && ch) {   // chiếu mãi thì xử thua bên chiếu
        var A = { '1': true, '-1': true }, ben = t; for (i = dau; i < ls.length - 1; i++) { if (!ch[i]) A[ben] = false; ben = -ben; }
        if (A[1] !== A[-1]) return { thang: A[1] ? -1 : 1, vi: 'chieumai' };
      }
      return { thang: 0, vi: 'laplai' };
    }
  }
  if (s.h >= (s.g === 'v' ? 100 : 120)) return { thang: 0, vi: 'khongan' };
  var nhe = [], manh = false; for (i = 0; i < s.b.length; i++) { var q = Math.abs(s.b[i]); if (!q || q === 6) continue; if (s.g === 'v' ? q === 1 || q > 3 : q !== 3 && q !== 7) { manh = true; break; } nhe.push([q, (i >> 3) + i & 1]); }
  if (!manh && (s.g === 't' || nhe.length < 2 || (nhe.every(function (x) { return x[0] === 3 && x[1] === nhe[0][1]; })))) return { thang: 0, vi: 'thieuquan' };
  return null;
}

/* ---------- Máy chơi hai loại cờ ---------- */
var GIA = { v: [0, 100, 320, 330, 500, 900, 0], t: [0, 100, 400, 200, 900, 450, 0, 200] };
var VT = (function () {   // điểm theo vị trí, nhìn từ bên Trắng hoặc Đỏ
  var v = [null, [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0], [], [], [], [], []], t = [], i, r, c, g;
  for (i = 0; i < 64; i++) { r = i >> 3; c = i & 7; g = Math.min(r, 7 - r) + Math.min(c, 7 - c); v[2][i] = g * 12 - 45; v[3][i] = g * 5 - 15 - (r === 7 ? 8 : 0); v[4][i] = r === 1 ? 12 : r === 7 && (c === 3 || c === 4) ? 6 : 0; v[5][i] = g * 2 - 6 - (r < 6 && r > 1 ? 2 : 0); v[6][i] = r === 7 ? (c === 6 || c === 2 ? 30 : c === 3 || c === 5 ? 0 : 15) : -20 * (7 - r); }
  for (i = 0; i < 8; i++) t.push([]);
  for (i = 0; i < 90; i++) { r = Math.floor(i / 9); c = i % 9; g = 4 - Math.abs(c - 4);
    t[1][i] = r > 6 ? 0 : r > 4 ? (r === 5 ? 10 : 0) : r === 0 ? 20 : 60 + g * 12 + (r < 4 ? 15 : 0); t[2][i] = g * 6 + (r > 1 && r < 7 ? 20 : 0) - (r === 9 ? 15 : 0) - (i === 76 ? 20 : 0); t[3][i] = c === 4 ? 12 : 0; t[4][i] = g * 3 + (r < 6 ? 10 : 0) - (r === 9 && (c === 0 || c === 8) ? 12 : 0); t[5][i] = c === 4 ? 25 : g * 2; t[6][i] = c === 4 && r === 9 ? 10 : r < 9 ? -12 : 0; t[7][i] = r === 8 ? 8 : 0; }
  return { v: v, t: t };
})();
function diem(s) {
  var b = s.b, G = GIA[s.g], V = VT[s.g], n = b.length, tong = 0, manh = 0, i, p, vk = [-1, -1];
  if (s.dua) { for (i = 0; i < 64; i++) { p = b[i]; if (p > 0) tong += 100 + (6 - (i >> 3)) * (6 - (i >> 3)) * 8; else if (p < 0) tong -= 100 + ((i >> 3) - 1) * ((i >> 3) - 1) * 8; } return tong * s.t; }
  for (i = 0; i < n; i++) {
    p = b[i]; if (!p) continue; if (s.g === 'v') { if (p === 6) { vk[0] = i; continue; } if (p === -6) { vk[1] = i; continue; } if (p > 1 || p < -1) manh += G[p > 0 ? p : -p]; }
    if (p > 0) tong += G[p] + V[p][i]; else tong -= G[-p] + V[-p][s.g === 'v' ? i ^ 56 : 89 - i];
  }
  if (s.g === 'v') {
    if (manh > 2600) tong += V[6][vk[0]] - V[6][vk[1] ^ 56];
    else {   // cờ tàn: Vua ra giữa; bên hơn quân dồn Vua kia vào góc
      var g = function (o) { return Math.min(o >> 3, 7 - (o >> 3)) + Math.min(o & 7, 7 - (o & 7)); }, xa = Math.max(Math.abs((vk[0] >> 3) - (vk[1] >> 3)), Math.abs((vk[0] & 7) - (vk[1] & 7)));
      tong += (g(vk[0]) - g(vk[1])) * 6; if (Math.abs(tong) > 300) tong += (tong > 0 ? 1 : -1) * (14 - 2 * xa) * 3 - (tong > 0 ? g(vk[1]) : -g(vk[0])) * 8;
    }
  }
  return tong * s.t;
}
var CHET = 1e5, HETGIO = {};
function tim(s, sau, han, ne) {   // trả [{ m, d }] của các nước gốc, điểm nhìn từ bên đang đi; ne = khóa các thế đã gặp, tránh lặp khi đang hơn
  var nut = 0, giet = [], su = {}, G = GIA[s.g];
  var uu = function (m, ply) { var a = Math.abs(s.b[den(m)]); return a ? 1e6 + a * 0 + G[a] * 10 - G[Math.abs(s.b[tu(m)])] / 10 : phong(m) ? 9e5 + phong(m) : giet[ply] === m ? 8e5 : su[m] || 0; };
  var xep = function (L, ply) { var D = L.map(function (m) { return [uu(m, ply), m]; }); D.sort(function (x, y) { return y[0] - x[0]; }); return D.map(function (x) { return x[1]; }); };
  var thangDua = function () { for (var i = 0; i < 8; i++) if (s.b[i] > 0 || s.b[56 + i] < 0) return true; return false; };
  function yen(al, be, ply) {
    if ((++nut & 1023) === 0 && Date.now() > han) throw HETGIO;
    var d = diem(s); if (d >= be) return d; if (d > al) al = d; if (ply > 40) return d;
    var L = xep(sinh(s, true), 0);
    for (var i = 0; i < L.length; i++) { var u = di(s, L[i]), v; if (chieu(s, -s.t)) { lui(s, u); continue; } v = s.dua && phong(L[i]) ? CHET - ply : -yen(-be, -al, ply + 1); lui(s, u); if (v >= be) return v; if (v > al) al = v; }
    return al;
  }
  function ab(sau, al, be, ply) {
    if ((++nut & 1023) === 0 && Date.now() > han) throw HETGIO;
    if (s.dua && thangDua()) return -CHET + ply;
    var ch = chieu(s, s.t); if (ch && ply < 30) sau++; if (sau <= 0) return yen(al, be, ply);
    if (s.g === 'v' && s.h >= 100) return 0;
    var L = xep(sinh(s), ply), co = 0, hay = -Infinity;
    for (var i = 0; i < L.length; i++) {
      var m = L[i], an = s.b[den(m)], u = di(s, m), v; if (chieu(s, -s.t)) { lui(s, u); continue; }
      co++; if (co === 1) v = -ab(sau - 1, -be, -al, ply + 1); else { v = -ab(sau - 1 - (co > 6 && sau > 2 && !an && !ch ? 1 : 0), -al - 1, -al, ply + 1); if (v > al) v = -ab(sau - 1, -be, -al, ply + 1); }
      lui(s, u); if (v > hay) hay = v; if (v > al) al = v; if (al >= be) { if (!an) { giet[ply] = m; su[m] = (su[m] || 0) + sau * sau; } break; }
    }
    if (!co) return s.dua ? 0 : ch || s.g === 't' ? -CHET + ply : 0;
    return hay;
  }
  var K = hopLe(s).map(function (m) { return { m: m, d: 0 }; }), xong = K, goc = chep(s);
  var ut = {}; if (ne) K.forEach(function (x) { var u = di(s, x.m); ut[x.m] = ne[khoa(s)] || 0; lui(s, u); });
  try {
    for (var D = 1; D <= sau; D++) {
      var moi = [], tot = -Infinity;
      for (var i = 0; i < K.length; i++) {
        var u = di(s, K[i].m), v = s.dua && phong(K[i].m) ? CHET : -ab(D - 1, -Infinity, han === Infinity ? Infinity : -(tot - 60), 1); lui(s, u);
        if (ut[K[i].m] && v > 0) v = Math.min(v, 5 - ut[K[i].m]);
        if (v > tot) tot = v; moi.push({ m: K[i].m, d: v });
      }
      moi.sort(function (a, b) { return b.d - a.d; }); K = moi; xong = moi; if (moi.length && moi[0].d > CHET - 100) break; if (han !== Infinity && Date.now() > han - 200 && D > 2) break;
    }
  } catch (e) { if (e !== HETGIO) throw e; s.b = goc.b; s.t = goc.t; s.c = goc.c; s.e = goc.e; s.h = goc.h; }
  tim.nut = nut; tim.sau = D; return xong;
}
/* Bốn mức: 0 mới học, 1 dễ, 2 vừa, 3 khó (nghĩ tới ms) */
function mayDi(s, muc, ls, ms) {
  s = chep(s); var L = hopLe(s); if (!L.length) return null; var ne = {}; (ls || []).forEach(function (k) { ne[k] = (ne[k] || 0) + 1; });
  if (muc === 0) { var an = L.filter(function (m) { return s.b[den(m)]; }); return an.length && rnd() < 0.3 ? chon(an) : chon(L); }
  var K = muc === 3 ? tim(s, 30, Date.now() + (ms || 1200), ne) : tim(s, muc === 1 ? 1 : 2, Infinity, ne), xoc = [0, 140, 30, 6][muc], hay = null, d = -Infinity;
  if (K[0].d > CHET - 100) return K[0].m;
  K.forEach(function (x) { var v = x.d + rnd() * xoc; if (v > d) { d = v; hay = x.m; } }); return hay;
}
var tenNuoc = function (s, m) { if (s.g === 'v') { var o = function (i) { return String.fromCharCode(97 + (i & 7)) + (8 - (i >> 3)); }; return o(tu(m)) + o(den(m)) + (phong(m) ? CHU.v[phong(m)] : ''); } var q = function (i) { return String.fromCharCode(97 + i % 9) + (10 - Math.floor(i / 9)); }; return q(tu(m)) + q(den(m)); };

/* ---------- Đi săn sao: một quân, vài ngôi sao, vài vật cản. Sao cũng là quân nên chặn đường và làm ngòi cho Pháo ---------- */
function sanDi(g, q, o, dich, can) {   // các ô quân q ở ô o đi được; dich, can: ô → true
  var s = { g: g, b: new Int8Array(g === 'v' ? 64 : 90), t: 1, c: 0, e: -1, h: 0, dua: g === 'v' }; Object.keys(dich).forEach(function (i) { s.b[i] = -1; }); Object.keys(can).forEach(function (i) { s.b[i] = 1; }); s.b[o] = q;
  return sinh(s).filter(function (m) { return tu(m) === o; }).map(den).filter(function (x, i, A) { return A.indexOf(x) === i; });
}
function sanGiai(d) {   // số nước ít nhất để lấy hết sao, kèm đường đi; null nếu không lấy hết được
  var n = d.sao.length, het1 = (1 << n) - 1, Q = [[d.o, d.con === undefined ? het1 : d.con, null]], co = {}, can = {}; d.can.forEach(function (i) { can[i] = true; }); co[Q[0][0] + '.' + Q[0][1]] = 1;
  for (var i = 0; i < Q.length && i < 60000; i++) {
    var x = Q[i], dich = {}; if (!x[1]) { var L = []; while (x[2]) { L.unshift(x[0]); x = x[2]; } return L; }
    d.sao.forEach(function (o, k) { if (x[1] >> k & 1) dich[o] = true; });
    sanDi(d.g, d.q, x[0], dich, can).forEach(function (z) { var k = d.sao.indexOf(z), c = k >= 0 ? x[1] & ~(1 << k) : x[1], kk = z + '.' + c; if (!co[kk]) { co[kk] = 1; Q.push([z, c, x]); } });
  }
  return null;
}
function sanTao(g, q, cap) {   // cap 1..3: số sao và vật cản tăng dần
  var N = g === 'v' ? 64 : 90, ns = [2, 3, 4][cap - 1], nc = [0, 4, 8][cap - 1], hay = null;
  if (g === 't' && q === 3) { ns = Math.min(ns, 3); nc = [0, 1, 2][cap - 1]; }
  if (q === 1) { ns = cap === 1 ? 1 : 2; nc = [0, 1, 2][cap - 1]; }
  if (q === 5 && g === 't') nc += 3;
  var dat = g === 't' && q === 3 ? [47, 51, 63, 67, 71, 83, 87] : null;
  if (g === 't' && q === 3) dat = [47, 51, 63, 67, 71, 83, 87].map(function (x) { return x; }).filter(function (x) { return x < 90; });
  for (var i = 0; i < 400; i++) {
    var L = tron((dat || Array.from({ length: N }, function (_, k) { return k; }))), d = { g: g, q: q, cap: cap };
    if (q === 1) L = tron(L.filter(function (x) { return g === 'v' ? x >> 3 > 0 && x >> 3 < 7 : true; }));
    d.o = q === 1 ? (g === 'v' ? 48 + Math.floor(rnd() * 8) : 54 + 2 * Math.floor(rnd() * 5)) : L.pop(); L = L.filter(function (x) { return x !== d.o; }); d.sao = L.splice(0, ns);
    d.can = (dat ? tron(Array.from({ length: 45 }, function (_, k) { return 45 + k; }).filter(function (x) { return x !== d.o && d.sao.indexOf(x) < 0; })) : L).splice(0, nc);
    var gi = sanGiai(d); if (!gi) continue; d.it = gi.length; if (d.it >= ns + cap - 1 || (dat && d.it >= ns)) return d; if (!hay || d.it > hay.it) hay = d;
  }
  return hay;
}

/* ---------- Caro n × n, k quân thẳng hàng. haiDau: đúng hàng k quân bị chặn cả hai đầu thì chưa thắng ---------- */
var caroNho = {};
function caroHang(n, k) {   // mọi đoạn k ô thẳng hàng, kèm ô liền trước, liền sau; và các đoạn đi qua từng ô
  var kk = n + '.' + k; if (caroNho[kk]) return caroNho[kk]; var H = [], Q = []; for (var i = 0; i < n * n; i++) Q.push([]);
  [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(function (d) { for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { var a = r + d[0] * (k - 1), b = c + d[1] * (k - 1); if (a >= n || b >= n || b < 0) continue; var o = []; for (var j = 0; j < k; j++) o.push((r + d[0] * j) * n + c + d[1] * j); var t = function (x, y) { return x >= 0 && x < n && y >= 0 && y < n ? x * n + y : -1; }, h = { o: o, tr: t(r - d[0], c - d[1]), sa: t(a + d[0], b + d[1]) }; o.forEach(function (x) { Q[x].push(H.length); }); H.push(h); } });
  return caroNho[kk] = { H: H, Q: Q };
}
var caroChan = function (b, h, ai) { return h.tr >= 0 && h.sa >= 0 && b[h.tr] === -ai && b[h.sa] === -ai; };
function caroThang(v, o) {   // sau khi đặt ở ô o, trả các ô thắng hoặc null
  var ai = v.b[o], T = caroHang(v.n, v.k); for (var i = 0; i < T.Q[o].length; i++) { var h = T.H[T.Q[o][i]]; if (h.o.every(function (x) { return v.b[x] === ai; }) && !(v.haiDau && caroChan(v.b, h, ai))) return h.o; } return null;
}
function caroDiemO(v, o, ai, W) {   // giá trị của ô o nếu bên ai đặt vào, W[số quân đã có]
  var T = caroHang(v.n, v.k), d = 0; for (var i = 0; i < T.Q[o].length; i++) { var h = T.H[T.Q[o][i]], c = 0, ok = true; for (var j = 0; j < v.k; j++) { var x = v.b[h.o[j]]; if (x === ai) c++; else if (x) { ok = false; break; } } if (ok && !(v.haiDau && caroChan(v.b, h, ai))) d += W[c]; } return d;
}
var caroGan = function (v, xa) { var L = [], n = v.n; for (var o = 0; o < n * n; o++) { if (v.b[o]) continue; var r = Math.floor(o / n), c = o % n, g = false; for (var a = Math.max(0, r - xa); a <= Math.min(n - 1, r + xa) && !g; a++) for (var b = Math.max(0, c - xa); b <= Math.min(n - 1, c + xa); b++) if (v.b[a * n + b]) { g = true; break; } if (g) L.push(o); } if (!L.length && v.b.every(function (x) { return !x; })) L.push(Math.floor(n / 2) * n + Math.floor(n / 2)); return L; };
function caroMay(v0, muc, ms) {
  var v = { n: v0.n, k: v0.k, haiDau: v0.haiDau, b: Array.from(v0.b), t: v0.t }, ai = v.t, trong = []; v.b.forEach(function (x, i) { if (!x) trong.push(i); }); if (!trong.length) return -1;
  var W = []; for (var i = 0; i < v.k; i++) W.push(Math.pow(12, i)); var thu = function (o, a) { v.b[o] = a; var w = caroThang(v, o); v.b[o] = 0; return !!w; };
  var L = v.n === 3 ? trong : caroGan(v, 2); if (!L.length) L = trong;
  if (muc === 0) { L = v.n === 3 ? trong : caroGan(v, 1); return chon(L.length ? L : trong); }
  var an = trong.filter(function (o) { return thu(o, ai); }); if (an.length) return chon(an);
  var do1 = trong.filter(function (o) { return thu(o, -ai); }); if (do1.length && (muc > 1 || rnd() < 0.6)) return chon(do1);
  if (v.n === 3) {
    if (muc === 1) return chon(trong);
    if (muc === 2 && rnd() < 0.35) return chon(trong);
    var mm = function (t, sau) { var hay = -9, co = false; for (var o = 0; o < 9; o++) { if (v.b[o]) continue; co = true; v.b[o] = t; var d = caroThang(v, o) ? 9 - sau : -mm(-t, sau + 1); v.b[o] = 0; if (d > hay) hay = d; } return co ? hay : 0; };
    var D = trong.map(function (o) { v.b[o] = ai; var d = -mm(-ai, 1); v.b[o] = 0; return [d, o]; }), tot = Math.max.apply(0, D.map(function (x) { return x[0]; })); return chon(D.filter(function (x) { return x[0] === tot; }))[1];
  }
  var cham = function (o, a, thuW) { return caroDiemO(v, o, a, W) * 1.05 + caroDiemO(v, o, -a, thuW || W); };
  if (muc < 3) { var K = L.map(function (o) { return [cham(o, ai) * (1 + rnd() * (muc === 1 ? 2.5 : 0.25)) + rnd(), o]; }).sort(function (a, b) { return b[0] - a[0]; }); return K[0][1]; }
  /* Mức khó: nhìn trước nhiều nước, chỉ xét các ô đáng đi nhất */
  var han = Date.now() + (ms || 1200), T = caroHang(v.n, v.k), nut = 0;
  var tong = function (a) { var d = 0; for (var i = 0; i < T.H.length; i++) { var h = T.H[i], x = 0, y = 0; for (var j = 0; j < v.k; j++) { var q = v.b[h.o[j]]; if (q === a) x++; else if (q) y++; } if (x && !y && !(v.haiDau && caroChan(v.b, h, a))) d += W[x]; else if (y && !x && !(v.haiDau && caroChan(v.b, h, -a))) d -= W[y] * 1.1; } return d; };
  var tot1 = function (a, so) { return caroGan(v, 2).map(function (o) { return [cham(o, a), o]; }).sort(function (p, q) { return q[0] - p[0]; }).slice(0, so).map(function (x) { return x[1]; }); };
  function sauDo(a, sau, al, be) {
    if (Date.now() > han) throw HETGIO; nut++; if (!sau) return tong(a); var C = tot1(a, 9); if (!C.length) return 0;
    var dich = [], i; for (i = 0; i < v.b.length; i++) if (!v.b[i]) { if (thu(i, a)) return 1e9 + sau; if (thu(i, -a)) dich.push(i); }
    if (dich.length > 1 && !v.haiDau) { return -1e9 - sau + 2; } if (dich.length) C = dich;
    for (i = 0; i < C.length; i++) { v.b[C[i]] = a; var d; try { d = -sauDo(-a, sau - 1, -be, -al); } finally { v.b[C[i]] = 0; } if (d > al) al = d; if (al >= be) break; } return al;
  }
  /* Thắng bằng chuỗi nước ép: mỗi nước tạo thế còn thiếu đúng một quân, đối phương buộc phải chặn */
  var thieu = function (a, o) {   // các ô mà bên a đặt vào là thắng, chỉ xét quanh ô o vừa đặt
    var E = []; T.Q[o].forEach(function (q) { var h = T.H[q], c = 0, tr = -1; for (var j = 0; j < v.k; j++) { var x = v.b[h.o[j]]; if (x === a) c++; else if (!x) tr = h.o[j]; } if (c === v.k - 1 && tr >= 0 && E.indexOf(tr) < 0 && thu(tr, a)) E.push(tr); }); return E;
  };
  function ep(a, sau) {
    if (Date.now() > han) throw HETGIO; var co = {}, i, j;
    for (i = 0; i < T.H.length; i++) { var h = T.H[i], c = 0, tr = []; for (j = 0; j < v.k; j++) { var x = v.b[h.o[j]]; if (x === a) c++; else if (x) { c = -9; break; } else tr.push(h.o[j]); } if (c === v.k - 2) tr.forEach(function (o) { co[o] = 1; }); }
    var C = Object.keys(co).map(Number);
    for (i = 0; i < C.length; i++) {
      var o = C[i], ok = false; v.b[o] = a;
      try { var E = thieu(a, o); if (E.length > 1) ok = true; else if (E.length === 1 && sau > 1 && !thu(E[0], -a)) { v.b[E[0]] = -a; try { ok = !thieu(-a, E[0]).length && ep(a, sau - 1) >= 0; } finally { v.b[E[0]] = 0; } } } finally { v.b[o] = 0; }
      if (ok) return o;
    }
    return -1;
  }
  var R = tot1(ai, 12), hay = R[0];
  try {
    if (do1.length) return do1[0]; var w = ep(ai, 7); if (w >= 0) return w;
    if (ep(-ai, 5) >= 0) { var an2 = tot1(ai, 24).filter(function (o) { v.b[o] = ai; try { return thieu(ai, o).length || ep(-ai, 5) < 0; } finally { v.b[o] = 0; } }); if (an2.length) { R = an2.slice(0, 12); hay = R[0]; } }
  } catch (e) { if (e !== HETGIO) throw e; }
  try { for (var s = 1; s <= 8; s++) { var al = -Infinity, m = -1, X = []; for (i = 0; i < R.length; i++) { v.b[R[i]] = ai; var d; try { d = -sauDo(-ai, s, -Infinity, -al); } finally { v.b[R[i]] = 0; } X.push([d, R[i]]); if (d > al) { al = d; m = R[i]; } } hay = m; X.sort(function (p, q) { return q[0] - p[0]; }); R = X.map(function (x) { return x[1]; }); if (Math.abs(al) > 5e8) break; } } catch (e) { if (e !== HETGIO) throw e; }
  return hay;
}

/* ---------- Sudoku 4, 6, 9 ---------- */
var sdNho = {};
function sdNhom(n) {   // các hàng, cột, khối và các ô cùng nhóm với từng ô
  if (sdNho[n]) return sdNho[n]; var R = n === 9 ? 3 : 2, C = n === 6 ? 3 : n === 9 ? 3 : 2, N = [], i, j; for (i = 0; i < 3 * n; i++) N.push([]);
  for (i = 0; i < n * n; i++) { var r = Math.floor(i / n), c = i % n; N[r].push(i); N[n + c].push(i); N[2 * n + Math.floor(r / R) * (n / C) + Math.floor(c / C)].push(i); }
  var K = []; for (i = 0; i < n * n; i++) { var s = {}; N.forEach(function (A) { if (A.indexOf(i) >= 0) A.forEach(function (x) { if (x !== i) s[x] = 1; }); }); K.push(Object.keys(s).map(Number)); }
  return sdNho[n] = { N: N, K: K, R: R, C: C, n: n };
}
var dem1 = function (x) { var n = 0; while (x) { x &= x - 1; n++; } return n; }, so1 = function (x) { return 31 - Math.clz32(x); };
function sdUng(b, n) { var G = sdNhom(n), full = (1 << n + 1) - 2; return b.map(function (x, i) { if (x) return 0; var u = full; G.K[i].forEach(function (k) { u &= ~(1 << b[k]); }); return u; }); }
function sdGiai(b, n, max) {   // đếm số lời giải tới max, giữ lời giải đầu
  b = b.slice(); var G = sdNhom(n), so = 0, lg = null;
  (function thu() {
    var U = sdUng(b, n), hay = -1, it = 99; for (var i = 0; i < b.length; i++) if (!b[i]) { var d = dem1(U[i]); if (d < it) { it = d; hay = i; } }
    if (hay < 0) { so++; if (!lg) lg = b.slice(); return; } if (!it) return;
    var L = []; for (var x = 1; x <= n; x++) if (U[hay] >> x & 1) L.push(x);
    tron(L).forEach(function (x) { if (so < max) { b[hay] = x; thu(); b[hay] = 0; } });
  })();
  return { so: so, giai: lg };
}
/* Bước tiếp theo suy ra được bằng logic. kho = cho dùng cả cách loại trừ sâu hơn */
function sdBuoc(b, n, kho, U0) {
  var G = sdNhom(n), U = U0 || sdUng(b, n), i, k, x, lan = 0, ds = [];
  var don = function () {
    for (k = G.N.length - 1; k >= 0; k--) for (x = 1; x <= n; x++) { var c = G.N[k].filter(function (o) { return U[o] >> x & 1; }); if (c.length === 1) return { o: c[0], so: x, kieu: k >= 2 * n ? 'khoi' : k >= n ? 'cot' : 'hang', nhom: G.N[k], loai: ds }; }
    for (i = 0; i < b.length; i++) if (!b[i] && dem1(U[i]) === 1) return { o: i, so: so1(U[i]), kieu: 'o', nhom: G.K[i], loai: ds };
    return null;
  };
  while (lan++ < 60) {
    var r = don(); if (r || !kho) return r; var doi = false, bo = function (o, m) { if (U[o] & m) { U[o] &= ~m; doi = true; } };
    for (k = 2 * n; k < 3 * n && !doi; k++) for (x = 1; x <= n && !doi; x++) for (var h = 0; h < 2 * n && !doi; h++) {   // trong khối, số x chỉ nằm trên một hàng hoặc cột, và ngược lại
      var ch = G.N[k].filter(function (o) { return G.N[h].indexOf(o) >= 0; }); if (ch.length < 2) continue; var kh = G.N[k].filter(function (o) { return ch.indexOf(o) < 0; }), hg = G.N[h].filter(function (o) { return ch.indexOf(o) < 0; }), m = 1 << x, co = function (L) { return L.some(function (o) { return U[o] & m; }); };
      if (!co(ch)) continue; if (!co(kh) && co(hg)) { hg.forEach(function (o) { bo(o, m); }); ds.push('khoi'); } else if (!co(hg) && co(kh)) { kh.forEach(function (o) { bo(o, m); }); ds.push('khoi'); }
    }
    for (k = 0; k < G.N.length && !doi; k++) { var A = G.N[k].filter(function (o) { return !b[o] && dem1(U[o]) === 2; }); for (i = 0; i < A.length && !doi; i++) for (var j = i + 1; j < A.length && !doi; j++) if (U[A[i]] === U[A[j]]) { G.N[k].forEach(function (o) { if (o !== A[i] && o !== A[j]) bo(o, U[A[i]]); }); if (doi) ds.push('cap'); } }
    if (!doi) return null;
  }
  return null;
}
function sdDo(b, n) {   // 1: chỉ cần nhìn từng khối, hàng, cột; 2: phải loại trừ sâu; 0: cần thử sai
  b = b.slice(); var muc = 1; while (b.indexOf(0) >= 0) { var r = sdBuoc(b, n, false) || (muc = 2, sdBuoc(b, n, true)); if (!r) return 0; b[r.o] = r.so; } return muc;
}
function sdTao(n, cap) {   // cap 1 dễ, 2 vừa, 3 khó. Đề nào cũng chỉ có một lời giải và giải được bằng suy luận
  var can = { 4: [8, 6, 5], 6: [22, 16, 12], 9: [40, 32, 27] }[n][cap - 1], hay = null;
  for (var lan = 0; lan < (cap === 3 && n === 9 ? 40 : 4); lan++) {
    var g = sdGiai(Array(n * n).fill(0), n, 1).giai, b = g.slice(), con = n * n;
    tron(b.map(function (_, i) { return i; })).forEach(function (i) { if (con <= can) return; var x = b[i]; b[i] = 0; if (sdGiai(b, n, 2).so > 1 || (cap < 3 && !sdDo(b, n)) || (cap < 3 && sdDo(b, n) > 1)) b[i] = x; else con--; });
    var d = sdDo(b, n), o = { n: n, cap: cap, de: b, giai: g, con: con, do_: d }; if (!d) continue;
    if (cap < 3 || n < 9) { if (!hay || con < hay.con) hay = o; if (con <= can) return o; } else { if (d === 2) return o; if (!hay) hay = o; }
  }
  return hay || sdTao(n, Math.max(1, cap - 1));
}

/* ---------- Đố quy luật ----------
   Câu: { k: kiểu, day: dãy, hoi: [các ô phải điền], dung: [đáp án theo hoi], chon: [các nút], doan: đoạn lặp, vi: lời giải thích }
   Kiểu: thieu (ô trống ở giữa), tiep (xếp tiếp), doi (làm lại bằng hình khác: nhiều cách đúng), doan (chỉ ra đoạn lặp), tang (tháp cao dần), so (dãy số) */
var QUYD = { AB: [0, 1], AAB: [0, 0, 1], ABB: [0, 1, 1], AABB: [0, 0, 1, 1], ABC: [0, 1, 2], ABAC: [0, 1, 0, 2], ABBC: [0, 1, 1, 2], AABC: [0, 0, 1, 2], ABCC: [0, 1, 2, 2] };
var QUYC = [0, { thieu: ['AB'], tiep: ['AB'] }, { thieu: ['AAB', 'ABB'], tiep: ['AAB', 'ABB'] }, { thieu: ['AABB', 'ABC'], tiep: ['AABB', 'ABC'], doi: ['AB', 'ABB', 'AAB'] }, { tiep: ['ABAC', 'ABBC', 'AABC', 'ABCC'], doan: ['AAB', 'ABB', 'ABC', 'AABB', 'ABAC'], doi: ['AABB', 'ABC'] }, { tang: 1, so: 1 }];
function quyTao(cap, cu) {
  var C = QUYC[cap], K = Object.keys(C).filter(function (x) { return x !== cu; }), k = chon(K); if (cap === 5) return quySoTao(k);
  var H = tron([0, 1, 2, 3, 4, 5]), d = QUYD[chon(C[k])], n = d.length, so = Math.max.apply(null, d) + 1, it = function (i) { return H[d[i % n]]; }, day = [], hoi = [], i, dai, mo;
  if (k === 'doi') { for (i = 0; i < n * 2; i++) { day.push(it(i)); hoi.push(i); } return { k: k, day: day, hoi: hoi, doan: day.slice(0, n), chon: H.slice(so, so * 2) }; }   // hình của dãy dưới không có ở dãy trên
  if (k === 'doan') { dai = Math.max(8, n * 2 + 1); for (i = 0; i < dai; i++) day.push(it(i)); return { k: k, day: day, hoi: [-1], dung: [day.slice(0, n)], doan: day.slice(0, n), chon: tron([day.slice(0, n - 1), day.slice(0, n), day.slice(0, n + 1)]) }; }
  mo = k === 'thieu' ? 1 : cap === 1 ? 1 : cap === 2 ? 2 : n; dai = k === 'thieu' ? Math.max(6, n * 2 + 1) : n * 2 + mo + (cap === 1 ? 1 : 0); for (i = 0; i < dai; i++) day.push(it(i));
  if (k === 'thieu') hoi = [n + Math.floor(rnd() * (dai - n - 1))]; else for (i = dai - mo; i < dai; i++) hoi.push(i);   // đoạn đầu luôn còn đủ để con thấy quy luật
  var L = H.slice(0, so); if (cap > 1) L.push(H[so]); return { k: k, day: day, hoi: hoi, dung: hoi.map(function (x) { return day[x]; }), doan: day.slice(0, n), chon: tron(L) };
}
function quyDung(q, dat, x) {   // dat: các ô đã điền. Kiểu doi: cùng vai trong dãy trên thì cùng hình, khác vai thì khác hình
  if (q.k === 'doi') { var i = dat.length; return dat.every(function (y, j) { return (q.day[j] === q.day[i]) === (y === x); }); }
  var d = q.dung[dat.length]; return Array.isArray(d) ? d.join() === x.join() : d === x;
}
function quySoTao(k) {
  var a = 1 + Math.floor(rnd() * 9), b = 2 + Math.floor(rnd() * 4), kieu = chon(['cong', 'cong', 'tru', 'tang', 'xen']), vi, day = [], i, n = 6, dung, L;
  if (k === 'tang') { n = 4; b = rnd() < 0.6 ? 1 : 2; a = 1 + Math.floor(rnd() * (9 - 3 * b)); var xuong = rnd() < 0.3; for (i = 0; i < n; i++) day.push(a + b * (xuong ? n - 1 - i : i)); vi = 'Mỗi tháp ' + (xuong ? 'bớt ' : 'thêm ') + b + ' tầng.'; }
  else if (kieu === 'cong') { for (i = 0; i < n; i++) day.push(a + b * i); vi = 'Mỗi số hơn số trước ' + b + '.'; } else if (kieu === 'tru') { a = 6 * b + a; for (i = 0; i < n; i++) day.push(a - b * i); vi = 'Mỗi số kém số trước ' + b + '.'; }
  else if (kieu === 'tang') { for (i = 0; i < n; i++) { day.push(a); a += i + 1; } vi = 'Lần đầu thêm 1, rồi thêm 2, thêm 3, cứ thế tăng dần.'; } else { for (i = 0; i < n; i++) { day.push(a); a += i % 2 ? 1 : b; } vi = 'Thêm ' + b + ' rồi thêm 1, lặp lại.'; }
  dung = day[n - 1]; L = [dung]; tron([-2, -1, 1, 2, 3]).forEach(function (x) { if (L.length < (k === 'tang' ? 3 : 4) && dung + x > 0 && (k !== 'tang' || dung + x < 10)) L.push(dung + x); }); return { k: k, day: day, hoi: [n - 1], dung: [dung], chon: tron(L), vi: vi };
}
/* ---------- Ô ăn quan ----------
   Vòng 12 ô: 0..4 là năm ô dân của bên 1 (dưới, trái sang phải), 5 ô quan phải, 6..10 ô dân của bên -1 (trên, phải sang trái), 11 ô quan trái.
   d = số dân ở từng ô, q = ô quan còn quan hay không, an = [bên 1, bên -1] đã ăn (quan tính 10). non = được ăn quan non (ô quan dưới 5 dân) */
var OQ = { quan: 10 };
function oqMoi(non) { return { d: [5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5, 0], q: { 5: 1, 11: 1 }, an: [0, 0], t: 1, non: non ? 1 : 0, kho: 0 }; }
var oqChep = function (s) { return { d: s.d.slice(), q: { 5: s.q[5], 11: s.q[11] }, an: s.an.slice(), t: s.t, non: s.non, kho: s.kho }; };
var oqLaQuan = function (i) { return i === 5 || i === 11; }, oqCo = function (s, i) { return s.d[i] > 0 || !!s.q[i]; }, oqBen = function (t) { return t > 0 ? [0, 1, 2, 3, 4] : [6, 7, 8, 9, 10]; };
function oqHet(s) { return (!oqCo(s, 5) && !oqCo(s, 11)) || s.kho >= 60; }   // kho: số lượt liền không ăn được quân, để ván không kéo dài mãi
function oqDi(s, o, h, ghi) {   // o ô bốc, h = 1 hoặc -1 theo vòng. ghi(kiểu, ô) được gọi sau từng thao tác để vẽ
  var b = s.t > 0 ? 0 : 1, tay = s.d[o], i = o, lan = 0, an = 0, ke = function (x) { return (x + h + 12) % 12; }, bao = ghi || function () {}; s.d[o] = 0; bao('boc', o, tay);
  while (true) {
    while (tay) { i = ke(i); s.d[i]++; tay--; bao('rai', i, tay); }
    var n = ke(i); if (oqLaQuan(n) && oqCo(s, n)) break;
    if (oqCo(s, n)) { if (++lan > 80) break; tay = s.d[n]; s.d[n] = 0; i = n; bao('boc', n, tay); continue; }
    while (!oqCo(s, n)) { var m = ke(n); if (!oqCo(s, m)) break; if (s.q[m] && s.d[m] < 5 && !s.non) { bao('non', m, 0); break; } var x = s.d[m] + (s.q[m] ? OQ.quan : 0); an += x; s.an[b] += x; s.d[m] = 0; if (s.q[m]) s.q[m] = 0; bao('an', m, x); n = ke(m); }
    break;
  }
  s.kho = an ? 0 : s.kho + 1; s.t = -s.t;
  if (oqHet(s)) { oqThu(s); bao('het', -1, 0); }
  else { var L = oqBen(s.t); if (L.every(function (x) { return !s.d[x]; })) { s.an[s.t > 0 ? 0 : 1] -= 5; L.forEach(function (x) { s.d[x] = 1; }); bao('gieo', -1, 0); } }
  return an;
}
function oqThu(s) { [1, -1].forEach(function (t) { oqBen(t).forEach(function (x) { s.an[t > 0 ? 0 : 1] += s.d[x]; s.d[x] = 0; }); }); if (s.kho >= 60) [5, 11].forEach(function (x) { var k = s.d[x] + (s.q[x] ? OQ.quan : 0); s.an[0] += k / 2; s.an[1] += k / 2; s.d[x] = 0; s.q[x] = 0; }); s.xong = 1; }
function oqNuoc(s) { var L = []; if (s.xong) return L; oqBen(s.t).forEach(function (o) { if (s.d[o]) L.push([o, 1], [o, -1]); }); return L; }
function oqMay(s, muc, ms) {
  var L = tron(oqNuoc(s)); if (!L.length) return null; if (muc === 0) return L[0]; var han = Date.now() + (ms || 900), hay = L[0];
  var gia = function (x) { return (x.an[0] - x.an[1]) * x.t; };
  function ab(x, sau, al, be) { if (x.xong) return gia(x) * 100; if (Date.now() > han) throw HETGIO; if (!sau) return gia(x); var K = oqNuoc(x).map(function (m) { var y = oqChep(x); oqDi(y, m[0], m[1]); return [-gia(y), y]; }); K.sort(function (p, q) { return q[0] - p[0]; }); for (var i = 0; i < K.length; i++) { var d = -ab(K[i][1], sau - 1, -be, -al); if (d > al) al = d; if (al >= be) break; } return al; }
  try { for (var D = 1; D <= [0, 1, 2, 12][muc]; D++) { var al = -Infinity, m = null; for (var i = 0; i < L.length; i++) { var y = oqChep(s); oqDi(y, L[i][0], L[i][1]); var d = -ab(y, D - 1, -Infinity, -al); if (muc === 1) d += rnd() * 6; if (d > al) { al = d; m = L[i]; } } hay = m || hay; L.sort(function (p, q) { return p === hay ? -1 : q === hay ? 1 : 0; }); } } catch (e) { if (e !== HETGIO) throw e; }
  return hay;
}

/* ---------- Tháp Hà Nội: v = vị trí từng đĩa (0 nhỏ nhất) trên cọc 0..2, đích là cọc 2 ---------- */
function thapGoi(v) {   // nước tốt nhất [từ, đến] từ thế bất kỳ và số nước ít nhất còn lại
  var d = 2, n = 0, m = null; for (var i = v.length - 1; i >= 0; i--) if (v[i] !== d) { n += Math.pow(2, i); m = [v[i], d]; d = 3 - v[i] - d; } return { nuoc: m, con: n };
}

/* ---------- Đoán mật mã ---------- */
function maCham(ma, thu) {   // [đúng chỗ, đúng màu sai chỗ, kết quả từng ô: 2 đúng chỗ, 1 sai chỗ, 0 không có]
  var o = thu.map(function (x, i) { return x === ma[i] ? 2 : 0; }), con = {}; ma.forEach(function (x, i) { if (o[i] !== 2) con[x] = (con[x] || 0) + 1; }); thu.forEach(function (x, i) { if (o[i] !== 2 && con[x]) { con[x]--; o[i] = 1; } });
  return [o.filter(function (x) { return x === 2; }).length, o.filter(function (x) { return x === 1; }).length, o];
}
function maDs(dai, mau, lap) { var L = [[]]; for (var i = 0; i < dai; i++) { var M = []; L.forEach(function (x) { for (var c = 0; c < mau; c++) if (lap || x.indexOf(c) < 0) M.push(x.concat(c)); }); L = M; } return L; }
function maCon(k, lan) { return maDs(k.dai, k.mau, k.lap).filter(function (x) { return lan.every(function (l) { var a = maCham(x, l.thu); return k.ro ? a[2].join() === l.o.join() : a[0] === l.dung && a[1] === l.lech; }); }); }

var LOGIC = { docFen: docFen, raFen: raFen, DAU: DAU, chep: chep, tu: tu, den: den, phong: phong, nuoc: nuoc, hopLe: hopLe, sinh: sinh, di: di, lui: lui, chieu: chieu, vuaO: vuaO, khoa: khoa, het: het, mayDi: mayDi, tim: tim, tenNuoc: tenNuoc,
  sanDi: sanDi, sanGiai: sanGiai, sanTao: sanTao, caroThang: caroThang, caroMay: caroMay, sdNhom: sdNhom, sdGiai: sdGiai, sdBuoc: sdBuoc, sdDo: sdDo, sdTao: sdTao, sdUng: sdUng, quyTao: quyTao, quyDung: quyDung, oqMoi: oqMoi, oqChep: oqChep, oqDi: oqDi, oqNuoc: oqNuoc, oqMay: oqMay, oqHet: oqHet, thapGoi: thapGoi, maCham: maCham, maDs: maDs, maCon: maCon, tron: tron, chon: chon };
if (typeof module !== 'undefined' && module.exports) module.exports = LOGIC; else root.LOGIC = LOGIC;
})(typeof window !== 'undefined' ? window : this);
