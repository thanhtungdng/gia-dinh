/* Đề của mục Bài tập bảng trắng. File này không đụng tới giao diện hay số liệu gia đình.
   Mọi đề sinh bằng quy tắc từ một hạt giống, nên hai máy ra cùng một đề và đáp án luôn tính được.
   BAITAP.de(loai, bac, hat, cd) trả về { noi, de, kho, dap, goi, can, kt }: câu nói với con, hình vẽ lên bảng, miếng để cạnh đề,
   đáp án, cách gợi ý, số miếng cần lấy, dữ liệu để kiểm tra. cd = { cap: mỗi hình có mấy miếng (0: không giới hạn), ko: các hình nhà không có } */
(function (root) {
'use strict';
var HINH = [['Gà con', '🐥', 'vat'], ['Cừu', '🐑', 'vat'], ['Nhím', '🦔', 'vat'], ['Cá', '🐟', 'vat'], ['Xe cảnh sát', '🚓', 'xe'], ['Xe cứu hỏa', '🚒', 'xe'], ['Xe cứu thương', '🚑', 'xe'],
  ['Cà rốt', '🥕', 'rau'], ['Bông cải', '🥦', 'rau'], ['Dưa hấu', '🍉', 'rau'], ['Khoai chiên', '🍟', 'an'], ['Pizza', '🍕', 'an'], ['Bánh nhỏ', '🧁', 'an'], ['Hotdog', '🌭', 'an']];
var NHOM = { vat: ['Con vật', '🐾'], xe: ['Xe cộ', '🛞'], rau: ['Rau củ, trái cây', '🌱'], an: ['Bánh, đồ ăn nhanh', '🍽️'] };
var TEN = {}; HINH.forEach(function (h) { TEN[h[1]] = h[0]; });
var ten = function (e) { return TEN[e].toLowerCase(); }, hoa = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

/* ---------- Số ngẫu nhiên có hạt giống ---------- */
function may(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = (h + 0x6D2B79F5) | 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function bo(r, cd) {   // các cách chọn dùng chung
  var ko = cd.ko || [], R = {
    n: function (a, b) { return a + Math.floor(r() * (b - a + 1)); },
    chon: function (L) { return L[Math.floor(r() * L.length)]; },
    tron: function (L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; },
    hinh: function (n, nhom, tru) {   // lấy hình nhà đang có trước, thiếu mới lấy hình phải vẽ
      var L = R.tron(HINH.filter(function (h) { return (!nhom || h[2] === nhom) && (tru || []).indexOf(h[1]) < 0; }).map(function (h) { return h[1]; })), c = function (e) { return ko.indexOf(e) >= 0 ? 1 : 0; };
      return L.map(function (e, i) { return [c(e), i, e]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, n).map(function (x) { return x[2]; });
    }
  }; return R;
}

/* ---------- Mảnh vẽ. Bảng luôn nền trắng để giống bảng thật và in được ---------- */
var TRONG = '<i class="w-btr"></i>';
var so = function (n) { return '<b class="w-bso">' + n + '</b>'; };
var m = function (x) { return x === null || x === undefined ? TRONG : typeof x === 'number' ? so(x) : HINHM.test(x) ? x : '<span class="w-be">' + x + '</span>'; }, HINHM = /^</;
var luoi = function (H, cls) { return '<div class="w-bl ' + (cls || '') + '" style="--n:' + H[0].length + '">' + H.map(function (h) { return h.map(function (x) { return '<div>' + (x === '' ? '' : m(x)) + '</div>'; }).join(''); }).join('') + '</div>'; };
var hang = function (L, cls) { return '<div class="w-bh ' + (cls || '') + '">' + L.map(m).join('') + '</div>'; };
var khung = function (L) { return '<div class="w-bk">' + L.map(m).join('') + '</div>'; };
var dau = function (s) { return '<b class="w-bd">' + s + '</b>'; };
var dongs = function (L) { return '<div class="w-bds">' + L.join('') + '</div>'; };
var MAU = [['đỏ', '#e23d3d'], ['xanh dương', '#2b7bd0'], ['vàng', '#f2b51d'], ['xanh lá', '#35a055']], DANG = [['hình tròn', '<circle cx="20" cy="20" r="14"/>'], ['hình vuông', '<rect x="7" y="7" width="26" height="26" rx="2"/>'], ['hình tam giác', '<path d="M20 5l16 28H4z"/>'], ['ngôi sao', '<path d="M20 4l4.900 10.700 11.600 1.300-8.700 7.900 2.400 11.500L20 29.600 9.800 35.400l2.400-11.500L3.500 16l11.600-1.300z"/>']];
var dang = function (d, c) { return '<svg class="w-bs" viewBox="0 0 40 40" role="img" aria-label="' + DANG[d][0] + (c === null ? '' : ' ' + MAU[c][0]) + '"><g fill="' + (c === null ? 'none' : MAU[c][1]) + '" stroke="' + (c === null ? '#14261f' : 'none') + '" stroke-width="2">' + DANG[d][1] + '</g></svg>'; };
var cham = function (n) { var s = ''; for (var i = 0; i < n; i++) s += '<i class="w-bc"></i>'; return '<div class="w-bk">' + s + '</div>'; };
var lap = function (x, n) { var L = []; while (n-- > 0) L.push(x); return L; };

var G = {};   // G[loai](R, bac) trả về đề, hoặc null nếu lượt sinh này không đạt thì sinh lại

/* ---------- Tư duy logic ---------- */
function sudoDem(b, n, khoi) {   // đếm số cách điền, dừng ở 2
  var i = b.indexOf(0), d = 0; if (i < 0) return 1; var r = Math.floor(i / n), c = i % n;
  for (var x = 1; x <= n && d < 2; x++) {
    var ok = true; for (var k = 0; k < n * n && ok; k++) { var a = Math.floor(k / n), e = k % n; if (b[k] === x && (a === r || e === c || (khoi && (a >> 1) === (r >> 1) && (e >> 1) === (c >> 1)))) ok = false; }
    if (ok) { b[i] = x; d += sudoDem(b, n, khoi); b[i] = 0; }
  } return d;
}
G.sudo = function (R, bac) {
  var n = bac === 1 ? 3 : 4, tr = [3, 4, 6, 8][bac - 1], H = R.hinh(n), hg = n === 3 ? R.tron([0, 1, 2]) : R.chon([[0, 1], [1, 0]]).concat(R.chon([[2, 3], [3, 2]])), ct = n === 3 ? R.tron([0, 1, 2]) : R.chon([[0, 1], [1, 0]]).concat(R.chon([[2, 3], [3, 2]]));
  var goc = n === 3 ? [1, 2, 3, 2, 3, 1, 3, 1, 2] : [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1], giai = [];
  hg.forEach(function (a) { ct.forEach(function (b) { giai.push(goc[a * n + b]); }); });
  var de = giai.slice(); R.tron(giai.map(function (_, i) { return i; })).some(function (i) { var x = de[i]; de[i] = 0; if (sudoDem(de.slice(), n, n === 4) !== 1) de[i] = x; return de.filter(function (y) { return !y; }).length === tr; });
  if (de.filter(function (y) { return !y; }).length !== tr) return null;
  var ve = function (b, dap) { var L = []; for (var i = 0; i < n; i++) L.push(b.slice(i * n, i * n + n).map(function (x) { return x ? H[x - 1] : null; })); return luoi(L, n === 4 ? 'w-k2' : ''); };
  return { noi: 'Mỗi hàng ngang, mỗi hàng dọc' + (n === 4 ? ', mỗi ô vuông đậm' : '') + ' phải có đủ ' + n + ' bạn, không bạn nào có mặt hai lần. Con tìm chỗ cho các bạn còn lại nhé.', de: ve(de), kho: R.tron(giai.filter(function (_, i) { return !de[i]; })).map(function (x) { return H[x - 1]; }), dap: ve(giai),
    goi: 'Chỉ vào hàng còn thiếu ít bạn nhất rồi hỏi: “Hàng này có ai rồi? Còn thiếu ai?”', kt: { n: n, de: de, giai: giai } };
};
function quyDien(L) {   // mọi cách điền theo chu kỳ 1 đến 3; dùng để chắc chỉ có một đáp án
  var K = {}; [1, 2, 3].forEach(function (p) {
    var c = []; for (var i = 0; i < L.length; i++) if (L[i] !== null) { if (c[i % p] !== undefined && c[i % p] !== L[i]) return; c[i % p] = L[i]; }
    var v = L.map(function (x, i) { return c[i % p]; }); K[v.indexOf(undefined) >= 0 ? '?' : v.join()] = 1;
  }); return Object.keys(K);
}
G.quy = function (R, bac) {
  var H = R.hinh(4), A = H[0], B = H[1], C = H[2], mau = bac === 1 ? [A, B] : bac === 2 ? R.chon([[A, A, B], [A, B, B]]) : bac === 3 ? [A, B, C] : R.chon([[A, B], [A, A, B], [A, B, B], [A, B, C]]), n = bac === 1 ? 6 : mau.length === 2 ? 7 : 8, day = [];
  for (var i = 0; i < n; i++) day.push(mau[i % mau.length]);
  var o = bac < 4 ? [n - 2, n - 1].slice(bac === 1 ? 1 : 0) : R.tron([1, 2, 3, 4, 5].slice(0, n - 2)).slice(0, 2).sort(), de = day.map(function (x, i) { return o.indexOf(i) >= 0 ? null : x; }), K = quyDien(de);
  if (K.length !== 1 || K[0] !== day.join()) return null;
  return { noi: bac < 4 ? 'Con đọc to tên từng bạn từ trái sang phải. Tiếp theo là ai?' : 'Đoàn tàu này có bạn bị rơi mất ở giữa. Con tìm xem là ai?', de: hang(de, 'w-dai'), kho: R.tron(o.map(function (i) { return day[i]; }).concat(bac === 3 ? H[3] : [bac === 1 ? A === day[n - 1] ? B : A : C])), dap: hang(day, 'w-dai'),
    goi: 'Đọc theo nhịp: “' + mau.map(ten).join(', ') + '; ' + mau.map(ten).join(', ') + '…” rồi dừng lại cho con đọc tiếp.', kt: { de: de, day: day } };
};
G.thay = function (R, bac) {
  var k = bac === 1 ? 2 : 3, H = R.hinh(k), V = R.tron(bac === 1 ? [1, 2, 3] : bac === 4 ? [1, 2, 3] : [1, 2, 3, 4, 5]).slice(0, k), kh = '<div class="w-bh">' + H.map(function (h, i) { return '<span class="w-bn">' + m(h) + dau('=') + so(V[i]) + '</span>'; }).join('') + '</div>', val = function (e) { return V[H.indexOf(e)]; };
  if (bac === 4) {
    var L = []; while (L.length < 3) { var a = R.chon(H), b = R.chon(H); if (!L.some(function (x) { return x.join() === [a, b].join() || x.join() === [b, a].join(); })) L.push([a, b]); }
    var ve = function (d) { return kh + dongs(L.map(function (x) { return '<div class="w-bh">' + m(x[0]) + dau('+') + m(x[1]) + dau('=') + (d ? so(val(x[0]) + val(x[1])) : TRONG) + '</div>'; })); };
    return { noi: 'Mỗi bạn mang một số bí mật. Con đổi hình thành số rồi cộng lại nhé.', de: ve(), kho: R.tron(L.map(function (x) { return val(x[0]) + val(x[1]); })), dap: ve(1), goi: 'Đặt số bên dưới từng hình trước, sau đó mới cộng. Có thể xòe ngón tay theo từng số.', kt: { L: L.map(function (x) { return [val(x[0]), val(x[1])]; }) } };
  }
  var hg = 2, c = bac === 1 ? 2 : 3, T = R.tron(H.concat(lap(0, hg * c - k).map(function () { return R.chon(H); }))), nguoc = T.map(function (_, i) { return bac === 3 && i % 2 === 1; }), cat = function (L) { return [L.slice(0, c), L.slice(c)]; };
  var de = cat(T.map(function (e, i) { return nguoc[i] ? val(e) : e; })), dap = T.map(function (e, i) { return nguoc[i] ? e : val(e); });
  return { noi: bac === 3 ? 'Bảng bên phải đổi ngược lại: hình thành số, số thành hình.' : 'Mỗi bạn có một số riêng. Con thay từng bạn bằng số của bạn đó vào bảng trống.', de: kh + '<div class="w-bh w-dau2">' + luoi(de) + dau('→') + luoi(cat(lap(null, hg * c))) + '</div>', kho: R.tron(dap), dap: luoi(cat(dap)),
    goi: 'Chỉ vào ô đầu tiên: “Đây là ai? Nhìn lên trên, bạn ấy là số mấy?”', kt: { V: V } };
};
G.khac = function (R, bac) {
  if (bac === 3) {
    var n = R.n(2, 4), sai = R.n(0, 3), k = n + R.chon(n > 2 ? [-1, 1] : [1]), H4 = R.hinh(4), K = H4.map(function (h, i) { return lap(h, i === sai ? k : n); });
    return { noi: 'Ba khung có gì đó giống nhau, một khung thì khác. Khung nào khác? Vì sao?', de: '<div class="w-b2">' + K.map(khung).join('') + '</div>', kho: [], dap: '<p>Khung có ' + ten(H4[sai]) + ': ' + k + ' miếng, ba khung kia đều ' + n + '.</p>', goi: 'Con nhìn loại hình trước cũng bình thường. Hỏi thêm: “Mỗi khung có mấy bạn?”', kt: { K: K.map(function (x) { return x.length; }), sai: sai } };
  }
  var NH = Object.keys(NHOM), g = bac === 2 ? R.tron(['rau', 'an']) : R.tron(NH), so1 = bac === 1 ? 3 : bac === 2 ? 3 : 4, chinh = g[0], la = [];
  if (bac === 1 && ((g[0] === 'rau' && g[1] === 'an') || (g[0] === 'an' && g[1] === 'rau'))) return null;
  var A = R.hinh(so1, chinh); if (bac === 4) { if (HINH.filter(function (h) { return h[2] === chinh; }).length < 4) A = A.concat(A[0]).slice(0, 4); la = [R.hinh(1, g[1])[0], R.hinh(1, g[2])[0]]; } else la = R.hinh(1, g[1]);
  var L = R.tron(A.concat(la));
  return { noi: bac === 4 ? 'Có hai bạn đi lạc vào nhóm này. Con tìm hai bạn đó và nói vì sao.' : 'Bạn nào không cùng nhóm? Con nói vì sao nhé.', de: hang(L, 'w-dai'), kho: [], dap: '<p>' + la.map(function (x) { return hoa(ten(x)); }).join(' và ') + '. Các bạn còn lại là ' + NHOM[chinh][0].toLowerCase() + '.</p>',
    goi: 'Con chọn khác đáp án mà nêu được lý do hợp lý, như “khác màu”, thì vẫn tính là đúng.', kt: { la: la.length } };
};
function hoanVi(L) { return L.length < 2 ? [L] : L.reduce(function (o, x, i) { return o.concat(hoanVi(L.filter(function (_, j) { return j !== i; })).map(function (y) { return [x].concat(y); })); }, []); }
function doanDung(c, v) { var a = v.indexOf(c[1]); return c[0] === 'o' ? a === c[2] : c[0] === 'k' ? a !== c[2] : c[0] === 't' ? a < v.indexOf(c[2]) : Math.abs(a - v.indexOf(c[2])) === 1; }
var doanGiai = function (C, H) { return hoanVi(H).filter(function (v) { return C.every(function (c) { return doanDung(c, v); }); }); };
G.doan = function (R, bac) {
  var k = bac === 1 ? 2 : 3, H = R.hinh(k), v = R.tron(H), T = [], C = [], can = [1, 2, 3, 2][bac - 1];
  H.forEach(function (a) { for (var i = 0; i < k; i++) { if (v[i] === a) { if (bac === 2) T.push(['o', a, i]); } else T.push(['k', a, i]); } if (bac === 4) H.forEach(function (b) { if (a !== b) { if (v.indexOf(a) < v.indexOf(b)) T.push(['t', a, b]); if (a < b && Math.abs(v.indexOf(a) - v.indexOf(b)) === 1) T.push(['c', a, b]); } }); });
  C = R.tron(T).slice(0, can); if (doanGiai(C, H).length !== 1 || C.some(function (c) { return doanGiai(C.filter(function (d) { return d !== c; }), H).length === 1; })) return null;
  if (bac === 2 && C.filter(function (c) { return c[0] === 'o'; }).length !== 1) return null; if (bac === 4 && !C.some(function (c) { return c[0] === 't' || c[0] === 'c'; })) return null;
  var cau = function (c) { var a = hoa(ten(c[1])); return c[0] === 'o' ? a + ' ở nhà số ' + (c[2] + 1) : c[0] === 'k' ? a + ' không ở nhà số ' + (c[2] + 1) : c[0] === 't' ? a + ' ở bên trái ' + ten(c[2]) : a + ' ở sát cạnh ' + ten(c[2]); };
  var ve = function (L) { return '<div class="w-bnh">' + L.map(function (x, i) { return '<span><svg class="w-mai" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M50 2L98 33H2z" fill="#fff" stroke="#14261f" stroke-width="2"/></svg><span class="w-nha">' + m(x) + '</span>' + so(i + 1) + '</span>'; }).join('') + '</div>'; };
  return { noi: 'Mỗi nhà một bạn. Con nghe manh mối rồi đưa từng bạn về đúng nhà: ' + C.map(cau).join('. ') + '.', de: ve(lap(null, k)) + '<ul class="w-bm">' + C.map(function (c) { return '<li>' + m(c[1]) + (c[0] === 'o' ? '→ nhà ' + (c[2] + 1) : c[0] === 'k' ? '<s>nhà ' + (c[2] + 1) + '</s>' : c[0] === 't' ? '← bên trái ' + m(c[2]) : '↔ sát cạnh ' + m(c[2])) + '</li>'; }).join('') + '</ul>', kho: R.tron(H), dap: ve(v),
    goi: 'Cho con đặt thử, rồi đọc lại từng manh mối và hỏi: “Như vậy có đúng lời bạn nói không?”', kt: { C: C, H: H, v: v }, dem: 'kho' };
};
G.bang = function (R, bac) {
  var h = bac < 3 ? 2 : 3, c = bac === 1 ? 2 : 3, tr = [1, 2, 3, 5][bac - 1], D = R.tron([0, 1, 2, 3]).slice(0, h), M = R.tron([0, 1, 2, 3]).slice(0, c), o = R.tron(lap(0, h * c).map(function (_, i) { return i; })).slice(0, tr);
  var ve = function (d) { return luoi([['']].map(function (x) { return x.concat(M.map(function (k) { return '<i class="w-bmau" style="background:' + MAU[k][1] + '" role="img" aria-label="màu ' + MAU[k][0] + '"></i>'; })); }).concat(D.map(function (x, i) { return [dang(x, null)].concat(M.map(function (k, j) { return d || o.indexOf(i * c + j) < 0 ? dang(x, k) : null; })); })), 'w-dau1'); };
  return { noi: 'Nhìn đầu hàng để biết hình, nhìn đầu cột để biết màu. Ô trống phải vẽ hình gì, màu gì?', de: ve(), kho: [], dap: ve(1), goi: 'Đặt một ngón tay ở đầu hàng, một ngón ở đầu cột, cho hai ngón đi lại gặp nhau.', kt: { tr: o.length } };
};
G.nho = function (R, bac) {
  var n = bac + 2, H = R.hinh(n), mat = R.tron(H).slice(0, bac === 4 ? 2 : 1);
  return { noi: 'Con nhìn thật kỹ rồi nhắm mắt lại nhé. Mở mắt ra xem ' + (mat.length > 1 ? 'hai bạn nào' : 'bạn nào') + ' đã trốn mất?', de: khung(H), kho: [], dap: '<p>Lúc con nhắm mắt, cất đi: <b>' + mat.map(ten).join(' và ') + '</b>. Làm lại hai, ba lượt, mỗi lượt cất bạn khác.</p>', goi: 'Trước khi nhắm mắt, cùng con đọc tên từng bạn một lượt. Con quên thì tả: “Bạn đó màu gì, dùng làm gì”.', kt: { n: n } };
};
G.nguoc = function (R, bac) {
  var the = function (L) { return hang(L, 'w-dai'); }, day = function (A, n) { var L; do { L = lap(0, n).map(function () { return R.chon(A); }); } while (A.some(function (x) { return L.indexOf(x) < 0; }) || /(.+),\1,\1/.test(L.join())); return L; };
  if (bac === 1) { var L1 = day(['☀️', '🌙'], 6); return { noi: 'Trò nói ngược. Thấy mặt trời thì nói “đêm”, thấy mặt trăng thì nói “ngày”. Con sẵn sàng chưa?', de: the(L1), kho: [], dap: '<p>' + L1.map(function (x) { return x === '🌙' ? 'ngày' : 'đêm'; }).join(', ') + '.</p>', goi: 'Chỉ từng hình thật chậm. Con nói nhầm thì cười và chỉ lại, đừng tính lỗi.', kt: { L: L1 }, ve: 1 }; }
  var H = R.hinh(3), V = R.tron(['vỗ tay', 'giậm chân', 'xoa bụng', 'giơ tay cao']), n = bac === 2 ? 2 : bac === 3 ? 3 : 2, A = H.slice(0, n), viec = V.slice(0, 2).concat('đứng im'), L = day(A, bac === 4 ? 4 : 6), luat = function (dao) { return '<div class="w-bh">' + A.map(function (a, i) { return '<span class="w-bn">' + m(a) + dau('=') + '<small>' + viec[dao ? 1 - i : i] + '</small></span>'; }).join('') + '</div>'; }, M = bac === 4 ? day(A, 4) : null;
  var doc = function (X, dao) { return X.map(function (x) { var i = A.indexOf(x); return viec[dao ? 1 - i : i]; }).join(', '); };
  return { noi: bac === 4 ? 'Hàng trên làm theo luật thứ nhất. Xuống hàng dưới thì đổi luật, con nhớ nhé.' : 'Thấy bạn nào thì làm đúng động tác của bạn đó, lần lượt từ trái sang phải.', de: luat() + the(L) + (M ? luat(1) + the(M) : ''), kho: [], dap: '<p>' + hoa(doc(L)) + '.' + (M ? '<br>' + hoa(doc(M, 1)) + '.' : '') + '</p>', goi: 'Tập luật với từng hình trước. Quen rồi mới đi hết cả hàng, sau đó thử nhanh hơn.', kt: { L: L } };
};
G.chia = function (R, bac) {
  var D = R.tron([0, 1, 2, 3]).slice(0, 2), M = R.tron([0, 1, 2, 3]).slice(0, 2), L = [], i, nha = function (a, b) { return '<div class="w-bnh w-to">' + [a, b].map(function (x) { return '<span><svg class="w-mai" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M50 2L98 33H2z" fill="#fff" stroke="#14261f" stroke-width="2"/></svg><span class="w-nha">' + x + '</span></span>'; }).join('') + '</div>'; };
  for (i = 0; i < (bac === 3 ? 8 : 6); i++) L.push([D[i % 2], M[(i >> 1) % 2], bac > 2 && (i >> 2) % 2]); L = R.tron(L); var ve = function (x) { return '<span class="w-bcm' + (x[2] ? ' w-to' : '') + '">' + dang(x[0], x[1]) + '</span>'; }, theo = function (k, v) { return L.filter(function (x) { return x[k] === v; }); };
  if (bac === 4) { var k = R.n(0, 2), v = [D, M, [0, 1]][k]; return { noi: 'Ba mẹ đã chia xong rồi. Con đoán xem ba mẹ chia theo luật nào?', de: nha(theo(k, v[0]).map(ve).join(''), theo(k, v[1]).map(ve).join('')), kho: [], dap: '<p>Chia theo ' + ['hình dạng', 'màu sắc', 'cỡ to và nhỏ'][k] + '.</p>', goi: 'Hỏi: “Tất cả các bạn ở nhà này giống nhau chỗ nào?”', kt: { k: k, a: theo(k, v[0]).length, b: theo(k, v[1]).length } }; }
  var T = ['theo màu sắc', 'theo hình dạng', 'theo cỡ to và nhỏ'].slice(0, bac);
  return { noi: bac === 1 ? 'Con chia các hình vào hai nhà, mỗi nhà một màu.' : 'Con chia vào hai nhà theo màu. Xong rồi gom lại, chia lần nữa theo hình dạng' + (bac === 3 ? ', rồi theo cỡ to nhỏ' : '') + '.', de: '<div class="w-bh">' + L.map(ve).join('') + '</div>' + nha('', ''), kho: [], dap: '<p>Chia đúng khi: ' + T.join('; sau đó ') + '.</p>', goi: 'Lúc đổi luật, nói rõ: “Bây giờ mình chơi trò hình dạng, không chơi trò màu nữa”.', kt: {} };
};
var hop = function (c) { return '<svg class="w-bs" viewBox="0 0 40 40" role="img" aria-label="hộp ' + MAU[c][0] + '"><rect x="5" y="8" width="30" height="26" rx="3" fill="' + MAU[c][1] + '" stroke="#14261f" stroke-width="2"/><path d="M5 17h30" stroke="#14261f" stroke-width="2"/></svg>'; }, tenHop = function (c) { return 'hộp ' + MAU[c][0]; };
var canVe = function (a, b, ngang) {   // cân: bên trái nặng hơn, hoặc thăng bằng. Dùng hộp màu để con phải nhìn cân, không đoán theo vật ngoài đời
  var g = ngang ? 0 : -9, y1 = 40 - g, y2 = 40 + g, bat = function (x, y, L) { var w = L.length > 2 ? 14 : L.length > 1 ? 17 : 22; return '<path d="M' + (x - 26) + ' ' + y + 'h52q-4 12-26 12t-26-12z" fill="#e6efee" stroke="#14261f" stroke-width="2"/>' + L.map(function (c, i) { return '<rect x="' + (x + (i - L.length / 2) * (w + 1)) + '" y="' + (y - w) + '" width="' + w + '" height="' + (w - 1) + '" rx="2" fill="' + MAU[c][1] + '" stroke="#14261f" stroke-width="1.500"/>'; }).join(''); };
  return '<svg class="w-bcan" viewBox="0 0 180 84" role="img" aria-label="' + (ngang ? 'Cân thăng bằng' : tenHop(a[0]) + ' nặng hơn ' + tenHop(b[0])) + '"><path d="M90 48L78 80h24z" fill="#8aa8a4"/><path d="M40 ' + (y1 + 8) + 'L140 ' + (y2 + 8) + '" stroke="#14261f" stroke-width="4" stroke-linecap="round"/>' + bat(38, y1, a) + bat(142, y2, b) + '</svg>';
};
G.can = function (R, bac) {
  var H = R.tron([0, 1, 2, 3]), A = H[0], B = H[1], C = H[2], k = R.n(2, 3);
  var lat = function (a, b) { var s = canVe([a], [b]); return R.n(0, 1) ? s.replace('class="w-bcan"', 'class="w-bcan w-lat"') : s; };   // lật ngang để bên nặng không luôn nằm bên trái
  if (bac === 1) return { noi: 'Bên nào chìm xuống là bên nặng hơn. Hộp nào nặng hơn? Hộp nào nhẹ hơn?', de: lat(A, B), kho: [], dap: '<p>Nặng hơn: ' + tenHop(A) + '. Nhẹ hơn: ' + tenHop(B) + '.</p>', goi: 'Cho con cầm hai vật thật nặng nhẹ khác nhau, một tay một vật, rồi nhìn lại hình.', kt: {} };
  if (bac === 4) return { noi: 'Một ' + tenHop(A) + ' nặng bằng ' + k + ' ' + tenHop(B) + '. Vậy hai ' + tenHop(A) + ' nặng bằng mấy ' + tenHop(B) + '?', de: canVe([A], lap(B, k), 1) + '<div class="w-bh">' + hop(A) + hop(A) + dau('=') + TRONG + hop(B) + '</div>', kho: R.tron([2 * k, 2 * k - 1, k]).filter(function (x, i, L) { return L.indexOf(x) === i; }), dap: '<p>Bằng ' + 2 * k + ' ' + tenHop(B) + '.</p>', goi: 'Đổi từng hộp một: vẽ ' + k + ' ' + tenHop(B) + ' dưới mỗi ' + tenHop(A) + ' rồi đếm tất cả.', kt: { k: k } };
  var hai = R.tron([lat(A, B), lat(B, C)]);
  return { noi: 'Trên hình không ai cân ' + tenHop(A) + ' với ' + tenHop(C) + '. ' + (bac === 2 ? 'Con đoán xem hộp nào nặng nhất?' : 'Con xếp ba hộp từ nặng nhất tới nhẹ nhất nhé.'), de: '<div class="w-b2">' + hai.join('') + '</div>' + (bac === 3 ? hang([null, null, null]) : ''), kho: bac === 3 ? R.tron([A, B, C]).map(hop) : [], dap: bac === 2 ? '<p>Nặng nhất: ' + tenHop(A) + '. Nhẹ nhất: ' + tenHop(C) + '.</p>' : hang([A, B, C].map(hop)), goi: 'Tìm hộp có mặt ở cả hai cái cân: ' + tenHop(B) + '. So hộp đó với từng hộp còn lại.', kt: {} };
};

/* ---------- Số lượng ---------- */
G.sosanh = function (R, bac) {
  var mx = [4, 5, 6, 9][bac - 1], H = R.hinh(3), L = [], thu = 0; while (L.length < 3 && thu++ < 60) { var a = R.n(1, mx), b = R.n(1, mx), d = Math.abs(a - b); if (bac === 1 ? d < 2 : L.length === 2 ? d !== 0 : d === 0 || d > 2) continue; if (!L.some(function (x) { return x.join() === [a, b].join(); })) L.push([a, b]); }
  if (L.length < 3) return null; L = R.tron(L); var ds = function (x) { return x[0] > x[1] ? '&gt;' : x[0] < x[1] ? '&lt;' : '='; };
  var ve = function (d) { return dongs(L.map(function (x, i) { var k = function (n) { return '<span class="w-bss">' + (bac === 4 ? cham(n) : khung(lap(H[i], n))) + (d ? so(n) : TRONG) + '</span>'; }; return '<div class="w-bh w-ss">' + k(x[0]) + (d ? dau(ds(x)) : TRONG) + k(x[1]) + '</div>'; })); };
  return { noi: 'Con đếm mỗi bên rồi đặt số ở dưới. Cá sấu thích ăn nhiều, miệng cá sấu há về bên nào?', de: ve(), kho: R.tron(L.reduce(function (o, x) { return o.concat(x); }, [])).concat(L.map(function (x) { return dau(ds(x)); })), dap: ve(1), goi: 'Nối từng miếng bên này với một miếng bên kia. Bên nào còn dư là nhiều hơn.' + (bac > 1 ? ' Không bên nào dư thì hai bên bằng nhau.' : ''), kt: { L: L } };
};
G.dem = function (R, bac) {
  var n = [3, 5, 6, 8][bac - 1], K = R.tron([n, n + R.chon([-1, 1]), R.chon([n, n + 1]), n - 1]), H = R.hinh(6), kh = K.map(function (k) { return lap(0, k).map(function () { return R.chon(H); }); });
  return { noi: 'Khung nào có đúng ' + n + ' bạn? Con khoanh tròn các khung đó.', de: '<div class="w-bh">' + dau('Tìm') + so(n) + '</div>' + dongs(kh.map(khung)), kho: [], dap: '<p>Khung ' + K.map(function (k, i) { return k === n ? i + 1 : 0; }).filter(Boolean).join(' và ') + ' (đếm từ trên xuống).</p>', goi: 'Mỗi lần đếm chỉ chạm một miếng. Đếm xong hỏi lại: “Vậy có tất cả mấy bạn?”', kt: { n: n, K: K } };
};
G.cong = function (R, bac) {
  var mx = [3, 5, 5, 10][bac - 1], H = R.hinh(3), L = [], thu = 0;
  while (L.length < 3 && thu++ < 200) { var t = R.n(2, mx), a = R.n(1, t - 1), k = bac === 1 ? '+' : bac === 3 ? '?' : L.length === 1 ? '-' : '+', x = k === '-' ? [t, a, k, t - a] : [a, t - a, k, t]; if ((bac === 4 && t < 6) || L.some(function (y) { return y.join() === x.join(); })) continue; L.push(x); }
  if (L.length < 3) return null;
  var nh = function (i, n, bot) { return bac === 4 ? so(n) : '<span class="w-bk">' + lap(H[i], n).map(function (e, j) { return j >= n - (bot || 0) ? '<span class="w-bot">' + m(e) + '</span>' : m(e); }).join('') + '</span>'; };
  var ve = function (d) { return dongs(L.map(function (x, i) { var kq = d ? so(x[2] === '?' ? x[1] : x[3]) : TRONG; return '<div class="w-bh">' + (x[2] === '-' ? (bac === 4 ? so(x[0]) + dau('−') + so(x[1]) : nh(i, x[0], x[1])) + dau('=') + kq : x[2] === '?' ? nh(i, x[0]) + dau('+') + kq + dau('=') + so(x[3]) : nh(i, x[0]) + dau('+') + nh(i, x[1]) + dau('=') + kq) + '</div>'; })); };
  return { noi: bac === 1 ? 'Thêm vào thì được mấy? Con đếm rồi đặt số.' : bac === 3 ? 'Phải thêm mấy bạn nữa mới đủ số ở cuối?' : bac === 2 ? 'Có dòng thêm vào, có dòng bị gạch bớt đi. Còn lại mấy bạn?' : 'Con tính từng dòng. Có thể lấy nam châm ra xếp để đếm.', de: ve(), kho: R.tron(L.map(function (x) { return x[2] === '?' ? x[1] : x[3]; })), dap: ve(1), goi: bac === 3 ? 'Đếm tiếp từ số đang có, mỗi lần xòe thêm một ngón tay cho tới khi đủ.' : 'Cho con dùng miếng thật để thêm vào, bớt ra, đừng yêu cầu nhẩm ngay.', kt: { L: L } };
};
var XEP = { 1: [[20, 20]], 2: [[11, 29], [29, 11]], 3: [[9, 31], [20, 20], [31, 9]], 4: [[11, 11], [29, 11], [11, 29], [29, 29]], 5: [[9, 9], [31, 9], [20, 20], [9, 31], [31, 31]], 6: [[11, 8], [29, 8], [11, 20], [29, 20], [11, 32], [29, 32]] };
var xuc = function (n) { return '<svg class="w-bxuc" viewBox="0 0 40 40" role="img" aria-label="' + n + ' chấm"><rect x="1" y="1" width="38" height="38" rx="6" fill="#fff" stroke="#14261f" stroke-width="1.500"/>' + XEP[n].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.500" fill="#14261f"/>'; }).join('') + '</svg>'; };
G.nhanh = function (R, bac) {
  var K = bac < 4 ? R.tron([1, 2, 3, 4, 5].slice(bac === 1 ? 0 : 1, bac + 2)).slice(0, bac + 1) : [[2, 3], [3, 3], [4, 2], [5, 1], [4, 3], [5, 2]].map(function (x) { return R.tron(x); }), T; if (bac === 4) K = R.tron(K).slice(0, 3); T = K.map(function (x) { return bac === 4 ? x[0] + x[1] : x; });
  return { noi: bac === 4 ? 'Nhìn hai nhóm chấm thật nhanh. Tất cả có mấy chấm?' : 'Ba mẹ mở ra rồi che lại ngay. Con thấy mấy chấm, không cần đếm từng chấm nhé.', de: '<div class="w-bh w-bnhan">' + K.map(function (x) { return bac === 4 ? '<span>' + xuc(x[0]) + xuc(x[1]) + '</span>' : xuc(x); }).join('') + '</div>', kho: [], dap: '<p>Từ trái sang phải: ' + T.join(', ') + '.</p>', goi: 'Lấy tờ giấy che, mở khoảng hai giây. Hỏi thêm: “Con nhìn thế nào mà biết?”', kt: { T: T } };
};
G.tach = function (R, bac) {
  var n = [3, 4, 5, R.n(6, 7)][bac - 1], H = R.hinh(1)[0], L = R.tron(lap(0, n - 1).map(function (_, i) { return i + 1; })).slice(0, bac === 1 ? 2 : 3), ve = function (d) { return '<div class="w-bh">' + dau('Tất cả có') + so(n) + '</div>' + dongs(L.map(function (a) { return '<div class="w-bh">' + khung(lap(H, a)) + dau('+') + '<span class="w-bkin">' + (d ? so(n - a) : '?') + '</span></div>'; })); };
  return { noi: 'Có tất cả ' + n + ' ' + ten(H) + '. Một số đang trốn trong hộp. Con đoán xem trong hộp có mấy?', de: ve(), kho: R.tron(L.map(function (a) { return n - a; })), dap: ve(1), goi: 'Chơi thật: bày ' + n + ' miếng, con nhắm mắt, ba mẹ úp tay che bớt vài miếng.', kt: { n: n, L: L } };
};
G.so = function (R, bac) {
  var n = bac === 1 ? 5 : 6, b = bac === 4 ? 2 : 1, a = bac === 1 ? 1 : bac === 4 ? R.n(1, 2) : R.n(1, 5), L = lap(0, n).map(function (_, i) { return a + i * b; }); if (bac === 3) L.reverse();
  var o = R.tron(L.map(function (_, i) { return i; }).slice(bac === 4 ? 2 : 1, bac === 4 ? n : n - 1)).slice(0, bac === 1 ? 1 : 2), ve = function (d) { return hang(L.map(function (x, i) { return d || o.indexOf(i) < 0 ? x : null; }), 'w-dai'); };
  return { noi: ['Con đọc to các số. Số nào trốn mất rồi?', 'Các số đang xếp hàng. Con tìm hai số còn thiếu.', 'Tên lửa sắp bay, con đếm ngược và tìm số còn thiếu.', 'Bạn ếch mỗi lần nhảy qua một số. Bạn ấy nhảy tới số nào?'][bac - 1], de: ve(), kho: R.tron(o.map(function (i) { return L[i]; }).concat(bac === 4 ? L[1] + 1 : [])), dap: ve(1), goi: bac === 4 ? 'Viết đủ 1 đến 12 ở dưới rồi vẽ từng bước nhảy.' : 'Con chỉ tay và đọc lại từ đầu, tới ô trống thì dừng một nhịp.', kt: { L: L } };
};

/* ---------- Không gian ---------- */
var HUONG = [['↑', -1, 0], ['↓', 1, 0], ['←', 0, -1], ['→', 0, 1]];
G.duong = function (R, bac) {
  var h = bac === 1 ? 3 : 4, c = [3, 4, 5, 5][bac - 1], dai = [3, 4, 7, 0][bac - 1], P = [[0, 0]], M = [], i, H = R.hinh(3, '', ['🐥']), o = function (a, b) { return a * c + b; };
  if (bac === 4) {   // con tự tìm đường, tránh hai ô chặn
    var ch = [], di = {}, dich = o(h - 1, c - 1), q = [[o(0, 0), []]], ra = null; while (ch.length < 4) { i = R.n(1, h * c - 2); if (ch.indexOf(i) < 0) ch.push(i); } di[0] = 1;
    while (q.length && !ra) { var x = q.shift(); if (x[0] === dich) { ra = x[1]; break; } HUONG.forEach(function (d) { var a = Math.floor(x[0] / c) + d[1], b = x[0] % c + d[2]; if (a < 0 || b < 0 || a >= h || b >= c || di[o(a, b)] || ch.indexOf(o(a, b)) >= 0) return; di[o(a, b)] = 1; q.push([o(a, b), x[1].concat(d[0])]); }); }
    if (!ra) return null; var L4 = []; for (i = 0; i < h; i++) L4.push(lap(0, c).map(function (_, j) { var k = o(i, j); return k === 0 ? '🐥' : k === dich ? H[0] : ch.indexOf(k) >= 0 ? '<i class="w-bch"></i>' : ''; }));
    return { noi: 'Con chỉ đường cho gà tới chỗ ' + ten(H[0]) + ', không đi vào ô đen. Đi được bước nào thì vẽ mũi tên bước đó.', de: luoi(L4), kho: [], dap: '<p>Một cách ngắn nhất: <b class="w-bmt">' + ra.join(' ') + '</b>. Con đi đường khác mà tới nơi vẫn đúng.</p>', goi: 'Cho con dùng ngón tay đi thử trước, sau đó mới vẽ mũi tên.', kt: { ra: ra, ch: ch, c: c, h: h } };
  }
  while (M.length < dai) { var p = P[P.length - 1], N = HUONG.filter(function (d) { var a = p[0] + d[1], b = p[1] + d[2]; return a >= 0 && b >= 0 && a < h && b < c && !P.some(function (y) { return y[0] === a && y[1] === b; }); }); if (!N.length) return null; var d = R.chon(N); M.push(d[0]); P.push([p[0] + d[1], p[1] + d[2]]); }
  var e = P[P.length - 1]; if (e[0] + e[1] < 2) return null; var tr = R.tron(lap(0, h * c).map(function (_, i) { return i; }).filter(function (i) { return !P.some(function (y) { return o(y[0], y[1]) === i; }); })).slice(0, 2); if (tr.length < 2) return null;
  var L = []; for (i = 0; i < h; i++) L.push(lap(0, c).map(function (_, j) { var k = o(i, j); return k === 0 ? '🐥' : k === o(e[0], e[1]) ? H[0] : k === tr[0] ? H[1] : k === tr[1] ? H[2] : ''; }));
  return { noi: 'Gà con đi theo mũi tên, mỗi mũi tên một ô. Gà sẽ gặp ai?', de: luoi(L) + '<div class="w-bh w-bmt">' + M.map(function (x) { return '<b>' + x + '</b>'; }).join('') + '</div>', kho: [], dap: '<p>Gà gặp ' + ten(H[0]) + '.</p>', goi: 'Cho con cầm con gà đi từng ô. Đi xong mũi tên nào thì gạch mũi tên đó.', kt: { M: M, e: e } };
};
G.luoi = function (R, bac) {
  var n = bac === 3 ? 4 : bac === 4 ? 4 : 3, c = bac === 4 ? 3 : n, d = [3, 5, 6, 5][bac - 1], M = R.tron([0, 1, 2, 3]).slice(0, bac === 1 ? 2 : 3), o = R.tron(lap(0, n * c).map(function (_, i) { return i; })).slice(0, d), T = lap(null, n * c); o.forEach(function (i, k) { T[i] = M[k % M.length]; });
  var ve = function (t, nguoc) { var L = []; for (var i = 0; i < n; i++) { var h = t.slice(i * c, i * c + c); if (nguoc) h.reverse(); L.push(h.map(function (x) { return x === null ? '' : '<i class="w-bo" style="background:' + MAU[x][1] + '"></i>'; })); } return luoi(L, 'w-nho'); }, tr = lap(null, n * c);
  return { noi: bac === 4 ? 'Đường ở giữa là tấm gương. Con tô bên phải sao cho giống hình trong gương.' : 'Con xếp bảng bên phải giống hệt bảng bên trái.', de: '<div class="w-bh w-dau2' + (bac === 4 ? ' w-guong' : '') + '">' + ve(T) + ve(tr) + '</div>', kho: [], dap: ve(T, bac === 4), goi: bac === 4 ? 'Ô nằm sát gương thì hình của nó cũng nằm sát gương. Có gương thật thì cho con soi thử.' : 'Làm từng hàng, từ trên xuống. Che các hàng bên dưới lại nếu con bị rối.', kt: { d: d } };
};

/* ---------- Chữ, lời nói ---------- */
G.chu = function (R, bac) {
  var B = [[['A', 'B', 'O'], ['B', 'C', 'H'], ['O', 'T', 'M'], ['C', 'X', 'I']], [['A', 'Ă', 'Â'], ['Ă', 'A', 'Â'], ['Â', 'A', 'Ă'], ['E', 'Ê', 'A']], [['D', 'Đ', 'B'], ['Ô', 'O', 'Ơ'], ['Ư', 'U', 'Ô'], ['b', 'd', 'p'], ['Ơ', 'Ô', 'O']], [['A', 'a', 'o', 'e'], ['B', 'b', 'd', 'p'], ['Đ', 'đ', 'd', 'b'], ['Ê', 'ê', 'e', 'a'], ['Ư', 'ư', 'u', 'n']]][bac - 1];
  var L = R.tron(B).slice(0, bac < 3 ? 2 : 3).map(function (x) { var dung = bac === 4 ? x[1] : x[0], nh = bac === 4 ? x.slice(2) : x.slice(1), n = R.n(2, 4); return { c: x[0], d: dung, L: R.tron(lap(dung, n).concat(lap(0, 6 - n).map(function () { return R.chon(nh); }))) }; });
  var ve = function (d) { return dongs(L.map(function (x) { return '<div class="w-bh w-bchu"><b class="w-do">' + x.c + '</b>' + x.L.map(function (y) { return '<span' + (d && y === x.d ? ' class="w-kh"' : '') + '>' + y + '</span>'; }).join('') + '</div>'; })); };
  return { noi: bac === 4 ? 'Chữ in hoa màu đỏ có bạn chữ thường của nó. Con khoanh các bạn đó.' : 'Con tìm các chữ giống chữ màu đỏ rồi khoanh tròn.', de: ve(), kho: [], dap: ve(1), goi: 'Vừa tìm vừa đọc âm của chữ. Với chữ có dấu, hỏi: “Trên đầu bạn này đội mũ gì?”', kt: { L: L } };
};
G.loai = function (R, bac) {
  var NH = R.tron(Object.keys(NHOM)); if (bac < 3) NH = R.tron(['vat', R.chon(['xe', 'rau', 'an'])]); else NH = NH.slice(0, 3);
  var moi = bac === 1 ? 2 : bac === 2 ? 3 : 2, A = NH.map(function (g) { return R.hinh(moi, g); }), nha = function (d) { return '<div class="w-bnh w-to">' + NH.map(function (g, i) { return '<span><svg class="w-mai" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M50 2L98 33H2z" fill="#fff" stroke="#14261f" stroke-width="2"/></svg><span class="w-nha">' + (d ? A[i].map(m).join('') : '') + '</span><small>' + (bac === 4 && !d ? '?' : NHOM[g][0]) + '</small></span>'; }).join('') + '</div>'; };
  return { noi: bac === 4 ? 'Con chia các bạn vào ba nhà, rồi tự đặt tên cho từng nhà.' : 'Đưa các bạn về đúng nhà của mình nhé.', de: nha(), kho: R.tron(A.reduce(function (o, x) { return o.concat(x); }, [])), dap: nha(1), goi: 'Hỏi: “Bạn này giống bạn nào? Giống ở chỗ nào?” Cách chia khác mà có lý do thì vẫn nhận.', kt: { A: A } };
};
var CHUYEN = [[['🧦', 'Mang tất'], ['👟', 'Mang giày']], [['🧼', 'Rửa tay'], ['🍚', 'Ăn cơm']], [['🌧️', 'Trời mưa'], ['🌈', 'Có cầu vồng']], [['🍌', 'Bóc chuối'], ['😋', 'Ăn chuối']],
  [['🥚', 'Quả trứng'], ['🐣', 'Trứng nở'], ['🐥', 'Gà con']], [['🌰', 'Hạt'], ['🌱', 'Mầm'], ['🌳', 'Cây to']], [['👶', 'Em bé'], ['👦', 'Cậu bé'], ['👨', 'Người lớn']], [['🌅', 'Mặt trời mọc'], ['☀️', 'Buổi trưa'], ['🌙', 'Buổi tối']], [['🐛', 'Sâu'], ['🍃', 'Làm kén trên lá'], ['🦋', 'Bướm']],
  [['⏰', 'Thức dậy'], ['🪥', 'Đánh răng'], ['🍞', 'Ăn sáng'], ['🎒', 'Đi học']], [['🛒', 'Đi chợ'], ['🔪', 'Cắt rau'], ['🍲', 'Nấu canh'], ['🥣', 'Cả nhà ăn']], [['🌱', 'Cây con'], ['🌸', 'Ra hoa'], ['🍎', 'Có quả'], ['🧺', 'Hái quả']], [['🛁', 'Đi tắm'], ['👕', 'Mặc áo'], ['📖', 'Đọc truyện'], ['😴', 'Đi ngủ']]];
G.chuyen = function (R, bac) {
  var n = Math.min(4, bac + 1), D = R.chon(CHUYEN.filter(function (x) { return x.length === n; })), o = R.n(1, 2), the = function (x, i) { return '<span class="w-bt">' + (x ? '<span class="w-be">' + x[0] + '</span><small>' + x[1] + '</small>' : TRONG + '<small>?</small>') + '</span>'; };
  if (bac === 4) { var con = D.map(function (x, i) { return i === o ? null : x; }); return { noi: 'Câu chuyện bị mất một đoạn. Theo con, lúc đó có chuyện gì? Con vẽ hoặc kể nhé.', de: '<div class="w-bh">' + con.map(the).join('') + '</div>', kho: [], dap: '<p>Một cách kể: ' + D[o][1].toLowerCase() + '. Con nghĩ ra chuyện khác mà hợp với trước và sau thì vẫn đúng.</p>', goi: 'Kể đoạn trước bằng giọng kể chuyện rồi dừng: “Sau đó thì…”.', kt: {} }; }
  var x = R.tron(D); if (x.every(function (y, i) { return y === D[i]; })) x = x.slice(1).concat([x[0]]);
  return { noi: (n === 2 ? 'Việc nào làm trước, việc nào sau?' : 'Con xếp lại cho đúng thứ tự trước sau') + (n === 2 ? '' : ', rồi kể thành một câu chuyện nhé.'), de: '<div class="w-bh">' + x.map(the).join('') + '</div>', kho: [], dap: '<div class="w-bh">' + D.map(the).join(dau('→')) + '</div>', goi: 'Hỏi: “Nếu làm ngược lại thì sao?” để con giải thích thứ tự.', kt: { x: x, D: D }, ve: 1 };
};
var TRAI = [['🔥', 'nóng', '🧊', 'lạnh'], ['☀️', 'ngày', '🌙', 'đêm'], ['😊', 'vui', '😢', 'buồn'], ['🐇', 'nhanh', '🐢', 'chậm'], ['🐘', 'nặng', '🪶', 'nhẹ'], ['🦒', 'cao', '🐁', 'thấp'], ['🪨', 'cứng', '🧸', 'mềm']], TRAIN = [['mở', 'đóng'], ['lên', 'xuống'], ['khô', 'ướt'], ['đầy', 'vơi'], ['trước', 'sau'], ['trong', 'ngoài'], ['sạch', 'dơ'], ['dài', 'ngắn'], ['xa', 'gần'], ['cũ', 'mới']];
G.trai = function (R, bac) {
  var the = function (e, c) { return '<span class="w-bt"><span class="w-be">' + e + '</span><small>' + c + '</small></span>'; };
  if (bac === 4) { var W = R.tron(TRAIN).slice(0, 5); return { noi: 'Ba mẹ nói một từ, con nói từ ngược lại. Ví dụ: to, nhỏ.', de: '<div class="w-bh w-btu">' + W.map(function (x) { return '<span>' + x[0] + '</span>'; }).join('') + '</div>', kho: [], dap: '<p>' + W.map(function (x) { return x[0] + ' – ' + x[1]; }).join(', ') + '.</p>', goi: 'Làm động tác theo từ: mở tay ra, giơ tay lên. Con sẽ dễ tìm từ ngược lại hơn.', kt: {}, ve: 1 }; }
  var L = R.tron(TRAI).slice(0, bac === 1 ? 2 : bac + 1), P = R.tron(L); if (P.every(function (x, i) { return x === L[i]; })) P = P.slice(1).concat([P[0]]);
  return { noi: 'Con nối hai bạn trái ngược nhau.', de: dongs(L.map(function (x, i) { return '<div class="w-bh w-noi">' + the(x[0], x[1]) + the(P[i][2], bac === 3 ? '?' : P[i][3]) + '</div>'; })), kho: [], dap: '<p>' + L.map(function (x) { return x[1] + ' – ' + x[3]; }).join(', ') + '.</p>', goi: 'Hỏi trong câu thật: “Kem thì lạnh, còn canh mới nấu thì sao?”', kt: {}, ve: 1 };
};

/* ---------- Vận động tay ---------- */
G.net = function (R, bac) {
  var H = R.hinh(4), k = [[0, 1], [1, 2], [2, 3], [3, 4]][bac - 1], D = function (t) {
    var s = 'M8 ', i, w; if (t === 0) return 'M8 30L252 30'; if (t === 1) { s += '46'; for (i = 1; i <= 8; i++) s += 'L' + (8 + i * 30.5) + ' ' + (i % 2 ? 12 : 46); return s; }
    if (t === 2) { s += '30'; for (i = 0; i < 6; i++) { w = 8 + i * 40.7; s += 'Q' + (w + 20) + ' ' + (i % 2 ? 62 : -2) + ' ' + (w + 40.7) + ' 30'; } return s; }
    if (t === 3) { s += '46'; for (i = 0; i < 6; i++) { w = 8 + i * 40.7; s += (i % 2 ? 'V46' : 'V14') + 'H' + (w + 40.7); } return s; }
    s += '46'; for (i = 0; i < 6; i++) { w = 8 + i * 40.7; s += 'C' + (w + 48) + ' 46 ' + (w + 40) + ' 8 ' + (w + 22) + ' 8S' + (w + 2) + ' 46 ' + (w + 40.7) + ' 46'; } return s;
  };
  return { noi: 'Con tô theo nét đứt để đưa các bạn tới nơi. Cố gắng không nhấc bút giữa chừng.', de: dongs(k.map(function (t, i) { return '<div class="w-bh w-net">' + m(H[i * 2]) + '<svg viewBox="0 0 260 60" aria-hidden="true"><path d="' + D(t) + '" fill="none" stroke="#2b5fb0" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round"/></svg>' + m(H[i * 2 + 1]) + '</div>'; })), kho: [], dap: '<p>Không có đáp án. Xem con cầm bút và đi theo nét được tới đâu.</p>', goi: 'Vẽ nét to bằng gang tay. Con tô bằng ngón tay một lượt trước khi dùng bút.', kt: {} };
};

/* ---------- Danh sách dạng bài. dau = bậc bắt đầu (ước lượng cho bé 3-4 tuổi đã đếm, cộng trừ được số nhỏ) ---------- */
var DS = [
  ['sudo', 'Sudoku hình', 'logic', 1, ['Bảng 3 × 3', '4 × 4, trống 4 ô', '4 × 4, trống 6 ô', '4 × 4, trống 8 ô'], 'Loại trừ, để ý hai điều cùng lúc', 'Sao con biết ô này không thể là bạn kia?'],
  ['nguoc', 'Nói ngược, làm theo luật', 'logic', 1, ['Mặt trời nói “đêm”', 'Hai động tác', 'Có bạn đứng im', 'Đổi luật giữa chừng'], 'Kìm phản ứng, nhớ luật, đổi luật', 'Giờ con làm người đặt luật cho ba mẹ nhé?'],
  ['quy', 'Tìm quy luật', 'logic', 1, ['Hai hình xen kẽ', 'Có hình lặp hai lần', 'Ba hình, hai ô trống', 'Thiếu ở giữa'], 'Nhận ra phần lặp lại, đoán bước tiếp', 'Con xếp một hàng có quy luật để ba mẹ đoán được không?'],
  ['doan', 'Ai ở nhà nào', 'logic', 1, ['Hai nhà, một manh mối', 'Ba nhà, hai manh mối', 'Ba nhà, chỉ biết “không ở”', 'Trái phải, sát cạnh'], 'Suy luận từ manh mối, hiểu “không phải”', 'Bỏ bớt một manh mối thì còn tìm ra được không?'],
  ['chia', 'Chia rồi chia lại', 'logic', 1, ['Theo màu', 'Theo màu rồi hình', 'Ba cách chia', 'Đoán luật chia'], 'Phân loại, linh hoạt đổi cách nhìn', 'Còn cách chia nào khác nữa không?'],
  ['khac', 'Bạn nào khác nhóm', 'logic', 1, ['Hai nhóm khác xa', 'Hai nhóm gần nhau', 'Khác về số lượng', 'Hai bạn đi lạc'], 'Tìm điểm chung, nêu lý do', 'Có bạn nào khác cũng có thể là bạn đi lạc không?'],
  ['can', 'Cân nặng nhẹ', 'logic', 1, ['Một cái cân', 'Suy ra hộp nặng nhất', 'Xếp nặng tới nhẹ', 'Đổi vật ngang nhau'], 'Nối hai thông tin thành điều mới', 'Nếu đặt hai hộp nhẹ chung một bên thì sao?'],
  ['bang', 'Bảng hình và màu', 'logic', 1, ['2 × 2, trống 1 ô', '2 × 3, trống 2 ô', '3 × 3, trống 3 ô', '3 × 3, trống 5 ô'], 'Kết hợp hai đặc điểm', 'Thêm một cột màu nữa thì ô mới là gì?'],
  ['nho', 'Bạn nào trốn mất', 'logic', 1, ['Nhớ 3 hình', 'Nhớ 4 hình', 'Nhớ 5 hình', 'Nhớ 6, tìm 2 hình'], 'Giữ thông tin trong đầu', 'Tới lượt con giấu, ba mẹ đoán nhé?'],
  ['thay', 'Thay hình bằng số', 'logic', 1, ['Hai hình', 'Ba hình', 'Đổi cả hai chiều', 'Đổi rồi cộng'], 'Hiểu một thứ có thể đại diện cho thứ khác', 'Con đặt mật mã mới cho ba mẹ giải được không?'],
  ['sosanh', 'Cá sấu so sánh', 'so', 2, ['Đến 4, lệch nhiều', 'Đến 5, có bằng nhau', 'Đến 6, có bằng nhau', 'Đến 9'], 'Nhiều hơn, ít hơn, bằng nhau', 'Thêm mấy miếng thì hai bên bằng nhau?'],
  ['cong', 'Thêm vào, bớt đi', 'so', 2, ['Cộng đến 3', 'Cộng trừ đến 5', 'Tìm số còn thiếu', 'Cộng trừ đến 10'], 'Cộng trừ bằng vật thật', 'Con kể một câu chuyện cho dòng này nhé?'],
  ['tach', 'Mấy bạn trong hộp', 'so', 2, ['Tách 3', 'Tách 4', 'Tách 5', 'Tách 6 hoặc 7'], 'Hiểu một số gồm hai phần', 'Còn cách chia nào nữa không?'],
  ['nhanh', 'Nhìn nhanh mấy chấm', 'so', 2, ['Đến 3', 'Đến 4', 'Đến 5', 'Gộp hai nhóm'], 'Nhận ra số lượng mà không đếm từng cái', 'Con thấy trong đó có nhóm nhỏ nào không?'],
  ['dem', 'Tìm khung đủ số', 'so', 2, ['Tìm 3', 'Tìm 5', 'Tìm 6', 'Tìm 8'], 'Đếm chính xác, số cuối là tất cả', 'Khung chưa đủ thì cần thêm hay bớt mấy bạn?'],
  ['so', 'Số nào trốn', 'so', 2, ['1 đến 5', 'Thiếu hai số', 'Đếm ngược', 'Nhảy cách một số'], 'Thứ tự các số', 'Trước số đầu tiên là số mấy?'],
  ['duong', 'Gà con tìm đường', 'khac', 1, ['3 bước', '4 bước', '7 bước', 'Tự vẽ mũi tên'], 'Phương hướng, làm theo từng bước', 'Muốn quay về chỗ cũ thì đi thế nào?'],
  ['loai', 'Đưa bạn về nhà', 'khac', 2, ['Hai nhà, 4 bạn', 'Hai nhà, 6 bạn', 'Ba nhà', 'Tự đặt tên nhóm'], 'Phân loại, gọi tên nhóm', 'Trong nhà mình còn đồ gì thuộc nhóm này?'],
  ['luoi', 'Chép ô màu', 'khac', 1, ['3 × 3, hai màu', '3 × 3, ba màu', '4 × 4', 'Soi gương'], 'Vị trí hàng cột, quan sát chi tiết', 'Con tạo mẫu mới cho ba mẹ chép nhé?'],
  ['chuyen', 'Trước và sau', 'khac', 2, ['Hai việc', 'Ba hình', 'Bốn hình', 'Đoán đoạn bị mất'], 'Trình tự, kể chuyện', 'Sau đó thì chuyện gì xảy ra nữa?'],
  ['net', 'Tô theo nét', 'khac', 1, ['Thẳng, gấp khúc', 'Gấp khúc, lượn sóng', 'Lượn sóng, bậc thang', 'Bậc thang, vòng xoắn'], 'Điều khiển bút, chuẩn bị viết', 'Con tự vẽ một con đường khác nhé?'],
  ['trai', 'Từ trái nghĩa', 'khac', 1, ['Hai cặp', 'Ba cặp', 'Bốn cặp', 'Chỉ nghe và nói'], 'Vốn từ, so sánh đặc điểm', 'Trong phòng này có gì to, có gì nhỏ?'],
  ['chu', 'Tìm chữ giống nhau', 'khac', 1, ['Chữ khác hẳn nhau', 'A, Ă, Â', 'Chữ dễ nhầm', 'Chữ hoa, chữ thường'], 'Phân biệt hình dạng chữ', 'Tên con có chữ nào ở đây không?']
].map(function (x) { return { k: x[0], ten: x[1], nhom: x[2], dau: x[3], bac: x[4], ren: x[5], hoi: x[6] }; });
var NHOMDS = { logic: 'Tư duy logic', so: 'Số lượng', khac: 'Không gian, lời nói, đôi tay' };

function de(loai, bac, hat, cd) {   // sinh lại tới khi đạt; ưu tiên đề đủ miếng nam châm
  cd = cd || {}; var tot = null; bac = Math.max(1, Math.min(4, bac));
  for (var i = 0; i < 400; i++) {
    var R = bo(may([loai, bac, hat, i].join('|')), cd), d = G[loai](R, bac); if (!d) continue;
    var chu = d.dem === 'kho' ? '' : d.de; d.can = HINH.map(function (h) { return [h[1], chu.split(h[1]).length - 1 + d.kho.filter(function (x) { return x === h[1]; }).length]; }).filter(function (x) { return x[1] && !d.ve; });
    d.so = d.kho.filter(function (x) { return typeof x === 'number'; }).sort(function (a, b) { return a - b; });
    d.thieu = d.can.filter(function (x) { return (cd.ko || []).indexOf(x[0]) >= 0 || (cd.cap && x[1] > cd.cap); }).reduce(function (s, x) { return s + ((cd.ko || []).indexOf(x[0]) >= 0 ? x[1] : x[1] - cd.cap); }, 0);
    d.khoVe = d.kho.length ? '<div class="w-bkho">' + d.kho.map(m).join('') + '</div>' : ''; if (!d.thieu) return d; if (!tot || d.thieu < tot.thieu) tot = d; if (i > 60) break;
  } return tot;
}

/* ---------- Chọn bài của ngày. L = các buổi trước đó theo thứ tự ngày: { ngay, bai: [[loai, bac, hat, kq]] }, kq: d tự làm, g cần gợi ý, c chưa được, k không thích ----------
   Lên bậc: 3 lần liền tự làm được ở bậc đó. Xuống bậc: 2 lần liền chưa được, tính cả khi làm đề dễ hơn. dat = bậc ba mẹ tự đặt { loai: [bac, ngay] } */
function bacCua(k, L, dat) {
  var x = DS.find(function (d) { return d.k === k; }), b = x.dau, tu = '', d = 0, c = 0; if (dat && dat[k]) { b = dat[k][0]; tu = dat[k][1]; }
  L.forEach(function (n) { if (n.ngay < tu) return; n.bai.forEach(function (y) {
    if (y[0] !== k || !y[3] || y[3] === 'k' || (y[1] < b && y[3] !== 'c')) return; if (y[1] > b) { b = y[1]; d = c = 0; }
    if (y[3] === 'd') { d++; c = 0; if (d >= 3 && b < 4) { b++; d = 0; } } else if (y[3] === 'c') { c++; d = 0; if (c >= 2) { if (b > 1) b--; c = 0; } } else d = c = 0;
  }); }); return { bac: b, d: d, c: c };
}
function nheHon(k, L, dat) {   // bài đầu buổi dễ hơn một bậc, trừ khi lần gần nhất con tự làm được hoặc ba mẹ vừa tự đặt bậc. Kết quả ở bậc dễ không tính để lên bậc, nên dễ hơn mãi thì dạng đó đứng yên
  var c = '', n = ''; L.forEach(function (x) { x.bai.forEach(function (y) { if (y[0] === k && y[3] && y[3] !== 'k') { c = y[3]; n = x.ngay; } }); });
  return c !== 'd' && !(dat && dat[k] && dat[k][1] > n);
}
function ngay(so, soNgay, L, dat) {   // so: số bài mỗi buổi; soNgay: số thứ tự của ngày, để xoay vòng
  var bo14 = {}, nay = L.length ? L.slice(-14) : []; nay.forEach(function (n) { n.bai.forEach(function (y) { if (y[3]) bo14[y[0]] = y[3] === 'k'; }); });
  var O = so === 3 ? [soNgay % 2 ? 'so' : 'khac', 'logic', 'logic'] : ['khac', 'logic', 'logic', 'so'].concat(so === 5 ? ['khac'] : []), dung = {}, dem = {};
  return O.map(function (g, i) {
    var D = DS.filter(function (x) { return x.nhom === g; }), n = dem[g] = (dem[g] || 0) + 1, b = g === 'logic' ? soNgay * 2 + n - 1 : so === 3 ? Math.floor(soNgay / 2) : soNgay + (n - 1) * 3, x;
    for (var j = 0; j < D.length * 2; j++) { x = D[((b + j) % D.length + D.length) % D.length]; if (!dung[x.k] && (!bo14[x.k] || j >= D.length)) break; }
    dung[x.k] = 1; var v = bacCua(x.k, L, dat).bac; return [x.k, i === 0 && nheHon(x.k, L, dat) ? Math.max(1, v - 1) : v, 0, ''];
  });
}
root.BAITAP = { HINH: HINH, DS: DS, NHOM: NHOMDS, de: de, ngay: ngay, bacCua: bacCua, _: { sudoDem: sudoDem, quyDien: quyDien, doanGiai: doanGiai } };
})(typeof window === 'undefined' ? globalThis : window);
