// Giữ giao diện trên máy để mất mạng vẫn mở được app. Số liệu không đi qua đây.
// Các file trong FILES luôn đi thành một bộ, không ghép file mới với file cũ:
// - BO: bộ đang dùng. CHO: bộ mới tải xong trong lúc app đang mở, dùng ở lần mở sau.
// - Mở app: tải cả bộ, quá 4 giây hoặc lỗi thì dùng bộ đã có rồi tải tiếp ngầm.
var BO = 'gia-dinh-bo', CHO = 'gia-dinh-bo-cho', PHU = 'gia-dinh-phu', WAIT = 4000;
var FILES = ['./', 'config.js', 'mau.js', 'cam-nang.js', 'logic.js', 'noi-dung.js', 'bai-tap.js', 'van-nien.js', 'rubik.js', 'xem-rubik.js', 'app.js', 'app.css', 'manifest.webmanifest', 'apple-touch-icon.png'];
var LINK = FILES.map(function (u) { return new URL(u, self.registration.scope).href; });

function taiBo(kieu) {   // tải đủ cả bộ, thiếu một file là coi như hỏng
  return Promise.all(LINK.map(function (u) { return fetch(u, { cache: kieu || 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('Tải hỏng ' + r.status); return r; }); }));
}
function ghiBo(ten, bo) {   // no-cache: trình duyệt không tự giữ bản riêng 10 phút của GitHub Pages, luôn hỏi lại đây
  return caches.open(ten).then(function (c) { return Promise.all(LINK.map(function (u, i) {
    var h = new Headers(bo[i].headers); h.set('Cache-Control', 'no-cache'); h.delete('Content-Encoding'); h.delete('Content-Length');
    return bo[i].clone().arrayBuffer().then(function (b) { return c.put(u, new Response(b, { status: 200, headers: h })); });
  })); });
}
function khac(bo) {   // so từng file với bộ đang dùng
  return caches.open(BO).then(function (c) {
    return Promise.all(LINK.map(function (u, i) { return c.match(u).then(function (cu) { return cu ? Promise.all([cu.arrayBuffer(), bo[i].clone().arrayBuffer()]).then(function (x) {
      var a = new Uint8Array(x[0]), b = new Uint8Array(x[1]); return a.length !== b.length || a.some(function (v, j) { return v !== b[j]; }); }) : true; }); }));
  }).then(function (L) { return L.some(Boolean); });
}
function baoMoi(bo) {   // app đang mở: cất bộ mới, báo để người dùng bấm cập nhật
  return khac(bo).then(function (k) {
    if (!k) return caches.delete(CHO);
    return ghiBo(CHO, bo).then(function () { return self.clients.matchAll({ includeUncontrolled: true, type: 'window' }); }).then(function (L) { L.forEach(function (c) { c.postMessage('ban-moi'); }); });
  });
}
function lenBo() {   // đưa bộ đang chờ thành bộ dùng
  return caches.has(CHO).then(function (co) {
    if (!co) return;
    return caches.open(CHO).then(function (c) { return Promise.all(LINK.map(function (u) { return c.match(u); })); }).then(function (bo) { if (bo.every(Boolean)) return ghiBo(BO, bo); }).then(function () { return caches.delete(CHO); });
  });
}
self.addEventListener('install', function (e) { e.waitUntil(taiBo('reload').then(function (bo) { return ghiBo(BO, bo); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.delete('gia-dinh-giao-dien').then(function () { return self.clients.claim(); })); });
self.addEventListener('message', function (e) { if (e.data === 'kiem') e.waitUntil(taiBo().then(baoMoi).catch(function () {})); });

function moApp(e) {
  var xong = false, tai = taiBo();
  var trong = function () { return caches.open(BO).then(function (c) { return c.match(LINK[0]); }); };
  var moi = tai.then(function (bo) { if (xong) return; xong = true; return ghiBo(BO, bo).then(function () { return caches.delete(CHO); }).then(function () { return bo[0].clone(); }); });
  var cu = function () { return trong().then(function (co) {
    if (!co) return moi;   // máy chưa có bộ nào: đành chờ mạng
    if (xong) return moi; xong = true; return lenBo().then(trong);
  }); };
  var cham = new Promise(function (ok) { setTimeout(ok, WAIT); }).then(cu);
  var dap = Promise.race([moi.catch(cu), cham]);
  // mạng chậm: bộ mới về sau thì cất lại và báo, chờ thêm chút để trang kịp nghe
  e.waitUntil(Promise.all([tai, dap]).then(function (x) { return new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return baoMoi(x[0]); }); }).catch(function () {}));
  return dap;
}
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(moApp(e)); return; }
  u.search = '';
  if (LINK.indexOf(u.href) >= 0) { e.respondWith(caches.open(BO).then(function (c) { return c.match(u.href); }).then(function (x) { return x || fetch(r); })); return; }
  e.respondWith(fetch(r).then(function (res) { if (res.ok) { var b = res.clone(); e.waitUntil(caches.open(PHU).then(function (c) { return c.put(r, b); })); } return res; }).catch(function (er) { return caches.open(PHU).then(function (c) { return c.match(r); }).then(function (x) { if (x) return x; throw er; }); }));
});
