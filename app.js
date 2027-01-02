(function () {
'use strict';
var C = window.APP_CONFIG || {}, M = window.MAU, $ = function (i) { return document.getElementById(i); };
var main = $('main'), dlg = $('dlg');
var esc = function (x) { return String(x === undefined || x === null ? '' : x).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
var vn = function (n, le) { var k = Math.pow(10, le || 1); return String(Math.round(n * k) / k).replace('.', ','); };   // le: số chữ số lẻ, mặc định 1
var kg = function (n) { return vn(n, 2); };   // bé tăng vài chục gam mỗi ngày nên cân nặng cần hai số lẻ

/* ---------- Lưu trên máy. Tiền tố gd_ vì cùng tên miền với app chi tiêu ---------- */
var mem = {};
var ls = {
  get: function (k) { if (C.demo) return mem[k] || null; try { return localStorage.getItem('gd_' + k); } catch (e) { return null; } },
  set: function (k, v) { if (C.demo) { mem[k] = v; return true; } try { localStorage.setItem('gd_' + k, v); return true; } catch (e) { return false; } },
  del: function (k) { if (C.demo) { delete mem[k]; return; } try { localStorage.removeItem('gd_' + k); } catch (e) {} },
  json: function (k, d) { try { return JSON.parse(ls.get(k)) || d; } catch (e) { return d; } }
};

/* ---------- Giao diện: '' = theo máy, light, dark. Lưu riêng từng máy ---------- */
var NEN0 = document.documentElement.getAttribute('data-theme');
var nen = function () { var v = ls.get('nen'); return v === 'light' || v === 'dark' ? v : ''; };
var mauThanh = function () { var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.documentElement).backgroundColor; };   // thanh trạng thái cùng màu đầu trang
var datNen = function () { var v = nen() || NEN0, e = document.documentElement; if (v) e.setAttribute('data-theme', v); else e.removeAttribute('data-theme'); mauThanh(); };
var TENNEN = { '': 'Theo máy', light: 'Sáng', dark: 'Tối' };
var nenMo = function () { var o = $('nenDs'); o.hidden = !o.hidden; document.querySelector('[data-act=nenMo]').setAttribute('aria-expanded', !o.hidden); };
datNen(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', mauThanh);

/* ---------- Ngày ---------- */
var z2 = function (n) { return (n < 10 ? '0' : '') + n; };
var iso = function (y, m, d) { return y + '-' + z2(m) + '-' + z2(d); };
var today = function () { var d = new Date(); return iso(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
var pt = function (s) { return s.split('-').map(Number); };
var dn = function (s) { var p = pt(s); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5); };
var fromDn = function (n) { var d = new Date(n * 864e5); return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); };
var last = function (y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); };
var addM = function (s, k) { var p = pt(s), w = Math.floor(k), m = p[1] - 1 + w, y = p[0] + Math.floor(m / 12); m = ((m % 12) + 12) % 12 + 1; return fromDn(dn(iso(y, m, Math.min(p[2], last(y, m)))) + Math.round((k - w) * 28)); };
var dmy = function (s) { if (!s) return ''; var p = pt(s); return z2(p[2]) + '/' + z2(p[1]) + '/' + p[0]; };
var THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
var thu = function (s) { return THU[((dn(s) + 4) % 7 + 7) % 7]; };
var months = function (a, b) { var p = pt(a), q = pt(b); return (q[0] - p[0]) * 12 + q[1] - p[1] - (q[2] < p[2] && q[2] < last(q[0], q[1]) ? 1 : 0); };
var age = function (s, at) { if (!s) return ''; var m = months(s, at || today()); if (m < 0) return ''; if (m < 1) return (dn(at || today()) - dn(s)) + ' ngày'; if (m < 24) return m + ' tháng'; if (m < 72) return Math.floor(m / 12) + ' tuổi' + (m % 12 ? ' ' + m % 12 + ' th' : ''); return Math.floor(m / 12) + ' tuổi'; };
var rel = function (s) { var n = dn(s) - dn(today()); return isNaN(n) ? 'Chưa ghi ngày' : n === 0 ? 'Hôm nay' : n === 1 ? 'Ngày mai' : n === -1 ? 'Hôm qua' : n > 0 ? 'Còn ' + n + ' ngày' : 'Quá ' + -n + ' ngày'; };

/* ---------- Âm lịch Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ +7) ---------- */
var INT = Math.floor, PI = Math.PI;
function jd(d, m, y) { return dn(iso(y, m, d)) + 2440588; }
function newMoon(k) {
  var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
  var J = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  var S = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3, L = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3, F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  var s = function (x) { return Math.sin(x * dr); };
  var c = (0.1734 - 0.000393 * T) * s(S) + 0.0021 * s(2 * S) - 0.4068 * s(L) + 0.0161 * s(2 * L) - 0.0004 * s(3 * L) + 0.0104 * s(2 * F) - 0.0051 * s(S + L) - 0.0074 * s(S - L) + 0.0004 * s(2 * F + S) - 0.0004 * s(2 * F - S) - 0.0006 * s(2 * F + L) + 0.001 * s(2 * F - L) + 0.0005 * s(2 * L + S);
  var dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return INT(J + c - dt + 0.5 + 7 / 24);
}
function sunLong(j) {
  var T = (j - 2451545.5 - 7 / 24) / 36525, T2 = T * T, dr = PI / 180;
  var A = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2, L = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  L += (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * A) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * A) + 0.00029 * Math.sin(dr * 3 * A);
  L *= dr; L -= PI * 2 * INT(L / (PI * 2)); return INT(L / PI * 6);
}
function month11(y) { var k = INT((jd(31, 12, y) - 2415021) / 29.530588853), n = newMoon(k); return sunLong(n) >= 9 ? newMoon(k - 1) : n; }
function leapOff(a) { var k = INT((a - 2415021.076998695) / 29.530588853 + 0.5), l, i = 1, x = sunLong(newMoon(k + 1)); do { l = x; i++; x = sunLong(newMoon(k + i)); } while (x !== l && i < 14); return i - 1; }
function toLunar(s) {
  var p = pt(s), n = jd(p[2], p[1], p[0]), k = INT((n - 2415021.076998695) / 29.530588853), st = newMoon(k + 1); if (st > n) st = newMoon(k);
  var a = month11(p[0]), b = a, y; if (a >= st) { y = p[0]; a = month11(p[0] - 1); } else { y = p[0] + 1; b = month11(p[0] + 1); }
  var diff = INT((st - a) / 29), m = diff + 11, leap = false;
  if (b - a > 365) { var lo = leapOff(a); if (diff >= lo) { m = diff + 10; leap = diff === lo; } }
  if (m > 12) m -= 12; if (m >= 11 && diff < 4) y--;
  return { d: n - st + 1, m: m, y: y, leap: leap };
}
function fromLunar(d, m, y) {   // tháng thường; ngày 30 trong tháng thiếu thì lấy ngày 29
  var a, b; if (m < 11) { a = month11(y - 1); b = month11(y); } else { a = month11(y); b = month11(y + 1); }
  var k = INT(0.5 + (a - 2415021.076998695) / 29.530588853), off = m - 11; if (off < 0) off += 12;
  if (b - a > 365 && off >= leapOff(a)) off++;
  var st = newMoon(k + off), len = newMoon(k + off + 1) - st;
  return fromDn(st + Math.min(d, len) - 1 - 2440588);
}

/* ---------- Bảng và form ---------- */
var F = {
  tv: { ten: 'thành viên', f: [['ten', 'Tên gọi trong nhà', 'text', 1], ['hoten', 'Họ tên', 'text'], ['vaitro', 'Vai trò', 'pick', 0, ['Ba', 'Mẹ', 'Con', 'Ông', 'Bà', 'Khác']], ['gioi', 'Giới tính', 'pick', 0, ['Nam', 'Nữ']], ['sinh', 'Ngày sinh', 'date', 0, 'past'],
    ['mau', 'Nhóm máu', 'pick', 0, ['A', 'B', 'AB', 'O', 'Chưa rõ']], ['diung', 'Dị ứng', 'area'], ['benhnen', 'Bệnh nền', 'area'], ['sdt', 'Điện thoại', 'tel'], ['ghichu', 'Ghi chú', 'area'],
    ['dusinh', 'Ngày dự sinh', 'date'], ['giosinh', 'Giờ sinh', 'text'], ['noisinh', 'Nơi sinh', 'text'], ['cachsinh', 'Cách sinh', 'pick', 0, ['Sinh thường', 'Sinh mổ']], ['sausinh', 'Xét nghiệm sau sinh', 'area'], ['tomtat', 'Tóm tắt thai kỳ', 'area'], ['thaime', 'Lưu ý về mẹ lúc mang thai', 'area'],
    ['sothich', 'Sở thích', 'area'], ['monthich', 'Món thích', 'text'], ['monky', 'Món kỵ, không thích', 'text']] },
  sk: { ten: 'sự kiện', f: [['ten', 'Sự kiện', 'text', 1], ['loai', 'Loại', 'pick', 0, ['Giỗ', 'Rằm, mùng 1', 'Kỷ niệm', 'Lịch khám', 'Trường học', 'Du lịch', 'Khác']], ['lap', 'Lặp lại', 'pick', 1, ['Không', 'Hằng tuần', 'Hằng tháng', 'Hằng tháng (âm lịch)', 'Hằng năm', 'Hằng năm (âm lịch)']],
    ['ngay', 'Ngày', 'date', 1], ['am', 'Ngày âm lịch (ngày/tháng)', 'lunar', 1], ['gio', 'Giờ (để trống nếu cả ngày)', 'time'], ['den', 'Lặp tới ngày (để trống nếu chưa biết)', 'date'], ['truoc', 'Việc cần chuẩn bị trước 1 ngày', 'text'], ['ai', 'Của ai', 'whos'], ['ghichu', 'Ghi chú', 'area']] },
  cs: { ten: 'chỉ số', f: [['ai', 'Của ai', 'who', 1], ['ngay', 'Ngày đo', 'date', 1, 'past'], ['can', 'Cân nặng (kg)', 'num', 0, [0.5, 250]], ['cao', 'Chiều cao (cm)', 'num', 0, [30, 230]], ['tthu', 'Huyết áp tâm thu (số trên)', 'num', 0, [50, 260]], ['ttruong', 'Huyết áp tâm trương (số dưới)', 'num', 0, [30, 180]], ['ghichu', 'Ghi chú', 'area']] },
  ti: { ten: 'mũi tiêm', f: [['ai', 'Của ai', 'who', 1], ['vacxin', 'Vắc xin', 'text', 1], ['mui', 'Mũi', 'text'], ['trangthai', 'Trạng thái', 'pick', 1, ['Chưa tiêm', 'Đã tiêm', 'Hoãn', 'Không tiêm', 'Chưa rõ']], ['ngay', 'Ngày tiêm (để trống nếu không nhớ)', 'date', 0, 'past'], ['hen', 'Ngày hẹn', 'date'],
    ['noi', 'Nơi tiêm, số lô', 'text'], ['phanung', 'Phản ứng sau tiêm', 'area'], ['phong', 'Phòng bệnh', 'text'], ['ghichu', 'Ghi chú', 'area']] },
  be: { ten: 'đợt ốm, lần khám', f: [['ai', 'Của ai', 'who', 1], ['ten', 'Bệnh hoặc lý do khám', 'text', 1], ['loai', 'Đây là', 'pick', 0, ['Đợt ốm', 'Lần khám']], ['tu', 'Từ ngày', 'date', 1, 'past'], ['den', 'Đến ngày (để trống nếu đang bệnh)', 'date', 0, 'past'], ['sot', 'Sốt cao nhất (°C)', 'num', 0, [34, 43]], ['chandoan', 'Chẩn đoán của bác sĩ', 'area'], ['noi', 'Nơi khám', 'text'], ['thuoc', 'Thuốc đã dùng', 'area'], ['ghichu', 'Ghi chú', 'area']] },
  kn: { ten: 'mốc kỹ năng', f: [['ai', 'Của ai', 'who', 1], ['ten', 'Kỹ năng', 'area', 1], ['thang', 'Mốc tháng tuổi', 'num', 1, [0, 216]], ['ngay', 'Ngày đạt', 'date', 0, 'past']] },
  kh: { ten: 'việc, kế hoạch', f: [['ten', 'Việc cần làm', 'text', 1], ['loai', 'Loại', 'pick', 0, ['Việc nhà', 'Học tập', 'Du lịch', 'Sức khỏe', 'Mua sắm', 'Khác']], ['ai', 'Người phụ trách', 'whos'], ['han', 'Hạn', 'date'], ['gio', 'Giờ nhắc (để trống thì nhắc 7:00 sáng)', 'time'], ['trangthai', 'Trạng thái', 'pick', 1, ['Chưa làm', 'Đang làm', 'Xong']], ['ghichu', 'Ghi chú', 'area']] },
  gp: { ten: 'người trong Cội nguồn', f: [['ten', 'Họ tên', 'text'], ['tg', 'Tên thường gọi (ví dụ Bi)', 'text'], ['goi', 'Cách gọi trong nhà (ví dụ Cô Hai)', 'text'], ['gioi', 'Giới tính', 'pick', 0, ['Nam', 'Nữ']], ['bm', 'Cha mẹ', 'rel'], ['vc', 'Vợ/chồng', 'rel'], ['thu', 'Con thứ mấy', 'num', 0, [1, 30]],
    ['sinh', 'Năm sinh', 'text'], ['mat', 'Năm mất (không rõ thì ghi “Đã mất”)', 'text'], ['gio', 'Ngày giỗ âm lịch (ngày/tháng)', 'lunar'], ['antang', 'Nơi an táng', 'text'], ['ai', 'Là thành viên nào trong app', 'who'], ['ghichu', 'Ghi chú', 'area'],
    ['dt', 'Điện thoại', 'tel'], ['noio', 'Nơi ở', 'text'], ['nghe', 'Nghề nghiệp', 'text'], ['chuyen', 'Tiểu sử, kỷ niệm, lời dặn', 'area'], ['moc', 'Các mốc đời, mỗi dòng một mốc, ví dụ 1990: Cưới', 'area'],
    ['gionoi', 'Nơi làm giỗ', 'text'], ['gioai', 'Ai lo giỗ', 'text'], ['giomon', 'Món cúng', 'area']] }
};
F.tk = { ten: 'lần khám thai', f: [['ai', 'Của bé nào', 'who', 1], ['lan', 'Lần khám thứ', 'num', 0, [1, 60]], ['ngay', 'Ngày khám', 'date', 0, 'past'], ['tuan', 'Tuổi thai (ví dụ 32t4n)', 'text'], ['tim', 'Tim thai (lần/phút)', 'text'], ['can', 'Cân nặng ước tính (g)', 'num', 0, [1, 7000]], ['bpv', 'Bách phân vị trên phiếu', 'text'], ['bpd', 'Đường kính lưỡng đỉnh (BPD)', 'text'], ['hc', 'Chu vi vòng đầu (HC)', 'text'], ['fl', 'Xương đùi (FL)', 'text'], ['ketluan', 'Phiếu ghi', 'area'], ['ghichu', 'Ghi chú', 'area']] };
F.gc = { ten: 'bài', f: [['ten', 'Tiêu đề', 'text', 1], ['loai', 'Nhóm', 'pick', 0, ['Kiến thức', 'Khẩn cấp', 'Lời dặn của bác sĩ']], ['noidung', 'Nội dung', 'area', 1], ['nguon', 'Nguồn (bác sĩ, sách, đường dẫn)', 'text']] };
F.hb = { ten: 'câu hỏi cho bác sĩ', f: [['ai', 'Hỏi cho ai', 'who', 1], ['ten', 'Câu hỏi', 'area', 1], ['hen', 'Ngày khám dự kiến', 'date'], ['bs', 'Hỏi bác sĩ nào, ở đâu', 'text'], ['ngay', 'Ngày đã hỏi', 'date', 0, 'past'], ['traloi', 'Bác sĩ trả lời, lời dặn', 'area']] };
F.db = { ten: 'nơi khám, bác sĩ', f: [['ten', 'Tên', 'text', 1], ['loai', 'Loại', 'pick', 0, ['Bác sĩ', 'Phòng khám', 'Bệnh viện', 'Tiêm chủng', 'Nhà thuốc', 'Khác']], ['khoa', 'Chuyên khoa', 'text'], ['ai', 'Khám cho ai', 'whos'], ['sdt', 'Điện thoại', 'tel'], ['diachi', 'Địa chỉ', 'text'], ['gio', 'Giờ làm việc', 'text'], ['ghichu', 'Ghi chú', 'area']] };
F.mn = { ten: 'món đã thử', f: [['ai', 'Bé nào', 'who', 1], ['ten', 'Món', 'text', 1], ['ngay', 'Ngày thử', 'date', 0, 'past'], ['pu', 'Bé thế nào', 'pick', 0, ['Thích', 'Bình thường', 'Không thích', 'Nghi dị ứng', 'Bác sĩ xác nhận dị ứng']], ['ghichu', 'Phản ứng, ghi chú', 'area']] };
F.td = { ten: 'lần theo dõi', f: [['ai', 'Của ai', 'who', 1], ['ngay', 'Ngày', 'date', 1, 'past'], ['gio', 'Giờ', 'time', 1], ['nhiet', 'Nhiệt độ (°C)', 'num', 0, [34, 43]], ['thuoc', 'Thuốc vừa uống, liều', 'text'], ['non', 'Nôn (số lần)', 'num', 0, [0, 50]], ['di', 'Đi ngoài (số lần)', 'num', 0, [0, 50]], ['ghichu', 'Ghi chú', 'area']] };
F.dk = { ten: 'lịch khám định kỳ', f: [['ai', 'Của ai', 'who', 1], ['loai', 'Khám gì', 'pick', 1, ['Răng', 'Mắt', 'Tổng quát', 'Nhi', 'Phụ khoa', 'Khác']], ['gan', 'Lần khám gần nhất', 'date', 0, 'past'], ['cach', 'Khám lại sau mấy tháng', 'num', 0, [1, 120]], ['hen', 'Hoặc ngày hẹn cụ thể', 'date'], ['gio', 'Giờ hẹn', 'time'], ['noi', 'Nơi khám', 'text'], ['ghichu', 'Kết quả, ghi chú', 'area']] };
F.ts = { ten: 'tiền sử gia đình', f: [['ben', 'Bên nào', 'pick', 1, ['Bên ba', 'Bên mẹ']], ['nguoi', 'Người có bệnh (ví dụ Ông nội)', 'text', 1], ['ten', 'Bệnh', 'text', 1], ['tuoi', 'Phát hiện lúc bao nhiêu tuổi', 'text'], ['chac', 'Mức chắc chắn', 'pick', 0, ['Có kết quả xét nghiệm', 'Bác sĩ chẩn đoán', 'Nghe kể lại']], ['ghichu', 'Ghi chú', 'area']] };
F.kk = { ten: 'đợt khám', f: [['ai', 'Của ai', 'who', 1], ['ngay', 'Ngày khám (hoặc ngày xét nghiệm)', 'date', 1, 'past'], ['loai', 'Loại', 'pick', 0, ['Hằng năm', 'Đột xuất']], ['noi', 'Nơi khám', 'text'], ['xeploai', 'Xếp loại sức khỏe', 'text'], ['vande', 'Vấn đề ghi trên phiếu', 'area'], ['denghi', 'Đề nghị của bác sĩ', 'area'], ['hinhanh', 'Siêu âm, X-quang, điện tim (mỗi dòng một mục)', 'area'], ['tin', 'Số liệu', 'pick', 0, ['Theo phiếu gốc', 'Chưa đối chiếu']], ['nguon', 'Nguồn số liệu', 'text'], ['link', 'Link phiếu gốc (Drive, Notion)', 'text'], ['ghichu', 'Ghi chú', 'area']] };
F.xn = { ten: 'kết quả xét nghiệm', f: [['ai', 'Của ai', 'who', 1], ['dot', 'Mã đợt', 'text'], ['ngay', 'Ngày', 'date'], ['ma', 'Mã chỉ số', 'text'], ['ten', 'Tên chỉ số trên phiếu', 'text', 1], ['kq', 'Kết quả', 'text', 1], ['dv', 'Đơn vị', 'text'], ['tc', 'Khoảng tham chiếu trên phiếu', 'text'], ['co', 'Đánh dấu (để trống thì app so với tham chiếu)', 'pick', 0, ['Cao', 'Thấp', 'Dương tính', 'Không lệch']], ['ghichu', 'Ghi chú', 'area']] };
F.dc = { ten: 'món cần mua', f: [['ten', 'Cần mua gì', 'text', 1], ['sl', 'Số lượng (ví dụ 10 quả)', 'text'], ['ghichu', 'Ghi chú', 'text']] };
F.ma = { ten: 'món ăn', f: [['ten', 'Tên món', 'text', 1], ['loai', 'Loại', 'pick', 1, ['Món mặn', 'Canh', 'Rau', 'Món nước', 'Ăn sáng', 'Khác']], ['nl', 'Nguyên liệu để đi chợ, cách nhau bằng dấu phẩy', 'area'], ['luong', 'Lượng cụ thể, mỗi dòng một thứ (ví dụ 500 g thịt)', 'area'], ['cach', 'Cách nấu, mỗi dòng một bước', 'area'], ['cua', 'Học từ ai (ví dụ Bà ngoại)', 'text'], ['ghichu', 'Ghi chú, lời dặn', 'area']] };
F.tu = { ten: 'thực đơn', f: [['ngay', 'Ngày', 'date', 1], ['mon', 'Các món', 'mons']] };
F.vn = { ten: 'việc nhà định kỳ', f: [['ten', 'Việc gì', 'text', 1], ['so', 'Cách bao lâu làm một lần', 'num', 1, [1, 999]], ['dv', 'Tính theo', 'pick', 1, ['Ngày', 'Tuần', 'Tháng']], ['gan', 'Lần gần nhất đã làm', 'date', 0, 'past'], ['ai', 'Người phụ trách', 'whos'], ['ghichu', 'Ghi chú', 'area']] };
F.gt = { ten: 'giấy tờ, bảo hành', f: [['ten', 'Tên (ví dụ Đăng kiểm xe)', 'text', 1], ['loai', 'Loại', 'pick', 0, ['Xe', 'Bảo hiểm', 'Giấy tờ', 'Bảo hành', 'Khác']], ['het', 'Ngày hết hạn', 'date', 1], ['bao', 'Nhắc trước mấy ngày', 'num', 0, [0, 365]], ['ai', 'Của ai', 'whos'], ['ghichu', 'Ghi chú (đừng ghi số giấy tờ)', 'text']] };
F.gn = { ten: 'ghi chú', f: [['phan', 'Phần', 'text'], ['ten', 'Tên', 'text'], ['nhom', 'Nhóm', 'text'], ['ai', 'Của ai', 'who'], ['ngay', 'Ngày', 'date'], ['gia', 'Giá trị', 'text'], ['dip', 'Dịp, hãng', 'text'], ['noidung', 'Nội dung', 'area'], ['mo', 'Ngày mở', 'date']] };
var TB = Object.keys(F);
var IC = {
  thu: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M4 7.500l8 6 8-6"/>', khoa: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2"/>', anh: '<rect x="3" y="4.500" width="18" height="15" rx="2.500"/><circle cx="8.500" cy="9.500" r="1.800"/><path d="M4 17.500l5-4.500 3.500 3 3-3 4.500 4"/>',
  o4: '<rect x="3.500" y="3.500" width="7" height="7" rx="2"/><rect x="13.500" y="3.500" width="7" height="7" rx="2"/><rect x="3.500" y="13.500" width="7" height="7" rx="2"/><rect x="13.500" y="13.500" width="7" height="7" rx="2"/>', cho: '<path d="M4 10h16l-1.500 9a1.500 1.500 0 0 1-1.500 1.200H7A1.500 1.500 0 0 1 5.500 19zM8 10l3-6M16 10l-3-6M10 14v3M14 14v3"/>',
  choi: '<path d="M20 3.500l-7 7M10.500 8.500l5 5M10.500 8.500C8 10 5 11 3 11.500c1.500 4 4.500 7.500 9 9.500 .5-2.500 2-5 3.500-7.500M7 15.500l2-2M10 18l1.500-2"/>',
  the: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16q3-2.500 6 0M14 10h4M14 14h4"/>', vali: '<rect x="4" y="8" width="16" height="12" rx="2.500"/><path d="M9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M9 12v4M15 12v4"/>', hop: '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>',
  qua: '<path d="M4 9h16v4H4zM5.500 13v7h13v-7M12 9v11M12 9C8 9 7 4 9.500 4S12 7 12 9c0-2 0-5 2.500-5S16 9 12 9z"/>', ao: '<path d="M8 4L3 7.500l2.500 4L7 10.500V20h10v-9.500l1.500 1 2.500-4L16 4q-4 3-8 0z"/>',
  xuong: '<path d="M6 9l6 6 6-6"/>', dau: '<path d="M5 12.5l4.500 4.500L19 7.500"/>',
  binh: '<path d="M10 2h4v3h-4zM8 5h8v3H8zM8 8l-1 3v9a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-9l-1-3M7 13h4M7 17h4"/>', hoi: '<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M9.500 8.500a2.500 2.500 0 1 1 3.500 2.300q-1 .5-1 1.700M12 14.500h.01"/>', vien: '<path d="M4 21V6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v15M2 21h20M12 8v5M9.500 10.500h5M10 21v-4h4v4"/>',
  hoc: '<circle cx="9" cy="6" r="3.500"/><path d="M4 21v-4a5 5 0 0 1 5-5h1"/><circle cx="17" cy="15" r="2.500"/><path d="M13 15h-2M17 9V7M21.500 11l1-1M17 21v2"/>', nhiet: '<path d="M10 14V5a2.500 2.500 0 0 1 5 0v9a4.500 4.500 0 1 1-5 0zM12.500 9v8M18 6h3M18 10h3"/>', lua: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2.500-5 0 2 1 3 2 3C12 9 11 5 12 2z"/>',
  dau2: '<circle cx="11" cy="13" r="8"/><path d="M8 16.500q3-2.500 6 0M8 11h.01M14 11h.01M17 3l1.500 3L22 6.500l-3 2"/>', nuoc: '<path d="M12 3c3 4.500 6 7.500 6 11.500a6 6 0 0 1-12 0C6 10.500 9 7.500 12 3z"/>', doc: '<path d="M9 3h6M10 3v5L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3L14 8V3M7.500 14h9"/>', dien: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  bangt: '<rect x="3" y="4" width="18" height="12.500" rx="2"/><path d="M8 20.500l1.500-4M16 20.500l-1.500-4M7 12l2.500-4 2.500 4zM15 8.500h2.500v2.500H15z"/>',
  rubikd: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9M8 5.250l8 4.500v9M16 5.250l-8 4.500v9M4 12l8 4.500 8-4.500"/>',
  logic: '<path d="M9 4h6v3.500a2 2 0 1 0 0 4V15h-3.500a2 2 0 1 1-4 0H4V9h3.500a2 2 0 1 0 1.500-3.300z"/><path d="M15 15v5H4v-5M15 9h5v11h-5"/>', capd: '<rect x="3" y="6" width="10" height="13" rx="2"/><path d="M10 3h8a3 3 0 0 1 3 3v10M8 10.500l.8 1.700 1.700.8-1.700.8L8 15.500l-.8-1.700L5.500 13l1.700-.8z"/>', quyd: '<circle cx="5.500" cy="12" r="2.800"/><rect x="10" y="9.200" width="5.600" height="5.600" rx="1"/><path d="M19 10.500a1.500 1.500 0 1 1 2 1.400q-.700.300-.700 1.100M20.300 15.500h.01"/>', carod: '<path d="M8.500 3v18M15.500 3v18M3 8.500h18M3 15.500h18"/>', sudod: '<rect x="3.500" y="3.500" width="17" height="17" rx="2"/><path d="M12 3.500v17M3.500 12h17M7.500 6.700v2M16.200 15l-1 3h2.300M16.700 16.500v2.500"/>', vuad: '<path d="M8 17c0-4 2-5.500 4-8-1 0-3 1.500-4.500 1.500S5.500 8.500 7 7s3-3.500 6-4l.500 2C17 6 18.500 11 17.500 17zM6.500 20.500h12"/>', tuongd: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="M12 8.500v7M9.500 11h5"/>', thapd: '<path d="M12 3.500v4M8.500 7.500h7v4h-7zM5.500 11.500h13v4h-13zM3 15.500h18v4H3z"/>', oaqd: '<rect x="2.500" y="6" width="19" height="12" rx="6"/><path d="M7.500 6v12M16.500 6v12M7.500 12h9M12 6v12"/>', mad: '<rect x="4" y="10.500" width="16" height="10" rx="2"/><path d="M8 10.500V7a4 4 0 0 1 8 0v3.500M8.500 15.500h.01M12 15.500h.01M15.500 15.500h.01"/>',
  mu: '<path d="M2 9.500L12 5l10 4.500L12 14z"/><path d="M6 11.500v4.500q6 4 12 0v-4.500M22 9.500V15"/>',
  gaub: '<circle cx="12" cy="13" r="7.500"/><circle cx="5.500" cy="6" r="2.500"/><circle cx="18.500" cy="6" r="2.500"/><path d="M9.500 11.500h.01M14.500 11.500h.01M10 15.500q2 1.800 4 0"/>', noi2: '<path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM2.500 12.500H5M19 12.500h2.500M4 7.500h16M12 7.500V5"/>',
  canh: '<path d="M12 3L2 20h20zM12 10v4M12 17h.01"/>', bat: '<path d="M3 12h18a9 9 0 0 1-18 0zM8 8q-1-2 0-4M12 8q-1-2 0-4M16 8q-1-2 0-4"/>', trang: '<path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/>', but: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', sach: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 1h13v-3"/>',
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2v5M16 2v5"/>',
  heart: '<path d="M12 21C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 21z"/>', list: '<path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  noi: '<path d="M4 5h11a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M20 9.500a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2v3l-4-3h-4"/>', nen: '<rect x="8" y="11" width="8" height="10" rx="1.500"/><path d="M12 11V9M12 8.500c-2.200-1.700-1.200-3.700 0-6 1.200 2.300 2.200 4.300 0 6zM5 21h14"/>',
  goi: '<path d="M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', gio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>', tim: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  cay: '<rect x="8" y="2.500" width="8" height="5" rx="1.500"/><rect x="2" y="16.500" width="8" height="5" rx="1.500"/><rect x="14" y="16.500" width="8" height="5" rx="1.500"/><path d="M12 7.500V12M6 16.500V12h12v4.500"/>',
  gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', shot: '<path d="M18 2l4 4M17 7l3-3M19 9L9 19l-4 1 1-4L16 6zM5 20l-3 2M10 12l3 3"/>',
  ruler: '<path d="M3 17L17 3l4 4L7 21zM8 12l2 2M11 9l2 2M14 6l2 2"/>', star: '<path d="M12 3l3 6 6 1-4.500 4.500L17.500 21 12 18l-5.500 3 1-6.500L3 10l6-1z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>'
};
var ic = function (n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; };
var MAUSAC = ['#f2b824', '#f4a58a', '#8fd0b5', '#a9c8f0', '#e5b8dd', '#cbd67a', '#f0cfa0'];

/* ---------- Dữ liệu: bản từ Sheet + hàng chờ gửi ---------- */
var base = ls.json('data', null), Q = ls.json('queue', []), D = {}, net = false, err = '', nghi = 0, tuChoi = 0, timer = 0, phien = 0, dangGui = null, lichGoi = null, daDoc = false, lanDoc = 0;
var S = { tab: 'home', who: '', sub: 'chung', y: 0, all: false, gpo: {} };
function apply(dst, items) {
  items.forEach(function (it) {
    if (it.mat || (it.x && it.xd)) return;   // đang chờ người dùng chọn
    var L = dst[it.t] = dst[it.t] || [], i = L.findIndex(function (r) { return r.id === it.id; });
    if (it.x) { if (i >= 0) L.splice(i, 1); return; }
    if (i < 0) { if (it.n) L.push(Object.assign({ id: it.id }, it.d)); return; }
    var old = L[i].ten; Object.assign(L[i], it.d);
    if (it.t === 'tv' && it.d.ten && it.d.ten !== old) TB.forEach(function (t) { if (t !== 'tv') dst[t].forEach(function (r) { r.ai = names(r.ai).map(function (x) { return x === old ? it.d.ten : x; }).join(', '); }); });
  });
}
/* Ô số ghi tay trong Sheet có khi là chữ, dấu phẩy hoặc 0. App coi ô không đọc được là trống, và nhớ chữ gốc ở THO để khi sửa không tưởng là máy kia sửa */
var THO = {}, SOF = null;
function locSo() {
  if (!SOF) { SOF = {}; TB.forEach(function (t) { SOF[t] = F[t].f.filter(function (f) { return f[2] === 'num'; }); }); } THO = {};
  TB.forEach(function (t) { SOF[t].forEach(function (f) { D[t].forEach(function (r) {
    var v = r[f[0]]; if (v === undefined || v === null || v === '') return; var n = typeof v === 'number' ? v : Number(String(v).trim().replace(',', '.')), x = isFinite(n) && n >= 0 && (n > 0 || f[4][0] <= 0) ? n : '';
    if (x !== v) { if (String(x) !== String(v)) THO[t + ':' + r.id + ':' + f[0]] = v; r[f[0]] = x; }
  }); }); });
}
var veTho = function (t, r) {   // từ dòng đang hiện về đúng dạng trong Sheet
  var o = Object.assign({}, r); delete o.id; delete o.sua; Object.keys(o).forEach(function (k) { var x = THO[t + ':' + r.id + ':' + k]; if (x !== undefined && o[k] === '') o[k] = x; });
  if (t === 'gp') { o.goi = [r.goi, r.tg ? '(' + r.tg + ')' : ''].filter(Boolean).join(' '); delete o.tg; } return o;
};
function rebuild() { dung(); timLa(); }
function dung() { D = JSON.parse(JSON.stringify(base || {})); TB.forEach(function (t) { D[t] = D[t] || []; }); D.tx = D.tx || []; apply(D, Q);
  TB.forEach(function (t) { D[t] = D[t].filter(function (r) { return !r.sua || Object.keys(r).some(function (k) { return k !== 'id' && k !== 'sua' && r[k] !== ''; }); }); });   // dòng bị xóa trắng trong Sheet, chỉ còn dấu ai sửa
  locSo();
  /* Tên thường gọi nằm chung cột Cách gọi trong Sheet, dạng "Cô Hai (Bi)" */
  D.gp.forEach(function (p) { var m = /^([^()]*)\(([^()]*)\)$/.exec(String(p.goi || '').trim()); p.tg = m ? m[2].trim() : ''; if (m) p.goi = m[1].trim(); }); }
function names(s) { return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
var rid = function () { var a = new Uint8Array(9); crypto.getRandomValues(a); return 'a' + Array.from(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); };
function push(items) {
  items = txGoi(items).concat(items);   // xóa thì chép vào Thùng rác trước
  var ds = dauSua(); items = items.map(function (it) { return it.x || !it.d ? it : Object.assign({}, it, { d: Object.assign({}, it.d, { sua: ds }) }); });
  if (C.demo) { apply(base, items); rebuild(); render(); return true; }
  var next = Q.slice();
  items.forEach(function (it) {   // sửa một dòng đang bị giữ lại vì sai: gộp vào bản mới rồi gửi lại cả dòng
    var i = next.findIndex(function (q) { return (q.loi || q.xd) && q.t === it.t && q.id === it.id; });
    next.push(i < 0 ? it : gop(next.splice(i, 1)[0], it));
  });
  hetCho = !ls.set('queue', JSON.stringify(next)); if (hetCho) { bar(); return false; }
  Q = next; rebuild(); render(); sync(); return true;
}
/* Dòng Sheet báo sai dữ liệu được đánh dấu loi, nằm lại trên máy để người dùng sửa hoặc bỏ. Các dòng khác vẫn gửi tiếp */
var SAI = /^(Ngày không hợp lệ|Số không hợp lệ|Ảnh quá lớn|Thiếu id)/;
var giuCho = function (it) { return !!(it.loi || it.xd || it.mat); };
var choGui = function () { return Q.filter(function (it) { return !giuCho(it); }); };
var dongLoi = function () { return Q.filter(giuCho); };
function gop(cu, moi) {
  if (moi.x || cu.x) return moi;
  var o = { t: moi.t, id: moi.id, n: cu.n || moi.n, d: Object.assign({}, cu.d, moi.d) }; if (cu.g || moi.g) o.g = Object.assign({}, moi.g, cu.g); if (cu.bt || moi.bt) o.bt = (cu.bt || []).concat(moi.bt || []); return o;
}
/* Form sửa ghi kèm g = giá trị lúc mở form. Trước khi gửi, app đọc Sheet: ô đã khác g là máy kia vừa sửa, giữ lại (xd) để người dùng chọn */
var chuan = function (v) { return String(v === undefined || v === null ? '' : v).replace(/\r\n/g, '\n').trim(); };
var boId = function (r) { var o = Object.assign({}, r); delete o.id; delete o.sua; return o; };
function xoaKhac(r, g, g0) {   // các ô trong Sheet khác với lúc bấm Xóa. g: như đang hiện, g0: như Sheet lúc đó
  var x = null; Object.keys(Object.assign({}, g, r)).forEach(function (k) { if (k === 'id' || k === 'sua') return; var a = chuan(r[k]); if (a !== chuan(g[k]) && a !== chuan((g0 || g)[k])) (x = x || {})[k] = r[k] === undefined ? '' : r[k]; }); return x;
}
function matDong(it, cu) { var r = cu && (cu[it.t] || []).find(function (o) { return o.id === it.id; }); return Object.assign({}, it, { mat: r ? boId(r) : Object.assign({}, it.g) }); }
function xungDot(cu) {
  var X = JSON.parse(JSON.stringify(base)); TB.forEach(function (t) { X[t] = X[t] || []; });
  for (var i = 0; i < Q.length; i++) {
    var it = Q[i]; if (giuCho(it)) continue;
    var r = it.g && X[it.t].find(function (o) { return o.id === it.id; }), x = null, sau = Q.slice(i).filter(function (q) { return q.t === it.t && q.id === it.id; });
    if (it.x) {   // xóa từ form: dòng, hoặc kết quả xét nghiệm của đợt khám, đã khác lúc bấm thì hỏi lại
      if (r) {
        var con = Q.filter(function (q) { return q.theo === it.id; }), nay = it.t === 'kk' ? X.xn.filter(function (o) { return o.dot === it.id; }) : []; x = xoaKhac(r, it.g, it.g0);
        if (nay.some(function (o) { var q = con.find(function (c) { return c.id === o.id; }); return !q || xoaKhac(o, q.gx); })) x = x || {};
        if (x) { Q = Q.filter(function (q) { return q.theo !== it.id; }); Q[i] = Object.assign({}, it, { xd: x }); continue; }
      }
      apply(X, [it]); continue;
    }
    if (it.bt && r) { it = Q[i] = Object.assign({}, it, { d: Object.assign({}, it.d, btSoan(it.bt.reduce(btNhap, btDoc(r.gia)))) }); apply(X, [it]); continue; }   // buổi bài tập: áp từng thay đổi lên bản mới nhất trong Sheet
    if (it.g && !r && !it.n && sau.length < 2) { if (it.t === 'gn' && !it.g.phan && /^\{"v":1,"i"/.test(it.d.noidung || '')) Q.splice(i--, 1); else Q[i] = matDong(it, cu); continue; }
    if (r) Object.keys(it.g).forEach(function (k) {   // Sheet đang giữ đúng giá trị máy này đã gửi thì không phải máy kia sửa
      var a = chuan(r[k]); if (a !== chuan(it.g[k]) && !sau.some(function (q) { return q.d && q.d[k] !== undefined && chuan(q.d[k]) === a; })) (x = x || {})[k] = r[k] === undefined ? '' : r[k];
    });
    if (!x) { apply(X, [it]); continue; }
    if (it.t === 'gn' && phMa(r.phan) === 'mkk') { Q.splice(i--, 1); continue; }   // khóa chung: bản trong Sheet luôn thắng, mkFormLuu tự báo
    if (sau.length > 1) { Q[Q.indexOf(sau[1])] = gop(it, sau[1]); Q.splice(i--, 1); } else Q[i] = Object.assign({}, it, { xd: x });
  }
  ls.set('queue', JSON.stringify(Q));
}
/* 5. Đổi tên gọi: ghi chép còn mang tên cũ (máy kia ghi lúc chưa biết tên mới) thì đổi theo. Nhận ra người bằng id */
function theoTen(cu) {
  var co = {}, doi = {}, them = []; base.tv.forEach(function (p) { co[p.ten] = 1; });
  (cu && cu.tv || []).forEach(function (o) { var n = base.tv.find(function (p) { return p.id === o.id; }); if (n && n.ten && o.ten && n.ten !== o.ten && !co[o.ten]) doi[o.ten] = n.ten; });
  if (!Object.keys(doi).length) return;
  var sua = function (ai) { return names(ai).map(function (x) { return doi[x] || x; }).join(', '); }, la = function (ai) { return names(ai).some(function (x) { return doi[x]; }); };
  Q = Q.map(function (it) { return it.d && it.t !== 'tv' && la(it.d.ai) ? Object.assign({}, it, { d: Object.assign({}, it.d, { ai: sua(it.d.ai) }) }) : it; });
  TB.forEach(function (t) { if (t !== 'tv') (base[t] || []).forEach(function (r) { if (la(r.ai)) them.push({ t: t, id: r.id, d: { ai: sua(r.ai) } }); }); });
  Q = Q.concat(them); ls.set('queue', JSON.stringify(Q)); if (doi[S.who]) S.who = doi[S.who];
}
/* Ghi chép mang tên không khớp thành viên nào thì không hiện ở trang ai */
var laTen = {}, COAI = [];
function timLa() {
  var co = {}, bo = ls.json('boten', []); laTen = {}; if (C.demo || !D.tv.length) return; D.tv.forEach(function (p) { co[p.ten] = 1; });
  if (!COAI.length) COAI = TB.filter(function (t) { return t !== 'gp' && F[t].f.some(function (f) { return f[0] === 'ai'; }); });
  COAI.forEach(function (t) { D[t].forEach(function (r) { names(r.ai).forEach(function (x) { if (!co[x] && bo.indexOf(x) < 0) (laTen[x] = laTen[x] || []).push([t, r.id]); }); }); });
}
function giuLai(it, loi) {
  var i = Q.indexOf(it), j = Q.findIndex(function (q, k) { return k > i && q.t === it.t && q.id === it.id; });
  if (j < 0) Q[i] = Object.assign({}, it, { loi: loi }); else { Q[j] = gop(it, Q[j]); Q.splice(i, 1); }
  ls.set('queue', JSON.stringify(Q));
}
/* Đổi lỗi kỹ thuật thành câu dễ hiểu. Câu tiếng Việt do Apps Script của app viết thì giữ nguyên */
var loiChu = function (m) { m = String(m || ''); return /[à-ỹđ]/i.test(m) ? m : 'Google đang trục trặc.'; };
function loiMang(e) { return e.name === 'AbortError' ? 'Google trả lời quá chậm.' : navigator.onLine === false ? 'Đang mất mạng.' : e.name !== 'SyntaxError' && /fetch|network|load failed/i.test(e.message) ? 'Không kết nối được tới Google.' : loiChu(e.message); }
/* Gỡ dữ liệu hoặc đổi mã: dừng mọi lượt đang chạy. Câu trả lời về muộn thuộc phiên cũ thì bỏ, không ghi lại vào máy */
function huyLuot() {
  phien++; clearTimeout(timer); net = false; lichNet = false; lichDung(); nghi = 0; tuChoi = 0; err = ''; daDoc = false;
  [dangGui, lichGoi].forEach(function (c) { if (c) c.abort(); }); dangGui = lichGoi = null;
}
/* Trang tính chính đang có số liệu mà Sheet trả về trống trơn: có thể bị xóa hoặc đổi tên. Không chép đè bản trên máy, để người dùng quyết định */
var trongDs = [], trongNhan = false;
function trongTat(d, gui) {
  if (!base || trongNhan) return [];
  return ['tv', 'sk', 'cs', 'ti', 'be', 'kn', 'kh', 'gp'].filter(function (t) { return !(d[t] || []).length && (base[t] || []).filter(function (r) { return !gui.some(function (it) { return it.x && it.t === t && it.id === r.id; }); }).length > 2; });
}
function sync() {
  if (C.demo || net || !ls.get('key') || !api()) return;
  clearTimeout(timer);
  var batch = choGui().slice(0, nghi ? Math.ceil(nghi / 2) : 200), send = batch.length > 0, soat = send && !daDoc && batch.some(function (it) { return it.g; }); net = true; bar();
  if (soat) send = false;   // có ô sửa từ form: đọc Sheet trước xem máy kia có vừa sửa không
  daDoc = false;
  var ph = phien, ctl = dangGui = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 60000);
  fetch(api(), { method: 'POST', redirect: 'follow', signal: ctl.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: ls.get('key'), action: send ? 'save' : 'all', items: send ? batch.map(function (it) { return { t: it.t, id: it.id, d: it.d, n: it.n, x: it.x }; }) : [], cot: COT }) })
    .then(function (r) { if (!r.ok) throw new Error('Google trả lỗi ' + r.status); return r.json(); })
    .then(function (r) {
      if (ph !== phien) return;
      net = false; if (r.version) ls.set('ban', r.version);
      if (!r.ok) {
        if (r.auth) { ls.del('key'); ls.del('data'); ls.del('nhap'); base = null; rebuild(); render(); setup(r.error); return; }
        if (send && SAI.test(r.error)) {   // Sheet kiểm cả lô trước khi ghi nên chưa ghi gì: chia đôi lô để tìm đúng dòng sai
          if (batch.length > 1) nghi = batch.length; else { nghi = 0; giuLai(batch[0], r.error); }
          err = ''; sync(); return;
        }
        if (!r.wait) tuChoi++;   // lỗi tạm của Google: giữ nguyên hàng chờ, tự gửi lại, mỗi lần cách xa hơn
        later(loiChu(r.error), r.wait ? 0 : Math.min(45000 * Math.pow(2, tuChoi - 1), 300000)); return;
      }
      var gui = send ? batch : [], mat = trongTat(r.data, gui);
      if (send) { Q = Q.filter(function (it) { return batch.indexOf(it) < 0; }); ls.set('queue', JSON.stringify(Q)); nghi = Math.max(0, nghi - batch.length); }
      if (mat.length) { apply(base, gui); ls.set('data', JSON.stringify(base)); trongDs = mat; tuChoi = 0; err = ''; rebuild(); render(); return; }
      trongDs = []; trongNhan = false;
      var cu = base, hut = send ? batch.filter(function (it) { return it.g && !it.x && !it.n && (r.missing || []).some(function (m) { return (m && m.id || m) === it.id; }); }) : [];
      if (hut.length) { Q = hut.map(function (it) { return matDong(it, cu); }).concat(Q); ls.set('queue', JSON.stringify(Q)); }   // máy kia xóa đúng lúc đang gửi: giữ chữ lại để hỏi
      var moi = JSON.stringify(r.data), khac = send || hut.length || err || moi !== ls.get('data'); err = ''; tuChoi = 0; lanDoc = Date.now();
      base = r.data; ls.set('data', moi); theoTen(cu); if (soat) { daDoc = true; xungDot(cu); }
      if (khac || soat || drawn !== today()) { rebuild(); render(); } else bar();   // không có gì mới thì không vẽ lại
      if (!choGui().length) { tuGop(); btGop(); txDon(); } if (choGui().length) sync(); else lichGui();
    })
    .catch(function (e) { if (ph !== phien) return; net = false; later(loiMang(e)); })
    .finally(function () { clearTimeout(t); });
}
/* ---------- Nhắc qua Google Calendar: script riêng, mã riêng. Lỗi ở đây không ảnh hưởng tới đồng bộ Sheet ---------- */
var lichNet = false, lichLan = 0, lichHen = 0, LICHCHO = [4, 10, 20, 40];   // đứt giữa chừng thì gửi lại sau từng ấy giây: phần script đã ghi không mất, lượt sau ghi tiếp
function lichDung() { clearTimeout(lichHen); lichHen = 0; lichLan = 0; }
var lichApi = function () { var u = String(C.lichUrl || '').trim(); return EXEC.test(u) ? u : ''; };
/* Sự kiện có giờ: lịch Google báo trước một tiếng nên mốc đặt sớm hơn một tiếng, giờ thật nằm trong tên */
var lichGio = function (g) { return g ? ' (' + g + ')' : ''; }, lichTruoc = function (g) { return g ? (g < '01:00' ? '00:00' : z2(Number(g.slice(0, 2)) - 1) + g.slice(2)) : ''; };
function lichDs(t) {   // mọi mốc trong 12 tháng tới: [khóa, ngày, tên], việc có giờ thêm giờ. Khám, tiêm chỉ ghi tên ngắn
  var co = {}, ra = [], cuoi = addM(t, 12), gan = addM(t, 3), them = function (k, d, ten, gio) { k = (k + ':' + d).slice(-200); ten = String(ten || '').trim(); if (ten && !co[k] && /^\d{4}-\d\d-\d\d$/.test(d)) { co[k] = 1; ra.push(gio ? [k, d, ten, gio] : [k, d, ten]); } };
  occ(t, cuoi).forEach(function (o) {
    var id = o.t + ':' + o.r.id;
    if (o.t === 'ti') them('ti:' + o.r.ai, o.d, 'Tiêm chủng: ' + o.r.ai);
    else if (o.cho) { if (!daCb(o.r, o.cho)) them(id + ':cb', o.d, o.ten); }
    else if (o.t === 'sk' && o.r.lap === HTU && o.d > gan) return;   // lặp hằng tuần chỉ gửi trước 3 tháng, mở app là tự nối thêm
    else if (o.t === 'sk') them(id, o.d, (o.r.loai === 'Lịch khám' ? 'Lịch khám' + (o.r.ai ? ': ' + o.r.ai : '') : o.ten) + lichGio(o.g), lichTruoc(o.g));
    else if (o.t === 'kh' && o.r.loai === 'Sức khỏe') them(id, o.d, 'Việc sức khỏe' + (o.r.ai ? ': ' + o.r.ai : ''), gioV(o.r));
    else if (o.t === 'tv' || o.t === 'gp' || o.t === 'kh' || o.t === 'le') them(id, o.d, o.ten, o.t === 'kh' ? gioV(o.r) : '');
  });
  D.dk.forEach(function (r) { var h = dkHen(r); if (h && h >= t && h <= cuoi) them('dk:' + r.id, h, 'Lịch khám: ' + r.ai + lichGio(gioK(r)), lichTruoc(gioK(r))); });
  return ra;
}
function lichGui(ep) {   // chỉ gọi khi vừa có dữ liệu mới từ Sheet và không còn thay đổi chờ gửi
  if (C.demo || lichNet || choGui().length || !base || !D.tv.length || !lichApi() || !ls.get('lichma')) return;
  var t = today(), ma = ls.get('lichma'), ds = lichDs(t), dau = JSON.stringify([t, ds]);
  if (!ep && ls.get('lichdau') === dau) return;
  clearTimeout(lichHen); lichHen = 0; lichNet = true; lichVe();
  var ph = phien, ctl = lichGoi = new AbortController(), hen = setTimeout(function () { ctl.abort(); }, 120000), tiep = false, lai = false, bat = Date.now(), tt = function (o) { if (ph === phien && ls.get('lichma') === ma) ls.set('lichtt', JSON.stringify(Object.assign({ luc: Date.now() }, o))); };
  fetch(lichApi(), { method: 'POST', redirect: 'follow', signal: ctl.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: ma, tu: t, ds: ds }) })
    .then(function (r) { if (!r.ok) throw new Error('Google trả lỗi ' + r.status); return r.json(); })
    .then(function (r) {
      if (!r.ok) { tt({ loi: loiChu(r.error), ma: r.auth }); lai = /đang bận/.test(r.error || ''); return; }
      ls.set('lichban', String(r.version || 1)); lichLan = 0; if (r.con) { tt({ con: r.con }); tiep = true; return; }
      if (ph === phien && ls.get('lichma') === ma) ls.set('lichdau', dau); tt({ so: r.so });
    })
    .catch(function (e) {
      var s = Math.round((Date.now() - bat) / 1000), dut = navigator.onLine !== false && (e.name === 'AbortError' || (e.name !== 'SyntaxError' && /fetch|network|load failed/i.test(e.message)));
      lai = dut; tt({ loi: dut && s > 5 ? 'Kết nối tới lịch bị ngắt sau ' + s + ' giây.' : loiMang(e) });
    })
    .finally(function () { clearTimeout(hen); if (ph !== phien) return; lichNet = false;
      if (lai && ls.get('lichma') === ma && lichLan < LICHCHO.length) lichHen = setTimeout(function () { lichHen = 0; lichGui(true); }, LICHCHO[lichLan++] * 1000); else if (!tiep) lichLan = 0;
      lichVe(); if (tiep) lichGui(true); else if (ls.get('lichma') && ls.get('lichma') !== ma) lichGui(true); });
}
function lichChu() {   // [ngắn cho Cài đặt, câu đầy đủ, có lỗi]
  if (!ls.get('lichma')) return ['Chưa bật', ''];
  var x = ls.json('lichtt', {}), g = x.luc ? new Date(x.luc) : null, luc = g ? z2(g.getHours()) + ':' + z2(g.getMinutes()) + ' ngày ' + z2(g.getDate()) + '/' + z2(g.getMonth() + 1) : '';
  if (lichNet) return ['Đang gửi', 'Đang gửi sang lịch' + (x.con ? ', còn ' + x.con + ' thay đổi' : '') + '…'];
  if (x.loi && lichHen) return ['Đang gửi', x.loi + ' App đang tự gửi lại, bạn giữ app mở.'];
  if (x.loi) return ['Có lỗi', x.loi + (x.ma ? ' Tắt rồi nhập lại mã.' : ' App tự thử lại ở lần mở sau.') + ' (' + luc + ')', 1];
  return ['Đang bật', x.so !== undefined ? 'Đã cập nhật ' + x.so + ' mốc nhắc lúc ' + luc + '.' : 'Chờ gửi lần đầu.'];
}
function lichVe() { var a = $('lichT'), b = $('lichC'), x = lichChu(); if (a) a.textContent = x[0]; if (b) { b.textContent = x[1]; b.className = x[2] ? 'er' : ''; } }
function lichMo(m) {
  var on = ls.get('lichma'), x = lichChu();
  box('Nhắc qua lịch', on ? '<div class="in"><p id="lichC" class="' + (x[2] ? 'er' : '') + '" role="status">' + esc(x[1]) + '</p><p>Google Calendar nhắc lúc 20:00 hôm trước và 7:00 đúng ngày: sinh nhật, giỗ, rằm, mùng một, sự kiện, tiêm, khám, việc có hạn. Việc có đặt giờ thì nhắc lúc 20:00 hôm trước và đúng giờ đó. Sự kiện, lịch khám có giờ thì nhắc lúc 20:00 hôm trước và trước một tiếng.</p><p class="hint">Sửa trong app thì lịch đổi theo. Sửa trong Google Calendar không về app.</p><button class="btn full" data-act="lichGui">Cập nhật ngay</button><button class="btn del full" data-act="lichTat">Tắt trên máy này</button><p class="hint">Tắt thì máy này thôi gửi. Mốc đã có trong lịch vẫn nhắc.</p></div>'
    : '<form novalidate id="lichF"><p>App ghi các mốc của gia đình vào lịch Google “Gia đình” để điện thoại nhắc lúc 20:00 hôm trước và 7:00 đúng ngày.</p><label for="l_ma">Mã lịch của điện thoại này</label><input id="l_ma" autocapitalize="off" autocomplete="off" spellcheck="false"><p class="er" id="er">' + esc(m || '') + '</p><button class="btn main full">Bật</button></form>');
}
function lichBat() {
  var k = $('l_ma').value.trim(); if (k.length < 20) { $('er').textContent = 'Mã chưa đủ ký tự.'; return; }
  if (!ls.set('lichma', k)) { $('er').textContent = 'Trình duyệt không cho lưu trên máy này.'; return; }
  ls.del('lichdau'); ls.del('lichtt'); lichMo(); if (choGui().length) sync(); else lichGui(true);
}
function lichTat() { lichDung(); ['lichma', 'lichdau', 'lichtt'].forEach(ls.del); lichMo(); }
function later(m, ms) { err = m; bar(); clearTimeout(timer); timer = setTimeout(sync, ms || 45000); }
var EXEC = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;   // chỉ nhận link gốc /exec, không nhận link googleusercontent sau khi chuyển hướng
var conf = function () { var u = String(C.apiUrl || '').trim(); return EXEC.test(u) ? u : ''; };
var api = function () { return conf() || ls.get('api') || ''; };

/* ---------- Truy vấn ---------- */
var mem1 = function (n) { return D.tv.find(function (p) { return p.ten === n; }); };
var of = function (t, n) { return D[t].filter(function (r) { return names(r.ai).indexOf(n) >= 0; }); };
var by = function (k, desc) { return function (a, b) { return (String(a[k] || '9999') < String(b[k] || '9999') ? -1 : 1) * (desc ? -1 : 1); }; };
var kid = function (p) { return p && p.sinh && months(p.sinh, today()) < 216; };
var col = function (n) { return MAUSAC[Math.max(0, D.tv.findIndex(function (p) { return p.ten === n; })) % MAUSAC.length]; };
/* Hình thành viên vẽ bằng SVG, khung 64x64 */
var HINH = (function () {
  var DA = '#fbd9bd', TOC = '#3b2a26', BAC = '#b9bdc2', M = '#14261f';
  var mat = function (y, r) { return '<circle cx="' + (32 - r) + '" cy="' + y + '" r="2" fill="' + M + '"/><circle cx="' + (32 + r) + '" cy="' + y + '" r="2" fill="' + M + '"/><path d="M27.5 ' + (y + 6) + 'q4.5 4 9 0" fill="none" stroke="' + M + '" stroke-width="1.8" stroke-linecap="round"/><g fill="#f29a86" opacity=".55"><circle cx="' + (32 - r - 4) + '" cy="' + (y + 4.5) + '" r="2.4"/><circle cx="' + (32 + r + 4) + '" cy="' + (y + 4.5) + '" r="2.4"/></g>'; };
  var than = function (c, y) { return '<path d="M8 66q0-' + (66 - y) + ' 24-' + (66 - y) + 't24 ' + (66 - y) + 'z" fill="' + c + '"/>'; };
  var dau = function (y, r) { return '<path d="M27 ' + (y + 8) + 'h10v9q-5 5-10 0z" fill="#f0c3a2"/><circle cx="' + (32 - r) + '" cy="' + (y + 1) + '" r="3" fill="' + DA + '"/><circle cx="' + (32 + r) + '" cy="' + (y + 1) + '" r="3" fill="' + DA + '"/><circle cx="32" cy="' + y + '" r="' + r + '" fill="' + DA + '"/>'; };
  var nam = function (t, ao, them) { return than(ao, 44) + dau(29, 14) + '<path d="M26 44.5l6 6 6-6 3 2-5 8-4-4-4 4-5-8z" fill="#fff"/><path d="M17.5 28q-2-15 13-16.5Q46 10 46.500 28q-2.500-3-3.500-7-9 1-15-3-3 6-7 6.500-2 1-3.500 3.500z" fill="' + t + '"/>' + mat(30, 6) + (them || ''); };
  var nu = function (t, ao) { return '<path d="M15 30Q14 10.500 32 10.500T49 30q0 12 3 19-20 6-40 0 3-7 3-19z" fill="' + t + '"/>' + than(ao, 46) + dau(30, 13.500) + '<path d="M18 30q0-16 14-16.500Q46 14 46 30q-7-2-12-10-5 8-16 10z" fill="' + t + '"/>' + mat(32, 5.500); };
  /* Bé dưới 1 tuổi: đầu tròn to, tóc tơ thưa, chưa có cổ, mặc yếm */
  var be = function (ao, nhat, them) { return '<g transform="translate(32 36) scale(.9) translate(-32 -34)"><path d="M13 68q0-19 19-19t19 19z" fill="' + ao + '"/><path d="M23 49.500q9 13 18 0z" fill="' + nhat + '"/><circle cx="14.800" cy="35" r="3" fill="' + DA + '"/><circle cx="49.200" cy="35" r="3" fill="' + DA + '"/><path d="M32 15c11 0 18 7.500 18 18 0 11-8 18.500-18 18.500S14 44 14 33c0-10.500 7-18 18-18z" fill="' + DA + '"/><path d="M20.500 20.500Q25 14.500 32 14.500t11.500 6q-5-2.500-8.500-2-1.500 3.500-5 4 1.500-2 1-3.800-5 0-10.500 1.800z" fill="#6b4a3c"/><path d="M32 15q-1.500-4 2-5.500M33.500 15q1-2.500 3.500-2.500" fill="none" stroke="#6b4a3c" stroke-width="1.600" stroke-linecap="round"/><g fill="' + M + '"><circle cx="25" cy="36" r="2.300"/><circle cx="39" cy="36" r="2.300"/></g><circle cx="25.800" cy="35.200" r=".7" fill="#fff"/><circle cx="39.800" cy="35.200" r=".7" fill="#fff"/><path d="M29.500 41.500q2.500 2.800 5 0" fill="none" stroke="' + M + '" stroke-width="1.700" stroke-linecap="round"/><g fill="#f29a86" opacity=".6"><circle cx="20.500" cy="41" r="3"/><circle cx="43.500" cy="41" r="3"/></g>' + them + '</g>'; };
  var tron = function (y, r, c) { return '<path d="M8 66q0-' + (66 - y - r) + ' 24-' + (66 - y - r) + 't24 ' + (66 - y - r) + 'z" fill="' + c + '"/><circle cx="32" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; };
  return {
    ai: tron(27, 12, '#8aa8a4'), aibe: '<g transform="translate(7 12) scale(.78)">' + tron(27, 14, '#8aa8a4') + '</g>',
    ba: nam(TOC, '#2f6f8f'),
    me: nu(TOC, '#d9566b'),
    trai: than('#f08a3c', 49) + '<path d="M12.500 57q19.500-7 39 0M10 62q22-7 44 0" fill="none" stroke="#fff" stroke-width="2.200" opacity=".85"/>' + dau(32, 16) + '<path d="M15.500 32q-2-18.500 16.500-18.500T48.500 32q-2.500-2-3.500-6-6 1.500-13 1.500T19 26q-1 4-3.500 6z" fill="' + TOC + '"/><path d="M30 14q-1-5 4-6-1.500 3 1 6z" fill="' + TOC + '"/>' + mat(34.500, 6.800),
    gai: '<path d="M14 26q-10-2-9 9 1 7 6 8 5-5 5-13zM50 26q10-2 9 9-1 7-6 8-5-5-5-13z" fill="' + TOC + '"/>' + than('#f27fa0', 50) + dau(33, 15.500) + '<path d="M16 33q-1-18 16-18.500Q49 15 48 33q-3-5-4-8-12 1-24 0-1 3-4 8z" fill="' + TOC + '"/><g fill="#e6426d"><path d="M15 25l-6-4v8zM15 25l3-6 3 5zM49 25l6-4v8zM49 25l-3-6-3 5z"/></g>' + mat(35, 6.500),
    begai: be('#f27fa0', '#fff', '<g fill="#e6426d"><path d="M42 20.500l-6.500-3.500v7.500zM42 20.500l6-4.500.5 7.500z"/><circle cx="42" cy="20.500" r="1.800"/></g>'),
    betrai: be('#5b9bd5', '#fff', ''),
    ong: nam(BAC, '#5f7d6a', '<path d="M25 35.500q3.500-2.500 7 0 3.500-2.500 7 0-3.500 2.500-7 .5-3.500 2-7-.5z" fill="' + BAC + '"/>'),
    baa: '<circle cx="32" cy="10" r="6.500" fill="' + BAC + '"/>' + than('#8a6bb0', 46) + dau(30, 13.500) + '<path d="M17.500 31q-1-19 14.500-19T46.500 31q-4-3-6-9-8 3-17 0-2 6-6 9z" fill="' + BAC + '"/>' + mat(32, 5.500)
  };
})();
/* Chọn hình theo vai trò, giới tính, tuổi; thiếu thông tin thì hiện chữ cái */
var hinh = function (p) {
  var v = p.vaitro, trai = p.gioi === 'Nam', m = p.sinh ? months(p.sinh, today()) : null;
  if (v === 'Ba' || v === 'Mẹ' || v === 'Ông' || v === 'Bà') return ({ 'Ba': 'ba', 'Mẹ': 'me', 'Ông': 'ong', 'Bà': 'baa' })[v];
  if (!p.gioi || (m === null && v !== 'Con')) return '';
  return m !== null && m < 12 ? (trai ? 'betrai' : 'begai') : m === null || m < 192 ? (trai ? 'trai' : 'gai') : trai ? 'ba' : 'me';
};
/* p.hinh: trống = tự động, icon:tên, hoặc ảnh JPEG đã thu nhỏ */
var ANH = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
var veHinh = function (p, mau) {
  var h = String(p.hinh || ''), w = String(p.ten || '?').trim().split(/\s+/), g = HINH[h.indexOf('icon:') === 0 ? h.slice(5) : hinh(p)];
  if (ANH.test(h)) return '<span class="av" style="--c:' + mau + '"><img src="' + h + '" alt=""></span>';
  return '<span class="av" style="--c:' + mau + '">' + (g ? '<svg viewBox="4 3 56 56" aria-hidden="true">' + g + '</svg>' : esc(w[w.length - 1].charAt(0).toUpperCase())) + '</span>';
};
var av = function (n) { return veHinh(mem1(n) || { ten: n }, col(n)); };
/* Hình cả nhà: người lớn đứng sau, các con đứng trước, chung một nền */
var AO = { ba: '#2f6f8f', me: '#d9566b', ong: '#5f7d6a', baa: '#8a6bb0', ai: '#8aa8a4' };
function caNha() {
  var con = function (p) { return p.vaitro === 'Con' || kid(p); };
  var sau = D.tv.filter(function (p) { return !con(p); }).slice(0, 2), truoc = D.tv.filter(con).slice(0, 3);
  var hang = function (L, k, y, xa) { return L.map(function (p, i) {
    var h = String(p.hinh || ''), n = h.indexOf('icon:') === 0 && HINH[h.slice(5)] ? h.slice(5) : hinh(p) || (con(p) ? 'aibe' : 'ai'), x = 32 + (i - (L.length - 1) / 2) * xa;
    return '<g transform="translate(' + (x - 32 * k) + ' ' + y + ') scale(' + k + ')">' + (AO[n] ? '<path d="M8 65.500h48v60H8z" fill="' + AO[n] + '"/>' : '') + HINH[n] + '</g>'; }).join(''); };
  var hai = sau.length && truoc.length;
  return '<span class="av nhom"><svg viewBox="0 0 64 64" aria-hidden="true">' + (hai ? hang(sau, .62, 0, 25) + hang(truoc, truoc.length > 2 ? .42 : .52, truoc.length > 2 ? 36 : 29.500, truoc.length > 2 ? 17 : 23) : hang(sau.concat(truoc).slice(0, 3), .62, 20, 22)) + '</svg></span>';
}
function amOf(s) { var m = /^\s*(\d{1,2})\s*[\/.-]\s*(\d{1,2})\s*$/.exec(s || ''); return m && m[1] >= 1 && m[1] <= 30 && m[2] >= 1 && m[2] <= 12 ? [Number(m[1]), Number(m[2])] : null; }
/* Lặp hằng tháng theo âm lịch: ô Ngày âm ghi "1, 15". Tháng nhuận cũng tính; ngày 30 của tháng thiếu lấy ngày 29 */
var AMT = 'Hằng tháng (âm lịch)', RAM = 'Rằm, mùng 1';
function amNg(s) { var L = String(s || '').split(/[,;\s]+/).filter(Boolean).map(Number); return L.length && L.every(function (x) { return x >= 1 && x <= 30 && x % 1 === 0; }) ? L.filter(function (x, i) { return L.indexOf(x) === i; }).sort(function (x, y) { return x - y; }) : null; }
function amThang(r, a, b) {
  var N = amNg(r.am), out = []; if (!N) return out;
  for (var s = dn(a) - toLunar(a).d + 1, e = dn(b); s <= e;) {
    var l = toLunar(fromDn(s)), dai = toLunar(fromDn(s + 29)).d === 1 ? 29 : 30;
    N.forEach(function (x) { var d = fromDn(s + Math.min(x, dai) - 1); if (d >= a && d <= b) {
      var th = ' tháng ' + l.m + (l.leap ? ' nhuận' : '') + ' âm lịch', ram = r.loai === RAM && (x === 1 || x === 15);
      out.push({ d: d, ten: ram ? (x === 1 ? 'Mùng một' : 'Rằm') + th : r.ten, am: ram ? '' : Math.min(x, dai) + '/' + l.m + (l.leap ? ' nhuận' : '') + ' âm lịch' });
    } });
    s += dai;
  }
  return out;
}
/* Giờ nhắc của một việc, dạng 07:30. Không có hoặc ghi sai thì rỗng */
var gioD = function (s) { var g = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(s || '').trim()); return g && Number(g[1]) < 24 && Number(g[2]) < 60 ? z2(Number(g[1])) + ':' + g[2] : ''; }, gioV = function (r) { return r.han ? gioD(r.gio) : ''; };
/* Giờ diễn ra của sự kiện, lịch khám. Rằm, mùng 1 không có giờ; khám định kỳ chỉ có giờ khi có ngày hẹn cụ thể */
var HTU = 'Hằng tuần', gioS = function (r) { return r.lap === AMT ? '' : gioD(r.gio); }, gioK = function (r) { return r.hen && dkHen(r) === r.hen ? gioD(r.gio) : ''; }, ngG = function (d, g) { return dmy(d) + (g ? ' · ' + g : ''); };
function occKham(a, b) { var co = {}; return occ(a, b).filter(function (o) { if (o.t !== 'sk' || o.r.loai !== 'Lịch khám') return false; if (o.r.lap !== HTU) return true; return co[o.r.id] ? false : co[o.r.id] = true; }); }   // lịch khám hằng tuần chỉ lấy lần gần nhất
var hanG = function (r) { return (r.han || '9') + gioV(r); };   // để xếp thứ tự: cùng ngày thì việc không có giờ đứng trước
var byG = function (a, b) { var x = hanG(a), y = hanG(b); return x < y ? -1 : x > y ? 1 : 0; };
/* Mọi ngày xảy ra trong khoảng [a, b] */
function occ(a, b) {
  var out = [], ya = pt(a)[0], yb = pt(b)[0], add = function (d, o) { if (d >= a && d <= b) out.push(Object.assign({ d: d }, o)); };
  D.tv.forEach(function (p) {
    if (!p.sinh) return; var q = pt(p.sinh);
    for (var y = Math.max(ya, q[0] + 1); y <= yb; y++) add(iso(y, q[1], Math.min(q[2], last(y, q[1]))), { t: 'tv', r: p, ten: 'Sinh nhật ' + p.ten, s: 'Tròn ' + (y - q[0]) + ' tuổi' });
  });
  D.sk.forEach(function (r) {
    var o = { t: 'sk', r: r, g: gioS(r), ten: r.ten, s: [gioS(r), r.loai, r.ai].filter(Boolean).join(' · ') }, y, q;
    if (r.lap === AMT) { amThang(r, a, fromDn(dn(b) + 1)).forEach(function (x) { add(x.d, Object.assign({}, o, { ten: x.ten, s: x.am })); if (r.truoc) add(fromDn(dn(x.d) - 1), Object.assign({}, o, { ten: r.truoc, s: 'Việc cần làm · ' + x.ten, cho: x.d })); }); return; }
    if (r.lap === 'Hằng năm (âm lịch)') { var l = amOf(r.am); if (l) for (y = ya - 1; y <= yb; y++) add(fromLunar(l[0], l[1], y), Object.assign({}, o, { s: l[0] + '/' + l[1] + ' âm lịch' + (o.s ? ' · ' + o.s : '') })); return; }
    if (!r.ngay) return; q = pt(r.ngay);
    if (r.lap === 'Hằng năm') for (y = Math.max(ya, q[0]); y <= yb; y++) add(iso(y, q[1], Math.min(q[2], last(y, q[1]))), Object.assign({}, o, { s: (y > q[0] ? 'Năm thứ ' + (y - q[0]) : 'Năm đầu') + (o.s ? ' · ' + o.s : '') }));
    else if (r.lap === HTU) { var w = dn(r.ngay), e = r.den ? Math.min(dn(r.den), dn(b)) : dn(b); if (w < dn(a)) w += Math.ceil((dn(a) - w) / 7) * 7; for (; w <= e; w += 7) add(fromDn(w), o); }
    else if (r.lap === 'Hằng tháng') { var i = Math.max(0, months(r.ngay, a) - 1), d; while ((d = addM(r.ngay, i++)) <= b) add(d, o); }
    else add(r.ngay, o);
  });
  D.ti.forEach(function (r) { if (r.hen && (r.trangthai === 'Chưa tiêm' || r.trangthai === 'Hoãn')) add(r.hen, { t: 'ti', r: r, ten: tenMui(r), s: 'Tiêm chủng · ' + r.ai }); });
  D.kh.slice().sort(byG).forEach(function (r) { if (r.han && r.trangthai !== 'Xong') add(r.han, { t: 'kh', r: r, g: gioV(r), ten: r.ten, s: [gioV(r), r.trangthai === 'Đang làm' ? 'Việc đang làm' : 'Việc cần làm', r.loai, r.ai].filter(Boolean).join(' · ') }); });
  D.dk.forEach(function (r) { var h = dkHen(r); if (h) add(h, { t: 'dk', r: r, g: gioK(r), ten: dkTen(r) + ': ' + r.ai, s: [gioK(r), 'Khám định kỳ', r.noi].filter(Boolean).join(' · ') }); });
  D.vn.forEach(function (r) { var h = vnHan(r); if (h) add(h, { t: 'vn', r: r, ten: r.ten, s: ['Việc nhà định kỳ', r.ai].filter(Boolean).join(' · ') }); });
  gnL('thu').forEach(function (r) { if (r.mo) add(r.mo, { t: 'gn', r: r, ten: 'Mở thư: ' + r.ten, s: 'Gửi ' + r.ai }); });
  D.gt.forEach(function (r) { if (r.het) add(r.het, { t: 'gt', r: r, ten: 'Hết hạn: ' + r.ten, s: [r.loai, r.ai].filter(Boolean).join(' · ') }); });
  D.gp.forEach(function (r) { var l = amOf(r.gio); if (l) for (var y = ya - 1; y <= yb; y++) add(fromLunar(l[0], l[1], y), { t: 'gp', r: r, ten: 'Giỗ ' + gpTen(r), s: l[0] + '/' + l[1] + ' âm lịch' }); });
  VN.mocLe(a, b).forEach(function (o) { out.push({ d: o.d, t: 'le', r: { id: o.id }, ten: o.ten, s: o.s }); });
  return out.sort(function (x, y) { var u = x.d + (x.g || ''), v = y.d + (y.g || ''); return u < v ? -1 : u > v ? 1 : 0; });   // cùng ngày: không có giờ đứng trước, rồi theo giờ
}
/* So với chuẩn WHO, nội suy giữa hai mốc tháng */
function who(p, date, k, B) {   // k: 1 cân nặng, 4 chiều cao; B: bảng khác, như BMI theo tuổi
  var T = (B || M.who || {})[p.gioi]; if (!T || !p.sinh) return null;
  var x = (dn(date) - dn(p.sinh)) / 30.4375; if (x < 0 || x > 60) return null;
  var i = 1; while (T[i][0] < x) i++; var a = T[i - 1], b = T[i], f = (x - a[0]) / (b[0] - a[0]);
  return [0, 1, 2].map(function (j) { return a[k + j] + (b[k + j] - a[k + j]) * f; });
}

/* ---------- Vẽ ---------- */
var tenMui = function (r) { var m = String(r.mui || ''); return r.vacxin + (!m || m === 'Theo loại' || r.vacxin.toLowerCase().indexOf((/^\d+$/.test(m) ? 'mũi ' : '') + m.toLowerCase()) >= 0 ? '' : /^\d+$/.test(m) ? ', mũi ' + m : ' (' + m.toLowerCase() + ')'); };
var evRow = function (o) {   // việc trong kế hoạch có thêm ô đánh dấu xong
  var p = pt(o.d), kh = o.t === 'kh', qg = kh && quaGio(o.r, today()), w = '<span class="when' + (qg || (o.d < today() && kh) ? ' late' : '') + '">' + (qg ? 'Quá giờ' : o.d < today() && !kh ? '' : rel(o.d)) + '</span>', id = o.t === 'le' ? ' data-vl="d:' + o.d + '"' : ' data-open="' + o.t + ':' + esc(o.r.id) + '"';
  var g = '<span class="day"><b>' + p[2] + '</b><span>Th ' + p[1] + '</span></span><span class="g"><span class="t">' + esc(o.ten) + '</span><br><span class="s">' + esc(o.s) + '</span></span>' + w;
  if (o.cho) { var on = daCb(o.r, o.cho); return '<div class="row' + (on ? ' done' : '') + '"><button class="row g tkn"' + id + '>' + g + '</button><button class="ck cuoi' + (on ? ' on' : '') + '" data-tick="sk:' + esc(o.r.id) + '" data-cho="' + o.cho + '" aria-label="Đánh dấu ' + esc(o.ten) + '" aria-pressed="' + on + '"><i>' + (on ? '✓' : '') + '</i></button></div>'; }
  return kh ? '<div class="row"><button class="row g tkn"' + id + '>' + g + '</button><button class="ck cuoi" data-tick="kh:' + esc(o.r.id) + '" aria-label="Đánh dấu xong ' + esc(o.ten) + '" aria-pressed="false"><i></i></button></div>' : '<button class="row"' + id + '>' + g + '</button>';
};
var card = function (rows, none) { return '<div class="card">' + (rows.length ? rows.join('') : '<div class="empty">' + none + '</div>') + '</div>'; };
var line = function (t, r, a, b, c, cls) { return '<button class="row ' + (cls || '') + '" data-open="' + t + ':' + esc(r.id) + '"><span class="g"><span class="t">' + esc(a) + '</span>' + (b ? '<br><span class="s">' + esc(b) + '</span>' : '') + '</span>' + (c ? '<span class="when">' + c + '</span>' : '') + '</button>'; };
var tick = function (t, r, on, a, b, c) { return '<div class="row ' + (on && (t === 'kh' || t === 'dc' || t === 'gn') ? 'done' : '') + '"><button class="ck ' + (on ? 'on' : '') + '" data-tick="' + t + ':' + esc(r.id) + '" aria-label="Đánh dấu ' + esc(a) + '" aria-pressed="' + !!on + '"><i>' + (on ? '✓' : '') + '</i></button><button class="row g tkn" data-open="' + t + ':' + esc(r.id) + '"><span class="g"><span class="t">' + esc(a) + '</span>' + (b ? '<br><span class="s">' + esc(b) + '</span>' : '') + '</span>' + (c ? '<span class="when">' + c + '</span>' : '') + '</button></div>'; };

function head() {
  var t = today(), l = toLunar(t), p = pt(t), h, sub = '';
  if (S.tab === 'home') { h = 'Nhắc nhở'; sub = thu(t) + ', ' + p[2] + '/' + p[1] + ' · <span class="nw">' + l.d + '/' + l.m + (l.leap ? ' nhuận' : '') + ' âm</span>'; }
  else h = { cal: 'Lịch', health: 'Sức khỏe', gp: 'Cội nguồn', gd: S.gdp ? esc(S.gdp) : S.gd === 'tv' ? 'Thành viên' : S.gd ? phTen(S.gd) : 'Gia đình', ich: S.gn ? phTen(S.gn) : S.ich === 'logic' && S.lg ? (S.lgk === 'san' ? 'Đi săn sao' : S.lgk === 'bai' ? 'Bài chiếu hết' : S.lg === 'rubik' ? 'Rubik' : LD[S.lg].ten) : S.ich ? ICH[S.ich].ten : 'Tiện ích' }[S.tab];
  var lui = S.tab === 'gp' && BAN3() && (S.gpp || S.gpn || S.gpm), n = lui && gpIdx().nhanh.find(function (x) { return x.k === S.gpn; }); if (lui) h = S.gpp ? 'Hồ sơ' : S.gpm ? TRANG[S.gpm][0] : n ? n.ten.replace('Bên n', 'N') + ' ' + esc(n.cua.ai) : 'Cội nguồn';
  var bai = S.tab === 'health' && S.bai && baiTim(S.bai); var muc = S.tab === 'health' && MUC[S.muc]; if (bai) h = (MUC[S.muc] || MUC[bai.khan ? 'khan' : 'kien']).ten; else if (muc) h = muc.ten; bai = bai || muc;
  $('top').innerHTML = '<div class="hrow">' + (S.tab === 'cal' ? '<button class="gear" data-tab="' + (S.calTu || 'home') + '" aria-label="Quay lại">' + ic('left') + '</button>' : S.tab === 'gp' && !lui ? '<button class="gear" data-tab="gd" aria-label="Quay lại">' + ic('left') + '</button>' : S.tab === 'gd' && (S.gd || S.gdp) ? '<button class="gear" data-act="gdLui" aria-label="Quay lại">' + ic('left') + '</button>' : S.tab === 'ich' && S.ich ? '<button class="gear" data-act="ichLui" aria-label="Quay lại">' + ic('left') + '</button>' : lui || bai ? '<button class="gear" data-act="' + (bai ? 'baiLui' : 'gpLui') + '" aria-label="Quay lại">' + ic('left') + '</button>' : '') + '<div class="g"><h1' + (S.tab !== 'home' && h.length > 15 ? ' class="dai"' : '') + '>' + h + '</h1>' + (sub ? '<div class="hsub">' + sub + '</div>' : '') + '</div>' + (S.tab === 'home' ? '<button class="gear lichb" data-tab="cal">' + ic('cal') + 'Lịch</button>' : '') + '<button class="gear" data-act="tim" aria-label="Tìm trong app">' + ic('tim') + '</button><button class="gear" data-act="settings" aria-label="Cài đặt">' + ic('gear') + '</button></div>' +
    (S.tab === 'health' && base && D.tv.length && !bai ? '<div class="fam mep">' + (D.tv.length > 1 ? '<button data-ca="1" class="' + (S.ca && !S.mo ? 'on' : '') + '" aria-pressed="' + !!(S.ca && !S.mo) + '">' + caNha() + 'Cả nhà<small>' + D.tv.length + ' người</small></button>' : '') + D.tv.map(function (p) { return '<button data-who="' + esc(p.ten) + '" class="' + (S.mo && S.who === p.ten ? 'on' : '') + '" aria-pressed="' + !!(S.mo && S.who === p.ten) + '">' + av(p.ten) + esc(p.ten) + '<small>' + age(p.sinh) + '</small></button>'; }).join('') + '</div>' : '') +
    '<button class="sync" id="sync" data-act="sync" hidden></button>';
  $('nav').innerHTML = '<div>' + [['home', 'Sắp tới'], ['gd', 'Gia đình'], 0, ['health', 'Sức khỏe'], ['ich', 'Tiện ích']].map(function (x) { return x ? '<button data-tab="' + x[0] + '" class="' + (S.tab === x[0] || (S.tab === 'cal' && x[0] === (S.calTu || 'home')) || (S.tab === 'gp' && x[0] === 'gd') ? 'on' : '') + '">' + ic({ home: 'gio', ich: 'o4', health: 'heart', gd: 'home' }[x[0]]) + x[1] + '</button>' : '<button class="plus" data-act="add" aria-label="Ghi mới">' + ic('plus') + '</button>'; }).join('') + '</div>';
  bar();
}
var hetCho = false, barLam = '';   // bấm thanh báo thì làm gì
function bar() {
  var b = $('sync'); if (!b) return;
  var n = choGui().length, L = dongLoi(), x = L.filter(function (it) { return it.xd && !it.x; }).length, sx = L.filter(function (it) { return it.mat || (it.x && it.xd); }).length, l = L.length - x - sx, T = Object.keys(laTen);
  var v = hetCho ? ['', 'Máy hết chỗ lưu tạm, thay đổi vừa rồi chưa lưu được.'] : err ? ['', err + (n ? ' ' + n + ' thay đổi còn giữ trên máy.' : '') + ' Bấm để thử lại.'] : trongDs.length ? ['trong', 'Trang tính “' + COT[trongDs[0]][0] + '” đang trống. Bấm để xem.'] : x ? ['loi', x + ' chỗ hai máy cùng sửa. Bấm để chọn bản giữ lại.'] : sx ? ['loi', sx + ' dòng một máy sửa, một máy xóa. Bấm để chọn.'] : l ? ['loi', l + ' dòng chưa gửi được vì sai dữ liệu. Bấm để xem.'] :
    banMoi ? ['ban', 'Có bản mới. Bấm để cập nhật.'] : T.length ? ['ten', 'Có ghi chép mang tên “' + T[0] + '” không khớp ai. Bấm để nối lại.'] : ['', n && !net ? n + ' thay đổi chưa gửi.' : !base && net ? 'Đang tải từ Google Sheet…' : ''];
  barLam = v[0]; b.hidden = !v[1]; b.textContent = v[1];
}
/* Tab Nhà. Hình của mỗi mốc: người thì dùng hình thành viên, việc khác dùng hình theo loại */
var HM = (function () {
  var o = function (nen, h) { return '<span class="av hm" style="--c:' + nen + '"><svg viewBox="0 0 48 48" aria-hidden="true">' + h + '</svg></span>'; }, canh = '';
  for (var i = 0; i < 5; i++) canh += '<ellipse cx="24" cy="14.5" rx="6.6" ry="8" fill="#f5b81f" transform="rotate(' + i * 72 + ' 24 24)"/>';
  var lich = '<rect x="11" y="13" width="26" height="24" rx="4" fill="#fff"/><path d="M11 21v-4a4 4 0 0 1 4-4h18a4 4 0 0 1 4 4v4z" fill="#ff8a73"/><path d="M18 10v6M30 10v6" stroke="#12302f" stroke-width="2.6" stroke-linecap="round"/><path d="M17 27h4M27 27h4M17 32h4" stroke="#7aa8a4" stroke-width="2.6" stroke-linecap="round"/>';
  return {
    tet: o('#fff0c4', canh + '<circle cx="24" cy="24" r="4.6" fill="#d9531e"/>'),
    'Giỗ': o('#f3e3d3', '<path d="M19 27V13M24 27V10M29 27V13" stroke="#b5502e" stroke-width="2.4" stroke-linecap="round"/><circle cx="19" cy="12" r="1.9" fill="#ff8a3d"/><circle cx="24" cy="9" r="1.9" fill="#ff8a3d"/><circle cx="29" cy="12" r="1.9" fill="#ff8a3d"/><path d="M13 26h22c0 7-3.500 11-11 11s-11-4-11-11z" fill="#c98a3a"/><path d="M12 26h24" stroke="#8d5a1e" stroke-width="3" stroke-linecap="round"/>'),
    'Kỷ niệm': o('#ffe1da', '<path d="M24 36S11 28.500 11 19.800C11 15.500 14.200 13 17.500 13c2.800 0 5.200 1.600 6.500 4 1.300-2.400 3.700-4 6.500-4 3.300 0 6.500 2.500 6.500 6.800C37 28.500 24 36 24 36z" fill="#f0654d"/>'),
    'Lịch khám': o('#dff1fb', '<rect x="12" y="12" width="24" height="24" rx="6" fill="#3f8fc0"/><path d="M24 17v14M17 24h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
    'Trường học': o('#e6e4fa', '<path d="M24 16c-3-2.500-7-3-12-3v20c5 0 9 .5 12 3 3-2.500 7-3 12-3V13c-5 0-9 .5-12 3z" fill="#fff"/><path d="M24 16c-3-2.500-7-3-12-3v20c5 0 9 .5 12 3 3-2.500 7-3 12-3V13c-5 0-9 .5-12 3zM24 16v20" fill="none" stroke="#6a5fc0" stroke-width="2.4" stroke-linejoin="round"/>'),
    'Du lịch': o('#dff3e4', '<path d="M20 15v-3h8v3" fill="none" stroke="#2f6e4e" stroke-width="2.600"/><rect x="11" y="15" width="26" height="21" rx="4" fill="#4fa877"/><path d="M17 15v21M31 15v21" stroke="#2f6e4e" stroke-width="2.4"/>'),
    ram: o('#2f4a7a', '<circle cx="24" cy="24" r="12" fill="#ffe08a"/><circle cx="20" cy="21" r="2.4" fill="#f0c95e"/><circle cx="28" cy="27" r="3" fill="#f0c95e"/><circle cx="27" cy="18" r="1.500" fill="#f0c95e"/>'),
    mung1: o('#2f4a7a', '<path d="M29 12a13 13 0 1 0 7 17A11 11 0 0 1 29 12z" fill="#ffe08a"/><circle cx="35" cy="18" r="1.500" fill="#fff"/>'),
    lich: o('#dff3f0', lich)
  };
})();
var hinhMoc = function (o) { return o.t === 'sk' && o.r.loai === RAM ? HM[/^M/.test(o.ten) ? 'mung1' : 'ram'] : o.t === 'tv' ? av(o.r.ten) : o.t === 'gp' ? gpHinh(o.r) : !o.t ? HM.tet : HM[o.r.loai] || HM.lich; };
var conNg = function (d, t) { var c = dn(d) - dn(t); return c > 1 ? '<span class="cn"><b>' + c + '</b> ngày</span>' : '<span class="cn' + (c < 0 ? ' late' : '') + '"><b class="ch">' + rel(d) + '</b></span>'; };
var mocMo = function (o, cls, h) { var x = o.t ? 'button' : 'div'; return '<' + x + ' class="' + cls + '"' + (o.t === 'le' ? ' data-vl="d:' + o.d + '"' : o.t ? ' data-open="' + o.t + ':' + esc(o.r.id) + '"' : '') + '>' + h + '</' + x + '>'; };
function nhaMoc(t) {   // sinh nhật, giỗ, sự kiện, Tết: mọi ngày trong 30 ngày tới, ít nhất 4, nhiều nhất 8 mốc
  var y = pt(t)[0], tet = fromLunar(1, 1, y), seen = {}; if (tet < t) tet = fromLunar(1, 1, ++y);
  var L = occ(t, addM(t, 12)).filter(function (o) { var k = o.t + o.r.id; if (o.cho || (o.t === 'sk' && o.r.lap === HTU && dn(o.d) - dn(t) > 1)) return false; if ((o.t !== 'tv' && o.t !== 'sk' && o.t !== 'gp' && o.t !== 'le') || (o.t === 'le' && o.r.id === 'tet') || seen[k]) return false; return seen[k] = 1; });
  L.push({ d: tet, t: '', ten: 'Tết Nguyên đán ' + y, s: 'Mùng 1 tháng Giêng' }); L.sort(by('d'));
  return L.filter(function (o, i) { return i < 4 || (i < 8 && dn(o.d) - dn(t) <= 30); });
}
var nhaLon = function (o) { return mocMo(o, 'lon', hinhMoc(o) + '<span class="g"><span class="nhan">' + rel(o.d) + '</span><b>' + esc(o.ten) + '</b><span class="ngl">' + thu(o.d) + ', ' + dmy(o.d) + (o.s ? '<br>' + esc(o.s) : '') + '</span></span>'); };   // mốc gần nhất
var mocDong = function (o, t) { return mocMo(o, 'row mcd', hinhMoc(o) + '<span class="g"><span class="t">' + esc(o.ten) + '</span><br><span class="s">' + dmy(o.d) + (o.s ? ' · ' + esc(o.s) : '') + '</span></span>' + conNg(o.d, t)); };
function nhaDem(t) {
  var L = nhaMoc(t);
  return '<h2>Đếm ngược</h2>' + nhaLon(L[0]) + (L.length > 1 ? '<div class="card">' + L.slice(1).map(function (o) { return mocDong(o, t); }).join('') + '</div>' : '');
}
/* Dấu tích việc chuẩn bị, mỗi ngày rằm, mùng 1 một dấu riêng. Cột xong (một ngày) có từ trước nên vẫn đọc và ghi kèm cho máy chưa mở lại app */
var cbNg = function (r) { var L = names(r.xongds); if (r.xong && L.indexOf(r.xong) < 0) L.push(r.xong); return L; };
var daCb = function (r, d) { return cbNg(r).indexOf(d) >= 0; };
var viecRam = function (o, t) { return '<div class="viec">' + tick('sk', o.r, false, o.r.truoc, o.x.ten, conNg(o.han, t)).replace('data-tick', 'data-cho="' + o.x.d + '" data-tick') + '</div>'; };
var amViec = function (t) {   // việc chuẩn bị cho rằm, mùng 1 sắp tới; đã tích thì ẩn cho đến khi qua ngày đó
  return D.sk.filter(function (r) { return r.lap === AMT && r.truoc; }).map(function (r) { return { r: r, x: amThang(r, t, fromDn(dn(t) + 60))[0] }; }).filter(function (o) { return o.x && !daCb(o.r, o.x.d); }).map(function (o) { return { r: o.r, x: o.x, han: fromDn(dn(o.x.d) - 1) }; });
};
function dotToi(t) {   // mỗi người: đợt hẹn sớm nhất chưa tiêm
  return D.tv.map(function (p) {
    var w = of('ti', p.ten).filter(function (r) { return r.hen && (r.trangthai === 'Chưa tiêm' || r.trangthai === 'Hoãn'); }).sort(by('hen')); if (!w.length) return null;
    return { p: p, d: w[0].hen, L: w.filter(function (r) { return r.hen === w[0].hen; }) };
  }).filter(Boolean).sort(by('d'));
}
var dotDong = function (x, t) {
  return '<div class="dotm"><button class="row mcd" data-go="' + esc(x.p.ten) + ':tiem">' + av(x.p.ten) + '<span class="g"><span class="t">' + esc(x.p.ten) + '</span><br><span class="s">' + dmy(x.d) + (x.p.sinh ? ' · Lúc ' + age(x.p.sinh, x.d) : '') + '</span></span>' + conNg(x.d, t) + '</button><div class="vxs">' + x.L.map(function (r) { return '<span>' + esc(tenMui(r)) + '</span>'; }).join('') + '</div>' +
    (dn(x.d) - dn(t) <= 7 ? '<button class="btn main full" data-dot="' + x.d + '" data-ai="' + esc(x.p.ten) + '">Ghi đã tiêm đợt này</button>' : '') + '</div>';
};
function nhaTiem(t) { var A = dotToi(t); return A.length ? '<h2>Đợt tiêm tới</h2><div class="card">' + A.map(function (x) { return dotDong(x, t); }).join('') + '</div>' : ''; }
var quaGio = function (r, t) { var g = gioV(r); return !!g && r.han === t && r.trangthai !== 'Xong' && g < gioNay(); }, QG = '<span class="cn late"><b class="ch">Quá giờ</b></span>';
var viecSap = function (t) {   // quá hạn, đến hạn trong 30 ngày, đang làm; không có thì lấy 3 việc đầu
  var A = D.kh.filter(function (r) { return r.trangthai !== 'Xong'; }).sort(byG), m = fromDn(dn(t) + 30);
  var L = A.filter(function (r) { return r.han ? r.han <= m : r.trangthai === 'Đang làm'; }); return { A: A, L: (L.length ? L : A.slice(0, 3)).slice(0, 5) };
};
var viecDong = function (r, t) { return '<div class="viec">' + tick('kh', r, false, r.ten, [gioV(r), r.trangthai === 'Đang làm' ? 'Đang làm' : '', r.loai, r.ai].filter(Boolean).join(' · '), quaGio(r, t) ? QG : r.han ? conNg(r.han, t) : '') + '</div>'; };
function nhaViec(t) {
  var v = viecSap(t);
  return '<h2>Việc cần làm' + (v.A.length ? '<button data-tab="cal" data-xuong="vnNha">Tất cả việc</button>' : '<button data-new="kh">Thêm việc</button>') + '</h2>' + card(v.L.map(function (r) { return { han: hanG(r), h: viecDong(r, t) }; }).concat(amViec(t).map(function (o) { return { han: o.han, h: viecRam(o, t) }; }), vnToi(t).map(function (r) { return { han: vnHan(r), h: vnDong(r, t, true) }; }), gtToi(t).map(function (r) {
    return { han: r.het, h: gtDong(r, t) };
  }), D.dk.filter(function (r) { var h = dkHen(r); return h && dn(h) - dn(t) <= 30 && mem1(r.ai); }).map(function (r) {
    var h = dkHen(r); return { han: h, h: skDong(r.ai, 'data-open="dk:' + esc(r.id) + '"', dkTen(r) + ': ' + r.ai, (h < t ? 'Đã tới hạn ' : 'Đến hạn ') + ngG(h, gioK(r)) + (r.noi ? ' · ' + r.noi : ''), conNg(h, t)) };
  })).sort(by('han')).map(function (x) { return x.h; }), 'Chưa có việc nào.');
}
function nhaCon(t) {   // hai bé cạnh nhau: số đo gần nhất, thay đổi so với lần trước, nhắc khi lâu chưa đo
  var K = D.tv.filter(kid), h = K.map(function (p) {
    var L = of('cs', p.ten).filter(function (r) { return (r.can || r.cao) && r.ngay; }).sort(by('ngay', true)), m = months(p.sinh, t);
    var so = [['can', 'kg'], ['cao', 'cm']].map(function (k) {
      var A = L.filter(function (r) { return r[k[0]]; }), a = A[0], b = A[1]; if (!a) return '';
      var x = b ? Math.round((a[k[0]] - b[k[0]]) * 100) / 100 : 0;
      var so = k[0] === 'can' ? kg : vn;
      return '<span class="sod"><b>' + so(a[k[0]]) + '</b> ' + k[1] + (b ? '<span class="s">' + (x > 0 ? 'Tăng ' + so(x) : x < 0 ? 'Giảm ' + so(-x) : 'Không đổi') + ' từ ' + dmy(b.ngay).slice(0, 5) + '</span>' : '') + (a !== L[0] ? '<span class="s">Đo ' + dmy(a.ngay) + '</span>' : '') + '</span>';
    }).join('');
    var c = L.length ? dn(t) - dn(L[0].ngay) : 0, qua = c > (m < 12 ? 35 : m < 60 ? 95 : 190);
    return '<div class="card be"><button class="beb" data-go="' + esc(p.ten) + ':so"><span class="bet">' + av(p.ten) + '<span><b>' + esc(p.ten) + '</b><span class="s">' + age(p.sinh) + '</span></span></span>' + (so || '<span class="s">Chưa có lần đo nào.</span>') + (L.length ? '<span class="s cuoi">' + (qua ? 'Đã ' + c + ' ngày chưa đo' : 'Đo ' + dmy(L[0].ngay)) + '</span>' : '') + '</button>' +
      (qua || !L.length ? '<button class="btn full" data-new="cs" data-ai="' + esc(p.ten) + '">Ghi lần đo</button>' : '') + '</div>';
  }).join('');
  return h ? '<h2>Con dạo này</h2><div class="bes' + (K.length === 1 ? ' mot' : '') + '">' + h + '</div>' : '';
}
function nhaXua(t) {   // đúng ngày này các năm trước; không có thì tìm trong 3 ngày quanh đó
  var y = pt(t)[0], A = [], add = function (k, r, ten, s) {
    if (!r.ngay || pt(r.ngay)[0] >= y) return; var q = pt(r.ngay), v = iso(y, q[1], Math.min(q[2], last(y, q[1]))), c = Math.abs(dn(v) - dn(t));
    if (c <= 3) A.push({ c: c, d: r.ngay, h: line(k, r, ten, s, dmy(r.ngay) + '<br>' + (y - q[0]) + ' năm trước') });
  };
  D.sk.forEach(function (r) { if (r.lap === 'Không' || !r.lap) add('sk', r, r.ten, [r.loai, r.ai].filter(Boolean).join(' · ')); });
  D.kn.forEach(function (r) { add('kn', r, r.ai + ': ' + r.ten, 'Mốc kỹ năng'); });
  D.cs.forEach(function (r) { var p = mem1(r.ai); if ((r.can || r.cao) && kid(p)) add('cs', r, r.ai + ': ' + [r.can ? kg(r.can) + ' kg' : '', r.cao ? vn(r.cao) + ' cm' : ''].filter(Boolean).join(', '), 'Lúc ' + age(p.sinh, r.ngay)); });
  var E = A.filter(function (x) { return !x.c; }), L = (E.length ? E : A).sort(by('d', true)).slice(0, 5);
  return L.length ? '<h2>' + (E.length ? 'Ngày này năm trước' : 'Dịp này năm trước') + '</h2>' + card(L.map(function (x) { return x.h; })) : '';
}
function vHome() {
  var t = today(), n = dn(t), h = '';
  if (!D.tv.length) return '<h2>Bắt đầu</h2><div class="card pad">Thêm từng người trong nhà trước. Ngày sinh dùng để tính tuổi, sinh nhật và lịch tiêm của bé.<button class="btn main full" data-new="tv">Thêm thành viên</button></div>';
  var ill = D.be.filter(sick);
  if (ill.length) h += '<h2>Đang bệnh</h2><div class="card warn">' + ill.map(function (r) { return line('be', r, r.ai + ': ' + r.ten, [r.sot ? 'Sốt cao nhất ' + vn(r.sot) + '°C' : '', r.thuoc].filter(Boolean).join(' · '), 'Ngày thứ ' + (n - dn(r.tu) + 1)); }).join('') + '</div>';
  h += nhaDem(t) + nhaViec(t) + nhaTiem(t) + nhaCon(t) + nhaXua(t);
  D.tv.forEach(function (p) { var c = of('ti', p.ten).filter(function (r) { return r.trangthai === 'Chưa rõ'; }).length; if (c) h += '<div class="card pad">' + esc(p.ten) + ' có ' + c + ' mũi trước đây chưa xác nhận đã tiêm hay chưa.<br><button class="link" data-go="' + esc(p.ten) + ':tiem">Đối chiếu với sổ tiêm</button></div>'; });
  return h + nhaSl(t);
}
function vCal() { if (!S.y) { S.y = 1; VN.batDau(); } return VN.man(); }
/* Việc và sự kiện của nhà trong tháng đang xem, đặt dưới lịch vạn niên */
function calNha(m0, m1) {
  var t = today(), h = '', late = function (o) { return o.t === 'kh' && o.d < t; }, R = occ(m0, m1);
  var viec = function (r) { return tick('kh', r, r.trangthai === 'Xong', r.ten, [gioV(r), r.trangthai === 'Đang làm' ? 'Đang làm' : '', r.loai, r.ai, r.ghichu].filter(Boolean).join(' · '), r.han ? (r.trangthai !== 'Xong' && r.han < t ? '<span class="late">' + rel(r.han) + '</span>' : quaGio(r, t) ? '<span class="late">Quá giờ</span>' : dmy(r.han)) : ''); };
  var A = D.kh.filter(function (r) { return r.trangthai !== 'Xong'; }).sort(byG), qua = A.filter(function (r) { return r.han && r.han < t; });
  if (qua.length) h += '<h2>Việc quá hạn</h2>' + card(qua.map(viec));
  h += '<h2>Việc nhà trong tháng</h2>';
  /* Tháng đang diễn ra thì hiện từ hôm nay, các ngày đã qua gom vào một dòng ở đầu, bấm để mở */
  var T = R.filter(function (o) { return !late(o); }), cu = t > m0 && t <= m1 ? T.filter(function (o) { return o.d < t; }) : [], moi = (cu.length ? T.filter(function (o) { return o.d >= t; }) : T).map(evRow), xa = cu.length && cu[cu.length - 1].d !== cu[0].d;
  if (cu.length) h += card(['<button class="row" data-act="calCu" aria-expanded="' + !!S.calCu + '"><span class="g"><span class="t">Đã qua: ' + cu.length + ' mục</span><br><span class="s">' + (xa ? 'Từ ngày ' + pt(cu[0].d)[2] + ' đến ' : 'Ngày ') + pt(cu[cu.length - 1].d)[2] + '/' + pt(m0)[1] + '</span></span><span class="cun">' + (S.calCu ? 'Thu lại' : 'Xem') + '</span></button>'].concat(S.calCu ? cu.map(evRow) : [], moi.length ? moi : ['<div class="row s">Từ nay tới cuối tháng chưa có gì.</div>']));
  else h += card(moi, 'Tháng này chưa có gì.');
  /* Việc không nằm trong tháng đang xem, và việc đã xong */
  var X = D.kh.filter(function (r) { return r.trangthai === 'Xong'; }).sort(by('han', true)), cut = S.all ? X : X.slice(0, 3);
  var khac = A.filter(function (r) { return !r.han || (r.han >= t && (r.han < m0 || r.han > m1)); });
  if (khac.length) h += '<h2>Việc khác</h2>' + card(khac.map(viec));
  if (X.length) h += '<h2>Đã xong' + (cut.length < X.length ? '<button data-act="all">Xem cả ' + X.length + '</button>' : '') + '</h2>' + card(cut.map(viec));
  return '<div id="vnNha">' + h + '</div>';
}
/* ---------- Gia phả: cây dọc theo đời. Quan hệ lưu dạng "Tên #id" để vẫn đọc được trong Sheet ---------- */
var BAN3 = function () { return C.demo || Number(ls.get('ban') || 1) >= 3; };
var gpTen = function (p) { return p.ten || p.goi || p.tg || 'Chưa rõ tên'; };
var gpTg = function (p) { return p.tg && p.tg !== gpTen(p) ? '<span class="tg">(' + esc(p.tg) + ')</span>' : ''; };   // chỉ hiện khi đã nhập
var gpRef = function (p) { return gpTen(p).replace(/[,#]/g, ' ').trim() + ' #' + p.id; };
var G = null;   // chỉ mục, dựng lại khi dữ liệu đổi
function gpIdx() {
  if (G && G.src === D.gp) return G;
  var by = {}, ten = {}, kids = {}, vc = {}, bm = {};
  D.gp.forEach(function (p) { by[p.id] = p; var k = gpTen(p).toLowerCase(); (ten[k] = ten[k] || []).push(p.id); });
  var ids = function (s) { return names(s).map(function (x) { var i = x.lastIndexOf('#'), id = i >= 0 ? x.slice(i + 1).trim() : (ten[x.toLowerCase()] || []).length === 1 ? ten[x.toLowerCase()][0] : ''; return by[id] ? id : ''; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); };
  var noi = function (a, b) { if (a === b) return; vc[a] = vc[a] || []; if (vc[a].indexOf(b) < 0) vc[a].push(b); };
  D.gp.forEach(function (p) {
    var b = bm[p.id] = ids(p.bm).filter(function (x) { return x !== p.id; }).slice(0, 2);
    b.forEach(function (x) { (kids[x] = kids[x] || []).push(p.id); }); if (b.length === 2) { noi(b[0], b[1]); noi(b[1], b[0]); }
    ids(p.vc).forEach(function (x) { noi(p.id, x); noi(x, p.id); });
  });
  Object.keys(kids).forEach(function (k) { kids[k].sort(function (a, b) { return (Number(by[a].thu) || 99) - (Number(by[b].thu) || 99); }); });
  G = { src: D.gp, by: by, kids: kids, vc: vc, bm: bm, ids: ids, doi: {}, nhanh: [] };
  /* Cha mẹ của các con trong nhà: người có nối với thành viên và có con cũng nối với thành viên */
  var goc = D.gp.filter(function (p) { return p.ai && (kids[p.id] || []).some(function (k) { return by[k].ai; }); }).sort(function (a, b) { return a.gioi === 'Nam' ? -1 : b.gioi === 'Nam' ? 1 : 0; });
  /* Thế hệ so với ba mẹ: 0 cùng đời, 1 đời trên, -1 đời con. Dùng để đoán nhóm tuổi khi thiếu năm sinh */
  var q = goc.map(function (p) { G.doi[p.id] = 0; return p.id; }), x, di = function (n, v) { if (G.doi[n] === undefined) { G.doi[n] = v; q.push(n); } };
  while (q.length) { x = q.shift(); var v = G.doi[x]; (bm[x] || []).forEach(function (n) { di(n, v + 1); }); (vc[x] || []).forEach(function (n) { di(n, v); }); (kids[x] || []).forEach(function (n) { di(n, v - 1); }); }
  goc.forEach(function (p) {
    ['Nam', 'Nữ'].forEach(function (g, i) {
      var c = (bm[p.id] || []).filter(function (n) { return by[n].gioi === g; })[0], duong = {}, seen = {}, r = c;
      duong[p.id] = 1; (kids[p.id] || []).forEach(function (k) { if (by[k].ai) duong[k] = 1; });
      while (r && !seen[r]) { seen[r] = duong[r] = 1; var u = bm[r] || [], n = u.filter(function (y) { return by[y].gioi === 'Nam'; })[0] || u[0]; if (!n) break; r = n; }
      G.nhanh.push({ k: p.id + ':' + g, ten: i ? 'Bên ngoại' : 'Bên nội', cua: p, goc: r, duong: duong });
    });
  });
  G.nhanh.forEach(function (n) { var s = {}, d = 0, di = function (id, k) { if (s[id]) return; s[id] = k; if (k > d) d = k; (vc[id] || []).forEach(function (x) { if (!s[x]) s[x] = k; }); (kids[id] || []).forEach(function (x) { di(x, k + 1); }); }; if (n.goc) di(n.goc, 1); n.bac = s; n.doi = d; n.so = Object.keys(s).length; });
  return G;
}
/* Nhóm tuổi: theo năm sinh nếu có, không thì theo thế hệ và việc đã có vợ chồng, con */
function gpHinh(p) {
  gpIdx();
  var m = p.ai && mem1(p.ai); if (m) return veHinh(m, 'var(--soft)');
  var y = /\d{4}/.exec(p.sinh || ''), t = y ? pt(today())[0] - y[0] : null, d = G.doi[p.id], lon = (G.vc[p.id] || []).length || (G.kids[p.id] || []).length, nho = /nhỏ/i.test(p.mat || '');
  var nh = nho ? 'be' : t !== null ? (t < 1 ? 'sosinh' : t < 16 ? 'be' : t < 55 ? 'lon' : 'gia') : d >= 1 ? 'gia' : d === 0 || lon ? 'lon' : 'be';
  var k = p.gioi ? { sosinh: ['betrai', 'begai'], be: ['trai', 'gai'], lon: ['ba', 'me'], gia: ['ong', 'baa'] }[nh][p.gioi === 'Nam' ? 0 : 1] : nh === 'be' || nh === 'sosinh' ? 'aibe' : 'ai';
  return '<span class="av' + (p.mat ? ' mat' : '') + '" style="--c:var(--soft)"><svg viewBox="4 3 56 56" aria-hidden="true">' + HINH[k] + '</svg></span>';
}
var gpNam = function (p) { var m = p.ai && mem1(p.ai), s = p.sinh || (m && m.sinh ? m.sinh.slice(0, 4) : ''); return [s && p.mat ? s + ' – ' + (/\d/.test(p.mat) ? p.mat : p.mat.toLowerCase()) : s ? s : p.mat ? (/\d/.test(p.mat) ? 'Mất ' + p.mat : p.mat) : '', p.gio ? 'Giỗ ' + p.gio + ' âm' : ''].filter(Boolean).join(' · '); };
var gpHoi = function () { return D.gp.filter(function (p) { return !p.ten || !p.gioi || /hỏi lại/i.test(p.ghichu + p.goi); }); };
var gpDong = function (p, s) { return '<button class="row" data-gp="' + esc(p.id) + '">' + gpHinh(p) + '<span class="g"><span class="t">' + esc(gpTen(p)) + '</span>' + (gpTg(p) ? ' ' + gpTg(p) : '') + '<br><span class="s">' + esc(s) + '</span></span></button>'; };
var gpNhanhCua = function (p) { return gpIdx().nhanh.filter(function (n) { return n.bac[p.id]; }).map(function (n) { return n.ten.replace('Bên ', '') + ' ' + n.cua.ai; }).join(', '); };
function vGp() {
  if (!BAN3()) return '<div class="card pad">Cội nguồn cần Apps Script bản 3. Sau khi cập nhật, mở lại app là dùng được.</div>';
  var g = gpIdx(), t = today();
  if (S.gpp && g.by[S.gpp]) return gpHoSo(g.by[S.gpp]);
  if (S.gpm) return vGpTrang(S.gpm);
  var n = g.nhanh.find(function (x) { return x.k === S.gpn; }); if (n && n.goc) return gpCay(n);
  if (!D.gp.length) return '<div class="card pad">Chưa có ai trong Cội nguồn. Nạp file ở Cài đặt, hoặc thêm từng người. Người đầu tiên nên là ba hoặc mẹ, rồi thêm cha mẹ và con từ hồ sơ của họ.</div><button class="btn main full" data-new="gp">Thêm người</button>';
  var h = '<div class="timk">' + ic('tim') + '<input id="gpTim" type="search" placeholder="Tìm trong ' + D.gp.length + ' người" aria-label="Tìm người trong Cội nguồn" value="' + esc(S.gpt || '') + '"><button class="btn main" data-new="gp" aria-label="Thêm người">' + ic('plus') + '</button></div><div id="gpKq"></div>';
  h += g.nhanh.length === 4 ? gocCay(g) : g.nhanh.length ? gocThe(g) : '<p class="hint">Để chia nhánh nội, ngoại: mở hồ sơ ba, mẹ và con, chọn mục Thành viên trong app.</p>' + card(D.gp.slice(0, 50).map(function (p) { return gpDong(p, gpNam(p)); }));
  h += '<div class="cc4">' + Object.keys(TRANG).map(function (k) { return '<button data-gpm="' + k + '"><i style="--c:' + TRANG[k][3] + '">' + ic(TRANG[k][2]) + '</i>' + TRANG[k][0] + '</button>'; }).join('') + '</div>';
  var gio = occ(t, addM(t, 12)).filter(function (o) { return o.t === 'gp'; }).slice(0, 3), hoi = gpHoi(), xong = D.gp.length - hoi.length, mat = D.gp.filter(function (p) { return p.mat && !p.gio; }).length;
  if (gio.length) h += '<h2>Ngày giỗ sắp tới</h2>' + card(gio.map(evRow)); else if (mat) h += '<div class="card"><button class="row" data-gpm="gio"><span class="g"><span class="t">Chưa ghi ngày giỗ nào</span><br><span class="s">' + mat + ' người đã mất, bấm để điền. App sẽ tự nhắc trước ngày giỗ.</span></span>' + ic('right') + '</button></div>';
  if (hoi.length) h += '<div class="card"><button class="row" data-act="gpHoi" aria-expanded="' + !!S.gph + '"><span class="g"><span class="t">Đủ thông tin ' + xong + '/' + D.gp.length + ' người</span><span class="tdo"><i style="width:' + Math.round(xong / D.gp.length * 100) + '%"></i></span><span class="s">' + (S.gph ? 'Thu gọn' : 'Còn ' + hoi.length + ' người thiếu tên, giới tính hoặc cần hỏi lại') + '</span></span>' + ic('right') + '</button></div>' + (S.gph ? card(hoi.map(function (p) { var c = g.bm[p.id][0], v = (g.vc[p.id] || [])[0]; return gpDong(p, [!p.ten ? 'chưa có tên' : '', !p.gioi ? 'chưa rõ giới tính' : '', /hỏi lại/i.test(p.ghichu + p.goi) ? 'hỏi lại' : ''].filter(Boolean).join(', ') + (c ? ' · con ' + gpTen(g.by[c]) : v ? ' · vợ/chồng ' + gpTen(g.by[v]) : '')); })) : '');
  return h;
}
/* Cặp ông bà đứng đầu một nhánh */
var gocDoi = function (x) { return x.goc ? [x.goc].concat((G.vc[x.goc] || []).slice(0, 1)).map(function (i) { return gpHinh(G.by[i]); }).join('') : '<span class="av">+</span>'; };
var gocNut = function (x) { return x.goc ? 'data-gpn="' + esc(x.k) + '"' : 'data-gp="' + esc(x.cua.id) + '"'; };
var thuong = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
/* Bốn nhánh ông bà, xuống ba mẹ, xuống các con. Bấm ông bà mở nhánh, bấm người mở hồ sơ */
function gocCay(g) {
  var N = g.nhanh, con = (g.kids[N[0].cua.id] || []).filter(function (k) { return g.by[k].ai; }), n = con.length, vt = function (i) { return 50 + (i - (n - 1) / 2) * Math.min(26, 90 / n); };
  var ng = function (p, x) { return '<button class="gn" style="left:' + x + '%" data-gp="' + esc(p.id) + '">' + gpHinh(p) + '<b>' + esc(p.ai) + '</b></button>'; };
  var ve = function (h, d) { return '<svg class="gd" style="height:' + h + 'px" viewBox="0 0 100 ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  return '<div class="card goc"><div class="gb"><span>Bên ' + esc(thuong(N[0].cua.ai)) + '</span><span>Bên ' + esc(thuong(N[2].cua.ai)) + '</span></div><div class="g4">' + N.map(function (x, i) { return '<button ' + gocNut(x) + ' style="--c:' + MAUSAC[i] + '"><span class="doi">' + gocDoi(x) + '</span><b>' + x.ten.replace('Bên n', 'N') + '</b><span class="s">' + (x.goc ? x.so + ' người<br>' + x.doi + ' đời' : 'Bấm để thêm') + '</span></button>'; }).join('') + '</div>' +
    ve(24, 'M12.500 0V12H37.500V0M25 12V24M62.500 0V12H87.500V0M75 12V24') + '<div class="gh gh2"><i></i>' + ng(N[0].cua, 25) + ng(N[2].cua, 75) + (n ? '<u></u>' : '') + '</div>' +
    (n ? ve(20, 'M50 0V10' + con.map(function (k, i) { return 'M50 10H' + vt(i) + 'V20'; }).join('')) + '<div class="gh">' + con.map(function (k, i) { return ng(g.by[k], vt(i)); }).join('') + '</div>' : '') + '</div>';
}
/* Chưa đủ bốn nhánh thì hiện thẻ lớn cho từng nhánh */
function gocThe(g) {
  var h = '', cua = '';
  g.nhanh.forEach(function (x, i) {
    if (x.cua.ai !== cua) { h += (cua ? '</div>' : '') + '<h2>Bên ' + esc(thuong(x.cua.ai)) + '</h2><div class="gt">'; cua = x.cua.ai; }
    h += '<button ' + gocNut(x) + ' style="--c:' + MAUSAC[i % 4] + '"><span class="doi">' + gocDoi(x) + '</span><b>' + x.ten + '</b><span class="s">' + (x.goc ? x.so + ' người, ' + x.doi + ' đời' : 'Bấm để thêm') + '</span></button>';
  });
  return h + '</div>';
}
/* Tìm người: không cần dấu, gõ một phần tên, đảo thứ tự, tên thường gọi, hoặc cách người nhà mình gọi ("o My", "cô Hai"). Không ra thì cho sai một chữ */
var boDau = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); };
var tachTu = function (s) { return String(s || '').toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u).filter(Boolean); };
function timMuc() {
  var g = gpIdx(); if (g.tim) return g.tim;
  var nha = D.gp.filter(function (p) { return p.ai; });
  return g.tim = D.gp.filter(function (p) { return p.ten || p.goi || p.tg; }).map(function (p) {
    var goi = []; nha.forEach(function (q) { var r = xhGoi(q.id, p.id); if (r && r.t && r.t.indexOf(' hoặc ') < 0 && goi.indexOf(r.t) < 0) goi.push(r.t); });
    var tu = function (s, d) { return tachTu(s).map(function (w, i, a) { return { w: w, k: boDau(w), d: d + (i === a.length - 1 ? 1 : 0) }; }); };
    return { p: p, goi: goi, tu: [].concat(tu(p.ten, 6), tu(p.tg, 7), tu(p.ai, 7), tu(p.goi, 5), goi.reduce(function (a, x) { return a.concat(tu(x, 3)); }, []), tu(String(p.ghichu || '').replace(/Giới tính tạm điền theo[^,.]*(, hỏi lại)?/g, ''), 0)) };
  });
}
function lech1(a, b) {   // khác nhau nhiều nhất một chữ cái: thiếu, thừa, sai hoặc đảo hai chữ kề nhau
  if (Math.abs(a.length - b.length) > 1) return false; var i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
function timNguoi(q) {
  var Q1 = tachTu(q).map(function (w) { return { w: w, k: boDau(w) }; }); if (!Q1.length) return [];
  var tim = function (sai) {
    return timMuc().map(function (m) {
      var tong = 0, du = Q1.every(function (x) {
        var max = 0; m.tu.forEach(function (t) { var d = t.k === x.k ? 30 : t.k.indexOf(x.k) === 0 ? 20 : x.k.length > 1 && t.k.indexOf(x.k) > 0 ? 10 : sai && x.k.length > 2 && lech1(x.k, t.k) ? 5 : 0; if (d) max = Math.max(max, d + t.d + (x.w !== x.k && t.w.indexOf(x.w) === 0 ? 15 : t.w === x.w ? 2 : 0)); });
        tong += max; return max;
      });
      if (du && m.goi.concat(m.p.goi || '').some(function (c) { return boDau(c) === boDau(q).trim(); })) tong += 40 * Q1.length;   // gõ đúng cả cụm cách gọi
      return du ? { p: m.p, d: tong } : null;
    }).filter(Boolean).sort(function (a, b) { return b.d - a.d || gpTen(a.p).localeCompare(gpTen(b.p), 'vi'); }).map(function (x) { return x.p; });
  };
  var L = tim(0); return L.length ? L : tim(1);
}
function gpTimKq() {
  var o = $('gpKq'), q = (S.gpt || '').trim().toLowerCase(); if (!o) return;
  var L = q ? timNguoi(q) : [];
  o.innerHTML = q ? card(L.slice(0, 20).map(function (p) { return gpDong(p, [p.ten ? p.goi : '', gpNhanhCua(p)].filter(Boolean).join(' · ')); }), 'Không tìm thấy.') : '';
}
var gpMo = function (n, id) { return S.gpo[id] !== undefined ? S.gpo[id] : !!(S.gpa || n.duong[id]); };
var gpDem = function (id) { var s = {}; (function di(i) { (G.kids[i] || []).forEach(function (k) { if (!s[k]) { s[k] = 1; (G.vc[k] || []).forEach(function (v) { s[v] = 1; }); di(k); } }); })(id); return Object.keys(s).length; };
/* Sơ đồ cây: ông bà ở trên, con cháu ở dưới, anh chị em từ lớn đến nhỏ, trái sang phải. Vuốt để xem, chụm để phóng to */
var SD = { o: 84, cao: 174, hop: 128, dau: 32, kh: 14, le: 46 };
function sdBo(n, het) {
  var g = G, seen = {}, hop = [], noi = [], doi = 0;
  var lay = function (id, b) {
    seen[id] = 1; (g.vc[id] || []).forEach(function (v) { seen[v] = 1; });
    var V = g.vc[id] || [], K = g.kids[id] || [], t = { id: id, V: V, b: b, w: SD.o * (1 + V.length), mo: K.length && (het || gpMo(n, id)), co: K.length, con: [] }, x = 0;
    if (t.mo) K.forEach(function (k) { if (!seen[k]) t.con.push(lay(k, b + 1)); });
    t.con.forEach(function (c, i) { c.dx = x; x += c.tw + (i < t.con.length - 1 ? SD.kh : 0); });
    var L = t.con.length, tr = t.con.filter(function (c) { return n.duong[c.id]; })[0], giua = tr && n.duong[id] && id !== n.cua.id ? tr.dx + tr.nut : L ? (t.con[0].dx + t.con[0].nut + t.con[L - 1].dx + t.con[L - 1].nut) / 2 : t.w / 2, trai = Math.max(0, t.w / 2 - giua);
    t.con.forEach(function (c) { c.dx += trai; }); t.x = giua + trai - t.w / 2; t.nut = t.x + SD.o / 2; t.tw = Math.max(x + trai, t.x + t.w); return t;
  };
  var ve = function (t, x) {
    t.y = SD.dau + t.b * SD.cao; t.X = x + t.x; t.giua = t.X + t.w / 2; t.day = t.y + SD.hop; doi = Math.max(doi, t.b + 1); hop.push(t);
    t.con.forEach(function (c) { noi.push([n.duong[t.id] && n.duong[c.id], 'M' + t.giua + ' ' + t.day + 'V' + (t.day + 27) + 'H' + (x + c.dx + c.nut) + 'V' + (SD.dau + c.b * SD.cao)]); ve(c, x + c.dx); });
  };
  var t = lay(n.goc, 0); ve(t, SD.le); noi.sort(function (a, b) { return (a[0] ? 1 : 0) - (b[0] ? 1 : 0); });
  return { hop: hop, noi: noi, doi: doi, w: Math.ceil(t.tw + SD.le + 14), h: doi * SD.cao + 8 };
}
function gpSoDo(n) {
  var g = G, B = sdBo(n), N = B.noi, O = [], doi = B.doi, w = B.w, h = B.h, D1 = '';
  var ng = function (id, vk) { var p = g.by[id], s = gpNam(p); return '<button class="sdn' + (id === n.cua.id ? ' ta' : '') + '" data-gp="' + esc(id) + '" aria-label="' + esc((vk ? (p.gioi === 'Nữ' ? 'Vợ: ' : p.gioi === 'Nam' ? 'Chồng: ' : 'Vợ/chồng: ') : '') + gpTen(p) + (s ? ', ' + s : '')) + '">' + gpHinh(p) + '<b>' + esc(gpTen(p)) + '</b>' + gpTg(p) + (s ? '<span class="s">' + esc(s) + '</span>' : '') + '</button>'; };
  B.hop.forEach(function (t) {
    O.push('<div class="sdh' + (n.duong[t.id] ? ' tr' : '') + '" style="left:' + t.X + 'px;top:' + t.y + 'px;width:' + t.w + 'px;height:' + SD.hop + 'px" data-id="' + esc(t.id) + '">' + ng(t.id) + t.V.map(function (v) { return ng(v, 1); }).join('') + '</div>');
    if (t.co) O.push('<button class="sdm" style="left:' + (t.giua - 24) + 'px;top:' + (t.day - 15) + 'px" data-gpo="' + esc(t.id) + '" data-mo="' + (t.mo ? 1 : '') + '" aria-expanded="' + !!t.mo + '" aria-label="' + (t.mo ? 'Thu gọn con cháu của ' : 'Mở con cháu của ') + esc(gpTen(g.by[t.id])) + '"><span>' + (t.mo ? '−' : '+' + gpDem(t.id)) + '</span></button>');
  });
  for (var i = 0; i < doi; i++) D1 += '<span class="sdd" style="top:' + (SD.dau - 26 + i * SD.cao) + 'px">Đời ' + (i + 1) + '</span>';
  return '<div class="sdk"><div class="sd" id="sd" data-w="' + w + '" data-h="' + h + '" data-k="' + esc(n.k) + '" data-ta="' + esc(n.cua.id) + '" tabindex="0" role="group" aria-label="Sơ đồ gia phả, vuốt để xem"><div class="sdv"><div class="sdt" style="width:' + w + 'px;height:' + h + 'px"><svg width="' + w + '" height="' + h + '" aria-hidden="true">' + N.map(function (x) { return '<path d="' + x[1] + '"' + (x[0] ? ' class="tr"' : '') + '/>'; }).join('') + '</svg>' + O.join('') + D1 + '</div></div></div><div class="sdb">' +
    '<button class="btn sda" data-gpa="' + (S.gpa ? '0' : '1') + '">' + (S.gpa ? 'Chỉ dòng của mình' : 'Mở hết ' + n.so + ' người') + '</button>' +
    '<button class="btn" data-sdz="0.77" aria-label="Thu nhỏ">−</button><button class="btn" data-sdz="1.3" aria-label="Phóng to">+</button><button class="btn" data-sdz="0" aria-label="Thu nhỏ xem bao quát">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button class="btn" data-act="anhSD" aria-label="Lưu thành ảnh"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.500l5 5 5-5M4 20h16"/></svg></button></div></div>';
}
/* Đặt độ phóng, giữ nguyên điểm (px,py) trên khung nhìn */
function sdZ(z, px, py) {
  var o = $('sd'); if (!o) return; var v = o.firstChild, w = +o.dataset.w, h = +o.dataset.h, c = S.sd.z, X = (o.scrollLeft + px - v.offsetLeft) / c, Y = (o.scrollTop + py) / c;
  z = S.sd.z = Math.min(2, Math.max(.25, z)); v.style.width = w * z + 'px'; v.style.height = h * z + 'px'; v.firstChild.style.transform = 'scale(' + z + ')';
  o.scrollLeft = X * z + v.offsetLeft - px; o.scrollTop = Y * z - py; sdCuon();
}
var sdVua = function (o) { return Math.min(1, o.clientWidth / o.dataset.w, o.clientHeight / o.dataset.h); };
function sdCuon() { var o = $('sd'); if (!o || !S.sd) return; S.sd.x = o.scrollLeft; S.sd.y = o.scrollTop; var x = Math.max(0, o.scrollLeft - o.firstChild.offsetLeft) / S.sd.z; o.querySelectorAll('.sdd').forEach(function (d) { d.style.transform = 'translateX(' + x + 'px)'; }); }
function sdGan() {
  var o = $('sd'); if (!o) return; var cu = S.sd && S.sd.k === o.dataset.k ? S.sd : null, giu = S.sdg, el;
  o.style.height = Math.max(300, innerHeight - o.getBoundingClientRect().top - scrollY - document.querySelector('nav').offsetHeight - 64) + 'px';
  S.sd = { k: o.dataset.k, z: 1, x: 0, y: 0 }; S.sdg = null; sdZ(cu ? cu.z : Math.min(1, Math.max(.8, o.clientHeight / o.dataset.h)), 0, 0);
  if (cu) { o.scrollLeft = cu.x; o.scrollTop = cu.y; }
  if (cu && giu && (el = o.querySelector('.sdh[data-id="' + CSS.escape(giu.id) + '"]'))) { var r = el.getBoundingClientRect(); o.scrollLeft += r.left - giu.x; o.scrollTop += r.top - giu.y; }
  if (!cu) sdToi(o);
  sdCuon(); o.addEventListener('scroll', sdCuon, { passive: true });
  /* Hai ngón: phóng to, thu nhỏ quanh điểm giữa. Một ngón dùng cuộn sẵn có của máy */
  var d0, z0, kc = function (t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); };
  o.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { e.preventDefault(); d0 = kc(e.touches); z0 = S.sd.z; } }, { passive: false });
  o.addEventListener('touchmove', function (e) { if (e.touches.length !== 2 || !d0) return; if (e.cancelable) e.preventDefault(); var r = o.getBoundingClientRect(), t = e.touches; sdZ(z0 * kc(t) / d0, (t[0].clientX + t[1].clientX) / 2 - r.left, (t[0].clientY + t[1].clientY) / 2 - r.top); }, { passive: false });
  o.addEventListener('touchend', function (e) { if (e.touches.length < 2) d0 = 0; });
  o.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); var r = o.getBoundingClientRect(); sdZ(S.sd.z * Math.exp(-e.deltaY / 300), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  /* Chuột: nhấn giữ và kéo */
  var k = null;
  o.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) k = { x: e.clientX, y: e.clientY, l: o.scrollLeft, t: o.scrollTop, d: 0 }; });
  o.addEventListener('pointermove', function (e) { if (!k) return; if (!(e.buttons & 1)) { k = null; return; } if (!k.d && Math.hypot(e.clientX - k.x, e.clientY - k.y) < 5) return; if (!k.d) { k.d = 1; o.setPointerCapture(e.pointerId); } o.scrollLeft = k.l - e.clientX + k.x; o.scrollTop = k.t - e.clientY + k.y; });
  o.addEventListener('pointerup', function () { if (k && k.d) { o.dataset.keo = 1; setTimeout(function () { delete o.dataset.keo; }, 0); } k = null; });
  o.addEventListener('click', function (e) { if (o.dataset.keo) { e.stopPropagation(); e.preventDefault(); } }, true);
}
/* Đưa người đứng tên nhánh vào giữa khung */
function sdToi(o) { var e = o.querySelector('.ta'); if (!e) return; var a = e.getBoundingClientRect(), b = o.getBoundingClientRect(); o.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; o.scrollTop = 0; }
function gpCay(n) {
  var g = G, seen = {}, h = '<div class="seg two">' + [['', 'Sơ đồ'], ['ds', 'Danh sách']].map(function (x) { return '<button data-gpv="' + (x[0] || 'sd') + '" class="' + ((S.gpv || '') === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
  if (!S.gpv) return h + gpSoDo(n);
  h += '<div class="seg two">' + [['', 'Dòng của mình'], ['1', 'Tất cả ' + n.so + ' người']].map(function (x) { return '<button data-gpa="' + (x[0] || '0') + '" class="' + ((S.gpa || '') === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="cay">';
  (function ve(id, b) {
    if (seen[id]) return; seen[id] = 1;
    var p = g.by[id], V = (g.vc[id] || []), K = g.kids[id] || [], mo = gpMo(n, id);
    h += '<div class="nut' + (b ? '' : ' g0') + '" style="--b:' + Math.min(b, 5) + '"><div class="ng' + (n.duong[id] ? ' tr' : '') + '"><button class="nguoi" data-gp="' + esc(id) + '">' + gpHinh(p) + '<span class="g"><b>' + esc(gpTen(p)) + '</b>' + gpTg(p) + '<span class="s">' + esc(['Đời ' + (b + 1), p.ten ? p.goi : '', gpNam(p)].filter(Boolean).join(' · ')) + '</span></span></button>' +
      V.map(function (v) { var q = g.by[v]; return '<button class="nguoi vk" data-gp="' + esc(v) + '">' + gpHinh(q) + '<span class="g"><span class="s">' + (q.gioi === 'Nữ' ? 'Vợ' : q.gioi === 'Nam' ? 'Chồng' : 'Vợ/chồng') + '</span> ' + esc(gpTen(q)) + (gpTg(q) ? ' ' + gpTg(q) : '') + (gpNam(q) ? '<br><span class="s">' + esc(gpNam(q)) + '</span>' : '') + '</span></button>'; }).join('') +
      (K.length ? '<button class="moc" data-gpo="' + esc(id) + '" data-mo="' + (mo ? 1 : '') + '" aria-expanded="' + !!mo + '">' + (mo ? 'Thu gọn' : 'Mở con cháu, ' + gpDem(id) + ' người') + '</button>' : '') + '</div></div>';
    if (mo) K.forEach(function (k) { ve(k, b + 1); });
  })(n.goc, 0);
  return h + '</div><p class="hint">Đời 1 là người cao nhất đã ghi trong nhánh này. Khung đậm là dòng trực hệ. Khi thiếu năm sinh, hình chọn theo thế hệ.</p>';
}
function gpHoSo(p) {
  var g = G, con = g.kids[p.id] || [], bm = g.bm[p.id], vc = g.vc[p.id] || [], ae = [], m = p.ai && mem1(p.ai);
  bm.forEach(function (b) { (g.kids[b] || []).forEach(function (k) { if (k !== p.id && ae.indexOf(k) < 0) ae.push(k); }); });
  var I = [['Cách gọi', p.goi], ['Giới tính', p.gioi], ['Năm sinh', p.sinh || (m && m.sinh ? dmy(m.sinh) : '')], ['Năm mất', p.mat], ['Ngày giỗ', p.gio ? p.gio + ' âm lịch' : ''], ['An táng', p.antang], ['Ghi chú', p.ghichu]].filter(function (x) { return x[1] || (p.mat ? x[0] === 'Ngày giỗ' : 0) || x[0] === 'Năm sinh' || x[0] === 'Giới tính'; });
  var qh = function (t, L) { return L.length ? '<h2>' + t + '</h2><div class="qh">' + L.map(function (i) { return '<button data-gp="' + esc(i) + '">' + gpHinh(g.by[i]) + '<span>' + esc(gpTen(g.by[i])) + '</span></button>'; }).join('') + '</div>' : ''; };
  return '<div class="card pad gphs">' + gpHinh(p) + '<div class="g"><b>' + esc(gpTen(p)) + '</b>' + gpTg(p) + '<span class="s">' + esc([gpNhanhCua(p), p.thu ? 'Con thứ ' + p.thu : ''].filter(Boolean).join(' · ')) + '</span></div><button class="link" data-open="gp:' + esc(p.id) + '">Sửa</button></div>' +
    '<div class="card"><dl>' + I.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + (esc(x[1]) || '<span class="s">Chưa ghi</span>') + '</dd>'; }).join('') + '</dl></div>' +
    gpThemMuc(p) + qh('Cha mẹ', bm) + qh(p.gioi === 'Nam' ? 'Vợ' : p.gioi === 'Nữ' ? 'Chồng' : 'Vợ/chồng', vc) + qh('Con', con) + qh('Anh chị em', ae) +
    '<h2>Thêm người thân</h2><div class="hai">' + (bm.length < 2 ? '<button class="btn" data-gpt="bm">Cha hoặc mẹ</button>' : '') + '<button class="btn" data-gpt="vc">Vợ hoặc chồng</button><button class="btn" data-gpt="con">Con</button>' + (bm.length ? '<button class="btn" data-gpt="ae">Anh chị em</button>' : '') + '</div>';
}
/* Thêm người thân từ hồ sơ. Thêm cha mẹ thì phải ghi thêm quan hệ vào người con */
function gpThem(k) {
  var p = gpIdx().by[S.gpp], g = G, vc = g.vc[p.id] || [], bm = g.bm[p.id], ref = function (L) { return L.map(function (i) { return gpRef(g.by[i]); }).join(', '); };
  var max = function (L) { return L.reduce(function (a, i) { return Math.max(a, Number(g.by[i].thu) || 0); }, 0) + 1; }, pre;
  if (k === 'con') pre = { bm: ref([p.id].concat(vc.length === 1 ? vc : [])), thu: max(g.kids[p.id] || []) };
  if (k === 'ae') pre = { bm: ref(bm), thu: max(g.kids[bm[0]] || []) };
  if (k === 'vc') pre = { vc: ref([p.id]), gioi: p.gioi === 'Nam' ? 'Nữ' : p.gioi === 'Nữ' ? 'Nam' : '' };
  if (k === 'bm') pre = { vc: ref(bm), gioi: bm.length ? { Nam: 'Nữ', 'Nữ': 'Nam' }[g.by[bm[0]].gioi] || '' : '' };
  form('gp', null, pre); if (k === 'bm') ed.con = p;
}
/* Ô chọn cha mẹ, vợ chồng: bấm tên để gỡ, gõ để tìm và thêm */
function relUI(k) {
  var o = $('rel_' + k); if (!o) return; var g = gpIdx(), L = g.ids(ed.v[k]);
  o.innerHTML = (L.length ? '<div class="qh">' + L.map(function (i) { return '<button type="button" data-gor="' + k + ':' + esc(i) + '" aria-label="Gỡ ' + esc(gpTen(g.by[i])) + '"><span>' + esc(gpTen(g.by[i])) + '</span> ✕</button>'; }).join('') + '</div>' : '') + (L.length < (k === 'bm' ? 2 : 6) ? '<input data-rel="' + k + '" list="gpDL" autocomplete="off" placeholder="Gõ tên để chọn">' : '');
}
/* ---------- Cội nguồn: xưng hô, sổ giỗ, liên lạc, dòng thời gian, lưu ảnh ---------- */
var BAN4 = function () { return C.demo || Number(ls.get('ban') || 1) >= 4; };
/* Cột app cần thêm ngoài bộ cột gốc của Apps Script. Từ bản 4, Apps Script tự thêm cột theo khai báo này */
var COT = { be: ['Lịch sử bệnh', { loai: ['Loại', 's'] }],
  sk: ['Sự kiện', { gio: ['Giờ', 's'], den: ['Lặp tới ngày', 'd'], truoc: ['Chuẩn bị trước 1 ngày', 's'], xong: ['Đã chuẩn bị cho ngày', 'd'], xongds: ['Các ngày đã chuẩn bị', 's'] }],
  tv: ['Thành viên', { dusinh: ['Ngày dự sinh', 'd'], giosinh: ['Giờ sinh', 's'], noisinh: ['Nơi sinh', 's'], cachsinh: ['Cách sinh', 's'], sausinh: ['Xét nghiệm sau sinh', 's'], tomtat: ['Tóm tắt thai kỳ', 's'], thaime: ['Lưu ý về mẹ lúc mang thai', 's'], sothich: ['Sở thích', 's'], monthich: ['Món thích', 's'], monky: ['Món kỵ', 's'] }],
  dc: ['Đi chợ', { ten: ['Món', 's'], sl: ['Số lượng', 's'], ghichu: ['Ghi chú', 's'], xong: ['Ngày đã mua', 'd'] }],
  ma: ['Món ăn', { ten: ['Tên món', 's'], loai: ['Loại', 's'], nl: ['Nguyên liệu', 's'], luong: ['Lượng cụ thể', 's'], cach: ['Cách nấu', 's'], cua: ['Học từ ai', 's'], ghichu: ['Ghi chú', 's'] }],
  tu: ['Thực đơn', { ngay: ['Ngày', 'd'], mon: ['Các món', 's'] }],
  vn: ['Việc nhà định kỳ', { ten: ['Việc', 's'], so: ['Chu kỳ', 'n'], dv: ['Đơn vị', 's'], gan: ['Lần gần nhất', 'd'], ai: ['Người phụ trách', 's'], ghichu: ['Ghi chú', 's'] }],
  gt: ['Hạn giấy tờ', { ten: ['Tên', 's'], loai: ['Loại', 's'], het: ['Ngày hết hạn', 'd'], bao: ['Nhắc trước (ngày)', 'n'], ai: ['Của ai', 's'], ghichu: ['Ghi chú', 's'] }],
  gn: ['Ghi chú chung', { phan: ['Phần', 's'], ten: ['Tên, tiêu đề', 's'], nhom: ['Nhóm', 's'], ai: ['Của ai', 's'], ngay: ['Ngày', 'd'], gia: ['Chỗ để, size, giá trị', 's'], dip: ['Dịp, hãng', 's'], noidung: ['Nội dung', 's'], xong: ['Đã xếp', 'd'], mo: ['Ngày mở thư', 'd'] }],
  tk: ['Thai kỳ', { ai: ['Của ai', 's'], lan: ['Lần khám', 'n'], ngay: ['Ngày khám', 'd'], tuan: ['Tuổi thai', 's'], tim: ['Tim thai', 's'], can: ['Cân ước tính (g)', 'n'], bpv: ['Bách phân vị', 's'], bpd: ['Đường kính lưỡng đỉnh', 's'], hc: ['Vòng đầu', 's'], fl: ['Xương đùi', 's'], ketluan: ['Phiếu ghi', 's'], ghichu: ['Ghi chú', 's'] }],
  hb: ['Hỏi bác sĩ', { ai: ['Của ai', 's'], ten: ['Câu hỏi', 's'], hen: ['Ngày khám dự kiến', 'd'], bs: ['Bác sĩ, nơi khám', 's'], ngay: ['Ngày đã hỏi', 'd'], traloi: ['Trả lời, lời dặn', 's'] }],
  db: ['Danh bạ y tế', { ten: ['Tên', 's'], loai: ['Loại', 's'], khoa: ['Chuyên khoa', 's'], ai: ['Của ai', 's'], sdt: ['Điện thoại', 's'], diachi: ['Địa chỉ', 's'], gio: ['Giờ làm việc', 's'], ghichu: ['Ghi chú', 's'] }],
  mn: ['Món đã thử', { ai: ['Của ai', 's'], ten: ['Món', 's'], ngay: ['Ngày thử', 'd'], pu: ['Phản ứng', 's'], ghichu: ['Ghi chú', 's'] }],
  td: ['Theo dõi khi ốm', { ai: ['Của ai', 's'], ngay: ['Ngày', 'd'], gio: ['Giờ', 's'], nhiet: ['Nhiệt độ', 'n'], thuoc: ['Thuốc, liều', 's'], non: ['Nôn', 'n'], di: ['Đi ngoài', 'n'], ghichu: ['Ghi chú', 's'] }],
  dk: ['Khám định kỳ', { ai: ['Của ai', 's'], loai: ['Loại khám', 's'], gan: ['Lần gần nhất', 'd'], cach: ['Cách mấy tháng', 'n'], hen: ['Ngày hẹn', 'd'], gio: ['Giờ hẹn', 's'], noi: ['Nơi khám', 's'], ghichu: ['Ghi chú', 's'] }],
  ts: ['Tiền sử gia đình', { ben: ['Bên', 's'], nguoi: ['Người có bệnh', 's'], ten: ['Bệnh', 's'], tuoi: ['Tuổi phát hiện', 's'], chac: ['Mức chắc chắn', 's'], ghichu: ['Ghi chú', 's'] }],
  kk: ['Đợt khám', { ai: ['Của ai', 's'], ngay: ['Ngày khám', 'd'], loai: ['Loại', 's'], noi: ['Nơi khám', 's'], xeploai: ['Xếp loại', 's'], vande: ['Vấn đề ghi trên phiếu', 's'], denghi: ['Đề nghị', 's'], hinhanh: ['Hình ảnh, thăm dò', 's'], tin: ['Số liệu', 's'], nguon: ['Nguồn', 's'], link: ['Link phiếu gốc', 's'], ghichu: ['Ghi chú', 's'] }],
  xn: ['Xét nghiệm', { ai: ['Của ai', 's'], ngay: ['Ngày', 'd'], ma: ['Mã chỉ số', 's'], ten: ['Tên trên phiếu', 's'], kq: ['Kết quả', 's'], dv: ['Đơn vị', 's'], tc: ['Tham chiếu', 's'], co: ['Đánh dấu', 's'], ghichu: ['Ghi chú', 's'], dot: ['Mã đợt', 's'] }],
  gc: ['Sổ tay', { bai: ['Mã bài', 's'], ten: ['Tiêu đề', 's'], loai: ['Nhóm', 's'], noidung: ['Nội dung', 's'], nguon: ['Nguồn', 's'] }],
  gp: ['Gia phả', { dt: ['Điện thoại', 's'], noio: ['Nơi ở', 's'], nghe: ['Nghề nghiệp', 's'], chuyen: ['Chuyện gia đình', 's'], moc: ['Các mốc đời', 's'], gionoi: ['Nơi làm giỗ', 's'], gioai: ['Ai lo giỗ', 's'], giomon: ['Món cúng', 's'] }] };
/* Ai sửa, lúc nào: mọi bảng đều có cột này */
[['cs', 'Chỉ số'], ['ti', 'Tiêm chủng'], ['kn', 'Kỹ năng'], ['kh', 'Kế hoạch']].forEach(function (x) { COT[x[0]] = [x[1], {}]; });
COT.kh[1].gio = ['Giờ nhắc', 's'];
Object.keys(COT).forEach(function (t) { COT[t][1].sua = ['Sửa lần cuối', 's']; });
var NHOM = { thich: ['Sở thích, món ăn', ['sothich', 'monthich', 'monky']], sinh: ['Thai kỳ và lúc sinh', ['dusinh', 'giosinh', 'noisinh', 'cachsinh', 'sausinh', 'tomtat', 'thaime']], gio: ['Ngày giỗ', ['mat', 'gio', 'gionoi', 'gioai', 'giomon', 'antang']], lienlac: ['Liên lạc', ['dt', 'noio']], chuyen: ['Chuyện gia đình', ['nghe', 'chuyen', 'moc']] };
var TRANG = { xh: ['Xưng hô', 'Hai người gọi nhau là gì', 'noi', '#ffd9cf'], gio: ['Sổ giỗ', 'Ngày giỗ cả năm', 'nen', '#fbe7b5'], ll: ['Liên lạc', 'Số điện thoại, nơi ở', 'goi', '#cfe9dc'], tg: ['Dòng thời gian họ', 'Sinh, cưới, mất, chuyển nhà', 'gio', '#d6e4f8'] };
var CAN4 = '<div class="card pad">Mục này cần Apps Script bản 4. Sau khi cập nhật, mở lại app là dùng được.</div>';
/* Mỗi dòng một mốc: "1990: Cưới", "12/1990: Cưới" */
var mocDoc = function (s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) { var m = /^((?:\d{1,2}\/){0,2}(\d{4}))(?:\s*[:,–-]\s*|\s+)(\S.*)$/.exec(x), q = m && m[1].split('/'); return m ? { y: Number(m[2]), th: q.length > 1 ? Number(q[q.length - 2]) : 0, luc: m[1], v: m[3] } : { loi: x }; }); };

function vGpTrang(k) { return { xh: vXh, gio: vGio, ll: vLl, tg: vTg }[k](); }
function vGio() {
  var t = today(), co = {}, L = occ(t, addM(t, 13)).filter(function (o) { var k = o.t + o.r.id; if (co[k] || !(o.t === 'gp' || (o.t === 'sk' && o.r.loai === 'Giỗ'))) return false; return co[k] = 1; });
  var thieu = D.gp.filter(function (p) { return p.mat && !p.gio; });
  return (L.length ? '<div class="card">' + L.map(function (o) {
    var p = pt(o.d), r = o.r, x = o.t === 'gp' ? [r.gionoi ? 'Nơi làm: ' + r.gionoi : '', r.gioai ? 'Người lo: ' + r.gioai : '', r.giomon ? 'Món cúng: ' + r.giomon : ''].filter(Boolean) : [r.ghichu].filter(Boolean);
    return '<button class="row" ' + (o.t === 'gp' ? 'data-gp="' + esc(r.id) : 'data-open="sk:' + esc(r.id)) + '"><span class="day"><b>' + p[2] + '</b><span>Th ' + p[1] + '</span></span><span class="g"><span class="t">' + esc(o.ten) + '</span><br><span class="s">' + esc(thu(o.d) + ', ' + dmy(o.d) + ' · ' + o.s) + x.map(function (y) { return '<br>' + esc(y); }).join('') + '</span></span><span class="when">' + rel(o.d) + '</span></button>';
  }).join('') + '</div>' : '<div class="card pad">Chưa ghi ngày giỗ nào. Mở hồ sơ một người, bấm “Ngày giỗ” để điền.</div>') +
    (thieu.length ? '<h2>Đã mất, chưa có ngày giỗ</h2>' + card(thieu.map(function (p) { return gpDong(p, gpNam(p)); })) : '');
}
var telSo = function (s) { return String(s || '').replace(/[^\d+]/g, ''); };
var goiNut = function (p) { return telSo(p.dt).length >= 3 ? '<a class="btn goi" href="tel:' + esc(telSo(p.dt)) + '" aria-label="Gọi ' + esc(gpTen(p)) + '">Gọi</a>' : ''; };
function vLl() {
  if (!BAN4()) return CAN4;
  gpIdx(); var L = D.gp.filter(function (p) { return p.dt || p.noio; }).sort(function (a, b) { var f = function (p) { return gpTen(p).split(' ').pop(); }; return f(a).localeCompare(f(b), 'vi'); });
  return '<p class="hint">Số điện thoại và nơi ở là thông tin của người khác, nên hỏi họ trước khi ghi.</p>' + (L.length ? '<div class="card">' + L.map(function (p) { return '<div class="row"><button class="row g tkn" data-gp="' + esc(p.id) + '">' + gpHinh(p) + '<span class="g"><span class="t">' + esc(gpTen(p)) + '</span>' + (gpTg(p) ? ' ' + gpTg(p) : '') + '<br><span class="s">' + esc([p.dt, p.noio].filter(Boolean).join(' · ')) + '</span></span></button>' + goiNut(p) + '</div>'; }).join('') + '</div>' : '<div class="card pad">Chưa ghi ai. Mở hồ sơ một người, bấm “Liên lạc” để điền.</div>');
}
function vTg() {
  gpIdx(); var L = [], add = function (y, th, v, p, luc) { L.push({ y: y, th: th, v: v, p: p, luc: luc }); };
  D.gp.forEach(function (p) {
    var m = p.ai && mem1(p.ai), y = /\d{4}/.exec(p.sinh || ''), z = /\d{4}/.exec(p.mat || ''), n = gpTen(p);
    if (m && m.sinh) add(pt(m.sinh)[0], pt(m.sinh)[1], n + ' sinh', p, dmy(m.sinh)); else if (y) add(Number(y[0]), 0, n + ' sinh', p);
    if (z) add(Number(z[0]), 13, n + ' mất', p);
    mocDoc(p.moc).forEach(function (x) { if (!x.loi) add(x.y, x.th, n + ': ' + x.v, p, x.th ? x.luc : ''); });
  });
  L.sort(function (a, b) { return a.y - b.y || a.th - b.th; });
  var nam = 0, h = '<p class="hint">Lấy từ năm sinh, năm mất và “Các mốc đời” trong hồ sơ. Thêm mốc cưới, chuyển nhà ở mục “Chuyện gia đình” của từng người.</p>';
  if (!L.length) return h + '<div class="card pad">Chưa có năm nào được ghi.</div>';
  return h + '<div class="tgian">' + L.map(function (x) { var d = x.y !== nam; nam = x.y; return (d ? '<h3>' + x.y + '</h3>' : '') + '<button class="tgm" data-gp="' + esc(x.p.id) + '">' + gpHinh(x.p) + '<span class="g">' + esc(x.v) + (x.luc ? '<br><span class="s">' + esc(x.luc) + '</span>' : '') + '</span></button>'; }).join('') + '</div>';
}
/* Phần thêm trong hồ sơ một người */
function gpThemMuc(p) {
  var h = '', b4 = BAN4(), nut = function (k) { return '<button data-nhom="' + k + '">Sửa</button>'; }, dl = function (L) { return '<div class="card"><dl>' + L.filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl></div>'; }, con = [];
  var me = D.gp.filter(function (q) { return q.ai && q.id !== p.id; }).map(function (q) { var r = xhGoi(q.id, p.id); return r && r.t ? [q.ai, r.t, xhKhac(q.id, p.id, r)] : null; }).filter(Boolean);
  h += '<h2>Xưng hô<button data-xh="' + esc(p.id) + '">Chọn người khác</button></h2>' + (me.length ? dl(me.map(function (x) { return [esc(x[0]) + ' gọi là', esc(x[1]) + (x[2] ? '<br><span class="s">' + esc(x[2]) + '</span>' : '')]; })) : '<p class="hint">Chưa suy ra được cách gọi từ dữ liệu hiện có.</p>');
  if (p.gio || p.gionoi || p.gioai || p.giomon) h += '<h2>Ngày giỗ' + (b4 ? nut('gio') : '') + '</h2>' + dl([['Âm lịch', esc(p.gio)], ['Nơi làm', esc(p.gionoi)], ['Người lo', esc(p.gioai)], ['Món cúng', esc(p.giomon)]]); else if (p.mat) con.push('gio');
  if (p.dt || p.noio) h += '<h2>Liên lạc' + nut('lienlac') + '</h2><div class="card">' + (p.dt ? '<div class="row"><span class="g">' + esc(p.dt) + '</span>' + goiNut(p) + '</div>' : '') + (p.noio ? '<div class="row"><span class="g">' + esc(p.noio) + '</span><a class="btn goi" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.noio) + '">Bản đồ</a></div>' : '') + '</div>'; else if (!p.mat) con.push('lienlac');
  if (p.nghe || p.chuyen || p.moc) h += '<h2>Chuyện gia đình' + nut('chuyen') + '</h2><div class="card pad chuyen">' + (p.nghe ? '<p><b>Nghề nghiệp:</b> ' + esc(p.nghe) + '</p>' : '') + (p.chuyen ? '<p>' + esc(p.chuyen) + '</p>' : '') + (p.moc ? '<ul>' + mocDoc(p.moc).map(function (x) { return '<li>' + (x.loi ? esc(x.loi) : '<b>' + esc(x.luc) + '</b> ' + esc(x.v)) + '</li>'; }).join('') + '</ul>' : '') + '</div>'; else con.push('chuyen');
  return h + (con.length ? '<h2>Ghi thêm</h2>' + (b4 ? '<div class="hai">' + con.map(function (k) { return '<button class="btn" data-nhom="' + k + '">' + NHOM[k][0] + '</button>'; }).join('') + '</div>' : '<p class="hint">Liên lạc, chuyện gia đình và chi tiết ngày giỗ cần Apps Script bản 4.</p>') : '');
}

/* ---------- Xưng hô. Mỗi bên một bộ từ theo vùng ---------- */
var XH = [
  { bagoi: 'mệ', o: 'o', duong: 'dượng', duongdi: 'dượng', thim: 'thím', mo: 'mợ', chi: 'chị', con: 'con', so: 0, tuoi: 0 },     // bên ba
  { bagoi: 'bà', o: 'cô', duong: 'dượng', duongdi: 'dượng', thim: 'thím', mo: 'mợ', chi: 'chế', con: 'con', so: 1, tuoi: 1 }     // bên mẹ: gọi theo thứ, anh em họ theo tuổi
];
var THU_TU = ['', '', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Mười Hai', 'Mười Ba'];
var namSinh = function (p) { var m = p.ai && mem1(p.ai), y = /\d{4}/.exec(p.sinh || (m && m.sinh) || ''); return y ? Number(y[0]) : 0; };
var tenGon = function (p) { var m = p.ai && mem1(p.ai); return p.tg || (m && m.vaitro === 'Con' ? p.ai : '') || (p.ten ? p.ten.trim().split(/\s+/).pop() : ''); };
/* Đường huyết thống ngắn nhất: [lên từ a tới tổ chung], [lên từ b tới tổ chung] */
function xhDuong(a, b) {
  var len = function (x) { var o = {}, q = [[x]]; while (q.length) { var d = q.shift(), y = d[d.length - 1]; if (o[y] || d.length > 12) continue; o[y] = d; (G.bm[y] || []).forEach(function (z) { q.push(d.concat(z)); }); } return o; };
  var A = len(a), B = len(b), r = null;
  Object.keys(A).forEach(function (k) { if (B[k] && (!r || A[k].length + B[k].length < r[0].length + r[1].length)) r = [A[k], B[k]]; });
  return r;
}
/* Trả về {k: loại, ...} cho a gọi b khi có chung huyết thống */
function xhMau(a, b, doi) {   // doi: dùng bộ từ của bên kia, để ghi chú sự khác nhau
  var r = xhDuong(a, b); if (!r) return null;
  var A = r[0], B = r[1], up = A.length - 1, dn = B.length - 1, d = up - dn, by = G.by, goc = A[up], n = G.nhanh.findIndex(function (x) { return x.bac[goc]; }), ben = (n >= 2 ? 1 : 0) ^ (doi ? 1 : 0), T = XH[ben], hon = 0;   // hon: 1 b vai lớn hơn, -1 nhỏ hơn
  if (up && dn) { var x = by[A[up - 1]], y = by[B[dn - 1]]; if (Number(x.thu) && Number(y.thu)) hon = Number(y.thu) < Number(x.thu) ? 1 : Number(y.thu) > Number(x.thu) ? -1 : 0; }
  var o = { T: T, bn: ben, up: up, dn: dn, d: d, A: A, B: B, hon: hon };
  if (T.tuoi && up > 1 && dn > 1 && (d === 0 || d === 1)) { var u = namSinh(by[d ? A[1] : a]), v = namSinh(by[b]); o.hon = u && v && u !== v ? (v < u ? 1 : -1) : 0; o.theotuoi = 1; }
  if (d === 1 && up > 1) o.ben = by[A[1]].gioi;                       // bên cha hay bên mẹ của a
  if (d === -1 && dn > 1) o.ben = by[B[1]].gioi;
  if (d >= 2 && !dn) o.ben = by[A[1]].gioi;
  return o;
}
function xhTu(o, gb, dau) {   // gb: giới tính người được gọi; dau: là vợ/chồng của người có huyết thống
  var T = o.T, d = o.d, g = function (n, u) { return gb === 'Nam' ? n : gb === 'Nữ' ? u : n + ' hoặc ' + u; }, hoac = function (h, n) { return o.hon > 0 ? h : o.hon < 0 ? n : h === n ? h : h + ' hoặc ' + n; };
  var mau = dau ? (gb === 'Nam' ? 'Nữ' : gb === 'Nữ' ? 'Nam' : '') : gb;   // giới tính người có huyết thống
  if (d === 0) return hoac(g('anh', dau ? 'chị' : T.chi), 'em');
  if (d === 1) {
    if (!o.dn) return dau ? '' : g('ba', 'mẹ');
    if (!o.ben) return '';
    if (!mau) return '';
    if (o.ben === 'Nam') return mau === 'Nam' ? hoac('bác', dau ? T.thim : 'chú') : dau ? T.duong : T.o;
    return mau === 'Nam' ? (dau ? T.mo : 'cậu') : dau ? T.duongdi : 'dì';
  }
  if (d === 2) return g('ông', o.dn ? 'bà' : T.bagoi) + (o.dn ? '' : o.ben === 'Nam' ? ' nội' : o.ben === 'Nữ' ? ' ngoại' : '');
  if (d === 3) return g('ông cố', 'bà cố');
  if (d > 3) return g('ông sơ', 'bà sơ');
  if (d === -1) return T.con;
  return 'cháu';
}
function xhGoi(a, b, doi) {
  gpIdx(); if (a === b || !G.by[a] || !G.by[b]) return null;
  var va = G.vc[a] || [], vb = G.vc[b] || [], B = G.by[b], o = null, qa = a, qb = b;
  if (va.indexOf(b) >= 0) return { t: B.gioi === 'Nam' ? 'chồng' : B.gioi === 'Nữ' ? 'vợ' : 'vợ/chồng', vc: 1, duong: [a, b] };
  var thu1 = function (x, y) { if (!o && (o = xhMau(x, y, doi))) { qa = x; qb = y; } };
  thu1(a, b); vb.forEach(function (y) { thu1(a, y); }); va.forEach(function (x) { thu1(x, b); }); va.forEach(function (x) { vb.forEach(function (y) { if (x !== b && y !== a) thu1(x, y); }); });
  if (!o) {
    var sui = (G.kids[a] || []).some(function (x) { return (G.kids[b] || []).some(function (y) { return (G.vc[x] || []).indexOf(y) >= 0; }); });
    return sui ? { t: B.gioi === 'Nam' ? 'anh sui' : B.gioi === 'Nữ' ? 'chị sui' : 'anh sui hoặc chị sui', gc: 'Hai bên sui gia, anh hay chị còn tùy tuổi.' } : null;
  }
  if (qa === b || (qb !== b && qa === qb)) return null;
  var t = xhTu(o, B.gioi, qb !== b), M = G.by[qb], duong = (qa !== a ? [a] : []).concat(o.A, o.B.slice(0, -1).reverse(), qb !== b ? [b] : []), thieu = [];
  if (!t || / hoặc /.test(t)) {
    if (!B.gioi) thieu.push('giới tính của ' + gpTen(B)); var c = G.by[o.d === 1 ? o.A[1] : qb]; if (o.d === 1 && o.up > 1 && !c.gioi) thieu.push('giới tính của ' + gpTen(c));
    if (o.dn && o.up && !o.hon && (o.d === 0 || (o.d === 1 && o.ben === 'Nam'))) thieu.push(o.theotuoi ? 'năm sinh của hai người để biết ai lớn hơn' : 'thứ tự anh chị em (Con thứ mấy)');
  }
  /* Người đứng tên nhánh đã ghi sẵn cách gọi trong hồ sơ thì theo đúng cách đó; vợ chồng gọi theo nhau */
  var chu = G.nhanh.some(function (n) { return n.cua.id === qa && n.bac[b]; }), ghi = String(B.goi || '').replace(/\s+(trai|gái)$/, '').trim();
  if (chu && !doi && ghi && !/của|hỏi lại/i.test(ghi) && /^(ông|bà|mệ|bác|chú|thím|cô|o|dì|dượng|cậu|mợ|mự|anh|chị|chế|em)\s/i.test(ghi)) return { t: ghi.charAt(0).toLowerCase() + ghi.slice(1), tu: ghi.split(' ')[0].toLowerCase(), duong: duong, ghi: 1, bn: o.bn };
  /* Ngược lại: người kia gọi người đứng tên nhánh */
  if (o.d === 0 && !o.hon && G.nhanh.some(function (n) { return n.cua.id === b && n.bac[a]; })) { var gn = String(G.by[a].goi || '').toLowerCase(), hn = /^(anh|chị|chế)\s/.test(gn) ? -1 : /^em\s/.test(gn) ? 1 : 0; if (hn) { o.hon = hn; t = xhTu(o, B.gioi, qb !== b); thieu = []; } }
  if (!t) return { t: '', duong: duong, thieu: thieu };
  var ten = '', d = o.d;
  if (t.indexOf(' hoặc ') < 0 && o.up && !(o.up === 1 && !o.dn) && !(d >= 2 && !o.dn)) {
    if (o.T.so && o.dn === 1 && d >= 1 && Number(M.thu)) { var ae = G.kids[o.B[1]] || [], m = /\s(Hai|Ba|Tư|Năm|Sáu|Bảy|Tám|Chín|Mười|Út)(\s|$)/.exec(M.goi || ''); ten = m ? m[1] : ae.length > 1 && ae[ae.length - 1] === qb ? 'Út' : THU_TU[Number(M.thu) + 1] || ''; }
    else ten = tenGon(B);
  }
  return { t: t + (ten && d >= 0 ? ' ' + ten : ''), tu: t, duong: duong, thieu: thieu, bn: o.bn };
}
/* Bên kia gọi khác thì trả về câu ghi chú */
function xhKhac(a, b, r) {
  if (!r || !r.t || r.bn === undefined) return ''; var k = xhGoi(a, b, 1), c = G.nhanh[r.bn ? 0 : 2]; if (!k || !k.t || !c || / hoặc /.test(k.t)) return '';
  return k.t.toLowerCase() === r.t.toLowerCase().replace(/\s(trai|gái)$/, '') ? '' : 'Kiểu bên ' + c.cua.ai.charAt(0).toLowerCase() + c.cua.ai.slice(1) + ': ' + k.t;
}
/* Danh sách chọn người: trống thì xếp nhà mình trước rồi từng nhánh, gõ thì lọc */
function xhDs(k, q) {
  var g = gpIdx(), kia = k === 'xa' ? S.xb : S.xa, da = {}, h = '';
  var dong = function (p) {
    da[p.id] = 1; var c = g.bm[p.id][0], v = (g.vc[p.id] || []).filter(function (i) { return g.by[i].ten || g.by[i].goi; })[0], m = p.ai ? p.ai : c ? 'con ' + gpTen(g.by[c]) : v ? (p.gioi === 'Nữ' ? 'vợ ' : p.gioi === 'Nam' ? 'chồng ' : 'vợ/chồng ') + gpTen(g.by[v]) : '';
    return '<button type="button" class="row" data-xchn="' + k + ':' + esc(p.id) + '">' + gpHinh(p) + '<span class="g"><span class="t">' + esc(gpTen(p)) + '</span>' + (gpTg(p) ? ' ' + gpTg(p) : '') + '<br><span class="s">' + esc([p.ten && p.goi && !/của/.test(p.goi) ? p.goi : '', m].filter(Boolean).join(' · ')) + '</span></span></button>';
  };
  if (q.trim()) { var L = timNguoi(q).filter(function (p) { return p.id !== kia; }); return L.length ? L.slice(0, 30).map(dong).join('') : '<div class="empty">Không thấy ai khớp. Thử gõ một phần tên, hoặc cách gọi như “cô Hai”.</div>'; }
  var nhom = function (t, L) { L = L.filter(function (p) { return p.id !== kia && !da[p.id] && (p.ten || p.goi || p.tg); }); if (L.length) h += '<div class="xhg">' + esc(t) + '</div>' + L.map(dong).join(''); };
  nhom('Nhà mình', D.gp.filter(function (p) { return p.ai; }));
  g.nhanh.forEach(function (n) { nhom(n.ten.replace('Bên n', 'N') + ' ' + thuong(n.cua.ai), D.gp.filter(function (p) { return n.bac[p.id]; }).sort(function (a, b) { return n.bac[a.id] - n.bac[b.id]; })); });
  nhom('Người khác', D.gp); return h;
}
function vXh() {
  gpIdx(); var c = D.gp.filter(function (p) { return p.ai; }), con = c.filter(function (p) { return G.bm[p.id].some(function (b) { return G.by[b].ai; }); });
  S.xa = G.by[S.xa] || S.xmo === 'xa' ? S.xa : ((con[0] || c[0] || {}).id || ''); S.xb = G.by[S.xb] ? S.xb : ''; if (S.xa && S.xa === S.xb) S.xa = (c.find(function (p) { return p.id !== S.xb; }) || {}).id || '';
  var o = function (k, l) { var p = G.by[S[k]]; return '<div class="lb">' + l + '</div>' + (p ? '<div class="xhn">' + gpHinh(p) + '<b class="g">' + esc(gpTen(p)) + ' ' + gpTg(p) + '</b><button class="link" data-xbo="' + k + '">Đổi</button></div>' : '<div class="xhl"><input data-xchon="' + k + '" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Gõ tên hoặc cách gọi" aria-label="' + l + '"><div class="xhds" id="ds_' + k + '">' + xhDs(k, '') + '</div></div>'); };
  var h = '<div class="card pad">' + o('xa', 'Người thứ nhất') + '<div class="chips nhanh">' + c.filter(function (p) { return p.id !== S.xa; }).map(function (p) { return '<button data-xa="' + esc(p.id) + '">' + esc(p.ai) + '</button>'; }).join('') + '</div>' + o('xb', 'Người thứ hai') + '</div>';
  if (!S.xa || !S.xb) return h + '<p class="hint">Chọn hai người để xem cách gọi nhau. Cũng có thể mở hồ sơ một người, mục “Xưng hô”.</p>';
  if (S.xa === S.xb) return h + '<p class="hint">Hai ô đang chọn cùng một người.</p>';
  var A = G.by[S.xa], B = G.by[S.xb], u = xhGoi(A.id, B.id), v = xhGoi(B.id, A.id), T = function (p) { return esc(p.ai || tenGon(p) || gpTen(p)); };
  if (!u && !v) return h + '<div class="card pad">Trong dữ liệu chưa thấy hai người này có chung ông bà tổ tiên hoặc nối qua một cuộc hôn nhân, nên app không suy ra được cách gọi.</div>';
  var d = function (X, Y, r) { return '<div class="xhk"><span class="s">' + T(X) + ' gọi ' + T(Y) + ' là</span><b>' + (r && r.t ? esc(r.t) : 'chưa rõ') + '</b>' + [xhKhac(X.id, Y.id, r)].filter(Boolean).map(function (x) { return '<span class="s">' + esc(x) + '</span>'; }).join('') + '</div>'; }, thieu = [].concat(u && u.thieu || [], v && v.thieu || []).filter(function (x, i, a) { return a.indexOf(x) === i; }), dg = (u || v).duong;
  return h + '<div class="card pad">' + d(A, B, u) + d(B, A, v) + (dg && dg.length > 2 ? '<p class="s">Đường nối: ' + dg.map(function (i) { return esc(tenGon(G.by[i]) || gpTen(G.by[i])); }).join(' → ') + '</p>' : '') + (u && u.gc ? '<p class="s">' + u.gc + '</p>' : '') + (thieu.length ? '<p class="s">Để chắc hơn, cần bổ sung: ' + esc(thieu.join('; ')) + '.</p>' : '') + '</div>';
}

/* ---------- Lưu sơ đồ thành ảnh. Vẽ thẳng lên canvas để chạy được trên Safari ---------- */
function sdAnh(n, het) {
  var B = sdBo(n, het), dau = 74, W = B.w + 20, H = B.h + dau + 10, z = Math.min(2, Math.sqrt(16e6 / (W * H)), 16000 / W), cv = document.createElement('canvas'), c = cv.getContext('2d'), cho = {}, F1 = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';
  cv.width = Math.round(W * z); cv.height = Math.round(H * z);
  var tai = function (p) {
    var e = document.createElement('div'); e.innerHTML = gpHinh(p); var i = e.querySelector('img'), s = e.querySelector('svg'), u = '';
    if (i) u = i.src; else if (s) { s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', 112); s.setAttribute('height', 112); u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.outerHTML); }
    p = { u: u, chu: u ? '' : e.textContent }; if (u && !cho[u]) cho[u] = new Promise(function (ok) { var m = new Image(); m.onload = function () { ok(m); }; m.onerror = function () { ok(null); }; m.src = u; }); return p;
  };
  var nguoi = []; B.hop.forEach(function (o) { [o.id].concat(o.V).forEach(function (id, i) { nguoi.push({ p: G.by[id], h: tai(G.by[id]), x: o.X + i * SD.o, y: o.y }); }); });
  var K = Object.keys(cho);
  return Promise.all(K.map(function (k) { return cho[k]; })).then(function (A) {
    var hinh = {}; K.forEach(function (k, i) { hinh[k] = A[i]; });
    c.scale(z, z); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.textBaseline = 'alphabetic';
    c.fillStyle = '#0b3b3b'; c.font = '700 26px ' + F1; c.fillText(n.ten.replace('Bên n', 'N') + ' ' + n.cua.ai, 18, 36);
    c.fillStyle = '#54706e'; c.font = '14px ' + F1; c.fillText(nguoi.length + ' người, ' + B.doi + ' đời · ' + dmy(today()) + ' · chữ cam là chỗ còn thiếu tên', 18, 58);
    c.translate(0, dau); c.lineJoin = 'round';
    B.noi.forEach(function (x) { c.strokeStyle = x[0] ? '#0b6b6b' : '#b5cfcb'; c.lineWidth = x[0] ? 3 : 2; c.stroke(new Path2D(x[1])); });
    var tron = function (x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    B.hop.forEach(function (o) { tron(o.X, o.y, o.w, SD.hop, 14); c.fillStyle = '#f7fcfb'; c.fill(); c.strokeStyle = n.duong[o.id] ? '#0b6b6b' : '#cfe3e0'; c.lineWidth = n.duong[o.id] ? 2 : 1; c.stroke(); });
    c.textAlign = 'center';
    nguoi.forEach(function (o) {
      var p = o.p, x = o.x + SD.o / 2, y = o.y + 30, m = hinh[o.h.u], t = gpTen(p), D2 = [''], s = gpNam(p), cat = function (v, w) { if (c.measureText(v).width <= w) return v; while (v && c.measureText(v + '…').width > w) v = v.slice(0, -1); return v + '…'; };
      c.save(); c.globalAlpha = p.mat ? .55 : 1; c.beginPath(); c.arc(x, y, 23, 0, 7); c.fillStyle = '#e1f5f2'; c.fill(); c.clip(); if (m) { var r = Math.max(46 / m.width, 46 / m.height); c.drawImage(m, x - m.width * r / 2, y - m.height * r / 2, m.width * r, m.height * r); } else { c.fillStyle = '#12302f'; c.font = '700 20px ' + F1; c.fillText(o.h.chu, x, y + 7); } c.restore();
      c.font = '600 12px ' + F1; c.fillStyle = p.ten ? (p.id === n.cua.id ? '#0b6b6b' : '#12302f') : '#b3541e';
      t.split(' ').forEach(function (w) { var i = D2.length - 1, u = D2[i] ? D2[i] + ' ' + w : w; if (c.measureText(u).width <= SD.o - 8 || !D2[i]) D2[i] = u; else D2.push(w); });
      y += 40; D2.slice(0, 3).forEach(function (w, i) { c.fillText(cat(i === 2 && D2.length > 3 ? w + '…' : w, SD.o - 4), x, y); y += 14; });
      c.fillStyle = '#54706e'; if (gpTg(p)) { c.fillText(cat('(' + p.tg + ')', SD.o - 6), x, y); y += 14; } c.font = '11px ' + F1; if (s) c.fillText(cat(s, SD.o - 6), x, y);
    });
    c.textAlign = 'left'; c.font = '700 12px ' + F1; for (var i = 0; i < B.doi; i++) { c.fillStyle = '#e1f5f2'; tron(0, SD.dau - 26 + i * SD.cao, 48, 22, 6); c.fill(); c.fillStyle = '#0b6b6b'; c.fillText('Đời ' + (i + 1), 7, SD.dau - 11 + i * SD.cao); }
    return new Promise(function (ok, hong) { cv.toBlob(function (b) { b ? ok(b) : hong(new Error('Máy không tạo được ảnh này.')); }, 'image/png'); });
  });
}
var anhSD = null;
function anhBox(het) {
  var n = gpIdx().nhanh.find(function (x) { return x.k === S.gpn; }), k; if (!n) return; if (anhSD && anhSD.u) URL.revokeObjectURL(anhSD.u); k = anhSD = {};
  box('Lưu sơ đồ thành ảnh', '<div class="in"><div class="seg two"><button data-anhsd="1" class="' + (het ? 'on' : '') + '">Cả nhánh</button><button data-anhsd="0" class="' + (het ? '' : 'on') + '">Phần đang mở</button></div><div class="anhx" id="anhx"><p class="hint">Đang vẽ ảnh…</p></div><p class="hint">Ảnh có tên người thân, chỉ nên gửi cho người trong nhà.</p><p class="er" id="er" role="alert"></p><button class="btn main full" data-act="anhLuu" id="anhL" disabled>Lưu hoặc gửi ảnh</button></div>');
  sdAnh(n, het).then(function (b) { if (k !== anhSD || !$('anhx')) return; k.u = URL.createObjectURL(b); k.f = new File([b], (n.ten + ' ' + n.cua.ai).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/\W+/g, '-').toLowerCase() + '.png', { type: 'image/png' }); $('anhx').innerHTML = '<img src="' + k.u + '" alt="Ảnh sơ đồ, vuốt ngang để xem">'; $('anhL').disabled = false; }).catch(function (e) { if (k === anhSD && $('er')) { $('anhx').innerHTML = ''; $('er').textContent = e.message; } });
}
function anhLuu() {
  var a = anhSD; if (!a || !a.f) return;
  var tai = function () { var l = document.createElement('a'); l.href = a.u; l.download = a.f.name; document.body.appendChild(l); l.click(); l.remove(); };
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [a.f] })) navigator.share({ files: [a.f] }).catch(function (e) { if (e.name !== 'AbortError') tai(); }); else tai();
}
/* ---------- Sức khỏe: chưa chọn ai thì xem chung cả nhà ---------- */
var lauDo = function (p, t) {   // số ngày chưa đo, nếu đã quá lâu so với tuổi
  var L = of('cs', p.ten).filter(function (r) { return (r.can || r.cao) && r.ngay; }).sort(by('ngay', true)), m = months(p.sinh, t), c = L.length ? dn(t) - dn(L[0].ngay) : 0;
  return { co: L.length > 0, c: c, qua: c > (m < 12 ? 35 : m < 60 ? 95 : 190) };
};
var skDong = function (ten, nut, a, b, c) { return '<button class="row mcd" ' + nut + '>' + av(ten) + '<span class="g"><span class="t">' + esc(a) + '</span>' + (b ? '<br><span class="s">' + esc(b) + '</span>' : '') + '</span>' + (c || '') + '</button>'; };
function skChuY(t) {   // đang bệnh, mũi quá hạn hoặc trong 30 ngày, mũi chưa rõ, lâu chưa đo, lịch khám
  var n = dn(t), A = [], go = function (p, s) { return 'data-go="' + esc(p.ten) + ':' + s + '"'; };
  D.tv.forEach(function (p) {
    of('be', p.ten).filter(sick).forEach(function (r) { A.push([-1e6 + dn(r.tu) / 1e3, skDong(p.ten, 'data-open="be:' + esc(r.id) + '"', p.ten + ' đang bệnh: ' + r.ten, [r.sot ? 'Sốt cao nhất ' + vn(r.sot) + '°C' : '', r.thuoc].filter(Boolean).join(' · '), '<span class="cn late">Ngày thứ <b>' + (n - dn(r.tu) + 1) + '</b></span>')]); });
    var q = of('ti', p.ten).filter(function (r) { return r.trangthai === 'Chưa rõ'; }).length; if (q) A.push([500, skDong(p.ten, go(p, 'tiem'), p.ten + ' có ' + q + ' mũi chưa rõ đã tiêm chưa', 'Đối chiếu với sổ tiêm')]);
    if (kid(p)) { var d = lauDo(p, t); if (d.qua || !d.co) A.push([400, skDong(p.ten, 'data-new="cs" data-ai="' + esc(p.ten) + '"', p.ten + (d.co ? ' đã ' + d.c + ' ngày chưa cân đo' : ' chưa có lần cân đo nào'), 'Bấm để ghi lần đo mới')]); }
  });
  dotToi(t).forEach(function (x) { var c = dn(x.d) - n; if (c <= 30) A.push([c, skDong(x.p.ten, go(x.p, 'tiem'), x.p.ten + (c < 0 ? ' trễ đợt tiêm ' : ' tới đợt tiêm ') + x.L.length + ' mũi', dmy(x.d) + ' · ' + x.L.map(tenMui).join('; '), conNg(x.d, t))]); });
  occKham(t, fromDn(n + 30)).forEach(function (o) { A.push([dn(o.d) - n, skDong(names(o.r.ai)[0] || '?', 'data-open="sk:' + esc(o.r.id) + '"', o.ten, ngG(o.d, o.g) + (o.r.ai ? ' · ' + o.r.ai : ''), conNg(o.d, t))]); });
  D.dk.forEach(function (r) { var h = dkHen(r); if (h && dn(h) - n <= 30 && mem1(r.ai)) A.push([dn(h) - n, skDong(r.ai, 'data-open="dk:' + esc(r.id) + '"', dkTen(r) + ': ' + r.ai, (h < t ? 'Đã tới hạn ' : 'Đến hạn ') + ngG(h, gioK(r)) + (r.noi ? ' · ' + r.noi : ''), conNg(h, t))]); });
  var hg = {}; D.hb.filter(hbCho).forEach(function (r) { if (r.hen && dn(r.hen) >= n && dn(r.hen) - n <= 14 && mem1(r.ai)) { var k = r.hen + '|' + r.ai; (hg[k] = hg[k] || []).push(r); } });
  Object.keys(hg).forEach(function (k) { var L = hg[k], r = L[0]; A.push([dn(r.hen) - n + .5, skDong(r.ai, 'data-muc="hoi"', L.length + ' câu cần hỏi bác sĩ cho ' + r.ai, 'Khám ' + dmy(r.hen), conNg(r.hen, t))]); });
  A.sort(function (a, b) { return a[0] - b[0]; });
  return '<h2>Cần chú ý</h2>' + (A.length ? '<div class="card">' + A.map(function (x) { return x[1]; }).join('') + '</div>' : '<div class="card pad">Không có gì cần chú ý trong 30 ngày tới.</div>');
}
var SS = { can: ['Cân nặng', 'kg'], cao: ['Chiều cao', 'cm'] };
var ssBe = function (k) {   // hai bé nhỏ nhất có số đo, bé lớn trước
  return D.tv.filter(function (p) { return kid(p) && p.sinh; }).map(function (p) { return { p: p, L: of('cs', p.ten).filter(function (r) { return r[k] && r.ngay && r.ngay >= p.sinh; }).sort(by('ngay')).map(function (r) { return { r: r, m: (dn(r.ngay) - dn(p.sinh)) / 30.4375, v: Number(r[k]) }; }) }; })
    .filter(function (x) { return x.L.length; }).sort(function (a, b) { return a.p.sinh < b.p.sinh ? -1 : 1; }).slice(-2);
};
function skSoSanh() {
  if (D.tv.filter(function (p) { return kid(p) && p.sinh && of('cs', p.ten).length; }).length < 2) return '';
  var k = S.ss === 'cao' ? 'cao' : 'can', B = ssBe(k), h = '<h2>So sánh hai bé</h2><div class="card pad"><div class="seg two">' + ['can', 'cao'].map(function (x) { return '<button data-ss="' + x + '" class="' + (k === x ? 'on' : '') + '" aria-pressed="' + (k === x) + '">' + SS[x][0] + '</button>'; }).join('') + '</div>';
  if (B.length < 2) return h + '<p class="s">Cần số đo ' + SS[k][0].toLowerCase() + ' của cả hai bé.</p></div>';
  /* Bé lớn lúc bằng tháng tuổi bé nhỏ ở lần đo gần nhất: lấy theo hai lần đo kề nhau, cách nhau không quá 45 ngày */
  var a = B[0], b = B[1], z = b.L[b.L.length - 1], i = a.L.findIndex(function (x) { return x.m >= z.m; }), u = a.L[i - 1], w = a.L[i], v = w && w.m === z.m ? w.v : u && w && (w.m - u.m) * 30.4375 <= 45 ? u.v + (w.v - u.v) * (z.m - u.m) / (w.m - u.m) : null;
  h += '<p class="ssc">Lúc ' + age(b.p.sinh, z.r.ngay) + ', <b>' + esc(b.p.ten) + ' ' + (k === 'can' ? kg : vn)(z.v) + ' ' + SS[k][1] + '</b>' + (v === null ? '. ' + esc(a.p.ten) + ' không có lần đo gần tháng tuổi này.' : ', <b>' + esc(a.p.ten) + ' khoảng ' + vn(v) + ' ' + SS[k][1] + '</b>.') + '</p>';
  return h + '<div class="chug">' + B.map(function (x, i) { return '<span><i class="c' + i + '"></i>' + esc(x.p.ten) + '</span>'; }).join('') + '</div><svg class="ssv" data-k="' + k + '" role="img" aria-label="' + SS[k][0] + ' của ' + esc(a.p.ten) + ' và ' + esc(b.p.ten) + ' theo tháng tuổi"></svg><div class="tip"></div></div><p class="hint">' + (v !== null && w.m !== z.m ? 'Số “khoảng” ước tính từ hai lần đo gần nhất trước và sau tháng tuổi đó. ' : '') + (a.p.gioi !== b.p.gioi ? 'Bé trai và bé gái có chuẩn WHO khác nhau, xem chuẩn trong phần từng bé.' : 'Mỗi bé lớn một nhịp, chỉ để tham khảo.') + '</p>';
}
function ssVe(svg) {
  var k = svg.dataset.k, B = ssBe(k), W = svg.clientWidth, H = 210; if (B.length < 2 || !W) return;
  var z = B[1].L[B[1].L.length - 1].m, x1 = [3, 6, 9, 12, 18, 24, 36, 48, 60, 84, 120, 168, 216].find(function (m) { return m > z + .3; }) || 216;
  var N = B.map(function (b) {   // cắt đường tại mép phải biểu đồ
    var P = b.L.filter(function (q) { return q.m <= x1; }), s = b.L[P.length], c = P[P.length - 1], Q = P.slice(); if (s && c) Q.push({ m: x1, v: c.v + (s.v - c.v) * (x1 - c.m) / (s.m - c.m) }); return { p: b.p, P: P, Q: Q };
  });
  var ys = [].concat.apply([], N.map(function (b) { return b.Q.map(function (q) { return q.v; }); })), lo = Math.min.apply(0, ys), hi = Math.max.apply(0, ys), pad = (hi - lo) * .1 || 1; lo = Math.max(0, lo - pad); hi += pad;
  var L = 34, R = 10, X = function (m) { return L + m / x1 * (W - L - R); }, Y = function (v) { return 8 + (hi - v) / (hi - lo) * (H - 34); }, raw = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), stp = [1, 2, 5, 10].map(function (q) { return q * mag; }).find(function (q) { return q >= raw; }), h = '';
  for (var v = Math.ceil(lo / stp) * stp; v <= hi; v += stp) h += '<path d="M' + L + ' ' + Y(v) + 'H' + (W - R) + '" stroke="var(--line)"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + vn(v) + '</text>';
  [0, x1 / 3, x1 * 2 / 3, x1].forEach(function (m, i) { h += '<text x="' + X(m) + '" y="' + (H - 4) + '" text-anchor="' + ['start', 'middle', 'middle', 'end'][i] + '">' + vn(m) + (i === 3 ? ' tháng' : '') + '</text>'; });
  N.forEach(function (b, i) { h += '<path d="M' + b.Q.map(function (q) { return X(q.m) + ' ' + Y(q.v); }).join('L') + '" fill="none" stroke="var(--c' + i + ')" stroke-width="2" stroke-linejoin="round"/>' + b.P.map(function (q) { return '<circle cx="' + X(q.m) + '" cy="' + Y(q.v) + '" r="4.500" fill="var(--c' + i + ')" stroke="var(--card)" stroke-width="2"/>'; }).join(''); });
  svg.innerHTML = h; var tip = svg.nextElementSibling; tip.textContent = 'Chạm vào biểu đồ để xem từng lần đo.';
  var tat = [].concat.apply([], N.map(function (b) { return b.P.map(function (q) { return { b: b, q: q }; }); }));
  svg.onpointermove = svg.onpointerdown = function (e) { var o = svg.getBoundingClientRect(), px = e.clientX - o.left, py = e.clientY - o.top, d = function (x) { return Math.hypot(X(x.q.m) - px, Y(x.q.v) - py); }, r = tat.reduce(function (m, x) { return d(x) < d(m) ? x : m; }); tip.textContent = r.b.p.ten + ', ' + dmy(r.q.r.ngay) + ' (' + age(r.b.p.sinh, r.q.r.ngay) + '): ' + (k === 'can' ? kg : vn)(r.q.v) + ' ' + SS[k][1]; };
}
function skNhatKy(t) {   // ốm, khám, tiêm, cân đo của mọi người, mới nhất trước
  var A = [], g = {}, luc = function (n, d) { var p = mem1(n); return kid(p) ? 'Lúc ' + age(p.sinh, d) : ''; }, gom = function (a) { return a.filter(Boolean).join(' · '); };
  D.be.forEach(function (r) { if (r.tu && mem1(r.ai)) A.push([r.tu, skDong(r.ai, 'data-open="be:' + esc(r.id) + '"', r.ai + ': ' + r.ten, gom([r.den && r.den >= r.tu ? (dn(r.den) - dn(r.tu) + 1) + ' ngày' : sick(r) ? 'Đang bệnh' : '', r.chandoan, r.noi]), '<span class="when">' + dmy(r.tu) + '</span>')]); });
  D.cs.forEach(function (r) { if (r.ngay && mem1(r.ai)) A.push([r.ngay, skDong(r.ai, 'data-open="cs:' + esc(r.id) + '"', r.ai + ': ' + [r.can ? kg(r.can) + ' kg' : '', r.cao ? vn(r.cao) + ' cm' : '', r.tthu ? 'HA ' + r.tthu + '/' + (r.ttruong || '?') : ''].filter(Boolean).join(', '), gom([r.can || r.cao ? 'Cân đo' : 'Huyết áp', luc(r.ai, r.ngay)]), '<span class="when">' + dmy(r.ngay) + '</span>')]); });
  D.ti.forEach(function (r) { if (r.trangthai === 'Đã tiêm' && r.ngay && mem1(r.ai)) { var k = r.ngay + '|' + r.ai; (g[k] = g[k] || []).push(r); } });
  Object.keys(g).forEach(function (k) { var r = g[k][0]; A.push([r.ngay, skDong(r.ai, 'data-go="' + esc(r.ai) + ':tiem"', r.ai + ': tiêm ' + g[k].length + ' mũi', gom([g[k].map(function (x) { return x.vacxin; }).join(', '), luc(r.ai, r.ngay)]), '<span class="when">' + dmy(r.ngay) + '</span>')]); });
  A.sort(function (a, b) { return a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0; }); var L = S.all ? A : A.slice(0, 6);
  return '<h2>Nhật ký cả nhà' + (L.length < A.length ? '<button data-act="all">Xem cả ' + A.length + '</button>' : '') + '</h2>' + card(L.map(function (x) { return x[1]; }), 'Chưa có lần ốm, khám, tiêm hay cân đo nào.');
}
function vHealth() {
  if (!D.tv.length) return vHome();
  var t = today(); if (S.bai && baiTim(S.bai)) return vBai(baiTim(S.bai));
  if (MUC[S.muc]) return MUC[S.muc].ve(t);   // mở bài, ô mục từ trang từng người thì quay lại vẫn về trang đó
  if (S.mo && mem1(S.who)) return vNguoi(mem1(S.who));
  if (S.ca) return vCaNha(t);
  return '<div class="kh9 mucs" role="group" aria-label="Các mục sức khỏe">' + Object.keys(MUC).map(function (k) { var m = MUC[k], n = m.n ? m.n(t) : 0; return '<button data-muc="' + k + '" style="--c:' + m.mau + '"><i>' + ic(m.ic) + '</i>' + m.ten + (n ? '<u aria-label="' + n + ' việc cần xem">' + n + '</u>' : '') + '</button>'; }).join('') + '</div>' + skChuY(t);
}
/* Các ô ở màn ngoài tab Sức khỏe: thêm mục mới thì thêm một dòng ở đây */
var MUC = {
  khan: { ten: 'Xử lý khẩn cấp', ic: 'canh', mau: '#ffd3cc', ve: function () { return skKhan(); } },
  om: { ten: 'Theo dõi khi ốm', ic: 'nhiet', mau: '#ffe0c2', n: function () { return D.tv.filter(function (p) { return of('be', p.ten).some(sick); }).length; }, ve: function (t) { return vOm(t); } },
  hoi: { ten: 'Hỏi bác sĩ', ic: 'hoi', mau: '#d6e4f8', n: function () { return D.hb.filter(hbCho).length; }, ve: function (t) { return vHoi(t); } },
  dk: { ten: 'Khám định kỳ', ic: 'cal', mau: '#cfe9dc', n: function (t) { return D.dk.filter(function (r) { var h = dkHen(r); return h && dn(h) - dn(t) <= 30; }).length; }, ve: function (t) { return vDk(t); } },
  dd: { ten: 'Dinh dưỡng', ic: 'bat', mau: '#e3efb5', ve: function (t) { return vDd(t); } },
  moc: { ten: 'Mốc phát triển', ic: 'star', mau: '#e8dcf5', ve: function () { return vMocT(); } },
  kien: { ten: 'Kiến thức sức khỏe', ic: 'sach', mau: '#cdeae6', ve: function () { return skKien(); } },
  db: { ten: 'Danh bạ y tế', ic: 'vien', mau: '#fbe7b5', ve: function () { return vDb(); } },
  ts: { ten: 'Tiền sử gia đình', ic: 'cay', mau: '#f8d5e2', ve: function () { return vTs(); } }
};
/* ---------- Theo dõi khi ốm: nhiệt độ, thuốc, nôn, đi ngoài theo giờ ---------- */
var gioNay = function () { var d = new Date(); return z2(d.getHours()) + ':' + z2(d.getMinutes()); };
var tdPh = function (r) { var g = /^(\d{1,2}):(\d{2})/.exec(r.gio || ''); return dn(r.ngay) * 1440 + (g ? g[1] * 60 + Number(g[2]) : 0); };
var lauRoi = function (ph) { return ph < 1 ? 'vừa xong' : ph < 60 ? ph + ' phút trước' : ph < 1440 ? Math.floor(ph / 60) + ' giờ' + (ph % 60 ? ' ' + ph % 60 + ' phút' : '') + ' trước' : Math.floor(ph / 1440) + ' ngày trước'; };
function vOm(t) {
  if (!BAN4()) return CAN4;
  var om = D.tv.filter(function (p) { return of('be', p.ten).some(sick); }), p = mem1(S.omAi) || om[0] || (D.td.length ? mem1(D.td.slice().sort(function (a, b) { return tdPh(b) - tdPh(a); })[0].ai) : null) || D.tv.find(kid) || D.tv[0]; S.omAi = p.ten;
  var L = of('td', p.ten).filter(function (r) { return /^\d{4}-\d\d-\d\d$/.test(r.ngay); }).sort(function (a, b) { return tdPh(b) - tdPh(a); }), nay = tdPh({ ngay: t, gio: gioNay() }), g = {}, ns = [];
  var h = '<div class="seg">' + D.tv.map(function (x) { return '<button data-omai="' + esc(x.ten) + '" class="' + (x === p ? 'on' : '') + '" aria-pressed="' + (x === p) + '">' + esc(x.ten) + '</button>'; }).join('') + '</div>', nut = '<button class="btn main full" data-new="td">Ghi nhiệt độ, thuốc</button>';
  if (!L.length) return h + '<div class="card pad">Khi ' + esc(p.ten) + ' ốm, ghi mỗi lần đo nhiệt độ, uống thuốc, nôn hoặc đi ngoài. Tới bác sĩ chỉ cần mở mục này ra.</div>' + nut + omLien();
  var ng = L.filter(function (r) { return r.nhiet && nay - tdPh(r) <= 1440 && nay >= tdPh(r); }), th = L.find(function (r) { return r.thuoc; }), cao = ng.reduce(function (m, r) { return !m || Number(r.nhiet) > Number(m.nhiet) ? r : m; }, null), N = [];
  if (cao) N.push([vn(cao.nhiet) + '°C', 'Cao nhất 24 giờ qua, lúc ' + cao.gio]); if (th) N.push([lauRoi(nay - tdPh(th)), 'Thuốc gần nhất: ' + th.thuoc, 1]);
  if (N.length) h += '<div class="card pad omt">' + N.map(function (x) { return '<div><b' + (x[2] ? ' class="nho"' : '') + '>' + esc(x[0]) + '</b><span class="s">' + esc(x[1]) + '</span></div>'; }).join('') + '</div>';
  h += omVe(L);
  L.slice(0, S.all ? 1e4 : 30).forEach(function (r) { if (!g[r.ngay]) { g[r.ngay] = []; ns.push(r.ngay); } g[r.ngay].push(r); });
  return h + ns.map(function (d) { return '<h2>' + (d === t ? 'Hôm nay' : thu(d) + ', ' + dmy(d)) + '</h2><div class="card">' + g[d].map(function (r) {
    return '<button class="row" data-open="td:' + esc(r.id) + '"><span class="omg">' + esc(r.gio) + '</span><span class="g">' + (r.nhiet ? '<span class="t' + (Number(r.nhiet) >= 38 ? ' sot' : '') + '">' + vn(r.nhiet) + '°C</span>' : '') + [r.thuoc ? 'Thuốc: ' + r.thuoc : '', Number(r.non) ? 'Nôn ' + r.non + ' lần' : '', Number(r.di) ? 'Đi ngoài ' + r.di + ' lần' : '', r.ghichu].filter(Boolean).map(function (x) { return '<span class="oml">' + esc(x) + '</span>'; }).join('') + '</span></button>'; }).join('') + '</div>'; }).join('') + (L.length > 30 && !S.all ? '<button class="btn full" data-act="all">Xem cả ' + L.length + ' lần</button>' : '') + nut + omLien();
}
var omLien = function () { return '<h2>Nên xem</h2><div class="card">' + ['dauhieu', 'sot', 'tieuchay'].map(function (k) { return baiDong(k); }).join('') + '</div>'; };
function omVe(L) {   // đường nhiệt độ 3 ngày gần nhất
  var A = L.filter(function (r) { return r.nhiet; }), z = A.length && tdPh(A[0]); A = A.filter(function (r) { return z - tdPh(r) <= 4320; }).reverse(); if (A.length < 2) return '';
  var a = tdPh(A[0]), v = A.map(function (r) { return Number(r.nhiet); }), lo = Math.min(36.5, Math.min.apply(0, v) - .3), hi = Math.max(39, Math.max.apply(0, v) + .3), X = function (r) { return 34 + (tdPh(r) - a) / Math.max(1, z - a) * 296; }, Y = function (n) { return 10 + (hi - n) / (hi - lo) * 96; };
  var o = [37, 38, 39, 40, 41].filter(function (n) { return n > lo && n < hi; }).map(function (n) { return '<path d="M34 ' + Y(n) + 'H336" stroke="var(--' + (n === 38 ? 'err' : 'line') + ')"' + (n === 38 ? ' stroke-dasharray="4 4"' : '') + '/><text x="28" y="' + (Y(n) + 4) + '" text-anchor="end">' + n + '</text>'; }).join('');
  var q = function (r) { return r.gio + ' ' + dmy(r.ngay).slice(0, 5); };
  return '<div class="card pad"><b>Nhiệt độ (°C)</b><svg class="omv" viewBox="0 0 340 130" role="img" aria-label="Nhiệt độ từ ' + q(A[0]) + ' đến ' + q(A[A.length - 1]) + '">' + o + '<path d="M' + A.map(function (r) { return X(r) + ' ' + Y(Number(r.nhiet)); }).join('L') + '" fill="none" stroke="var(--c0)" stroke-width="2" stroke-linejoin="round"/>' + A.map(function (r) { return '<circle cx="' + X(r) + '" cy="' + Y(Number(r.nhiet)) + '" r="4" fill="var(--c0)" stroke="var(--card)" stroke-width="2"><title>' + q(r) + ': ' + vn(r.nhiet) + '°C</title></circle>'; }).join('') + '<text x="34" y="126">' + q(A[0]) + '</text><text x="336" y="126" text-anchor="end">' + q(A[A.length - 1]) + '</text></svg></div>';
}
/* ---------- Khám định kỳ: lần tới = ngày hẹn, hoặc lần gần nhất cộng số tháng ---------- */
var dkHen = function (r) { return r.hen && (!r.gan || r.hen > r.gan) ? r.hen : r.gan && Number(r.cach) ? addM(r.gan, Number(r.cach)) : ''; };
var dkTen = function (r) { return 'Khám ' + (r.loai === 'Khác' ? 'khác' : String(r.loai || '').toLowerCase()); };
function vDk(t) {
  if (!BAN4()) return CAN4;
  var nut = '<button class="btn main full" data-new="dk">Thêm lịch khám định kỳ</button>'; if (!D.dk.length) return '<div class="card pad">Ghi lần khám gần nhất và bao lâu khám lại, ví dụ răng 6 tháng. Còn 30 ngày thì app đưa vào Cần chú ý. Khoảng cách khám nên hỏi bác sĩ của từng người.</div>' + nut;
  return '<div class="card">' + D.dk.slice().sort(function (a, b) { return (dkHen(a) || '9') < (dkHen(b) || '9') ? -1 : 1; }).map(function (r) { var h = dkHen(r); return skDong(r.ai, 'data-open="dk:' + esc(r.id) + '"', dkTen(r) + ': ' + r.ai, [h ? 'Lần tới ' + ngG(h, gioK(r)) : 'Chưa có lịch', r.gan ? 'gần nhất ' + dmy(r.gan) : '', r.noi].filter(Boolean).join(' · '), h ? conNg(h, t) : ''); }).join('') + '</div>' + nut + '<p class="hint">Khám xong, bấm vào dòng đó, sửa Lần khám gần nhất là app tự tính lần sau.</p>';
}
/* ---------- Khám sức khỏe: mỗi đợt khám một dòng (kk), mỗi kết quả một dòng (xn), nối bằng mã đợt.
   Cao, thấp chỉ so với khoảng tham chiếu của chính phiếu đó, app không tự đặt ngưỡng ---------- */
var XNH = [['duong', 'Đường huyết'], ['mo', 'Mỡ máu'], ['than', 'Thận, acid uric, điện giải'], ['gan', 'Gan, sắt'], ['giap', 'Tuyến giáp'], ['vg', 'Viêm gan, H. pylori'], ['ub', 'Dấu ấn khối u'], ['mau', 'Công thức máu, đông máu'], ['nt', 'Nước tiểu'], ['kh', 'Khác']];
/* mã: [tên, nhóm, đơn vị chung, số lẻ, {đơn vị khác: hệ số nhân}, cách vẽ, tên khác trên phiếu]
   cách vẽ: '' nối đường, 'roi' chỉ chấm điểm vì đổi phương pháp, 'dt' không vẽ (định tính, hoặc khác hãng, khác đơn vị) */
var XN = (function () {
  var G = { 'G/L': 1, '10^3/uL': 1, '10^3/µL': 1 }, T = { 'T/L': 1, '10^6/uL': 1, '10^6/µL': 1 }, U = { 'IU/L': 1 }, dm = { 'mmol/L': 38.67 }, o = {
    glu: ['Glucose đói', 'duong', 'mg/dL', 0, { 'mmol/L': 18.016 }, '', 'glucose'], hba: ['HbA1c', 'duong', '%', 2, 0, '', 'hba1c (ngsp)'], hbai: ['HbA1c (IFCC)', 'duong', 'mmol/mol', 0], eag: ['Glucose trung bình ước tính (eAG)', 'duong', 'mg/dL', 0, { 'mmol/L': 18.016 }, '', 'eag'],
    chol: ['Cholesterol toàn phần', 'mo', 'mg/dL', 0, dm, '', 'cholesterol|cholesterol total'], tg: ['Triglyceride', 'mo', 'mg/dL', 0, { 'mmol/L': 88.57 }, '', 'triglycerid'], hdl: ['HDL-C', 'mo', 'mg/dL', 0, dm, '', 'hdl-cholesterol'], ldl: ['LDL-C', 'mo', 'mg/dL', 0, dm, '', 'ldl-cholesterol'], nonhdl: ['Non-HDL-C', 'mo', 'mg/dL', 0, dm], tyle: ['Cholesterol/HDL', 'mo', '', 2],
    uric: ['Acid uric', 'than', 'mg/dL', 1, { 'µmol/L': 1 / 59.48, 'mmol/L': 1e3 / 59.48 }], cre: ['Creatinine', 'than', 'mg/dL', 2, { 'µmol/L': 1 / 88.4 }, '', 'creatinin'], egfr: ['eGFR', 'than', 'mL/ph/1.73m²', 0, { 'mL/min/1.73m²': 1 }, 'roi', 'egfr-mdrd|egfr (mdrd)|egfr (ckd-epi)'], ure: ['Urea', 'than', 'mg/dL', 1, { 'mmol/L': 6.006 }, '', 'ure|urê'],
    na: ['Natri (Na)', 'than', 'mmol/L', 1, 0, '', 'na|natri'], ka: ['Kali (K)', 'than', 'mmol/L', 2, 0, '', 'k|kali'], cl: ['Clo (Cl)', 'than', 'mmol/L', 1, 0, '', 'cl|clo'], ca: ['Calci toàn phần', 'than', 'mmol/L', 2, 0, '', 'calcium toàn phần'], cai: ['Calci ion', 'than', 'mmol/L', 2, 0, '', 'calci (ion)|calcium ion hóa'],
    malb: ['Microalbumin niệu', 'than', 'mg/L', 2, 0, '', 'micro albumin niệu'], creu: ['Creatinine niệu', 'than', 'mmol/L', 2], acr: ['Microalbumin/creatinine niệu', 'than', 'mg/mmol', 2, 0, '', 'tỉ lệ microalbumin/creatinine niệu'],
    ast: ['AST (GOT)', 'gan', 'U/L', 1, U, '', 'ast|ast (sgot)'], alt: ['ALT (GPT)', 'gan', 'U/L', 1, U, '', 'alt|alt (sgpt)'], ggt: ['GGT', 'gan', 'U/L', 1, U, '', 'gamma gt'], fer: ['Ferritin', 'gan', 'ng/mL', 1], fe: ['Sắt huyết thanh', 'gan', 'µmol/L', 1, { 'µg/dL': 1 / 5.585 }],
    tsh: ['TSH', 'giap', 'µIU/mL', 2, { 'mIU/L': 1 }], ftb: ['Free T4', 'giap', 'pmol/L', 2, { 'ng/dL': 12.87 }, '', 'ft4'], fta: ['Free T3', 'giap', 'pmol/L', 2, { 'pg/mL': 1.536 }, '', 'ft3'],
    hbs: ['HBsAg', 'vg', 'S/CO', 2, 0, 'dt'], ahbs: ['Anti-HBs', 'vg', 'mIU/mL', 1, { 'IU/L': 1 }, '', 'hbsab|hbsab định lượng|anti hbs'], ahcv: ['Anti-HCV', 'vg', 'S/CO', 2, 0, 'dt', 'hcvab|hcv ab|anti hcv'], havm: ['HAV IgM', 'vg', 'S/CO', 2, 0, 'dt'], hpg: ['H. pylori IgG', 'vg', 'U/mL', 1, 0, 'dt'], hpm: ['H. pylori IgM', 'vg', 'U/mL', 1, 0, 'dt'], cim: ['CIM marker (H. pylori đang hoạt động)', 'vg', '', 0, 0, 'dt', 'cim marker (h.p đang hoạt động)|cim marker (h.p hoạt động)|cim marker'],
    afp: ['AFP', 'ub', 'ng/mL', 2, 0, 'dt'], cea: ['CEA', 'ub', 'ng/mL', 2, 0, 'dt'], cac: ['CA 19-9', 'ub', 'U/mL', 2, 0, 'dt'], cab: ['CA 72-4', 'ub', 'U/mL', 2, 0, 'dt'], cyf: ['CYFRA 21-1', 'ub', 'ng/mL', 2, 0, 'dt'], psa: ['PSA toàn phần', 'ub', 'ng/mL', 2, 0, 'dt'],
    wbc: ['Bạch cầu (WBC)', 'mau', '10^9/L', 2, G, '', 'wbc'], neu: ['Neutrophil #', 'mau', '10^9/L', 2, G, '', 'neut|neu|neu #'], neup: ['Neutrophil %', 'mau', '%', 1, 0, '', 'neut%|neu %'], lym: ['Lympho #', 'mau', '10^9/L', 2, G, '', 'lymph|lym|lym #'], lymp: ['Lympho %', 'mau', '%', 1, 0, '', 'lymph%|lym %'],
    mono: ['Mono #', 'mau', '10^9/L', 2, G, '', 'mono'], monop: ['Mono %', 'mau', '%', 1, 0, '', 'mono%'], eos: ['Eos #', 'mau', '10^9/L', 2, G, '', 'eos'], eosp: ['Eos %', 'mau', '%', 1, 0, '', 'eos%'], baso: ['Baso #', 'mau', '10^9/L', 2, G, '', 'baso'], basop: ['Baso %', 'mau', '%', 1, 0, '', 'baso%'],
    rbc: ['Hồng cầu (RBC)', 'mau', '10^12/L', 2, T, '', 'rbc'], hgb: ['Hemoglobin', 'mau', 'g/dL', 1, { 'g/L': .1 }, '', 'hgb'], hct: ['Hematocrit', 'mau', '%', 1, { 'L/L': 100 }, '', 'hct'], mcv: ['MCV', 'mau', 'fL', 1], mch: ['MCH', 'mau', 'pg', 1], mchc: ['MCHC', 'mau', 'g/dL', 1, { 'g/L': .1 }], rdw: ['RDW-CV', 'mau', '%', 1, 0, '', 'rdw'], rdws: ['RDW-SD', 'mau', 'fL', 1],
    plt: ['Tiểu cầu (PLT)', 'mau', '10^9/L', 0, G, '', 'plt|tiểu cầu'], mpv: ['MPV', 'mau', 'fL', 1], pct: ['PCT (thể tích khối tiểu cầu)', 'mau', '%', 2, 0, '', 'pct'], pdw: ['PDW', 'mau', '', 1, { '%': 1, '10 GSD': 1 }, 'roi'], igs: ['Bạch cầu chưa trưởng thành (IG) #', 'mau', '10^9/L', 2, G, '', 'ig #'], igp: ['Bạch cầu chưa trưởng thành (IG) %', 'mau', '%', 1, 0, '', 'ig %'], nrb: ['Hồng cầu nhân (NRBC) #', 'mau', '10^9/L', 2, G, '', 'nrbc #'], nrbp: ['Hồng cầu nhân (NRBC) %', 'mau', '%', 1, 0, '', 'nrbc %'], ptp: ['PT%', 'mau', '%', 0], inr: ['INR', 'mau', '', 2], pts: ['PT', 'mau', 'giây', 1, 0, '', 'pt reference time'], aptt: ['APTT', 'mau', 'giây', 1], apttr: ['APTT tỉ lệ', 'mau', '', 2, 0, '', 'aptt tỉ lệ (ratio)'], abo: ['Nhóm máu ABO', 'mau', '', 0, 0, 'dt'], rh: ['Nhóm máu Rh', 'mau', '', 0, 0, 'dt'],
    sg: ['Tỉ trọng', 'nt', '', 3, 0, '', 'sg|specific gravity'], ph: ['pH', 'nt', '', 1], leu: ['Bạch cầu niệu', 'nt', '', 0, 0, 'dt', 'leu|leukocytes|bạch cầu'], nit: ['Nitrite', 'nt', '', 0, 0, 'dt', 'nit|nitrites'], pro: ['Protein niệu', 'nt', '', 0, 0, 'dt', 'pro|protein'], glun: ['Glucose niệu', 'nt', '', 0, 0, 'dt', 'glu|glucose'], ket: ['Ketone', 'nt', '', 0, 0, 'dt', 'ket'], bil: ['Bilirubin', 'nt', '', 0, 0, 'dt', 'bil'], uro: ['Urobilinogen', 'nt', '', 0, 0, 'dt', 'uro'], bld: ['Máu trong nước tiểu', 'nt', '', 0, 0, 'dt', 'bld|blood|máu'], asc: ['Ascorbic acid', 'nt', '', 0, 0, 'dt'], crp: ['CRP', 'kh', 'mg/L', 1]
  };
  Object.keys(o).forEach(function (k) { var a = o[k]; o[k] = { ma: k, ten: a[0], n: a[1], dv: a[2], le: a[3], he: a[4] || {}, ve: a[5] || '', bi: [a[0].toLowerCase()].concat(a[6] ? a[6].split('|') : []) }; });
  return o;
})();
var xnMa = function (ten, nuoc) { var s = String(ten || '').toLowerCase().replace(/\s*\((mmol|µmol)\/l\).*$/, '').trim(), K = Object.keys(XN); return K.find(function (k) { return (XN[k].n === 'nt') === !!nuoc && XN[k].bi.indexOf(s) >= 0; }) || K.find(function (k) { return XN[k].bi.indexOf(s) >= 0; }) || ''; };
var xnKh = function (r) { return r.ma && XN[r.ma] ? r.ma : 'k:' + String(r.ten || '').toLowerCase().trim(); };
var xnC = function (r) { return XN[r.ma] || { ma: '', ten: r.ten, n: 'kh', dv: r.dv || '', le: 2, he: {}, ve: '', bi: [] }; };
var xnSo = function (s) { var m = /^[^\d<>≤≥]*([<>≤≥]=?)?\s*(\d+(?:[.,]\d+)?)/.exec(String(s || '')); return m ? { v: Number(m[2].replace(',', '.')), d: m[1] || '' } : null; };
var xnHe = function (c, dv) { dv = String(dv || '').replace('—', ''); return !dv || dv === c.dv ? 1 : c.he[dv] || (c.ma ? 0 : 1); };   // 0: không quy đổi được
var xnV = function (r) { var c = xnC(r), n = xnSo(r.kq), h = xnHe(c, r.dv); return n && !n.d && h ? n.v * h : null; };
var so = function (v, le) { return String(Number(v.toFixed(le))).replace('.', ','); };
var AMDUONG = [[/^(neg(ative)?|âm( tính)?)(?=$|[\s,(])/i, 'Âm tính'], [/^(pos(itive)?|dương( tính)?)(?=$|[\s,(])/i, 'Dương tính'], [/^normal$/i, 'Bình thường']];
var xnChu = function (r) { var s = String(r.kq || '').replace(/^\*\s*\((.*)\)$/, '$1'); if (r.ma === 'rh' || r.ma === 'abo') return s; AMDUONG.forEach(function (x) { s = s.replace(x[0], x[1]); }); return s.replace(/(\d)\.(\d)/g, '$1,$2'); };
/* Chữ trong bảng: số đã quy đổi về đơn vị chung; định tính hoặc không quy đổi được thì để như trên phiếu */
var xnGon = function (r) { var c = xnC(r), v = xnV(r), s = xnChu(r); if (v !== null && c.ve !== 'dt') return so(v, c.le); var m = /^(Âm tính|Dương tính)/.exec(s); return m ? m[1] : s.replace(/\s*\(.*\)$/, '') + (!xnHe(c, r.dv) ? ' ' + r.dv : ''); };
var xnTc = function (s) {   // đọc khoảng tham chiếu: "3.9-6.1", "<40", ">=60"
  s = String(s || '').replace(/,(?=\d)/g, '.').replace(/\(.*$/, '').trim(); var m = /^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$/.exec(s); if (m) return { lo: Number(m[1]), hi: Number(m[2]) >= 999 ? undefined : Number(m[2]) };
  m = /^(<=|>=|<|>|≤|≥)\s*(\d+(?:\.\d+)?)$/.exec(s); if (!m) return null; var bang = m[1].length > 1 || /[≤≥]/.test(m[1]); return /[<≤]/.test(m[1]) ? { hi: Number(m[2]), kh: !bang } : { lo: Number(m[2]), kl: !bang };
};
/* Phiếu in tham chiếu Anti-HBs "<10", nhưng trên 10 là có kháng thể nên không gắn cờ. Nhóm máu cũng không có cờ */
function xnCo(r) {
  if (/^(ahbs|abo|rh)$/.test(r.ma)) return '';
  if (/^(dương|pos)/i.test(r.kq) && xnC(r).ve === 'dt') return 'Dương tính';
  var n = xnSo(r.kq), t = xnTc(r.tc); if (!n || !t || n.d) return '';
  return t.hi !== undefined && (n.v > t.hi || (t.kh && n.v === t.hi)) ? 'Cao' : t.lo !== undefined && (n.v < t.lo || (t.kl && n.v === t.lo)) ? 'Thấp' : '';
}
/* Công thức máu của trẻ thay đổi nhiều theo tuổi, mà phiếu có khi in ngưỡng người lớn. Trẻ từ 1 tháng đến dưới 12 tuổi thì so theo tuổi:
   Alberta Health Services (Canada), HE02-100, 6/2023. Mỗi dòng: từ tháng, đến tháng, [thấp, cao] theo đơn vị chung của app */
var TREM = ['wbc', 'rbc', 'hgb', 'hct', 'mcv', 'mchc', 'neu', 'lym'], TRET = [
  [1, 2, [5, 19.5], [3, 5.4], [10, 18], [31, 55], [85, 123], [29, 36], [1, 9], [2.5, 16.5]],
  [2, 3, [5, 19.5], [2.7, 4.9], [9, 14], [28, 42], [77, 115], [29, 36], [1, 9], [2.5, 16.5]],
  [3, 6, [5, 19.5], [3.1, 5.2], [9.5, 14.7], [29, 45], [74, 108], [29, 36], [1, 9], [2.5, 16.5]],
  [6, 12, [6, 17.5], [3.5, 5.6], [10.5, 14.5], [31, 44], [70, 90], [31, 36], [.6, 8.5], [2.7, 12.5]],
  [12, 24, [6, 17], [3.5, 5.6], [10.5, 14.5], [31, 44], [70, 90], [31, 36], [.6, 8.5], [2.7, 12.5]],
  [24, 36, [5.5, 17], [3.5, 5.6], [11, 13.5], [34, 46], [75, 95], [31, 36], [.8, 8.5], [2, 9.5]],
  [36, 48, [5.5, 17], [3.8, 5.6], [11, 15.7], [34, 46], [75, 95], [31, 36], [.8, 8.5], [2, 9.5]],
  [48, 72, [4, 15.5], [3.8, 5.6], [11, 15.7], [34, 46], [75, 95], [31, 36], [.8, 8.5], [1.3, 8]],
  [72, 96, [4.5, 14.5], [3.8, 5.6], [11, 15.7], [34, 46], [75, 95], [31, 36], [.8, 8.5], [1.3, 8]],
  [96, 120, [4.5, 14.5], [3.8, 5.6], [11, 15.7], [34, 46], [75, 95], [31, 36], [.8, 8], [1.3, 8]],
  [120, 144, [4.5, 14.5], [3.8, 5.6], [11, 15.7], [34, 46], [75, 95], [31, 36], [1.8, 8], [1.5, 6.5]]];
var TREC = { plt: [140, 400], rdw: [0, 16], mono: [0, 1.1], eos: [0, .7], baso: [0, .3] }, TREK = /^(neup|lymp|monop|eosp|basop|mch|mpv|pct|pdw|rdws|igs|igp|nrb|nrbp)$/;   // TREK: không có khoảng theo tuổi để so
/* null: không áp dụng, dùng dấu theo phiếu. {}: không có khoảng theo tuổi. {lo, hi}: khoảng theo tuổi */
function xnTuoi(r) {
  var i = TREM.indexOf(r.ma), k = i >= 0 || TREC[r.ma] || r.ma === 'ast'; if (!k && !TREK.test(r.ma || '')) return null;
  var p = mem1(r.ai); if (!p || !p.sinh || !r.ngay) return null; var m = months(p.sinh, r.ngay); if (m < 1 || m >= 144) return null; if (!k) return {};
  if (r.ma === 'ast') return { hi: m < 12 ? 72 : m < 84 ? 47 : 39 };   // Children's Minnesota, cận trên theo tuổi
  var t = i >= 0 ? TRET.find(function (x) { return m >= x[0] && m < x[1]; })[i + 2] : TREC[r.ma]; return { lo: t[0] || undefined, hi: t[1] };
}
var xnDanh = function (r) {   // dấu lệch để hiện: trẻ nhỏ so công thức máu theo tuổi, còn lại theo phiếu
  var t = r.co === 'Không lệch' ? null : xnTuoi(r); if (!t) return r.co || ''; var v = xnV(r); if (v === null) return r.co || ''; v = Number(v.toFixed(3));
  return t.hi !== undefined && v > t.hi ? 'Cao' : t.lo !== undefined && v < t.lo ? 'Thấp' : '';
};
var xnTuoiChu = function (r) {   // dòng giải thích cho trẻ nhỏ
  var t = xnTuoi(r), c = xnC(r); if (!t) return ''; var pc = r.co === 'Cao' || r.co === 'Thấp' ? 'phiếu đánh dấu ' + r.co.toLowerCase() + ' theo khoảng in trên phiếu' : '', dv = c.dv ? ' ' + c.dv : '';
  return [t.hi === undefined ? (pc ? 'chưa có khoảng theo tuổi để so' : '') : 'Theo tuổi ' + (t.lo === undefined ? 'tới ' + so(t.hi, 2) : so(t.lo, 2) + '–' + so(t.hi, 2)) + dv, pc && xnDanh(r) !== r.co ? pc : ''].filter(Boolean).join(', ');
};
var xnLech = function (r) { return /^(Cao|Thấp|Dương tính)$/.test(xnDanh(r)); };
var xnR = function (x) { return [x.r].concat(x.r2).find(function (r) { return xnTc(r.tc); }) || [x.r].concat(x.r2).find(function (r) { return r.tc && r.tc !== '—'; }) || x.r; };   // dòng có khoảng tham chiếu; phiếu in hai đơn vị có khi chỉ ghi ở một dòng
var xnDau = function (r) { var c = xnDanh(r); return c === 'Cao' ? ' ↑' : c === 'Thấp' ? ' ↓' : c === 'Dương tính' && !/^dương/i.test(xnGon(r)) ? ' (+)' : ''; };
var kkL = function (p) { return of('kk', p.ten).filter(function (k) { return k.ngay; }).sort(by('ngay', true)); };
/* Gom theo chỉ số. Phiếu in một chỉ số bằng hai đơn vị thì chỉ lấy dòng theo đơn vị chung, dòng kia giữ ở r2 */
function khGom(p) {
  var K = kkL(p), id = {}, M = {}; K.forEach(function (k) { id[k.id] = k; });
  of('xn', p.ten).forEach(function (r) { var k = id[r.dot]; if (!k) return; var m = xnKh(r), o = M[m] || (M[m] = { m: m, c: xnC(r), by: {} }), a = o.by[k.id]; if (!a) o.by[k.id] = { r: r, k: k, r2: [] }; else if (r.dv === o.c.dv && a.r.dv !== o.c.dv) { a.r2.push(a.r); a.r = r; } else a.r2.push(r); });
  var L = Object.keys(M).map(function (m) { var o = M[m]; o.L = K.filter(function (k) { return o.by[k.id]; }).map(function (k) { return o.by[k.id]; }); o.lech = o.L.filter(function (x) { return xnLech(x.r); }).length; return o; });   // L: mới nhất trước
  var tt = Object.keys(XN), v = function (o) { var i = tt.indexOf(o.m); return XNH.findIndex(function (h) { return h[0] === o.c.n; }) * 1e3 + (i < 0 ? 999 : i); };
  return { K: K, L: L.sort(function (a, b) { return v(a) - v(b); }) };
}
var kkNam = function (K, k) { var y = k.ngay.slice(0, 4), n = function (d) { return K.filter(function (x) { return x.ngay.slice(0, d) === k.ngay.slice(0, d); }).length; }; return n(4) < 2 ? y : (n(7) > 1 ? k.ngay.slice(8, 10) + '/' : '') + k.ngay.slice(5, 7) + '/' + y.slice(2); };   // hai đợt cùng năm thì ghi tháng, cùng tháng thì ghi cả ngày
var CHUA = 'Chưa đối chiếu', kkTen = function (k) { return 'Khám ' + (k.loai === 'Đột xuất' ? 'đột xuất' : k.loai === 'Hằng năm' ? 'hằng năm' : 'sức khỏe'); };
var khNho = function (o) {   // đường nhỏ trong danh sách
  var P = o.L.filter(function (x) { return xnV(x.r) !== null; }).reverse(); if (P.length < 2 || o.c.ve) return ''; var v = P.map(function (x) { return xnV(x.r); }), a = Math.min.apply(0, v), b = Math.max.apply(0, v), X = function (i) { return 4 + i / (P.length - 1) * 62; }, Y = function (n) { return b === a ? 14 : 24 - (n - a) / (b - a) * 20; };
  return '<svg class="khn" viewBox="0 0 70 28" aria-hidden="true"><path d="M' + v.map(function (n, i) { return X(i) + ' ' + Y(n); }).join('L') + '"/>' + P.map(function (x, i) { return xnLech(x.r) || i === P.length - 1 ? '<circle cx="' + X(i) + '" cy="' + Y(v[i]) + '" r="3"' + (xnLech(x.r) ? ' class="le"' : '') + '/>' : ''; }).join('') + '</svg>';
};
var AHS = 'https://www.albertahealthservices.ca/assets/wf/lab/if-lab-cbc-and-differential-provincial-reference-intervals-and-critical-values-epic.pdf', TREG = 'Công thức máu và AST của trẻ được so theo tuổi (Alberta Health Services 6/2023; AST theo Children\'s Minnesota), vì phiếu có thể in khoảng của người lớn. Bấm từng chỉ số để xem phiếu ghi gì.';
function hKham(p) {
  if (!BAN4()) return CAN4;
  var g = khGom(p), K = g.K, nut = '<button class="btn main full" data-new="kk">Thêm đợt khám</button>';
  if (!K.length) return '<div class="card pad">Ghi mỗi lần khám hằng năm hoặc đột xuất: nơi khám, kết luận, kết quả xét nghiệm. Có từ hai lần trở lên thì xem được biểu đồ từng chỉ số.</div>' + nut;
  var treNho = of('xn', p.ten).some(xnTuoi);
  var hien = g.L.filter(function (o) { return o.L[0].k === K[0] && xnLech(o.L[0].r); }), cu = g.L.filter(function (o) { return hien.indexOf(o) < 0 && (o.lech > 1 || (o.lech && xnLech(o.L[0].r))); });
  var dong = function (o) {
    var x = o.L[0], y = o.L[1], c = o.c, a = xnV(x.r), b = y && !c.ve ? xnV(y.r) : null, d = a !== null && b !== null ? Number(so(a, c.le).replace(',', '.')) - Number(so(b, c.le).replace(',', '.')) : null;
    var s = [x.k !== K[0] || !xnLech(x.r) ? 'Lần gần nhất ' + kkNam(K, x.k) + (xnLech(x.r) ? '' : xnTuoi(x.r) ? (xnTuoi(x.r).hi !== undefined ? ', trong khoảng theo tuổi' : ', chưa có khoảng theo tuổi để so') : xnTc(xnR(x).tc) ? ', trong khoảng của phiếu' : xnR(x).tc ? '' : ', không ghi khoảng tham chiếu') : '', o.L.length > 1 ? 'Lệch ' + o.lech + ' trong ' + o.L.length + ' lần đo' : 'Mới đo một lần', d ? (d > 0 ? 'Tăng ' : 'Giảm ') + so(Math.abs(d), c.le) + ' so với ' + kkNam(K, y.k) : ''].filter(Boolean).join('. ');
    return '<button class="row khd" data-xem="' + esc(o.m) + '"><span class="g"><span class="t">' + esc(c.ten) + '</span><br><span class="s">' + s + '</span></span>' + khNho(o) + '<span class="kv' + (xnLech(x.r) ? ' late' : '') + '"><b>' + esc(xnGon(x.r)) + xnDau(x.r) + '</b><span class="s">' + (c.ve === 'dt' ? '' : esc(c.dv)) + '</span></span></button>';
  };
  var L = S.khHet ? g.L : g.L.filter(function (o) { return o.lech; }), nh = '';
  var h = '<h2>Cần theo dõi</h2>' + (hien.length ? '<p class="hint">Lệch ở lần khám ' + dmy(K[0].ngay) + (K[0].tin === CHUA ? ', số liệu chưa đối chiếu phiếu gốc' : '') + '</p><div class="card">' + hien.map(dong).join('') + '</div>' : '<div class="card pad">Lần khám ' + dmy(K[0].ngay) + ' không có chỉ số nào bị đánh dấu ngoài khoảng tham chiếu.</div>');
  if (treNho) h += '<p class="hint">' + TREG + ' <a href="' + AHS + '" target="_blank" rel="noopener">Nguồn công thức máu</a> · <a href="https://www.childrensmn.org/Manuals/Lab/chemistry/ast.pdf" target="_blank" rel="noopener">Nguồn AST</a></p>';
  if (cu.length) h += '<p class="hint">Lần đo gần nhất không bị đánh dấu, nhưng từng lệch nhiều lần</p><div class="card">' + cu.map(dong).join('') + '</div>';
  h += '<h2>So sánh các lần khám' + (g.L.length > L.length || S.khHet ? '<button data-act="khHet">' + (S.khHet ? 'Chỉ chỉ số từng lệch' : 'Xem hết ' + g.L.length) + '</button>' : '') + '</h2>' + (L.length ? '<div class="card khb" tabindex="0" role="region" aria-label="Bảng so sánh các lần khám"><table><thead><tr><th scope="col">Chỉ số</th>' + K.map(function (k) { return '<th scope="col">' + kkNam(K, k) + (k.tin === CHUA ? '*' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' + L.map(function (o) {
    var c = o.c, t = c.n !== nh ? '<tr class="khg"><th colspan="' + (K.length + 1) + '"><span>' + XNH.find(function (x) { return x[0] === c.n; })[1] + '</span></th></tr>' : ''; nh = c.n;
    return t + '<tr><th scope="row"><button data-xem="' + esc(o.m) + '">' + esc(c.ten) + (c.dv && c.ve !== 'dt' ? '<span class="s">' + esc(c.dv) + '</span>' : '') + '</button></th>' + K.map(function (k) { var x = o.by[k.id]; return '<td' + (x && xnLech(x.r) ? ' class="late"' : '') + '>' + (x ? esc(xnGon(x.r)) + xnDau(x.r) : '<span class="s">–</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '') +
    '<p class="hint">↑ ↓ (+) là lệch so với ' + (treNho ? 'khoảng theo tuổi (công thức máu, AST) hoặc khoảng in trên phiếu (chỉ số khác)' : 'khoảng tham chiếu in trên phiếu của lần đó, mỗi nơi khám có thể khác nhau') + '. Bấm tên chỉ số để xem biểu đồ.' + (K.some(function (k) { return k.tin === CHUA; }) ? ' Dấu * là số liệu chưa đối chiếu phiếu gốc.' : '') + '</p>';
  return h + '<h2>Từng đợt khám</h2><div class="card">' + K.map(function (k) { var R = g.L.filter(function (o) { return o.by[k.id]; }), n = R.filter(function (o) { return xnLech(o.by[k.id].r); }).length; return '<button class="row" data-dot-kham="' + esc(k.id) + '"><span class="g"><span class="t">' + dmy(k.ngay) + '</span><br><span class="s">' + esc([kkTen(k), k.noi, k.xeploai ? 'Xếp loại ' + k.xeploai.replace(/^loại\s+/i, '') : '', k.tin === CHUA ? 'chưa đối chiếu phiếu gốc' : ''].filter(Boolean).join(' · ')) + '</span></span><span class="when">' + (R.length ? R.length + ' chỉ số' : 'Chưa có số') + (n ? '<br><span class="late">' + n + ' lệch</span>' : '') + '</span></button>'; }).join('') + '</div>' + nut;
}
/* Một chỉ số qua các năm */
function xnXem(m) {
  var p = mem1(S.who), g = khGom(p), o = g.L.find(function (x) { return x.m === m; }); if (!o) return; var c = o.c, ve = o.L.filter(function (x) { return xnV(x.r) !== null; }).length > 1 && c.ve !== 'dt';
  box(c.ten, '<div class="in">' + (ve ? '<div class="card pad"><svg class="chart khv" data-m="' + esc(m) + '" role="img" aria-label="Biểu đồ ' + esc(c.ten) + ', số liệu ở danh sách bên dưới"></svg><div class="tip"></div><p class="hint">Cột nền là ' + (o.L.some(function (x) { return xnTuoi(x.r); }) ? 'khoảng theo tuổi, không phải khoảng in trên phiếu.' : 'khoảng tham chiếu trên phiếu của lần đó.') + (c.ve === 'roi' ? ' Các lần đo khác phương pháp nên không nối thành đường.' : '') + '</p></div>' : c.ve === 'dt' && o.L.length > 1 ? '<p class="hint">Kết quả định tính, hoặc khác hãng và đơn vị giữa các năm, nên không vẽ biểu đồ.</p>' : '') +
    (m === 'ahbs' ? '<p class="hint">Từ 10 mIU/mL trở lên là có kháng thể, nên app không gắn cờ dù phiếu in tham chiếu dưới 10.</p>' : '') +
    '<div class="card">' + o.L.map(function (x) { var r = x.r, w = xnR(x), q = xnV(r) !== null && r.dv && r.dv !== c.dv && c.dv && c.ve !== 'dt'; return '<button class="row" data-open="xn:' + esc(r.id) + '"><span class="g"><span class="t">' + dmy(x.k.ngay) + '</span><br><span class="s">' + esc([x.k.noi, w.tc && w.tc !== '—' ? 'Tham chiếu ' + xnThe(w.tc) + (w.dv && w.dv !== '—' ? ' ' + w.dv : '') : 'Không có khoảng tham chiếu', q ? 'phiếu ghi ' + xnChu(r) + ' ' + r.dv : '', xnTuoiChu(r), x.k.tin === CHUA ? 'chưa đối chiếu phiếu gốc' : '', r.ghichu].filter(Boolean).join(' · ')) + '</span></span><span class="kv' + (xnLech(r) ? ' late' : '') + '"><b>' + esc(q ? xnGon(r) : xnChu(r)) + xnDau(r) + '</b><span class="s">' + esc(q ? c.dv : r.dv === '—' ? '' : r.dv) + '</span></span></button>'; }).join('') + '</div></div>');
  var s = dlg.querySelector('.khv'); if (s) khVe(s, o);
}
var xnThe = function (s) { s = String(s); AMDUONG.forEach(function (x) { s = s.replace(x[0], x[1]); }); return s.replace(/(\d)\.(\d)/g, '$1,$2').replace(/(\d)-(\d)/, '$1–$2'); };
function khVe(svg, o) {
  var c = o.c, P = o.L.filter(function (x) { return xnV(x.r) !== null; }).reverse().map(function (x) { var tu = xnTuoi(x.r), t = c.ma === 'ahbs' ? { lo: 10 } : tu || xnTc(xnR(x).tc), h = c.ma === 'ahbs' || tu ? 1 : xnHe(c, xnR(x).dv); return { x: x, d: dn(x.k.ngay), v: xnV(x.r), lo: t && t.lo !== undefined ? t.lo * h : null, hi: t && t.hi !== undefined ? t.hi * h : null }; });
  var W = svg.clientWidth, H = 230, V = P.map(function (q) { return q.v; }), a = Math.min.apply(0, V), b = Math.max.apply(0, V), w = (b - a) || Math.abs(b) * .1 || 1; if (!W) return;
  P.forEach(function (q) { [q.lo, q.hi].forEach(function (n) { if (n !== null && n >= a - 1.5 * w && n <= b + 1.5 * w) { a = Math.min(a, n); b = Math.max(b, n); } }); }); w = (b - a) || w; var lo = Math.max(0, a - w * .12), hi = b + w * .12;
  var L = 44, R = 16, B = 26, x0 = P[0].d, x1 = P[P.length - 1].d, X = function (d) { return L + 14 + (d - x0) / Math.max(1, x1 - x0) * (W - L - R - 28); }, Y = function (v) { return 8 + (hi - v) / (hi - lo) * (H - 8 - B); }, kep = function (v) { return Math.max(8, Math.min(H - B, Y(v))); };
  var raw = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), stp = [1, 2, 5, 10].map(function (q) { return q * mag; }).find(function (q) { return q >= raw; }), le = Math.max(0, -Math.floor(Math.log10(stp) + 1e-9)), h = '';
  P.forEach(function (q) { if (q.lo === null && q.hi === null) return; var y1 = q.hi === null ? 8 : kep(q.hi), y2 = q.lo === null ? H - B : kep(q.lo); if (y2 > y1) h += '<rect x="' + (X(q.d) - 13) + '" y="' + y1 + '" width="26" height="' + (y2 - y1) + '" rx="4" fill="var(--band)"/>'; });
  for (var v = Math.ceil(lo / stp - 1e-9) * stp; v <= hi; v += stp) h += '<path d="M' + L + ' ' + Y(v) + 'H' + (W - R) + '" stroke="var(--line)"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + so(v, le) + '</text>';
  var cuoi = -99; P.forEach(function (q) { if (X(q.d) - cuoi < (/\/.*\//.test(kkNam(P.map(function (z) { return z.x.k; }), q.x.k)) ? 54 : 38)) return; cuoi = X(q.d); h += '<text x="' + cuoi + '" y="' + (H - 6) + '" text-anchor="middle">' + kkNam(P.map(function (z) { return z.x.k; }), q.x.k) + '</text>'; });
  if (!c.ve) h += '<path d="M' + P.map(function (q) { return X(q.d) + ' ' + Y(q.v); }).join('L') + '" fill="none" stroke="var(--acc)" stroke-width="2"/>';
  h += P.map(function (q) { var m = xnLech(q.x.r) ? 'var(--err)' : 'var(--acc)', r = q.x.k.tin === CHUA; return '<circle cx="' + X(q.d) + '" cy="' + Y(q.v) + '" r="5" fill="' + (r ? 'var(--card)' : m) + '" stroke="' + (r ? m : 'var(--card)') + '" stroke-width="' + (r ? 2.5 : 2) + '"/>'; }).join('');
  svg.innerHTML = h; var tip = svg.nextElementSibling, noi = function (q) { tip.textContent = dmy(q.x.k.ngay) + ': ' + xnGon(q.x.r) + xnDau(q.x.r) + ' ' + c.dv + (q.x.k.tin === CHUA ? ' (chấm rỗng: chưa đối chiếu)' : ''); };
  noi(P[P.length - 1]); svg.onpointermove = svg.onpointerdown = function (e) { var z = e.clientX - svg.getBoundingClientRect().left; noi(P.reduce(function (m, q) { return Math.abs(X(q.d) - z) < Math.abs(X(m.d) - z) ? q : m; })); };
}
/* Một đợt khám */
function kkXem(id) {
  var k = D.kk.find(function (r) { return r.id === id; }); if (!k) return; var g = khGom({ ten: k.ai }), R = g.L.filter(function (o) { return o.by[id]; }), doan = function (t, s) { return s ? '<h2>' + t + '</h2><div class="card pad khc">' + esc(s) + '</div>' : ''; };
  var le = R.filter(function (o) { return xnLech(o.by[id].r); }), dong = function (o) { var x = o.by[id], r = x.r, w = xnR(x); return '<button class="row khr" data-open="xn:' + esc(r.id) + '"><span class="g"><span class="t">' + esc(o.c.ten) + '</span><br><span class="s">' + esc([w.tc && w.tc !== '—' ? 'Tham chiếu ' + xnThe(w.tc) + (w !== r ? ' ' + w.dv : '') : '', x.r2.map(function (q) { return 'phiếu in thêm ' + xnChu(q) + ' ' + q.dv; }).join(', '), xnTuoiChu(r), r.ghichu].filter(Boolean).join(' · ')) + '</span></span><span class="kv' + (xnLech(r) ? ' late' : '') + '"><b>' + esc(xnChu(r)) + xnDau(r) + '</b><span class="s">' + esc(r.dv === '—' ? '' : r.dv) + '</span></span></button>'; };
  box('Khám ngày ' + dmy(k.ngay), '<div class="in"><p class="hint">' + esc([k.ai, kkTen(k), k.noi, k.xeploai ? 'Xếp loại ' + k.xeploai.replace(/^loại\s+/i, '') : ''].filter(Boolean).join(' · ')) + '</p>' + (k.tin === CHUA ? '<div class="card pad warn">Số liệu chưa đối chiếu với phiếu gốc.' + (k.nguon ? ' Nguồn: ' + esc(k.nguon) : '') + '</div>' : '') +
    '<div class="hai"><button class="btn" data-open="kk:' + esc(id) + '">Sửa đợt khám</button><button class="btn main" data-nhap="' + esc(id) + '">Nhập kết quả</button></div>' + (/^https:\/\//.test(k.link || '') ? '<a class="btn full khl" target="_blank" rel="noopener noreferrer" href="' + esc(k.link) + '">Mở phiếu gốc</a>' : '') +
    doan('Vấn đề ghi trên phiếu', k.vande) + doan('Đề nghị trên phiếu', k.denghi) + (le.length ? '<h2>Kết quả lệch</h2><div class="card">' + le.map(dong).join('') + '</div>' : '') + (k.hinhanh ? '<h2>Hình ảnh, thăm dò, test nhanh</h2><div class="card khh">' + k.hinhanh.split('\n').filter(Boolean).map(function (x) { var m = /^([^:]{3,60}):\s*(.+)$/.exec(x); return '<p>' + (m ? '<b>' + esc(m[1]) + '</b>' + esc(m[2].charAt(0).toUpperCase() + m[2].slice(1)) : esc(x)) + '</p>'; }).join('') + '</div>' : '') + doan('Ghi chú', k.ghichu) +
    (R.length ? '<h2>Kết quả xét nghiệm</h2>' + XNH.map(function (n) { var Z = R.filter(function (o) { return o.c.n === n[0]; }); return Z.length ? '<details class="card khn2"><summary>' + n[1] + '<span class="s">' + Z.length + ' chỉ số</span></summary>' + Z.map(dong).join('') + '</details>' : ''; }).join('') : '') + (k.tin !== CHUA && k.nguon ? '<p class="hint">Nguồn: ' + esc(k.nguon) + '</p>' : '') + '</div>');
}
/* Nhập kết quả của một đợt: gõ số nào lưu số đó. Đơn vị theo lần trước, tham chiếu phải theo phiếu */
var nh = null;
function xnNhap(id) {
  var k = D.kk.find(function (r) { return r.id === id; }); if (!k) return; var g = khGom({ ten: k.ai }), truoc = {}; g.L.forEach(function (o) { var x = o.L.find(function (y) { return y.k.id !== id && y.k.ngay <= k.ngay; }); if (x) truoc[o.m] = x; });
  var gan = g.K.find(function (x) { return x.id !== id && x.ngay <= k.ngay && g.L.some(function (o) { return o.by[x.id] && o.by[x.id].r.tc; }); }), co = {}; g.L.forEach(function (o) { if (o.by[id]) co[o.m] = o.by[id].r; }); nh = { k: k, co: co, truoc: truoc, gan: gan, g: g };
  box('Nhập kết quả', '<form novalidate id="nhapF"><p class="hint">' + esc(k.ai) + ', khám ' + dmy(k.ngay) + '. Mở nhóm cần nhập, chỉ điền chỉ số có trên phiếu. Khoảng tham chiếu chép theo phiếu thì app mới biết cao hay thấp.</p>' + (gan ? '<button type="button" class="btn full" data-act="nhTc">Điền tham chiếu giống phiếu ' + dmy(gan.ngay) + '</button>' : '') +
    XNH.map(function (n, i) { var Z = Object.keys(XN).filter(function (m) { return XN[m].n === n[0]; }); return Z.length ? '<details class="card khn2"' + (i < 2 ? ' open' : '') + '><summary>' + n[1] + '<span class="s">' + Z.length + ' chỉ số</span></summary>' + Z.map(function (m) {
      var c = XN[m], r = co[m], dv = r ? r.dv : truoc[m] ? truoc[m].r.dv : c.dv, D1 = [c.dv].concat(Object.keys(c.he)); if (D1.indexOf(dv) < 0) D1.push(dv); D1 = D1.filter(function (x) { return x && x !== '—'; });
      return '<div class="khi" data-m="' + m + '"><div class="khit"><b>' + esc(c.ten) + '</b><span class="s">' + (truoc[m] ? 'Lần trước ' + esc(xnChu(truoc[m].r)) : '') + '</span></div><div class="khio"><input data-o="kq" maxlength="60" autocomplete="off" ' + (c.ve === 'dt' ? 'placeholder="Âm tính"' : 'inputmode="decimal" placeholder="Kết quả"') + ' aria-label="Kết quả ' + esc(c.ten) + '" value="' + esc(r ? String(r.kq).replace(/^(\d+)\.(\d+)$/, '$1,$2') : '') + '">' + (D1.length ? '<select data-o="dv" aria-label="Đơn vị ' + esc(c.ten) + '">' + D1.map(function (x) { return '<option' + (x === dv ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>' : '') + '<input data-o="tc" maxlength="60" autocomplete="off" placeholder="Tham chiếu" aria-label="Tham chiếu ' + esc(c.ten) + '" value="' + esc(r && r.tc !== '—' ? r.tc || '' : '') + '"></div></div>'; }).join('') + '</details>' : ''; }).join('') +
    '<button type="button" class="btn full" data-act="nhKhac">Chỉ số không có trong danh sách</button><p class="er" id="er" role="alert"></p><div class="acts khluu"><button class="btn main">Lưu kết quả</button></div></form>');
}
function nhTc() { dlg.querySelectorAll('.khi').forEach(function (d) { var o = nh.g.L.find(function (x) { return x.m === d.dataset.m; }), x = o && o.by[nh.gan.id], w = x && xnR(x), i = d.querySelector('[data-o=tc]'), s = d.querySelector('select'); if (!x || i.value || !w.tc || !(xnTc(w.tc) || /^(neg|âm)/i.test(w.tc))) return; if (s && w.dv !== s.value) { if (d.querySelector('[data-o=kq]').value || !Array.from(s.options).some(function (z) { return z.value === w.dv; })) return; s.value = w.dv; } i.value = w.tc.replace(/\s*\(.*$/, ''); }); }
function nhapSave() {
  var it = [], k = nh.k, loi = '';
  dlg.querySelectorAll('.khi').forEach(function (d) {
    var m = d.dataset.m, lay = function (o) { var e = d.querySelector('[data-o=' + o + ']'); return e ? e.value.trim() : ''; }, kq = lay('kq').replace(/^([<>≤≥]?=?\s*\d+),(\d+)$/, '$1.$2'), r = nh.co[m], o = { kq: kq, dv: lay('dv') || (r ? r.dv : ''), tc: lay('tc') };
    if (!kq) { if (r) it.push({ t: 'xn', id: r.id, x: 1 }); return; }
    if (XN[m].ve !== 'dt' && !xnSo(kq) && !(r && r.kq === kq) && !loi) { loi = XN[m].ten + ': kết quả phải có số.'; d.closest('details').open = true; d.querySelector('input').focus(); }
    if (r && r.kq === kq && (r.dv || '') === o.dv && (r.tc === o.tc || (r.tc === '—' && !o.tc) || (!r.tc && !o.tc))) return;
    o.co = xnCo({ ma: m, kq: kq, tc: o.tc });
    it.push(r ? { t: 'xn', id: r.id, d: o } : { t: 'xn', id: rid(), n: 1, d: Object.assign({ ai: k.ai, dot: k.id, ngay: k.ngay, ma: m, ten: XN[m].ten }, o) });
  });
  if (loi) { $('er').textContent = loi; return; } if (!it.length) { $('er').textContent = 'Chưa nhập kết quả nào mới.'; return; }
  if (!push(it)) { $('er').textContent = 'Máy hết chỗ lưu tạm, chưa lưu được.'; return; } kkXem(k.id);
}
/* ---------- Tiền sử gia đình ---------- */
function vTs() {
  if (!BAN4()) return CAN4;
  var nut = '<button class="btn main full" data-new="ts">Thêm bệnh trong gia đình</button>';
  if (!D.ts.length) return '<div class="card pad">Ghi bệnh di truyền hoặc bệnh hay gặp của ông bà, cô chú hai bên, để trả lời khi bác sĩ hỏi tiền sử. Chỉ lưu trong Google Sheet của nhà.</div>' + nut;
  return ['Bên ba', 'Bên mẹ', ''].map(function (b) { var L = D.ts.filter(function (r) { return b ? r.ben === b : r.ben !== 'Bên ba' && r.ben !== 'Bên mẹ'; }); return L.length ? '<h2>' + (b || 'Chưa rõ bên') + '</h2><div class="card">' + L.map(function (r) { return '<button class="row" data-open="ts:' + esc(r.id) + '"><span class="g"><span class="t">' + esc(r.ten) + '</span><br><span class="s">' + esc([r.nguoi, r.tuoi ? 'phát hiện lúc ' + r.tuoi + (/^\d+$/.test(r.tuoi) ? ' tuổi' : '') : '', r.chac].filter(Boolean).join(' · ')) + '</span>' + (r.ghichu ? '<br><span class="gcn">' + esc(r.ghichu) + '</span>' : '') + '</span></button>'; }).join('') + '</div>' : ''; }).join('') + nut + '<p class="hint">Dòng ghi “Nghe kể lại” là chưa có giấy tờ, nên nói rõ với bác sĩ.</p>';
}
/* ---------- Dinh dưỡng: phần cả gia đình, phần riêng từng bé ---------- */
function vDd() {
  var K = D.tv.filter(function (p) { return kid(p) && months(p.sinh, today()) < 144; }), p = K.find(function (x) { return x.ten === S.dd; }), B = CN.dd || [];
  var h = '<div class="seg two">' + [['', 'Cả gia đình']].concat(K.map(function (x) { return [x.ten, x.ten]; })).map(function (x) { var on = p ? p.ten === x[0] : !x[0]; return '<button data-dd="' + esc(x[0] || '*') + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  if (!p) return h + '<div class="card">' + B.filter(function (b) { return b.cho === 'nha'; }).map(function (b) { return baiDong(b.k); }).join('') + '</div><p class="hint">Bấm tên từng bé để xem phần theo tuổi và các món đã thử.</p>';
  var m = months(p.sinh, today()), be = B.filter(function (b) { return b.cho === 'be'; }), nay = be.filter(function (b) { return m >= b.t[0] && m < b.t[1]; }), sap = be.filter(function (b) { return m < b.t[0] && m >= b.t[0] - 3; });
  h += '<h2>Theo tuổi của ' + esc(p.ten) + '</h2><div class="card">' + (nay.concat(sap).map(function (b) { return baiDong(b.k, sap.indexOf(b) >= 0 ? 'Sắp cần, từ khoảng ' + (b.k === 'andam' ? 6 : b.t[0]) + ' tháng' : 'Đúng tuổi lúc này, ' + age(p.sinh)); }).join('') || baiDong('anlanh')) + '</div>';
  if (!BAN4()) return h + '<h2>Món đã thử</h2>' + CAN4;
  var L = of('mn', p.ten).sort(by('ngay', true)), xau = /dị ứng/i, di = L.filter(function (r) { return xau.test(r.pu); }), con = L.filter(function (r) { return !xau.test(r.pu); });
  var dong = function (r) { return '<button class="row" data-open="mn:' + esc(r.id) + '"><span class="g"><span class="t">' + esc(r.ten) + '</span>' + (r.pu || r.ghichu ? '<br><span class="s">' + esc([r.pu, r.ghichu].filter(Boolean).join(' · ')) + '</span>' : '') + '</span>' + (r.ngay ? '<span class="when">' + dmy(r.ngay) + '</span>' : '') + '</button>'; };
  return h + (di.length ? '<h2>Món nghi hoặc đã rõ dị ứng</h2><div class="card xau">' + di.map(dong).join('') + '</div>' : '') + '<h2>Món đã thử</h2>' + card(con.map(dong), 'Ghi từng món mới bé thử và phản ứng sau ăn, để biết món nào hợp.') + '<button class="btn main full" data-new="mn">Thêm món đã thử</button>';
}
/* ---------- Hỏi bác sĩ: câu chưa hỏi xếp theo người, câu đã hỏi giữ lại lời dặn ---------- */
var hbCho = function (r) { return !r.ngay && !r.traloi; };
function vHoi(t) {
  if (!BAN4()) return CAN4;
  var nut = '<button class="btn main full" data-new="hb">Thêm câu hỏi</button>', cho = D.hb.filter(hbCho).sort(by('hen')), roi = D.hb.filter(function (r) { return !hbCho(r); }).sort(function (a, b) { return String(b.ngay || '') < String(a.ngay || '') ? -1 : 1; });
  if (!D.hb.length) return '<div class="card pad">Ghi câu hỏi lúc nhớ ra, tới buổi khám mở ra hỏi, xong ghi lại lời dặn của bác sĩ.</div>' + nut;
  var ai = D.tv.map(function (p) { return p.ten; }).filter(function (n) { return cho.some(function (r) { return r.ai === n; }); });
  return ai.map(function (n) { return '<h2>Hỏi cho ' + esc(n) + '</h2><div class="card">' + cho.filter(function (r) { return r.ai === n; }).map(function (r) { return '<button class="row mcd" data-open="hb:' + esc(r.id) + '">' + av(n) + '<span class="g"><span class="t gcn">' + esc(r.ten) + '</span>' + (r.hen || r.bs ? '<br><span class="s">' + esc([r.hen ? 'Khám ' + dmy(r.hen) : '', r.bs].filter(Boolean).join(' · ')) + '</span>' : '') + '</span></button>'; }).join('') + '</div>'; }).join('') + (cho.length ? '<p class="hint">Hỏi xong, bấm vào câu hỏi để ghi ngày và lời dặn.</p>' : '') +
    (roi.length ? '<h2>Đã hỏi</h2><div class="card">' + roi.map(function (r) { return '<button class="row mcd" data-open="hb:' + esc(r.id) + '">' + av(r.ai) + '<span class="g"><span class="s">' + esc([r.ngay ? dmy(r.ngay) : '', r.bs].filter(Boolean).join(' · ')) + '</span><br><span class="t gcn">' + esc(r.ten) + '</span><br><span class="gcn">' + (r.traloi ? esc(r.traloi) : '<span class="s">Chưa ghi lời dặn</span>') + '</span></span></button>'; }).join('') + '</div>' : '') + nut;
}
/* ---------- Danh bạ y tế: số điện thoại chỉ hiện bằng chữ, không có nút gọi ---------- */
function vDb() {
  if (!BAN4()) return CAN4;
  var nut = '<button class="btn main full" data-new="db">Thêm bác sĩ, nơi khám</button>'; if (!D.db.length) return '<div class="card pad">Ghi bác sĩ, phòng khám, bệnh viện nhà mình hay đi, kèm số điện thoại, địa chỉ và giờ làm việc.</div>' + nut;
  var L = F.db.f[1][4].concat(''), nhom = function (r) { return L.indexOf(r.loai) >= 0 ? r.loai || '' : 'Khác'; };
  return L.map(function (l) { var A = D.db.filter(function (r) { return (nhom(r) || '') === l; }); return A.length ? '<h2>' + (l || 'Chưa phân loại') + '</h2><div class="card">' + A.map(function (r) {
    return '<button class="row" data-open="db:' + esc(r.id) + '"><span class="g"><span class="t">' + esc(r.ten) + '</span>' + (r.khoa || r.ai ? '<br><span class="s">' + esc([r.khoa, r.ai].filter(Boolean).join(' · ')) + '</span>' : '') + [['Số', r.sdt], ['Địa chỉ', r.diachi], ['Giờ', r.gio], ['Ghi chú', r.ghichu]].filter(function (x) { return x[1]; }).map(function (x) { return '<span class="tqd"><span>' + x[0] + '</span><span class="gcn">' + esc(x[1]) + '</span></span>'; }).join('') + '</span></button>'; }).join('') + '</div>' : ''; }).join('') + nut;
}
/* ---------- Mốc phát triển theo tuổi: dùng chung dòng Kỹ năng của từng bé, chưa tạo thì chỉ xem ---------- */
var kTh = function (r) { var v = r.thang; return v === '' || v === undefined || v === null || isNaN(Number(v)) ? -1 : Number(v); };   // -1: chưa ghi mốc tháng
var tenTh = function (k) { return k < 0 ? 'Chưa ghi tháng' : k < 24 || k === 30 ? k + ' tháng' : k / 12 + ' tuổi'; };
function vMocT() {
  var K = D.tv.filter(function (p) { return p.sinh && months(p.sinh, today()) < 84; }); if (!K.length) return '<div class="card pad">Mục này dành cho bé dưới 7 tuổi đã ghi ngày sinh.</div>';
  var p = K.find(function (x) { return x.ten === S.mocAi; }) || K[K.length - 1], m = months(p.sinh, today()), R = of('kn', p.ten), co = R.length > 0, A = co ? R : M.moc, ks = A.map(kTh).filter(function (k, i, a) { return a.indexOf(k) === i; }).sort(function (a, b) { return (a < 0) - (b < 0) || a - b; });
  S.who = p.ten; var cur = ks.filter(function (k) { return k >= 0 && k <= m; }).pop() || ks[0], nx = ks[ks.indexOf(cur) + 1], k = ks.indexOf(S.mocT) >= 0 ? S.mocT : cur, B = A.filter(function (r) { return kTh(r) === k; }), dat = B.filter(function (r) { return r.ngay; }).length, lv = B.map(function (r) { return r.linhvuc || 'Khác'; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
  return (K.length > 1 ? '<div class="seg two">' + K.map(function (x) { return '<button data-mocai="' + esc(x.ten) + '" class="' + (x === p ? 'on' : '') + '" aria-pressed="' + (x === p) + '">' + esc(x.ten) + ', ' + age(x.sinh) + '</button>'; }).join('') + '</div>' : '') +
    '<div class="seg tuoiS">' + ks.map(function (x) { return '<button data-moct="' + x + '" class="' + (x === k ? 'on' : '') + '" aria-pressed="' + (x === k) + '">' + tenTh(x) + '</button>'; }).join('') + '</div>' +
    '<div class="card pad"><b>' + (k < 0 ? '' : 'Mốc ') + tenTh(k) + '</b> <span class="s">' + (k < 0 ? 'Mở từng dòng để điền mốc tháng tuổi' : k === cur && k <= m ? 'Đang ở mốc này' : k === nx || k > m ? 'Còn ' + (k - m) + ' tháng nữa' : 'Đã qua') + '</span>' + (co ? '<span class="tdo"><i style="width:' + Math.round(dat / B.length * 100) + '%"></i></span><span class="s">Đã đạt ' + dat + '/' + B.length + '</span>' : '<br><span class="s">Chưa tạo danh sách cho ' + esc(p.ten) + ' nên mới xem được, chưa đánh dấu được.</span><button class="btn main full" data-act="mauMoc">Tạo danh sách để đánh dấu</button>') + '</div>' +
    lv.map(function (l) { return '<h2>' + esc(l) + '</h2>' + card(B.filter(function (r) { return (r.linhvuc || 'Khác') === l; }).map(function (r) { return co ? tick('kn', r, r.ngay, r.ten, r.muc === 'Nâng cao' ? 'Nâng cao' : '', r.ngay ? dmy(r.ngay) : '') : '<div class="row"><span class="g"><span class="t">' + esc(r.ten) + '</span>' + (r.muc === 'Nâng cao' ? '<br><span class="s">Nâng cao</span>' : '') + '</span></div>'; })); }).join('') +
    '<p class="hint">Mức cơ bản theo CDC Hoa Kỳ (2022), mức Nâng cao là gợi ý thêm. Đánh dấu ở đây cũng hiện trong mục Kỹ năng của bé. Chưa đạt một mốc không có nghĩa là có vấn đề, nếu băn khoăn hãy hỏi bác sĩ nhi.</p>';
}
/* ---------- Cẩm nang: bài soạn sẵn ở cam-nang.js, ghi chú và bài của nhà ở sheet Sổ tay ---------- */
var CN = window.CAMNANG || { khan: [], bai: [] };
function baiTim(k) {
  var r = k.indexOf('gc:') === 0 && D.gc.find(function (x) { return x.id === k.slice(3) && !x.bai; }); if (r) return { k: k, rieng: r, ten: r.ten, khan: r.loai === 'Khẩn cấp' };
  var b = CN.khan.find(function (x) { return x.k === k; }); return b ? Object.assign({ khan: 1 }, b) : CN.bai.concat(CN.dd || [], CN.kq || []).find(function (x) { return x.k === k; });
}
var baiCua = function (k) { return D.gc.filter(function (r) { return r.bai === k; }); };
var baiHop = function (b) {   // bé đang ở tuổi của bài, hoặc còn tối đa 3 tháng là tới
  if (!b.t) return ''; var K = D.tv.filter(kid), m = function (p) { return months(p.sinh, today()); }, ten = function (L) { return L.map(function (p) { return p.ten; }).join(', '); };
  var a = K.filter(function (p) { return m(p) >= b.t[0] && m(p) < b.t[1]; }), c = K.filter(function (p) { return m(p) < b.t[0] && m(p) >= b.t[0] - 3; });
  return [a.length ? 'Hợp tuổi ' + ten(a) : '', c.length ? 'Sắp cần cho ' + ten(c) : ''].filter(Boolean).join(' · ');
};
var baiRieng = function (kh) { return D.gc.filter(function (r) { return !r.bai && (r.loai === 'Khẩn cấp') === kh; }).map(function (r) { return '<button class="row bhg" data-bai="gc:' + esc(r.id) + '"><i style="--c:#e8dcf5">' + ic('but') + '</i><span class="g"><span class="t">' + esc(r.ten) + '</span><br><span class="s">' + esc(r.loai || 'Kiến thức') + ' · Nhà mình viết</span></span>' + ic('right') + '</button>'; }); };
function skKhan() {
  var R = baiRieng(true);
  return '<div class="kh9">' + CN.khan.map(function (b) { return '<button data-bai="' + b.k + '"><i>' + ic(b.ic) + '</i>' + esc(b.ten) + '</button>'; }).join('') + '</div>' + (R.length ? '<div class="card">' + R.join('') + '</div>' : '');
}
var baiDong = function (k, s) { var b = baiTim(k), h = s || baiHop(b); return b ? '<button class="row bhg" data-bai="' + k + '"><i>' + ic(b.ic) + '</i><span class="g"><span class="t">' + esc(b.ten) + '</span>' + (h ? '<br><span class="s">' + esc(h) + '</span>' : '') + '</span>' + ic('right') + '</button>' : ''; };
function skKien() {
  return '<div class="card">' + CN.bai.map(function (b) { return baiDong(b.k); }).concat(baiRieng(false)).join('') + '</div>' + (CN.kq ? '<h2>Hiểu kết quả khám của người lớn</h2><div class="card">' + CN.kq.map(function (b) { return baiDong(b.k); }).join('') + '</div>' : '') + (BAN4() ? '<button class="btn full" data-new="gc">Viết bài của nhà mình</button>' : '') + '<p class="hint">Nội dung để tham khảo, không thay lời khuyên của bác sĩ.</p>';
}
function vBai(b) {
  var h = '<h2 class="bten">' + esc(b.ten) + '</h2>';
  if (b.rieng) { var r = b.rieng; return h + '<div class="card pad gcn">' + esc(r.noidung) + '</div>' + (r.nguon ? '<p class="hint">Nguồn: ' + esc(r.nguon) + '</p>' : '') + '<button class="btn full" data-open="gc:' + esc(r.id) + '">Sửa bài</button>'; }
  if (b.so) h += '<div class="card">' + b.so.map(function (x) { return '<div class="row"><span class="g"><span class="t">' + x[0] + '</span><br><span class="s">' + x[1].replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3') + '</span></span></div>'; }).join('') + '</div>';
  if (b.mo) h += '<p class="bmo">' + esc(b.mo) + '</p>';
  var K = D.tv.filter(kid), LD = { goi: 'canh', ko: 'x' };
  h += b.m.map(function (m) {
    var li = m[2].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    if (m[0] === 'tuoi') li = '<dl class="bt">' + m[2].map(function (x) { var c = K.filter(function (p) { var n = months(p.sinh, today()); return n >= x[0] && n < x[1]; }); return '<div class="' + (c.length ? 'on' : '') + '"><dt>' + x[2] + (c.length ? '<span>' + esc(c.map(function (p) { return p.ten; }).join(', ')) + '</span>' : '') + '</dt><dd>' + x[3] + '</dd></div>'; }).join('') + '</dl>';
    else li = m[0] === 'lam' ? '<ol>' + li + '</ol>' : '<ul>' + li + '</ul>';
    return '<section class="card pad bm ' + m[0] + '"><h3>' + (LD[m[0]] ? ic(LD[m[0]]) : '') + esc(m[1]) + '</h3>' + li + '</section>'; }).join('');
  if (b.lien) h += '<div class="card">' + b.lien.map(function (k) { var x = baiTim(k); return '<button class="row bhg" data-bai="' + k + '"><i>' + ic(x.ic) + '</i><span class="g"><span class="s">Xem thêm</span><br><span class="t">' + esc(x.ten) + '</span></span>' + ic('right') + '</button>'; }).join('') + '</div>';
  if (BAN4()) h += '<h2>Ghi chú của nhà mình<button data-gc="' + b.k + '">Thêm</button></h2><div class="card">' + (baiCua(b.k).map(function (r) { return '<button class="row gcn" data-open="gc:' + esc(r.id) + '">' + esc(r.noidung) + '</button>'; }).join('') || '<div class="empty">Ví dụ lời dặn riêng của bác sĩ. Ghi chú lưu trong Google Sheet của nhà.</div>') + '</div>';
  return h + '<div class="bng"><h3>Nguồn, đối chiếu ngày ' + dmy(CN.ngay) + '</h3><ul>' + b.ng.map(function (n) { return '<li><a href="' + esc(n[1]) + '" target="_blank" rel="noopener">' + esc(n[0]) + '</a></li>'; }).join('') + '</ul>' + (b.khac ? '<p><b>Lưu ý về nguồn.</b> ' + esc(b.khac) + '</p>' : '') + '<p>Bài để tham khảo, không thay lời khuyên của bác sĩ hay lớp sơ cứu thực hành.</p></div>';
}
/* ---------- Cả nhà: tổng quan từng người, lịch khám và tiêm, so sánh, thống kê năm, nhật ký ---------- */
function vCaNha(t) { return skTong(t) + skLich(t) + skSoSanh() + skNam(t) + skNhatKy(t); }
function skTong(t) {
  return '<h2>Tổng quan từng người</h2><div class="card">' + D.tv.map(function (p) {
    var c = of('cs', p.ten).filter(function (r) { return r.ngay && (r.can || r.cao || r.tthu); }).sort(by('ngay', true))[0], b = of('be', p.ten).filter(function (r) { return r.tu; }).sort(by('tu', true))[0], v = of('ti', p.ten).filter(function (r) { return r.trangthai === 'Đã tiêm' && r.ngay; }).sort(by('ngay', true))[0];
    var x = [['Cân đo', c && [c.can ? kg(c.can) + ' kg' : '', c.cao ? vn(c.cao) + ' cm' : '', c.tthu ? 'HA ' + c.tthu + '/' + (c.ttruong || '?') : ''].filter(Boolean).join(', '), c && c.ngay], ['Ốm, khám', b && b.ten + (sick(b) ? ' (đang bệnh)' : ''), b && b.tu], ['Tiêm', v && tenMui(v), v && v.ngay]].filter(function (y) { return y[1]; }), T = tqKham(p), k = T.K[0]; if (k && T.xau.length + T.nho.length + T.con.length) x.unshift(['Khám', T.xau.length ? T.xau.length + ' chỉ số cần theo dõi' + (T.nho.length ? ', ' + T.nho.length + ' nên để ý' : '') : 'Không có chỉ số lệch', k.ngay]);
    return '<button class="row tq" data-go="' + esc(p.ten) + ':chung">' + av(p.ten) + '<span class="g"><span class="t">' + esc(p.ten) + '</span> <span class="s">' + age(p.sinh, t) + '</span>' + (x.length ? x.map(function (y) { return '<span class="tqd"><span>' + y[0] + '</span><span>' + esc(y[1]) + ' <span>' + dmy(y[2]) + '</span></span></span>'; }).join('') : '<span class="tqd"><span></span><span>Chưa có ghi chép sức khỏe</span></span>') + '</span></button>'; }).join('') + '</div>';
}
function skLich(t) {   // mọi đợt tiêm đã hẹn chưa tiêm và lịch khám trong một năm tới
  var A = [], g = {};
  D.ti.forEach(function (r) { if (r.hen && (r.trangthai === 'Chưa tiêm' || r.trangthai === 'Hoãn') && mem1(r.ai)) { var k = r.hen + '|' + r.ai; (g[k] = g[k] || []).push(r); } });
  Object.keys(g).forEach(function (k) { var r = g[k][0]; A.push([r.hen, skDong(r.ai, 'data-go="' + esc(r.ai) + ':tiem"', r.ai + ': tiêm ' + g[k].length + ' mũi', dmy(r.hen) + ' · ' + g[k].map(tenMui).join('; '), conNg(r.hen, t))]); });
  occKham(t, fromDn(dn(t) + 366)).forEach(function (o) { A.push([o.d, skDong(names(o.r.ai)[0] || '?', 'data-open="sk:' + esc(o.r.id) + '"', o.ten, ngG(o.d, o.g) + (o.r.ai ? ' · ' + o.r.ai : ''), conNg(o.d, t))]); });
  D.dk.forEach(function (r) { var h = dkHen(r); if (h && dn(h) - dn(t) <= 366 && mem1(r.ai)) A.push([h, skDong(r.ai, 'data-open="dk:' + esc(r.id) + '"', dkTen(r) + ': ' + r.ai, ngG(h, gioK(r)) + (r.noi ? ' · ' + r.noi : ''), conNg(h, t))]); });
  A.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; }); if (!A.length) return '';
  return '<div class="card lichd"><button class="row" data-act="allL" aria-expanded="' + !!S.allL + '"><span class="g"><span class="t">Lịch khám và tiêm</span><br><span class="s">' + A.length + ' lịch hẹn trong một năm tới</span></span><span class="btmt">' + ic('right') + '</span></button>' + (S.allL ? A.map(function (x) { return x[1]; }).join('') : '') + '</div>';
}
function skNam(t) {
  var N = {}, nam = function (d) { return String(d || '').slice(0, 4); }; [['cs', 'ngay'], ['be', 'tu'], ['ti', 'ngay']].forEach(function (x) { D[x[0]].forEach(function (r) { if (r[x[1]] && mem1(r.ai) && r[x[1]] <= t) N[nam(r[x[1]])] = 1; }); });
  var Y = Object.keys(N).sort().reverse(); if (!Y.length) return ''; var y = N[S.nam] ? S.nam : Y[0];
  var ngayOm = function (p) { var o = {}, co = 0; of('be', p.ten).forEach(function (r) { if (!r.tu || !r.den) return; for (var i = dn(r.tu); i <= dn(r.den) && i - dn(r.tu) < 400; i++) if (nam(fromDn(i)) === y) { o[i] = 1; co = 1; } }); return co ? Object.keys(o).length : ''; };
  var tang = function (k) { return function (p) { if (!kid(p)) return ''; var L = of('cs', p.ten).filter(function (r) { return r[k] && nam(r.ngay) === y; }).sort(by('ngay')); return L.length < 2 ? '' : '+' + (k === 'can' ? kg : vn)(L[L.length - 1][k] - L[0][k]).replace('-', '−'); }; };
  var dem = function (b, k, ok) { return function (p) { return of(b, p.ten).filter(function (r) { return nam(r[k]) === y && (!ok || ok(r)); }).length || ''; }; };
  var H = [['Đợt ốm, lần khám', dem('be', 'tu')], ['Số ngày bệnh', ngayOm], ['Mũi đã tiêm', dem('ti', 'ngay', function (r) { return r.trangthai === 'Đã tiêm'; })], ['Lần cân đo', dem('cs', 'ngay')], ['Tăng cân (kg)', tang('can')], ['Tăng cao (cm)', tang('cao')]].map(function (h) { return [h[0], D.tv.map(h[1])]; }).filter(function (h) { return h[1].some(function (v) { return v !== ''; }); });
  return '<h2>Thống kê năm</h2>' + (Y.length > 1 ? '<div class="seg">' + Y.map(function (x) { return '<button data-nam="' + x + '" class="' + (x === y ? 'on' : '') + '" aria-pressed="' + (x === y) + '">' + x + '</button>'; }).join('') + '</div>' : '') +
    '<div class="card tkn2"><table><thead><tr><th scope="col">' + y + '</th>' + D.tv.map(function (p) { return '<th scope="col">' + av(p.ten) + esc(p.ten) + '</th>'; }).join('') + '</tr></thead><tbody>' + H.map(function (h) { return '<tr><th scope="row">' + h[0] + '</th>' + h[1].map(function (v) { return '<td>' + (v === '' ? '<span class="s">–</span>' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div><p class="hint">Số ngày bệnh chỉ tính đợt có ngày kết thúc. Tăng cân, tăng cao tính từ lần đo đầu tới lần đo cuối trong năm.</p>';
}
function vNguoi(p) {
  var K = kid(p), tabs = [['chung', 'Chung'], ['so', K ? 'Phát triển' : 'Chỉ số'], ['tiem', 'Tiêm'], ['benh', 'Bệnh']];
  if (of('kn', p.ten).length || (p.sinh && months(p.sinh, today()) < 84)) tabs.push(['moc', 'Kỹ năng']);
  if (tkCo(p) || (K && months(p.sinh, today()) < 84)) tabs.push(['thai', 'Thai kỳ']);
  if (!K || of('kk', p.ten).length) tabs.splice(2, 0, ['kham', 'Khám']);
  if (!tabs.some(function (x) { return x[0] === S.sub; })) S.sub = 'chung';
  return '<h2 class="tenng">' + esc(p.ten) + '<button data-act="thuLai">Thu lại</button></h2><div class="seg mep">' + tabs.map(function (x) { return '<button data-sub="' + x[0] + '" class="' + (S.sub === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' + { chung: hChung, so: hSo, tiem: hTiem, benh: hBenh, moc: hMoc, thai: hThai, kham: hKham }[S.sub](p, K);
}
function latest(p, k) { return of('cs', p.ten).filter(function (r) { return r[k] !== '' && r[k] !== undefined && r.ngay; }).sort(by('ngay', true))[0]; }
/* Tổng quan ở thẻ Chung. Chỉ đọc dấu lệch theo khoảng tham chiếu của từng phiếu, không tự chẩn đoán.
   xau: lệch ở đợt mới nhất · nho: hiện không lệch nhưng từng lệch nhiều lần, hoặc lần đo cuối (đợt cũ) còn lệch, hoặc ba lần liền tiến sát ngưỡng · con: còn lại của đợt mới nhất */
function tqSat(o) {   // ba lần đo gần nhất đổi đều về một phía và còn cách ngưỡng phía đó dưới 15% khoảng. Bỏ công thức máu, nước tiểu vì dao động nhiều giữa các lần
  if (o.c.ve || o.c.n === 'mau' || o.c.n === 'nt' || o.L.length < 3) return ''; var v = o.L.slice(0, 3).map(function (x) { return xnV(x.r); }), r = xnR(o.L[0]), t = xnTc(r.tc), n = xnSo(r.kq); if (v.indexOf(null) >= 0 || !t || !n || n.d) return '';
  var lo = t.lo || 0, k = t.hi !== undefined ? t.hi - lo : t.lo * .5;
  return v[0] > v[1] && v[1] > v[2] && t.hi !== undefined && t.hi - n.v < k * .15 ? 'Tăng ba lần liền, sát ngưỡng trên' : v[0] < v[1] && v[1] < v[2] && t.lo && n.v - t.lo < k * .15 ? 'Giảm ba lần liền, sát ngưỡng dưới' : '';
}
function tqKham(p) {
  var g = khGom(p), k = g.K[0], T = { K: g.K, xau: [], nho: [], con: [] }; if (!k) return T;
  g.L.forEach(function (o) {
    var x = o.L[0], nay = x.k === k, l = xnLech(x.r), s = tqSat(o);
    if (nay && l) T.xau.push(o); else if (l) T.nho.push([o, 'Lần đo cuối ' + kkNam(g.K, x.k) + ' lệch, chưa đo lại']); else if (o.lech > 1) T.nho.push([o, 'Từng lệch ' + o.lech + ' trong ' + o.L.length + ' lần đo']); else if (s) T.nho.push([o, s]); else if (nay) T.con.push(o); });
  return T;
}
var tqNh = function (o) { return /^hp[gm]$/.test(o.m) ? 'H. pylori' : o.m === 'uric' ? 'Acid uric' : { than: 'Thận, điện giải', vg: 'Viêm gan', mau: 'Công thức máu' }[o.c.n] || XNH.find(function (g) { return g[0] === o.c.n; })[1]; };
var lon = function (p) { return p.sinh && months(p.sinh, today()) >= 216; };
var BMIM = [[18.5, 'Thiếu cân'], [23, 'Bình thường'], [25, 'Thừa cân'], [1e3, 'Béo phì']];   // người châu Á, Quyết định 2892/QĐ-BYT
var haMuc = function (a, b) { return a >= 140 || b >= 90 ? 3 : a >= 130 || b >= 85 ? 2 : a >= 120 || b >= 80 ? 1 : 0; }, HAM = ['Tối ưu', 'Bình thường', 'Tiền tăng huyết áp', 'Mức tăng huyết áp'];   // Quyết định 3192/QĐ-BYT
function tqThe(p) {
  var w = latest(p, 'can'), c = latest(p, 'cao'), b = latest(p, 'tthu'), L = lon(p), o = { w: w, c: c, b: b }, tinh = function (w, c) { return Number(w.can) / Math.pow(Number(c.cao) / 100, 2); };
  if (L && w && c) { o.bmi = tinh(w, c); o.bn = w.ngay; o.bm = (BMIM.find(function (x) { return Math.round(o.bmi * 10) / 10 < x[0]; }) || BMIM[3])[1]; }
  /* Trẻ lớn nhanh nên chỉ tính khi cân và đo cùng một lần, so theo tuổi và giới của WHO, không dùng mức người lớn */
  if (!L && p.sinh) { var r = of('cs', p.ten).filter(function (r) { return Number(r.can) && Number(r.cao) && r.ngay; }).sort(by('ngay', true))[0]; if (r) { o.bmi = tinh(r, r); o.bn = r.ngay; } }
  if (L && b && b.ttruong) o.ha = haMuc(Number(b.tthu), Number(b.ttruong)); return o;
}
var bmiChu = function (v) { return v.toFixed(1).replace('.', ','); };
/* Thông tin chung: khối trên cùng thẻ Chung của mọi thành viên, số nào chưa có thì ẩn */
function hSoDo(p) {
  var V = tqThe(p), N = [], tre = !lon(p) && p.sinh, ngay = function (r) { return r && r.ngay; };
  var w = function (d, k, v, B) { var x = tre && who(p, d, k, B); return !x ? null : v >= x[0] - 1e-9 && v <= x[2] + 1e-9 ? ['Trong chuẩn WHO', 0] : ['Ngoài chuẩn WHO', 1]; };
  if (V.c) N.push(['Chiều cao', vn(V.c.cao) + ' cm', V.c.ngay, w(V.c.ngay, 4, Number(V.c.cao))]);
  if (V.w) N.push(['Cân nặng', kg(V.w.can) + ' kg', V.w.ngay, w(V.w.ngay, 1, Number(V.w.can))]);
  if (V.bmi) N.push(['BMI', bmiChu(V.bmi), V.bn, V.bm ? [V.bm, V.bm === 'Béo phì' ? 1 : V.bm === 'Bình thường' ? 0 : 2] : w(V.bn, 1, Math.round(V.bmi * 10) / 10, M.bmi)]);
  if (V.b) N.push(['Huyết áp', V.b.tthu + '/' + (V.b.ttruong || '?'), V.b.ngay, V.ha === undefined ? null : [HAM[V.ha], [0, 0, 2, 1][V.ha]]]);
  var doi = ''; if (lon(p) && V.w) { var tr = of('cs', p.ten).filter(function (r) { return Number(r.can) && r.ngay && r.ngay < V.w.ngay; }).sort(by('ngay', true))[0], dl = tr ? Number(V.w.can) - Number(tr.can) : 0; if (Math.abs(dl) >= .1) doi = '<p class="s">Cân nặng ' + (dl < 0 ? 'giảm ' : 'tăng ') + vn(Math.round(Math.abs(dl) * 10) / 10) + ' kg so với lần đo ' + dmy(tr.ngay) + '</p>'; }
  if (!N.length) return '<div class="card hsdt"><button class="row" data-new="cs" data-ai="' + esc(p.ten) + '"><span class="g"><span class="t">Chưa có số đo</span><br><span class="s">Ghi chiều cao, cân nặng, huyết áp</span></span>' + ic('plus') + '</button></div>';
  var mot = N.every(function (x) { return x[2] === N[0][2]; });
  return '<div class="card pad hsdt"><dl class="hsd n' + N.length + '">' + N.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd><b>' + x[1] + '</b>' + (x[3] ? '<span class="' + ['ok', 'late', 'nhe'][x[3][1]] + '">' + x[3][0] + '</span>' : '') + (mot ? '' : '<small>' + dmy(x[2]) + '</small>') + '</dd></div>'; }).join('') + '</dl>' + (mot ? '<p class="s">Đo ngày ' + dmy(N[0][2]) + '</p>' : '') + doi + '</div>';
}
var tqTen = function (o) { var r = o.L[0].r; return esc(o.c.ten) + (o.c.ve === 'dt' ? (/dương/i.test(xnGon(r)) ? ' dương tính' : xnDau(r)) : ' ' + esc(xnGon(r)) + xnDau(r)); };
function hTong(p) {
  var T = tqKham(p), k = T.K[0], h = '';
  if (k) {
    var nh = function (L) { var R = []; L.forEach(function (o) { var t = tqNh(o), g = R.find(function (x) { return x[0] === t; }); g ? g[1].push(o) : R.push([t, [o]]); }); return R; }, co = T.xau.length + T.nho.length + T.con.length, X = nh(T.xau), ko = nh(T.con).map(function (g) { return g[0]; }).filter(function (t) { return !X.some(function (g) { return g[0] === t; }); });
    var o = function (c, n, t) { return '<span class="' + c + (n ? '' : ' o0') + '"><b>' + n + '</b><small>' + t + '</small></span>'; };
    h += '<button class="card pad tqk" data-sub="kham"><span class="tqh"><span class="g"><span class="t">Khám gần nhất ' + dmy(k.ngay) + '</span><br><span class="s">' + esc([k.noi, k.xeploai ? 'Xếp loại ' + k.xeploai.replace(/^loại\s+/i, '') : '', k.tin === CHUA ? 'số liệu chưa đối chiếu phiếu gốc' : ''].filter(Boolean).join(' · ')) + '</span></span>' + ic('right') + '</span>' +
      (co ? '<span class="tqo">' + o('xau', T.xau.length, 'Cần theo dõi') + o('nho', T.nho.length, 'Nên để ý') + o('con', T.con.length, 'Không lệch') + '</span>' +
        X.map(function (g) { return '<span class="tqn xau"><b>' + g[0] + '</b><span>' + g[1].map(tqTen).join(', ') + '</span></span>'; }).join('') +
        T.nho.map(function (x) { return '<span class="tqn nho"><b>' + tqTen(x[0]) + '</b><span>' + x[1] + '</span></span>'; }).join('') +
        (ko.length ? '<span class="tqn con"><b>Không lệch</b><span>' + ko.join(' · ') + '</span></span>' : '') : '<span class="s">Đợt này chưa nhập kết quả xét nghiệm.</span>') + '</button>';
  }
  if (!h) return ''; var om = of('be', p.ten).find(function (r) { return r.tu && r.tu <= k.ngay && (r.den ? r.den >= k.ngay : dn(k.ngay) - dn(r.tu) < 15); });
  return '<h2>Tổng quan</h2>' + h + (k && co ? '<p class="hint">' + (om ? 'Lấy máu lúc đang bệnh (' + esc(om.ten) + '), số có thể khác lúc khỏe. ' : '') + (of('xn', p.ten).some(xnTuoi) ? 'Công thức máu và AST so theo tuổi, chỉ số khác theo phiếu. Lệch chưa phải là chẩn đoán.' : 'Lệch là nằm ngoài khoảng tham chiếu in trên phiếu, chưa phải chẩn đoán. Các phiếu có ngưỡng khác nhau nên không lệch chưa chắc là đã giảm.') + '</p>' : '');
}
/* Bài gợi ý chung ứng với chỉ số lệch: [bài, các mã, hướng] */
var GOIY = [['momau', ['chol', 'tg', 'ldl', 'nonhdl', 'tyle', 'hdl']], ['auric', ['uric']], ['hpylori', ['hpg', 'hpm']]];
var gyHop = function (o) { var c = xnDanh(o.L[0].r); return o.m === 'hdl' ? c !== 'Cao' : c !== 'Thấp'; };
function hKhuyen(p, t) {
  var T = tqKham(p), V = tqThe(p), h = '', n = dn(t), G = [], bai = {};
  var LD = T.K.filter(function (k) { return k.denghi; }), TL = of('hb', p.ten).filter(function (r) { return r.ngay && r.traloi; }).sort(by('ngay', true))[0];
  var ld = function (k) { return '<p class="gcn">' + esc(k.denghi) + '</p><p class="s">Phiếu khám ' + dmy(k.ngay) + (k.noi ? ', ' + esc(k.noi) : '') + '</p>'; };
  if (LD.length || TL) h += '<h3 class="kng">Bác sĩ dặn, ghi trên phiếu</h3><div class="card pad kn1">' + (TL ? '<p class="gcn">' + esc(TL.traloi) + '</p><p class="s">Trả lời ngày ' + dmy(TL.ngay) + (TL.bs ? ', ' + esc(TL.bs) : '') + '. Câu hỏi: ' + esc(TL.ten) + '</p>' : '') + (LD.length ? (LD[0] !== T.K[0] ? '<p class="s">Phiếu ' + dmy(T.K[0].ngay) + ' chưa có lời dặn. Lần gần nhất có ghi:</p>' : '') + ld(LD[0]) + (LD.length > 1 ? '<details class="khn2"><summary>Các lần trước (' + (LD.length - 1) + ')</summary>' + LD.slice(1).map(ld).join('') + '</details>' : '') : '') + '</div>';
  if (lon(p)) GOIY.forEach(function (g) { var a = T.xau.filter(function (o) { return g[1].indexOf(o.m) >= 0 && gyHop(o); }), b = T.nho.filter(function (x) { return g[1].indexOf(x[0].m) >= 0; }).map(function (x) { return x[0]; }); if (a.length + b.length) { a.concat(b).forEach(function (o) { bai[o.m] = 1; }); G.push([g[0], !a.length ? 'Từng lệch' : g[0] === 'hpylori' ? '' : 'Đang lệch']); } });
  if (V.ha > 1) G.push(['huyetap', V.b.tthu + '/' + V.b.ttruong]); if (V.bm && V.bm !== 'Bình thường') G.push(['cannang', 'BMI ' + bmiChu(V.bmi)]);
  G = G.filter(function (g) { return baiTim(g[0]); }); var ngoai = lon(p) ? T.xau.filter(function (o) { return !bai[o.m]; }) : [];
  if (G.length || ngoai.length) h += '<h3 class="kng">Gợi ý chung theo nguồn y khoa</h3><div class="card">' + G.map(function (g) { var b = baiTim(g[0]); return '<button class="row bhg" data-bai="' + b.k + '"><i>' + ic(b.ic) + '</i><span class="g"><span class="t">' + esc(b.ten) + '</span> <span class="s">' + g[1] + '</span><br><span class="s">' + esc(b.tom) + '</span></span>' + ic('right') + '</button>'; }).join('') + (ngoai.length ? '<p class="kn0">' + ngoai.map(function (o) { return esc(o.c.ten); }).join(', ') + ' lệch nhưng app chưa có bài, nên hỏi bác sĩ.</p>' : '') + '</div>' + (G.length ? '<p class="hint">Kiến thức chung, không phải lời bác sĩ khám. Bấm vào để xem đầy đủ và nguồn.</p>' : '');
  var A = [], d = function (nut, a, b, c) { A.push('<button class="row" ' + nut + '><span class="g"><span class="t">' + esc(a) + '</span>' + (b ? '<br><span class="s">' + esc(b) + '</span>' : '') + '</span>' + (c || ic('right')) + '</button>'); }, ai = ' data-ai="' + esc(p.ten) + '"';
  dotToi(t).forEach(function (x) { if (x.p === p && dn(x.d) - n <= 30) d('data-sub="tiem"', 'Tiêm ' + x.L.length + ' mũi', dmy(x.d) + ' · ' + x.L.map(tenMui).join('; '), conNg(x.d, t)); });
  occKham(t, fromDn(n + 90)).forEach(function (o) { if (names(o.r.ai).indexOf(p.ten) >= 0) d('data-open="sk:' + esc(o.r.id) + '"', o.ten, ngG(o.d, o.g), conNg(o.d, t)); });
  var DK = of('dk', p.ten).filter(dkHen); DK.sort(function (a, b) { return dkHen(a) < dkHen(b) ? -1 : 1; }).forEach(function (r) { var z = dkHen(r); d('data-open="dk:' + esc(r.id) + '"', dkTen(r), (z < t ? 'Đã tới hạn ' : 'Đến hạn ') + ngG(z, gioK(r)) + (r.noi ? ' · ' + r.noi : ''), conNg(z, t)); });
  var Q = of('hb', p.ten).filter(hbCho); if (Q.length) d('data-muc="hoi"', 'Hỏi bác sĩ ' + Q.length + ' câu', Q.map(function (r) { return r.ten; }).join(' ').slice(0, 90).replace(/\s+\S*$/, '') + '…');
  if (!lon(p) && !Q.length && T.xau.length) d('data-new="hb"' + ai, 'Hỏi bác sĩ nhi về kết quả lệch', T.xau.map(function (o) { return o.c.ten; }).join(', '));
  if (T.K.length) {
    if (lon(p) && !DK.some(function (r) { return r.loai === 'Tổng quát'; })) d('data-new="dk"' + ai, 'Đặt lịch khám tổng quát lần tới', 'Lần gần nhất ' + dmy(T.K[0].ngay));
    var m = [['cân nặng', V.w], ['huyết áp', V.b]].filter(function (x) { return !x[1] || n - dn(x[1].ngay) > 365; });
    if (lon(p) && m.length) { var s = m.map(function (x) { return x[0]; }).join(' và '); d('data-new="cs"' + ai, 'Đo lại ' + s, m.some(function (x) { return !x[1]; }) ? 'Chưa đủ số đo' : 'Lần đo cuối ' + dmy(m[0][1].ngay) + ', đã hơn một năm'); }
  }
  if (A.length) h += '<h3 class="kng">Việc cần làm</h3><div class="card">' + A.join('') + '</div>';
  return h && '<h2>Khuyến nghị</h2>' + h;
}
function hChung(p) {
  var I = [['Họ tên', p.hoten], ['Ngày sinh', p.sinh ? dmy(p.sinh) + ' (' + age(p.sinh) + ')' : ''], ['Nhóm máu', p.mau], ['Dị ứng', p.diung], ['Bệnh nền', p.benhnen], ['Điện thoại', p.sdt], ['Ghi chú', p.ghichu]];
  var L = of('be', p.ten).sort(by('tu', true)).slice(0, 3);
  var tk = tkCo(p) ? '<div class="card"><button class="row" data-sub="thai"><span class="g"><span class="t">Thai kỳ và lúc sinh</span><br><span class="s">' + [tkSinh(p) ? 'Sinh lúc ' + tkNgay(tkSinh(p)) : '', of('tk', p.ten).length ? of('tk', p.ten).length + ' lần khám thai' : ''].filter(Boolean).join(' · ') + '</span></span>' + ic('right') + '</button></div>' : '';
  return hSoDo(p) + '<button class="btn full tbb" data-act="tbMo">' + ic('doc') + 'Tóm tắt cho bác sĩ</button>' + hTong(p) + hKhuyen(p, today()) + tk +
    '<h2>Hồ sơ<button data-open="tv:' + esc(p.id) + '">Sửa</button></h2><div class="card"><dl>' + I.map(function (x) { return '<dt>' + x[0] + '</dt><dd class="' + (x[0] === 'Dị ứng' && x[1] ? 'bad' : '') + '">' + (esc(x[1]) || '<span class="s">Chưa ghi</span>') + '</dd>'; }).join('') + '</dl></div>' +
    (L.length ? '<h2>Bệnh gần đây</h2>' + card(L.map(ill)) : '');
}
/* Quá 60 ngày mà chưa ghi ngày khỏi thì coi là không rõ, không báo đang bệnh */
var laKham = function (r) { return r.loai ? r.loai === 'Lần khám' : !r.sot && /^(tái |đi )?khám( |$)/i.test(String(r.ten || '').normalize('NFC')); };   // dòng cũ chưa có Loại thì xét theo tên
var sick = function (r) { return !r.den && r.tu && !laKham(r) && dn(today()) - dn(r.tu) < 60; };
var ill = function (r) { return line('be', r, r.ten, [r.chandoan, r.noi].filter(Boolean).join(' · '), !r.tu ? 'Chưa ghi<br>từ ngày' : r.den && r.den >= r.tu ? dmy(r.tu) + '<br>' + (dn(r.den) - dn(r.tu) + 1) + ' ngày' : dmy(r.tu) + (sick(r) ? '<br><span class="late">Đang bệnh</span>' : '')); };
function hBenh(p) { return card(of('be', p.ten).sort(by('tu', true)).map(ill), 'Chưa ghi đợt bệnh hay lần khám nào.') + '<button class="btn main full" data-new="be">Ghi đợt ốm, lần khám</button>'; }
/* ---------- Thai kỳ và lúc sinh. Cân nặng thai chỉ là ước tính nên không trộn vào biểu đồ Phát triển ---------- */
var tkTuan = function (s) { var m = /(\d+)\s*t[^\d]*(\d)?/i.exec(s || ''); return m ? Number(m[1]) + Number(m[2] || 0) / 7 : null; };   // "32t4n" thành số tuần
var tkChu = function (s) { var m = /^\s*(~?)\s*(\d+)\s*t[^\d]*(\d)?/i.exec(s || ''); return m ? (m[1] ? 'khoảng ' : '') + m[2] + ' tuần' + (m[3] ? ' ' + m[3] + ' ngày' : '') : String(s || ''); };
var tkSinh = function (p) { var n = p.dusinh && p.sinh ? 280 - (dn(p.dusinh) - dn(p.sinh)) : 0; return n >= 140 && n <= 310 ? n : 0; };   // số ngày tuổi thai lúc sinh, theo ngày dự sinh
var tkNgay = function (n) { return Math.floor(n / 7) + ' tuần' + (n % 7 ? ' ' + n % 7 + ' ngày' : ''); };
var gam = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.') + ' g'; };
var tkL = function (p) { return of('tk', p.ten).sort(function (a, b) { return (Number(a.lan) || 99) - (Number(b.lan) || 99) || (String(a.ngay || '') < String(b.ngay || '') ? -1 : 1); }); };
var tkCo = function (p) { return of('tk', p.ten).length > 0 || !!(p.dusinh || p.giosinh || p.noisinh || p.cachsinh || p.sausinh || p.tomtat || p.thaime); };
function hThai(p) {
  if (!BAN4()) return CAN4;
  var L = tkL(p), s = of('cs', p.ten).find(function (r) { return r.ngay === p.sinh; }) || {}, n = tkSinh(p), N = [], W = L.filter(function (r) { return r.can && tkTuan(r.tuan); });
  if (s.can) N.push([gam(s.can * 1000), 'Cân nặng']); if (s.cao) N.push([vn(s.cao) + ' cm', 'Chiều dài']); if (n) N.push([tkNgay(n).replace(' tuần', 't').replace(' ngày', 'n'), 'Tuổi thai']);
  var I = [['Ngày sinh', [p.giosinh, p.sinh ? dmy(p.sinh) : ''].filter(Boolean).join(' ngày ')], ['Nơi sinh', p.noisinh], ['Cách sinh', p.cachsinh], ['Ngày dự sinh', p.dusinh ? dmy(p.dusinh) : ''], ['Tuổi thai', n ? 'Khoảng ' + tkNgay(n) + ', tính theo ngày dự sinh' : '']];
  var sua = '<button data-tvn="' + esc(p.id) + '">Sửa</button>';
  return '<h2>Lúc sinh' + sua + '</h2><div class="card">' + (N.length ? '<div class="nums tkn">' + N.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>' : '') + '<dl>' + I.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + (esc(x[1]) || '<span class="s">Chưa ghi</span>') + '</dd>'; }).join('') + '</dl></div>' +
    (p.sausinh ? '<h2>Xét nghiệm sau sinh' + sua + '</h2><div class="card khh">' + String(p.sausinh).split('\n').filter(Boolean).map(function (x) { var m = /^([^:]{3,70}):\s+(.+)$/.exec(x); return '<p>' + (m ? '<b>' + esc(m[1]) + '</b>' + esc(m[2].charAt(0).toUpperCase() + m[2].slice(1)) : esc(x)) + '</p>'; }).join('') + '</div>' : '') +
    '<h2>Tóm tắt thai kỳ' + sua + '</h2><div class="card pad tktt">' + (p.tomtat ? String(p.tomtat).split('\n').filter(Boolean).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') : '<p class="s">Chưa ghi.</p>') + (p.thaime ? '<div class="luuy"><b>Lưu ý về mẹ</b>' + esc(p.thaime) + '</div>' : '') + '</div>' +
    '<h2>Các lần khám thai' + (L.length ? '<span class="s">' + L.length + ' lần</span>' : '') + '</h2>' +
    (W.length > 1 ? '<div class="card pad"><div class="t">Cân nặng ước tính khi siêu âm</div><svg class="tkv" data-id="' + esc(p.id) + '" role="img" aria-label="Biểu đồ cân nặng thai ước tính theo tuần, số liệu ở danh sách bên dưới"></svg><div class="tip"></div></div>' : '') +
    (L.length ? '<div class="card">' + L.map(function (r) {
      var D2 = [['Tim thai', r.tim ? r.tim + (/^\d+$/.test(r.tim) ? ' lần/phút' : '') : ''], ['Cân ước tính', r.can ? gam(r.can) + (r.bpv ? ' (bách phân vị ' + r.bpv + ')' : '') : ''], ['Đường kính lưỡng đỉnh', r.bpd], ['Vòng đầu', r.hc], ['Xương đùi', r.fl], ['Phiếu ghi', r.ketluan], ['Ghi chú', r.ghichu]].filter(function (x) { return x[1]; });
      return '<details class="tkl" data-id="' + esc(r.id) + '"' + (S.tkm && S.tkm[r.id] ? ' open' : '') + '><summary class="row"><span class="day"><b>' + (r.lan || '?') + '</b><span>Lần</span></span><span class="g"><span class="t">' + (esc(tkChu(r.tuan)).replace(/^k/, 'K') || 'Chưa rõ tuổi thai') + '</span><br><span class="s">' + (r.ngay ? dmy(r.ngay) : 'Không rõ ngày') + '</span></span>' + (r.can ? '<span class="when">' + gam(r.can) + (r.bpv ? '<br>' + esc(r.bpv) : '') + '</span>' : '') + ic('xuong') + '</summary><dl>' + D2.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl><button class="btn full" data-open="tk:' + esc(r.id) + '">Sửa lần khám này</button></details>';
    }).join('') + '</div>' : '<div class="card pad">Chưa ghi lần khám thai nào.</div>') +
    '<button class="btn main full" data-new="tk">Thêm lần khám thai</button><p class="hint">Phần trăm là bách phân vị in trên phiếu. Số siêu âm là ước tính, khi đi khám nên mang phiếu gốc. Mục này để tra cứu, không phải đánh giá y khoa.</p>';
}
function tkVe(svg) {
  var p = D.tv.find(function (q) { return q.id === svg.dataset.id; }), W = svg.clientWidth, H = 210; if (!p || !W) return;
  var P = tkL(p).filter(function (r) { return r.can && tkTuan(r.tuan); }).map(function (r) { return { m: tkTuan(r.tuan), v: Number(r.can), c: 'Lần ' + (r.lan || '?') + ', ' + tkChu(r.tuan) + ': ' + gam(r.can) + (r.bpv ? ' (' + r.bpv + ')' : '') }; }).sort(function (a, b) { return a.m - b.m; }), n = tkSinh(p), s = of('cs', p.ten).find(function (r) { return r.ngay === p.sinh && r.can; }), B = n && s ? { m: n / 7, v: s.can * 1000, c: 'Lúc sinh, ' + tkNgay(n) + ': ' + gam(s.can * 1000) + ' (cân thật)' } : null, T = B ? P.concat(B) : P;
  var x0 = Math.floor((P[0].m - 1) / 4) * 4, x1 = Math.max(40, Math.ceil(T[T.length - 1].m)), hi = Math.ceil(Math.max.apply(0, T.map(function (q) { return q.v; })) / 1000) * 1000, L = 46, R = 12, X = function (m) { return L + (m - x0) / (x1 - x0) * (W - L - R); }, Y = function (v) { return 10 + (hi - v) / hi * (H - 36); }, h = '';
  for (var v = 0; v <= hi; v += 1000) h += '<path d="M' + L + ' ' + Y(v) + 'H' + (W - R) + '" stroke="var(--line)"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + (v ? gam(v).replace(' g', '') : '0 g') + '</text>';
  for (var m = x0; m <= x1; m += 8) h += '<text x="' + X(m) + '" y="' + (H - 4) + '" text-anchor="' + (m === x0 ? 'start' : m + 4 > x1 ? 'end' : 'middle') + '">' + (m === x0 ? 'Tuần ' : '') + m + '</text>';
  h += '<path d="M' + P.map(function (q) { return X(q.m) + ' ' + Y(q.v); }).join('L') + '" fill="none" stroke="var(--c1)" stroke-width="2" stroke-linejoin="round"/>' + P.map(function (q) { return '<circle cx="' + X(q.m) + '" cy="' + Y(q.v) + '" r="4.500" fill="var(--c1)" stroke="var(--card)" stroke-width="2"/>'; }).join('');
  if (B) h += '<circle cx="' + X(B.m) + '" cy="' + Y(B.v) + '" r="6" fill="var(--card)" stroke="var(--c0)" stroke-width="3"/>';
  svg.innerHTML = h; var tip = svg.nextElementSibling; tip.innerHTML = (B ? 'Vòng cam là cân nặng thật lúc sinh. ' : '') + 'Chạm để xem từng lần.';
  svg.onpointermove = svg.onpointerdown = function (e) { var o = svg.getBoundingClientRect(), d = function (q) { return Math.hypot(X(q.m) - e.clientX + o.left, Y(q.v) - e.clientY + o.top); }; tip.textContent = T.reduce(function (a, q) { return d(q) < d(a) ? q : a; }).c; };
}
function hSo(p, K) {
  var L = of('cs', p.ten).sort(by('ngay', true)), h = '';
  [['can', 'Cân nặng', 'kg', 1], ['cao', 'Chiều cao', 'cm', 4]].forEach(function (k) {
    var r = latest(p, k[0]); if (!r || (k[0] === 'cao' && !K)) return;
    var w = who(p, r.ngay, k[3]), v = r[k[0]], ok = w && v >= w[0] && v <= w[2];
    h += '<div class="card pad"><div class="t">' + k[1] + ' ' + (k[0] === 'can' ? kg : vn)(v) + ' ' + k[2] + '</div><div class="s">' + (w ? (ok ? 'Trong khoảng tham chiếu WHO ' : '<span class="bad">Ngoài khoảng tham chiếu WHO</span> ') + vn(w[0]) + '–' + vn(w[2]) + ' ' + k[2] + ' lúc ' + age(p.sinh, r.ngay) + (ok ? '' : '. Nên hỏi bác sĩ nhi.') : 'Đo ngày ' + dmy(r.ngay)) + '</div><svg class="chart" data-ch="' + k[0] + ':' + k[3] + ':' + k[2] + '" role="img" aria-label="Biểu đồ ' + k[1].toLowerCase() + ', số liệu ở danh sách bên dưới"></svg><div class="tip"></div></div>';
  });
  return h + '<h2>Các lần đo</h2>' + card(L.map(function (r) { return line('cs', r, [r.can ? kg(r.can) + ' kg' : '', r.cao ? vn(r.cao) + ' cm' : '', r.tthu ? 'HA ' + r.tthu + '/' + (r.ttruong || '?') : ''].filter(Boolean).join(' · ') || 'Chưa có số', r.ghichu, dmy(r.ngay) + (K && p.sinh ? '<br>' + age(p.sinh, r.ngay) : '')); }), 'Chưa có lần đo nào.') + '<button class="btn main full" data-new="cs">Thêm lần đo</button>' + (K && p.sinh ? '<p class="hint">Vùng tô là khoảng −2SD đến +2SD của WHO cho 0–5 tuổi, đường đứt là trung vị. Chỉ để tham khảo, không thay lời bác sĩ.</p>' : '');
}
/* Bệnh theo thứ tự trong sổ tiêm; nhận diện từ cột Phòng bệnh nên một mũi 6 trong 1 tự vào đủ các hàng */
var BENH = [['Lao', /\blao\b/], ['Viêm gan B', /viêm gan b(?![a-z])/], ['Bạch hầu, ho gà, uốn ván', /bạch hầu|ho gà|uốn ván/], ['Bại liệt', /bại liệt/], ['Hib', /\bhib\b/], ['Phế cầu', /phế cầu/], ['Rota', /rota/], ['Cúm', /cúm/],
  ['Não mô cầu B, C', /não mô cầu b/], ['Não mô cầu (loại khác)', /não mô cầu(?! [bc](,|$| ))/], ['Sởi', /sởi/], ['Quai bị, rubella', /quai bị|rubella/], ['Thủy đậu', /thủy đậu/], ['Viêm não Nhật Bản', /nhật bản/], ['Viêm gan A', /viêm gan a(?![a-z])/], ['Thương hàn', /thương hàn/], ['Tả', /(^|, )tả(,|$)/], ['Dại', /(^|, )(bệnh )?dại(,|$)/]];
function hTiem(p, K) {
  var L = of('ti', p.ten), t = today();
  if (!L.length && K) return '<div class="card pad">Tạo sẵn ' + M.tiem.length + ' mũi theo ngày sinh của ' + esc(p.ten) + ', sau đó sửa lại theo sổ tiêm. Các mũi đã qua ngày hẹn sẽ để “Chưa rõ” cho tới khi được xác nhận.<button class="btn main full" data-act="mauTiem">Tạo lịch tiêm mẫu</button></div><button class="btn full" data-new="ti">Tự thêm từng mũi</button>';
  var st = function (r) { return r.trangthai || 'Chưa rõ'; }, done = L.filter(function (r) { return st(r) === 'Đã tiêm'; }), w = L.filter(function (r) { return st(r) === 'Chưa tiêm' || st(r) === 'Hoãn'; }), q = L.filter(function (r) { return st(r) === 'Chưa rõ'; }), no = L.filter(function (r) { return st(r) === 'Không tiêm'; });
  var gom = function (a, k, desc) { var g = {}; a.forEach(function (r) { (g[r[k]] = g[r[k]] || []).push(r); }); return Object.keys(g).sort(function (x, y) { return (x < y ? -1 : 1) * (desc ? -1 : 1); }).map(function (d) { return [d, g[d]]; }); };
  var wait = gom(w.filter(function (r) { return r.hen; }), 'hen'), had = gom(done.filter(function (r) { return r.ngay; }), 'ngay', true), h = '';
  var one = function (r) { return '<button class="vx" data-open="ti:' + esc(r.id) + '"><b>' + esc(tenMui(r)) + '</b>' + (r.phong && r.vacxin.toLowerCase().indexOf(r.phong.toLowerCase()) < 0 ? '<span class="s">' + esc(r.phong) + '</span>' : '') + (r.phanung ? '<span class="s">Phản ứng: ' + esc(r.phanung) + '</span>' : '') + '</button>'; };
  var dot = function (g, kind) { var a = p.sinh ? age(p.sinh, g[0]) : ''; return '<div class="card dot"><div class="dt"><span><b>' + dmy(g[0]) + '</b><span class="s">' + [a ? 'Lúc ' + a : '', kind === 'had' ? g[1][0].noi : ''].filter(Boolean).map(esc).join(' · ') + '</span></span>' + (kind === 'wait' ? '<span class="when' + (g[0] < t ? ' late' : '') + '">' + rel(g[0]) + '</span>' : '') + '<button class="link" data-ngay="' + (kind === 'had' ? 'ngay' : 'hen') + ':' + g[0] + '" aria-label="Sửa ngày ' + dmy(g[0]) + '">Sửa ngày</button></div>' + g[1].map(one).join('') + (kind === 'wait' ? '<button class="btn full" data-dot="' + g[0] + '">Ghi đã tiêm đợt này</button>' : '') + '</div>'; };
  h += '<div class="seg two">' + [['', 'Theo đợt tiêm'], ['benh', 'Theo bệnh']].map(function (x) { return '<button data-vx="' + (x[0] || 'dot') + '" class="' + ((S.vx || '') === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
  if (S.vx === 'benh') {
    var used = {}, rows = BENH.map(function (b) {
      var R = L.filter(function (r) { var ok = b[1].test(String(r.phong || r.vacxin).toLowerCase()); if (ok) used[r.id] = 1; return ok && st(r) !== 'Không tiêm'; }).sort(function (a, c) { var x = a.ngay || a.hen || '9999', y = c.ngay || c.hen || '9999'; return x < y ? -1 : 1; });
      return '<div class="bh"><span>' + b[0] + '</span><span class="ps">' + (R.length ? R.map(function (r, i) { var d = r.ngay || r.hen, on = st(r) === 'Đã tiêm'; return '<button class="pl ' + (on ? 'on' : r.hen && r.hen < t && st(r) !== 'Chưa rõ' ? 'lt' : '') + '" data-open="ti:' + esc(r.id) + '" aria-label="' + b[0] + ' mũi ' + (i + 1) + (on ? ' đã tiêm ' : ' dự kiến ') + dmy(d) + '"><b>' + (on ? '✓ ' : '') + (i + 1) + '</b>' + (d ? d.slice(5, 7) + '/' + d.slice(2, 4) : '?') + '</button>'; }).join('') : '<span class="s">Chưa ghi mũi nào</span>') + '</span></div>';
    });
    var rest = L.filter(function (r) { return !used[r.id]; });
    return h + '<div class="card">' + rows.join('') + '</div><p class="hint">Ô đậm có dấu ✓ là đã tiêm, ô viền đứt là dự kiến, số dưới là tháng/năm. Bấm vào ô để xem hoặc sửa.</p>' + (rest.length ? '<h2>Chưa xếp được vào bệnh</h2><div class="card dot">' + rest.map(one).join('') + '</div>' : '') + '<button class="btn main full" data-new="ti">Thêm mũi tiêm</button>';
  }
  var more = wait.slice(1), sm = S.all ? more : more.slice(0, 2), hd = S.all ? had : had.slice(0, 3);
  h += wait.length ? '<h2>Đợt tới</h2>' + dot(wait[0], 'wait') : '<div class="card pad">Chưa có đợt tiêm nào đang hẹn.</div>';
  if (q.length) h += '<h2>Cần xác nhận</h2><div class="card dot">' + q.map(one).join('') + '</div>';
  if (more.length) h += '<h2>Các đợt sau' + (sm.length < more.length ? '<button data-act="all">Xem cả ' + more.length + '</button>' : '') + '</h2>' + sm.map(function (g) { return dot(g, 'sau'); }).join('');
  var nd = w.filter(function (r) { return !r.hen; }); if (nd.length) h += '<h2>Chưa đặt lịch</h2><div class="card dot">' + nd.map(one).join('') + '</div>';
  h += '<h2>Đã tiêm ' + done.length + ' mũi, ' + had.length + ' đợt' + (hd.length < had.length ? '<button data-act="all">Xem cả</button>' : '') + '</h2>' + hd.map(function (g) { return dot(g, 'had'); }).join('');
  var nk = done.filter(function (r) { return !r.ngay; }); if (nk.length) h += '<h2>Đã tiêm, không rõ ngày</h2><div class="card dot">' + nk.map(one).join('') + '</div>';
  if (no.length) h += '<h2>Không tiêm</h2><div class="card dot">' + no.map(one).join('') + '</div>';
  return h + '<button class="btn main full" data-new="ti">Thêm mũi tiêm</button><p class="hint">Ngày dự kiến chỉ để nhắc, cơ sở tiêm quyết định lịch thật.</p>';
}
/* Ghi cả đợt một lần: bỏ chọn mũi nào thì mũi đó giữ nguyên lịch hẹn */
var dotL = [];
function dotForm(d) {
  dotL = of('ti', S.who).filter(function (r) { return r.hen === d && (r.trangthai === 'Chưa tiêm' || r.trangthai === 'Hoãn'); });
  var noi = dotL[0].noi || (of('ti', S.who).filter(function (r) { return r.noi && r.ngay; }).sort(by('ngay', true))[0] || {}).noi || '';
  box('Ghi đợt tiêm của ' + S.who, '<form novalidate id="dotF"><label for="d_ngay">Ngày tiêm *</label><input id="d_ngay" type="date" max="' + today() + '" value="' + (d < today() ? d : today()) + '"><div class="lb">Các mũi đã tiêm</div><div class="card">' + dotL.map(function (r, i) { return '<label class="row cb"><input type="checkbox" id="d_' + i + '" checked><span class="g">' + esc(tenMui(r)) + '</span></label>'; }).join('') + '</div><label for="d_noi">Nơi tiêm</label><input id="d_noi" maxlength="200" value="' + esc(noi) + '"><label for="d_pu">Phản ứng sau tiêm</label><textarea id="d_pu" maxlength="3000"></textarea><p class="er" id="er" role="alert"></p><button class="btn main full">Lưu cả đợt</button></form>');
}
/* Đổi ngày cho cả đợt hoặc vài mũi: ngày đã tiêm (ngay) hoặc ngày hẹn (hen) */
var ngayK = '';
function ngayForm(k, d) {
  ngayK = k; var had = k === 'ngay';
  dotL = of('ti', S.who).filter(function (r) { return r[k] === d && (had ? r.trangthai === 'Đã tiêm' : r.trangthai === 'Chưa tiêm' || r.trangthai === 'Hoãn'); });
  box(had ? 'Sửa ngày đã tiêm' : 'Sửa ngày hẹn', '<form novalidate id="ngayF"><label for="d_ngay">' + (had ? 'Ngày tiêm' : 'Ngày hẹn') + ' *</label><input id="d_ngay" type="date"' + (had ? ' max="' + today() + '"' : '') + ' value="' + d + '"><div class="lb">Áp dụng cho</div><div class="card">' + dotL.map(function (r, i) { return '<label class="row cb"><input type="checkbox" id="d_' + i + '" checked><span class="g">' + esc(tenMui(r)) + '</span></label>'; }).join('') + '</div><p class="er" id="er" role="alert"></p><button class="btn main full">Lưu ngày mới</button></form>');
}
function ngaySave() {
  var n = $('d_ngay').value, it = dotL.filter(function (r, i) { return $('d_' + i).checked; });
  if (!n || (ngayK === 'ngay' && n > today())) { $('er').textContent = n ? 'Ngày tiêm không thể ở tương lai.' : 'Chọn ngày.'; return; }
  if (!it.length) { $('er').textContent = 'Chọn ít nhất một mũi.'; return; }
  if (!push(it.map(function (r) { var d = {}; d[ngayK] = n; return { t: 'ti', id: r.id, d: d }; }))) { $('er').textContent = 'Máy hết chỗ lưu tạm, chưa lưu được.'; return; }
  dlg.close();
}
function dotSave() {
  var n = $('d_ngay').value, it = dotL.filter(function (r, i) { return $('d_' + i).checked; });
  if (!n || n > today()) { $('er').textContent = 'Ngày tiêm chưa đúng, không thể ở tương lai.'; return; }
  if (!it.length) { $('er').textContent = 'Chọn ít nhất một mũi.'; return; }
  if (!push(it.map(function (r) { var d = { trangthai: 'Đã tiêm', ngay: n, noi: $('d_noi').value.trim() }, u = $('d_pu').value.trim(); if (u) d.phanung = u; return { t: 'ti', id: r.id, d: d }; }))) { $('er').textContent = 'Máy hết chỗ lưu tạm, chưa lưu được.'; return; }
  dlg.close();
}
function hMoc(p) {
  var L = of('kn', p.ten); if (!L.length) return '<div class="card pad">Tạo sẵn ' + M.moc.length + ' mốc từ 2 tháng đến 6 tuổi. Mức Cơ bản theo CDC Hoa Kỳ (2022), mức Nâng cao là gợi ý thêm, không phải chuẩn y khoa.<button class="btn main full" data-act="mauMoc">Tạo danh sách mốc</button></div>';
  var g = {}, m = p.sinh ? months(p.sinh, today()) : 0, ks; L.forEach(function (r) { var k = kTh(r); (g[k] = g[k] || []).push(r); }); ks = Object.keys(g).map(Number).filter(function (k) { return k >= 0; }).sort(function (a, b) { return a - b; });
  var cur = ks.filter(function (k) { return k <= m; }).pop() || ks[0], nx = ks[ks.indexOf(cur) + 1], show = S.all ? ks : ks.filter(function (k) { return k === cur || k === nx; }); if (g[-1]) show = show.concat(-1);
  var nm = tenTh;
  return '<div class="card pad"><b>' + L.filter(function (r) { return r.ngay; }).length + '/' + L.length + '</b> mốc đã đạt<br><button class="link" data-act="all">' + (S.all ? 'Chỉ xem mốc quanh tuổi hiện tại' : 'Xem mọi mốc') + '</button></div>' +
    show.map(function (k) { return '<h2>' + (k < 0 ? nm(k) : 'Mốc ' + nm(k)) + '</h2>' + card(g[k].map(function (r) { return tick('kn', r, r.ngay, r.ten, (r.linhvuc || '') + (r.muc === 'Nâng cao' ? ' · Nâng cao' : ''), r.ngay ? dmy(r.ngay) : ''); })); }).join('') + '<p class="hint">Chưa đạt một mốc không có nghĩa là có vấn đề. Nếu băn khoăn, hãy hỏi bác sĩ nhi.</p>';
}
function chart(svg) {
  var a = svg.dataset.ch.split(':'), p = mem1(S.who), k = a[0], j = Number(a[1]), W = svg.clientWidth, H = 230; if (!p || !W) return;
  var P = of('cs', p.ten).filter(function (r) { return r[k] && r.ngay; }).sort(by('ngay')); if (!P.length) return; var o = dn(p.sinh || P[0].ngay), K = kid(p) && M.who[p.gioi], mx = function (r) { return (dn(r.ngay) - o) / 30.4375; };
  var x0 = K ? 0 : mx(P[0]), x1 = Math.max(mx(P[P.length - 1]), x0 + 1), T = [];
  if (K) { x1 = [6, 12, 24, 36, 48, 60].find(function (m) { return m > x1 + 0.5; }) || x1 * 1.05; T = M.who[p.gioi].filter(function (t) { return t[0] <= Math.min(x1, 60); }); }
  var ys = P.map(function (r) { return Number(r[k]); }).concat(T.map(function (t) { return t[j]; }), T.map(function (t) { return t[j + 2]; })), lo = Math.min.apply(0, ys), hi = Math.max.apply(0, ys), pad = (hi - lo) * 0.08 || 2; lo = Math.max(0, lo - pad); hi += pad;
  var L = 34, R = 10, B = 26, X = function (m) { return L + (m - x0) / (x1 - x0) * (W - L - R); }, Y = function (v) { return 8 + (hi - v) / (hi - lo) * (H - 8 - B); };
  var raw = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), stp = [1, 2, 5, 10].map(function (q) { return q * mag; }).find(function (q) { return q >= raw; }), h = '';
  for (var v = Math.ceil(lo / stp) * stp; v <= hi; v += stp) h += '<path d="M' + L + ' ' + Y(v) + 'H' + (W - R) + '" stroke="var(--line)"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + vn(v) + '</text>';
  var pl = function (c) { return T.map(function (t) { return X(t[0]) + ' ' + Y(t[c]); }); };
  if (T.length) h += '<path d="M' + pl(j).concat(pl(j + 2).reverse()).join('L') + 'Z" fill="var(--band)"/><path d="M' + pl(j + 1).join('L') + '" fill="none" stroke="var(--mute)" stroke-dasharray="4 4"/>';
  if (K) [0, x1 / 2, x1].forEach(function (m, i) { h += '<text x="' + X(m) + '" y="' + (H - 6) + '" text-anchor="' + ['start', 'middle', 'end'][i] + '">' + vn(m) + (i === 2 ? ' tháng' : '') + '</text>'; });
  else { h += '<text x="' + L + '" y="' + (H - 6) + '">' + dmy(P[0].ngay) + '</text>'; if (P.length > 1) h += '<text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">' + dmy(P[P.length - 1].ngay) + '</text>'; }
  h += '<path d="M' + P.map(function (r) { return X(mx(r)) + ' ' + Y(r[k]); }).join('L') + '" fill="none" stroke="var(--acc)" stroke-width="2"/>' + P.map(function (r) { return '<circle cx="' + X(mx(r)) + '" cy="' + Y(r[k]) + '" r="' + (P.length > 25 ? 2.5 : 4.5) + '" fill="var(--acc)" stroke="var(--card)" stroke-width="' + (P.length > 25 ? 0.5 : 2) + '"/>'; }).join('');
  svg.innerHTML = h;
  var tip = svg.nextElementSibling; tip.textContent = 'Chạm vào biểu đồ để xem từng lần đo.';
  svg.onpointermove = svg.onpointerdown = function (e) { var q = e.clientX - svg.getBoundingClientRect().left, r = P.reduce(function (m, r) { return Math.abs(X(mx(r)) - q) < Math.abs(X(mx(m)) - q) ? r : m; }); tip.textContent = dmy(r.ngay) + (p.sinh ? ' (' + age(p.sinh, r.ngay) + ')' : '') + ': ' + (k === 'can' ? kg : vn)(r[k]) + ' ' + a[2]; };
}
var drawn = '';
/* Một màn vẽ lỗi thì chỉ màn đó báo, thanh dưới, đồng bộ và các màn khác vẫn chạy. Lỗi vẫn báo ra ngoài để nhìn thấy khi kiểm thử */
function thuVe(f) { try { return f(); } catch (e) { (window.reportError || function (x) { console.error(x); })(e); return '<div class="card pad"><b>Màn này chưa hiện được.</b><p>Dữ liệu vẫn còn nguyên. Có thể một ô trong Google Sheet đang ghi sai kiểu, ví dụ chữ ở ô ngày hoặc ô số.</p></div>'; } }
function veSo() { [['.chart', chart], ['.ssv', ssVe], ['.tkv', tkVe]].forEach(function (x) { main.querySelectorAll(x[0]).forEach(function (o) { thuVe(function () { x[1](o); }); }); }); }
var dangVe = false;
function render() {
  drawn = today(); thuVe(head); var giu = {}, foc = document.activeElement && document.activeElement.id; main.querySelectorAll('[data-giu]').forEach(function (o) { giu[o.id] = o.value; });   // đang gõ dở thì không mất chữ khi dữ liệu mới về

  var tim = document.activeElement && document.activeElement.id === 'gpTim';
  dangVe = true; try { main.innerHTML = !base ? '<div class="card pad">' + (err ? esc(err) : 'Đang tải…') + '</div>' : thuVe({ home: vHome, cal: vCal, ich: vIch, gd: vGd, health: vHealth, gp: vGp }[S.tab]); } finally { dangVe = false; }
  Object.keys(giu).forEach(function (k) { if ($(k)) { $(k).value = giu[k]; if (foc === k) $(k).focus(); } }); [gnLoc, sdGan, gpTimKq].forEach(thuVe); if (tim && $('gpTim')) { var o = $('gpTim'); o.focus(); o.setSelectionRange(o.value.length, o.value.length); }
  veSo(); giuSang(); lgSau();
  document.querySelectorAll('.fam .on, .seg .on').forEach(function (b) { var c = b.parentNode; c.scrollLeft = b.offsetLeft - c.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; }); mepVe();
}
/* Hàng tab dài hơn màn hình thì mép còn tab mờ dần */
function mepVe() { document.querySelectorAll('.mep').forEach(function (e) { e.classList.toggle('mt', e.scrollLeft > 2); e.classList.toggle('mp', e.scrollLeft + e.clientWidth < e.scrollWidth - 2); }); }
document.addEventListener('scroll', function (e) { if (e.target.classList && e.target.classList.contains('mep')) mepVe(); }, true); addEventListener('resize', mepVe);
document.addEventListener('toggle', function (e) { if (e.target.className === 'tkl') (S.tkm = S.tkm || {})[e.target.dataset.id] = e.target.open; else if (e.target.dataset.anl !== undefined) (S.anMo = S.anMo || {})[e.target.dataset.anl] = e.target.open; }, true);   // vẽ lại vẫn giữ lần khám đang mở
/* Cần chú ý của tab Gia đình và Tiện ích, cùng kiểu với tab Sức khỏe */
var cyHinh = function (n) { return '<span class="av hm gti">' + ic(n) + '</span>'; };
var cyDong = function (nut, hinh, a, b, c) { return '<button class="row mcd" ' + nut + '>' + hinh + '<span class="g"><span class="t">' + esc(a) + '</span>' + (b ? '<br><span class="s">' + esc(b) + '</span>' : '') + '</span>' + (c || '') + '</button>'; };
var cyThe = function (A, khong) { return '<h2>Cần chú ý</h2>' + (A.length ? '<div class="card">' + A.sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }).join('') + '</div>' : '<div class="card pad">' + khong + '</div>'); };
function gdChuY(t) {   // việc nhà quá hạn hoặc còn 7 ngày; sinh nhật, giỗ, kỷ niệm trong 30 ngày; thư vừa tới ngày mở, hiện trong 7 ngày
  var n = dn(t), A = [], seen = {};
  occ(t, fromDn(n + 30)).forEach(function (o) {
    var k = o.t + o.r.id; if (seen[k] || !(o.t === 'tv' || o.t === 'gp' || (o.t === 'sk' && !o.cho && (o.r.loai === 'Giỗ' || o.r.loai === 'Kỷ niệm')))) return; seen[k] = 1;
    A.push([dn(o.d) - n, cyDong(o.t === 'tv' ? 'data-gdp="' + esc(o.r.ten) + '"' : 'data-open="' + o.t + ':' + esc(o.r.id) + '"', hinhMoc(o), o.ten, dmy(o.d) + (o.s ? ' · ' + o.s : ''), conNg(o.d, t))]);
  });
  vnToi(t).forEach(function (r) { var h = vnHan(r); A.push([dn(h) - n, cyDong('data-gd="viec"', cyHinh('choi'), r.ten, [(h < t ? 'Quá hạn từ ' : 'Đến hạn ') + dmy(h), r.ai].filter(Boolean).join(' · '), conNg(h, t))]); });
  gnL('thu').forEach(function (r) { var c = r.mo ? n - dn(r.mo) : -1; if (c >= 0 && c <= 7) A.push([-c, cyDong('data-thu="' + esc(r.id) + '"', cyHinh('thu'), 'Đã mở được thư gửi ' + r.ai, r.ten + ' · ' + dmy(r.mo))]); });
  return cyThe(A, 'Không có gì cần chú ý trong 30 ngày tới.');
}
function ichChuY(t) {   // giấy tờ tới hạn nhắc, đồ chưa mua
  var n = dn(t), A = [], mua = D.dc.filter(function (r) { return !r.xong; });
  gtToi(t).forEach(function (r) { A.push([dn(r.het) - n, cyDong('data-ich="giay"', cyHinh('the'), r.ten, [(r.het < t ? 'Đã hết hạn ' : 'Hết hạn ') + dmy(r.het), r.loai, r.ai].filter(Boolean).join(' · '), conNg(r.het, t))]); });
  if (mua.length) A.push([1e6, cyDong('data-ich="cho"', cyHinh('cho'), mua.length + ' món cần mua', mua.slice(0, 6).map(function (r) { return r.ten; }).join(', ') + (mua.length > 6 ? '…' : ''))]);
  return cyThe(A, 'Không có giấy tờ sắp hết hạn hay món cần mua.');
}
addEventListener('resize', function () { if ($('sd')) render(); veSo(); });

/* ---------- Tab Tiện ích: Lịch, Đi chợ (dc), Hôm nay ăn gì (ma, tu), Đổi ngày, Giấy tờ (gt), Ghi chú (gn) ---------- */
var ICH = {
  cho: { ten: 'Danh sách cần mua', ic: 'cho', mau: '#cfe9dc', n: function () { return D.dc.filter(function (r) { return !r.xong; }).length; }, nh: 1, ve: function (t) { return vCho(t); } },
  an: { ten: 'Ăn gì, công thức', ic: 'bat', mau: '#ffe0c2', ve: function (t) { return vAn(t); } },
  ct: { ten: 'Ăn gì, công thức', an: 1, ic: 'noi2', mau: '#fbe7b5', ve: function () { return vCt(); } },
  gduc: { ten: 'Giáo dục', ic: 'mu', mau: '#ffd3cc', ve: function (t) { return vGduc(t); } },
  choi: { ten: 'Chơi gì với con', cha: 'gduc', an: 1, ic: 'gaub', mau: '#ffd3cc', ve: function (t) { return vChoi(t); } },
  tr: { ten: 'Truyện, hát ru', cha: 'gduc', an: 1, ic: 'sach', mau: '#cdeae6', ve: function () { return vTr(); } },
  bt: { ten: 'Bài tập bảng trắng', cha: 'gduc', an: 1, ic: 'bangt', mau: '#d6e4f8', ve: function (t) { return vBt(t); } },
  logic: { ten: 'Trò chơi logic', ic: 'logic', mau: '#d9e7b8', ve: function (t) { return vLogic(t); } },
  doi: { ten: 'Đổi ngày âm dương', ic: 'trang', mau: '#d6e4f8', ve: function (t) { return vDoi(t); } },
  giay: { ten: 'Giấy tờ, bảo hành', ic: 'the', mau: '#e8dcf5', n: function (t) { return gtToi(t).length; }, ve: function (t) { return vGiay(t); } },
  ghi: { ten: 'Ghi chú chung', ic: 'but', mau: '#f8d5e2', ve: function (t) { return S.gn ? PH[S.gn].ve(t) : vGhi(); } }
};
/* Giáo dục: các mục học và chơi của hai bé. Mục nào có cha: 'gduc' trong ICH thì nằm ở đây, mỗi dòng ghi luôn việc hôm nay */
var GDUC = {
  choi: function (t) { return choiBe(t).map(function (p) { var B = choiDs(p, t).filter(function (x) { return !(x.r && x.r.nhom === 'Chưa hợp'); }); return B.length ? p.ten + ': ' + B[(dn(t) % B.length + B.length) % B.length].ten : ''; }).filter(Boolean).join(' · ') || 'Gợi ý trò chơi cho bé dưới 7 tuổi'; },
  tr: function () { var A = trDs(), n = function (l) { return A.filter(function (x) { return x.nhom === l; }).length; }; return ['Hát ru', 'Đồng dao', 'Truyện'].map(function (l) { return l + ' ' + n(l); }).join(' · '); },
  bt: function (t) { return btBe(t).map(function (p) { var N = btNgay(p, t), x = N.bai.filter(function (y) { return y[3]; }).length; return p.ten + ': ' + (x === N.bai.length ? 'xong ' + x + ' bài hôm nay' : x ? 'đã làm ' + x + '/' + N.bai.length + ' bài' : N.bai.length + ' bài hôm nay'); }).join(' · ') || 'Cho bé từ 2 tuổi rưỡi tới dưới 8 tuổi'; }
};
function vGduc(t) {
  return Object.keys(ICH).filter(function (k) { return ICH[k].cha === 'gduc'; }).map(function (k) { var o = ICH[k]; return '<button class="card lichto" data-ich="' + k + '"><i style="background:' + o.mau + '">' + ic(o.ic) + '</i><span class="g"><b>' + o.ten + '</b><span class="s">' + esc(GDUC[k](t)) + '</span></span>' + ic('right') + '</button>'; }).join('');
}
function vIch() {
  var t = today(); if (S.ich) return S.ich === 'doi' || S.ich === 'logic' || BAN4() ? ICH[S.ich].ve(t) : CAN4;
  var m = nhaMoc(t)[0];
  return '<button class="card lichto" data-tab="cal"><i>' + ic('cal') + '</i><span class="g"><b>Lịch</b><span class="s">' + (m ? esc(m.ten) + ' · ' + rel(m.d).toLowerCase() : 'Sự kiện và việc trong tháng') + '</span></span>' + ic('right') + '</button>' +
    '<div class="kh9 mucs" role="group" aria-label="Các tiện ích">' + Object.keys(ICH).filter(function (k) { return !ICH[k].an; }).map(function (k) { var o = ICH[k], n = o.n ? o.n(t) : 0; return '<button data-ich="' + k + '" style="--c:' + o.mau + '"><i>' + ic(o.ic) + '</i>' + o.ten + (n ? '<u' + (o.nh ? ' class="dem1"' : '') + ' aria-label="' + n + ' mục">' + n + '</u>' : '') + '</button>'; }).join('') + '</div>' + (BAN4() ? ichChuY(t) : '');
}
var nhanh = function (id, act, goi) { return '<div class="gonh"><input id="' + id + '" data-giu="1" data-enter="' + act + '" maxlength="200" autocomplete="off" enterkeyhint="done" placeholder="' + goi + '" aria-label="' + goi + '"><button class="btn main" data-act="' + act + '">Thêm</button></div>'; };
var tachTen = function (s) { return String(s || '').replace(/(\d),(?=\d)/g, '$1\u0001').split(/[,;\n]+/).map(function (x) { return x.replace(/\u0001/g, ',').trim(); }).filter(Boolean); };   // 1,5 lít là một món
var timTen = function (L, ten) { var k = boDau(ten).trim(); return L.find(function (r) { return boDau(r.ten).trim() === k; }); };

/* Đi chợ: mỗi món một dòng dùng lại nhiều lần, xong = ngày đã mua; thêm lại món cũ thì bỏ ngày đó */
function choGhi(L) {
  var co = {}, out = [];
  L.forEach(function (ten) { var k = boDau(ten).trim(), r = timTen(D.dc, ten); if (co[k]) return; co[k] = 1; if (!r) out.push({ t: 'dc', id: rid(), n: 1, d: { ten: ten.charAt(0).toUpperCase() + ten.slice(1), xong: '' } }); else if (r.xong) out.push({ t: 'dc', id: r.id, d: { xong: '' } }); });
  return out.length ? push(out) : true;
}
function vCho(t) {
  var A = D.dc.filter(function (r) { return !r.xong; }), X = D.dc.filter(function (r) { return r.xong === t; }), C1 = D.dc.filter(function (r) { return r.xong && r.xong !== t; }).sort(by('xong', true)), cut = S.all ? C1 : C1.slice(0, 12);
  var phu = function (r) { return [r.sl, r.ghichu].filter(Boolean).join(' · '); }, ram = amViec(t).filter(function (o) { return dn(o.han) - dn(t) <= 3; }).map(function (o) { return viecRam(o, t); });
  return nhanh('choTen', 'choThem', 'Ví dụ trứng, sữa, rau') + card(A.map(function (r) { return tick('dc', r, false, r.ten, phu(r)); }).concat(ram), 'Chưa có gì cần mua. Gõ nhiều món một lần, cách nhau bằng dấu phẩy.') +
    (X.length ? '<h2>Đã mua hôm nay</h2>' + card(X.map(function (r) { return tick('dc', r, true, r.ten, phu(r)); })) : '') +
    (C1.length ? '<h2>Mua lại' + (cut.length < C1.length ? '<button data-act="all">Xem cả ' + C1.length + '</button>' : '') + '</h2><div class="chips">' + cut.map(function (r) { return '<button data-cholai="' + esc(r.id) + '">' + ic('plus') + esc(r.ten) + '</button>'; }).join('') + '</div>' : '') +
    (A.length ? '<p class="hint">Bấm vào tên món để ghi số lượng.</p>' : '');
}

/* Hôm nay ăn gì: ma = món nhà hay nấu, tu = thực đơn, mỗi ngày một dòng */
var tuNg = function (d) { return D.tu.find(function (r) { return r.ngay === d; }); };
function tuGop() {   // hai máy cùng chọn món cho một ngày: gộp hết vào dòng đầu, bỏ các dòng sau
  if (C.demo || Q.some(function (it) { return it.t === 'tu'; })) return;
  var co = {}, out = []; (base.tu || []).forEach(function (r) { if (r.ngay) (co[r.ngay] = co[r.ngay] || []).push(r); });
  Object.keys(co).forEach(function (n) {
    var L = co[n], mon = monGop(L.map(function (r) { return r.mon; })); if (L.length < 2) return;
    if (mon !== chuan(L[0].mon)) out.push({ t: 'tu', id: L[0].id, d: { mon: mon }, g: { mon: L[0].mon || '' } });
    L.slice(1).forEach(function (r) { out.push({ t: 'tu', id: r.id, x: 1, gop: 1 }); });
  });
  if (out.length) push(out.slice(0, 50));
}
var monGop = function (L) { return names(L.join(',')).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', '); };
function goiMon(t) {
  var gan = {}; D.tu.forEach(function (r) { if (Math.abs(dn(r.ngay) - dn(t)) <= 7) names(r.mon).forEach(function (x) { gan[x] = 1; }); }); (S.gy || []).forEach(function (x) { gan[x] = 1; });
  var lay = function (l) { var A = D.ma.filter(function (r) { return !l || r.loai === l; }), B = A.filter(function (r) { return !gan[r.ten]; }); A = B.length ? B : A; return A.length ? [A[Math.floor(Math.random() * A.length)].ten] : []; };
  var com = [].concat(lay('Món mặn'), lay('Canh'), lay('Rau')), to = lay('Món nước');
  return com.length && !(to.length && Math.random() < .2) ? com : to.length ? to : com.length ? com : lay('');
}
var anTab = function (k) { return '<div class="seg two" role="group" aria-label="Phần đang xem">' + [['an', 'Thực đơn'], ['ct', 'Công thức']].map(function (x) { return '<button data-ich="' + x[0] + '" class="' + (x[0] === k ? 'on' : '') + '" aria-pressed="' + (x[0] === k) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
function vAn(t) { return anTab('an') + vAnDs(t); }
function vAnDs(t) {
  var them = '<button class="btn main full" data-new="ma">Thêm món nhà hay nấu</button>';
  if (!D.ma.length) return '<div class="card pad">Ghi các món nhà mình hay nấu. Khi phân vân, app chọn ngẫu nhiên món gần đây chưa ăn, và cộng nguyên liệu vào danh sách cần mua.<button class="btn full" data-act="monMau">Thêm sẵn ' + M.monan.length + ' món thông dụng</button></div>' + them;
  var n = tuNg(t), mon = n ? names(n.mon) : [], ten = mon.length ? mon : S.gy || [], nl = [];
  ten.forEach(function (x) { var r = timTen(D.ma, x); tachTen(r && r.nl).forEach(function (y) { if (!nl.some(function (z) { return boDau(z) === boDau(y); })) nl.push(y); }); });
  var thieu = nl.filter(function (x) { var r = timTen(D.dc, x); return !r || r.xong; });
  var cach = function (x) { var r = timTen(D.ma, x); return '<div class="anm"><b>' + esc(x) + '</b>' + (r && r.cach ? '<button class="link" data-ct="' + esc(r.id) + '" aria-label="Cách nấu ' + esc(r.ten) + '">Cách nấu</button>' : '') + '</div>'; };
  var doi = '<button class="btn" data-tu="' + t + '">' + (mon.length ? 'Đổi món' : 'Tự chọn') + '</button>', them1 = mon.length && thieu.length ? '<button class="btn main" data-nl="' + esc(thieu.join(',')) + '" aria-label="Thêm ' + thieu.length + ' nguyên liệu vào cần mua">Thêm vào cần mua</button>' : '';
  var h = '<h2>Hôm nay</h2><div class="card pad anh">' + (ten.length ? (mon.length ? '' : '<span class="s">Gợi ý</span>') + ten.map(cach).join('') + (nl.length ? '<p class="s">Nguyên liệu: ' + nl.map(function (x) { return them1 && thieu.indexOf(x) < 0 ? '<span class="nlc">' + esc(x) + '&nbsp;✓</span>' : esc(x); }).join(', ') + '</p>' : '') +
    (them1 && thieu.length < nl.length ? '<p class="s"><span class="nlc">✓</span> đã có trong danh sách cần mua</p>' : mon.length && nl.length && !thieu.length ? '<p class="s">Nguyên liệu đã có trong danh sách cần mua.</p>' : '') : '<span class="s">Chưa chọn món.</span>') +
    '<div class="hai' + (mon.length && !them1 ? ' mot' : '') + '">' + (mon.length ? them1 + doi : S.gy && S.gy.length ? '<button class="btn main" data-act="monChon">Chọn món này</button><button class="btn" data-act="monGoi">Gợi ý khác</button>' : '<button class="btn main" data-act="monGoi">Gợi ý món</button>' + doi) + '</div></div>';
  h += '<h2>Những ngày tới</h2><div class="card">'; for (var i = 1; i < 7; i++) { var d = fromDn(dn(t) + i), r = tuNg(d), p = pt(d); h += '<button class="row" data-tu="' + d + '"><span class="day"><b>' + p[2] + '</b><span>' + ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(p[0], p[1] - 1, p[2]).getDay()] + '</span></span><span class="g">' + (r && r.mon ? '<span class="t">' + esc(names(r.mon).join(', ')) + '</span>' : '<span class="s">Chọn món</span>') + '</span></button>'; }
  h += '</div><h2>Món nhà hay nấu</h2>'; var K = F.ma.f[1][4].concat('');
  return h + K.map(function (l) { var A = D.ma.filter(function (r) { return l ? r.loai === l : K.indexOf(r.loai) < 0 || !r.loai; }).sort(function (a, b) { return a.ten.localeCompare(b.ten, 'vi'); }); return A.length ? '<details class="card khn2" data-anl="' + esc(l) + '"' + (S.anMo && S.anMo[l] ? ' open' : '') + '><summary>' + (l || 'Chưa xếp loại') + '<span class="s">' + A.length + ' món</span></summary>' + A.map(function (r) { return line('ma', r, r.ten, r.nl); }).join('') + '</details>' : ''; }).join('') + them;
}

/* Đổi ngày: chỉ tính trên máy, không lưu */
var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'], CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
var ccNam = function (y) { return CAN[(y + 6) % 10] + ' ' + CHI[(y + 8) % 12]; }, ccNg = function (d) { var p = pt(d), n = jd(p[2], p[1], p[0]); return CAN[(n + 9) % 10] + ' ' + CHI[(n + 1) % 12]; };
var cachNay = function (d, t) { var c = dn(d) - dn(t); return !c ? 'Hôm nay' : c > 0 ? 'Còn ' + vn(c) + ' ngày' : 'Đã qua ' + vn(-c) + ' ngày'; };
var ngOk = function (d) { return /^\d{4}-\d\d-\d\d$/.test(d || '') && d >= '1900-02-01' && d <= '2099-12-31'; }, dnThem = function (d) { return '<button class="btn full" data-dnl="' + d + '">Thêm ngày này vào lịch</button>'; };
function dnKq(k, t) {
  if (k === 'd') { if (!ngOk(S.dnD)) return '<p class="hint">Chọn ngày từ năm 1900 đến 2099.</p>'; var l = toLunar(S.dnD); return '<b class="dnk">' + l.d + ' tháng ' + l.m + (l.leap ? ' nhuận' : '') + ' âm lịch</b><p class="s">Năm ' + ccNam(l.y) + ' ' + l.y + ' · ngày ' + ccNg(S.dnD) + '<br>' + thu(S.dnD) + ' · ' + cachNay(S.dnD, t) + '</p>' + dnThem(S.dnD); }
  if (k === 'a') {
    var a = S.dnA.map(Number), ok = a.every(function (x) { return x % 1 === 0; }) && a[0] >= 1 && a[0] <= 30 && a[1] >= 1 && a[1] <= 12 && a[2] >= 1901 && a[2] <= 2098; if (!ok) return '<p class="hint">Điền ngày 1 đến 30, tháng 1 đến 12, năm từ 1901 đến 2098.</p>';
    var d = fromLunar(a[0], a[1], a[2]), q = toLunar(d), dau = dn(fromLunar(1, a[1], a[2])), dai = toLunar(fromDn(dau + 29)).d === 1 ? 29 : 30, nh = toLunar(fromDn(dau + dai)), h = '<b class="dnk">' + thu(d) + ', ' + dmy(d) + '</b><p class="s">Năm ' + ccNam(a[2]) + ' · ' + cachNay(d, t) + (q.d !== a[0] ? '<br>Tháng này chỉ có ' + dai + ' ngày, app lấy ngày cuối tháng.' : '') + '</p>';
    if (nh.leap && nh.m === a[1]) { var e = fromDn(dau + dai + a[0] - 1), z = toLunar(e); if (z.leap && z.m === a[1]) h += '<p class="s">Năm này có tháng ' + a[1] + ' nhuận: ngày ' + a[0] + ' tháng nhuận là ' + thu(e).toLowerCase() + ', ' + dmy(e) + '.</p>'; }
    return h + dnThem(d);
  }
  if (!ngOk(S.dnT) || !ngOk(S.dnE)) return '<p class="hint">Chọn hai ngày để tính.</p>';
  var x = S.dnT < S.dnE ? S.dnT : S.dnE, y = S.dnT < S.dnE ? S.dnE : S.dnT, c = dn(y) - dn(x), m = months(x, y), du = dn(y) - dn(addM(x, m));
  return '<b class="dnk">' + vn(c) + ' ngày</b><p class="s">' + [c >= 7 ? Math.floor(c / 7) + ' tuần' + (c % 7 ? ' ' + c % 7 + ' ngày' : '') : '', m ? (m >= 12 ? Math.floor(m / 12) + ' năm ' : '') + (m % 12 ? m % 12 + ' tháng ' : '') + (du ? du + ' ngày' : '') : ''].filter(Boolean).map(function (s) { return 'Bằng ' + s.trim(); }).join('<br>') + '</p>';
}
function vDoi(t) {
  if (!S.dnD) { var l = toLunar(t); S.dnD = t; S.dnA = [l.d, l.m, l.y]; S.dnT = t; S.dnE = fromLunar(1, 1, l.y + 1); }
  var o = function (id, lb, v, x) { return '<div><label for="' + id + '">' + lb + '</label><input id="' + id + '" data-dn="' + id + '" value="' + esc(v) + '" ' + x + '></div>'; }, so = 'inputmode="numeric" maxlength="4" autocomplete="off"', ng = 'type="date" min="1900-02-01" max="2099-12-31"';
  return '<h2>Dương lịch sang âm lịch</h2><div class="card pad dnc">' + o('dnD', 'Ngày dương', S.dnD, ng) + '<div id="kq_d">' + dnKq('d', t) + '</div></div>' +
    '<h2>Âm lịch sang dương lịch</h2><div class="card pad dnc"><div class="ba3">' + o('dnA0', 'Ngày âm', S.dnA[0], so) + o('dnA1', 'Tháng âm', S.dnA[1], so) + o('dnA2', 'Năm', S.dnA[2], so) + '</div><div id="kq_a">' + dnKq('a', t) + '</div></div>' +
    '<h2>Khoảng cách hai ngày</h2><div class="card pad dnc"><div class="ba2">' + o('dnT', 'Từ ngày', S.dnT, ng) + o('dnE', 'Đến ngày', S.dnE, ng) + '</div><div id="kq_k">' + dnKq('k', t) + '</div></div>';
}

/* Việc nhà định kỳ: hạn = lần gần nhất cộng chu kỳ. Bấm xong thì ghi hôm nay, còn hoàn tác được */
var vnHan = function (r) { var n = Number(r.so); return !r.gan || !n ? '' : r.dv === 'Tháng' ? addM(r.gan, n) : fromDn(dn(r.gan) + n * (r.dv === 'Tuần' ? 7 : 1)); };
var vnDong = function (r, t, nha) { var h = vnHan(r); return '<div class="viec">' + tick('vn', r, false, r.ten, nha ? ['Việc nhà định kỳ', r.ai].filter(Boolean).join(' · ') : ['Mỗi ' + r.so + ' ' + String(r.dv).toLowerCase(), r.gan ? 'lần trước ' + dmy(r.gan) : 'chưa ghi lần nào', r.ai].filter(Boolean).join(' · '), h ? conNg(h, t) : '') + '</div>'; };
var vnToi = function (t) { return D.vn.filter(function (r) { var h = vnHan(r); return h && dn(h) - dn(t) <= 7; }); };
function vViec(t) {
  var A = D.vn.slice().sort(function (a, b) { return (vnHan(a) || '0') < (vnHan(b) || '0') ? -1 : 1; }), u = S.vnX && D.vn.find(function (r) { return r.id === S.vnX.id && r.gan === t; });
  return (u ? '<div class="card pad ht"><span class="g">Đã ghi hôm nay làm xong: ' + esc(u.ten) + '</span><button class="link" data-act="vnLui">Hoàn tác</button></div>' : '') +
    (A.length ? '<div class="card">' + A.map(function (r) { return vnDong(r, t); }).join('') + '</div><p class="hint">Làm xong thì tích vào ô tròn, app tự tính lần sau. Còn 7 ngày thì việc hiện ở tab Sắp tới.</p>' : '<div class="card pad">Những việc lặp lại vài tuần, vài tháng một lần. Ghi chu kỳ theo hướng dẫn của máy hoặc thói quen nhà mình.</div>') +
    '<button class="btn main full" data-new="vn">Thêm việc nhà định kỳ</button>' + (function () { var G1 = M.viecnha.filter(function (x) { return !timTen(D.vn, x); }); return G1.length ? '<h2>Chọn nhanh</h2><div class="chips">' + G1.map(function (x) { return '<button data-vnm="' + esc(x) + '">' + ic('plus') + esc(x) + '</button>'; }).join('') + '</div>' : ''; })();
}

/* Giấy tờ, bảo hành: chỉ tên và ngày hết hạn */
var gtToi = function (t) { return D.gt.filter(function (r) { if (!r.het) return false; var c = dn(r.het) - dn(t); return c <= (r.bao === '' || r.bao === undefined ? 30 : Number(r.bao)) && (c >= 0 || r.loai !== 'Bảo hành'); }); };
var gtDong = function (r, t) { return '<button class="row mcd" data-open="gt:' + esc(r.id) + '"><span class="av hm gti">' + ic('the') + '</span><span class="g"><span class="t">' + esc(r.ten) + '</span><br><span class="s">' + esc(['Hết hạn ' + dmy(r.het), r.loai, r.ai].filter(Boolean).join(' · ')) + '</span></span>' + conNg(r.het, t) + '</button>'; };
function vGiay(t) {
  var nut = '<button class="btn main full" data-new="gt">Thêm giấy tờ, bảo hành</button><p class="hint">Chỉ ghi tên và ngày hết hạn. Đừng ghi số giấy tờ hay chụp giấy tờ vào đây.</p>', con = D.gt.filter(function (r) { return r.het >= t || r.loai !== 'Bảo hành'; }).sort(by('het')), het = D.gt.filter(function (r) { return con.indexOf(r) < 0; }).sort(by('het', true));
  if (!D.gt.length) return '<div class="card pad">Đăng kiểm, bảo hiểm xe, hộ chiếu, bằng lái, bảo hành đồ điện. Sắp hết hạn thì app nhắc ở tab Sắp tới.</div>' + nut;
  return card(con.map(function (r) { return gtDong(r, t); }), 'Không có gì đang còn hạn.') + (het.length ? '<h2>Đã hết bảo hành</h2><div class="card">' + het.map(function (r) { return line('gt', r, r.ten, 'Hết hạn ' + dmy(r.het)); }).join('') + '</div>' : '') + nut;
}

/* Ghi chú chung: một sheet, cột Phần cho biết thuộc phần nào */
var PH = {
  ghi: { luu: 'Ghi chú', ten: 'ghi chú', f: [['ten', 'Tiêu đề', 'text', 1], ['noidung', 'Nội dung', 'area']] },
  mang: { luu: 'Đồ cần mang', ten: 'đồ cần mang', ic: 'vali', mau: '#d6e4f8', f: [['nhom', 'Danh sách (ví dụ Về quê)', 'text', 1], ['ten', 'Đồ cần mang', 'text', 1], ['noidung', 'Ghi chú', 'text']], ve: function () { return vMang(); } },
  cho: { luu: 'Đồ để ở đâu', ten: 'chỗ để đồ', ic: 'hop', mau: '#fbe7b5', f: [['ten', 'Đồ gì', 'text', 1], ['gia', 'Để ở đâu', 'text', 1], ['noidung', 'Ghi chú', 'area']], ve: function () { return vDo(); } },
  qua: { luu: 'Sổ quà, tiền mừng', ten: 'quà, tiền mừng', ic: 'qua', mau: '#ffd3cc', f: [['nhom', 'Loại', 'pick', 1, ['Nhà mình nhận', 'Nhà mình tặng']], ['ten', 'Người nhận hoặc người tặng', 'text', 1], ['dip', 'Dịp (ví dụ đám cưới, đầy tháng)', 'text'], ['gia', 'Số tiền hoặc món quà', 'text', 1], ['ngay', 'Ngày', 'date'], ['noidung', 'Ghi chú', 'area']], ve: function () { return vQua(); } },
  noi: { luu: 'Kỷ niệm của con', ten: 'kỷ niệm của con', ic: 'noi', mau: '#cfe9dc', f: [['ai', 'Của ai', 'who', 1], ['ngay', 'Ngày', 'date', 1, 'past'], ['noidung', 'Con nói gì, chuyện gì', 'area', 1]], ve: function () { return vNoi(); } },
  size: { luu: 'Size quần áo, giày dép', nhan: 'Size đồ', ten: 'size', ic: 'ao', mau: '#e8dcf5', f: [['ai', 'Của ai', 'who', 1], ['ten', 'Món', 'pick', 1, ['Áo', 'Quần', 'Váy', 'Đồ bộ', 'Giày dép', 'Mũ', 'Khác']], ['gia', 'Size', 'text', 1], ['nhom', 'Mặc thế nào', 'pick', 0, ['Vừa', 'Hơi rộng', 'Sắp chật', 'Đã chật']], ['dip', 'Hãng', 'text'], ['ngay', 'Ngày ghi', 'date', 0, 'past'], ['noidung', 'Ghi chú', 'text']], ve: function () { return vSize(); } }
};
var phTen = function (k) { return PH[k].nhan || PH[k].luu; };   // tên trên màn hình; luu là giá trị trong cột Phần của Sheet, không đổi
var phMa = function (luu) { return Object.keys(PH).find(function (k) { return PH[k].luu === luu; }) || 'ghi'; };
var gnL = function (k) { return D.gn.filter(function (r) { return phMa(r.phan) === k; }); };
var gnNut = function (k, chu) { return '<button class="btn main full" data-gnm="' + k + '">' + chu + '</button>'; };
var gnTim = function (goi) { return '<input id="gnTim" class="timo" data-giu="1" autocomplete="off" placeholder="' + goi + '" aria-label="' + goi + '">'; };
var gnDong = function (r, a, b, c, dau) { return '<button class="row' + (dau ? ' mcd' : '') + '" data-tim="' + esc(boDau([r.ten, r.gia, r.dip, r.noidung, r.ai].join(' '))) + '" data-open="gn:' + esc(r.id) + '">' + (dau || '') + '<span class="g"><span class="t">' + esc(a) + '</span>' + (b ? '<br><span class="s">' + esc(b) + '</span>' : '') + '</span>' + (c ? '<span class="when">' + c + '</span>' : '') + '</button>'; };
function gnLoc() { var o = $('gnTim'); if (!o) return; var k = boDau(o.value).trim().split(/\s+/), n = 0; main.querySelectorAll('[data-tim]').forEach(function (r) { var ok = k.every(function (x) { return r.dataset.tim.indexOf(x) >= 0; }); r.hidden = !ok; if (ok) n++; }); if ($('gnKo')) $('gnKo').hidden = n > 0; }
function vGhi() {
  var A = gnL('ghi').slice().reverse();
  return '<div class="kh9 mucs" role="group" aria-label="Các phần ghi chú">' + Object.keys(PH).filter(function (k) { return PH[k].ve && GDO.indexOf(k) < 0; }).map(function (k) { return '<button data-gn="' + k + '" style="--c:' + PH[k].mau + '"><i>' + ic(PH[k].ic) + '</i>' + phTen(k) + '</button>'; }).join('') + '</div><h2>Ghi chú</h2>' +
    (A.length ? '<div class="card">' + A.map(function (r) { return '<button class="row" data-open="gn:' + esc(r.id) + '"><span class="g"><span class="t">' + esc(r.ten) + '</span>' + (r.noidung ? '<span class="s gnd">' + esc(r.noidung) + '</span>' : '') + '</span></button>'; }).join('') + '</div>' : '<div class="card pad">Ghi tự do cho cả nhà cùng xem. Đừng ghi số thẻ, số giấy tờ. Mật khẩu wifi, camera thì ghi ở Gia đình > Tài khoản chung.</div>') + gnNut('ghi', 'Thêm ghi chú');
}
var mangDs = function () { var L = Object.keys(M.mang); gnL('mang').forEach(function (r) { if (L.indexOf(r.nhom) < 0) L.push(r.nhom); }); return L; };
function vMang() {
  var L = mangDs(), ds = S.mg = L.indexOf(S.mg) >= 0 ? S.mg : L[0], A = gnL('mang').filter(function (r) { return r.nhom === ds; }), x = A.filter(function (r) { return r.xong; }).length;
  return '<div class="seg">' + L.map(function (l) { return '<button data-mg="' + esc(l) + '" class="' + (l === ds ? 'on' : '') + '" aria-pressed="' + (l === ds) + '">' + esc(l) + '</button>'; }).join('') + '</div>' + nhanh('mangTen', 'mangThem', 'Ví dụ sạc điện thoại, khăn') +
    (A.length ? '<h2>' + esc(ds) + '<span class="s">Đã xếp ' + x + '/' + A.length + '</span></h2><div class="card">' + A.map(function (r) { return tick('gn', r, !!r.xong, r.ten, r.noidung); }).join('') + '</div>' + (x ? '<button class="btn full" data-act="mangLai">Bỏ tích hết để dùng cho lần sau</button>' : '') : '<div class="card pad">Danh sách này chưa có gì.' + (M.mang[ds] ? '<button class="btn full" data-act="mangMau">Thêm sẵn ' + M.mang[ds].length + ' món thường mang</button>' : '') + '</div>') + '<button class="btn full" data-gnm="mang">Tạo danh sách mới</button>';
}
function vDo() {
  var A = gnL('cho').sort(function (a, b) { return a.ten.localeCompare(b.ten, 'vi'); });
  return (A.length ? gnTim('Tìm đồ, ví dụ kéo') + '<div class="card">' + A.map(function (r) { return gnDong(r, r.ten, [r.gia, r.noidung].filter(Boolean).join(' · ')); }).join('') + '<div class="empty" id="gnKo" hidden>Không tìm thấy.</div></div>' : '<div class="card pad">Ghi chỗ cất những món ít dùng, ví dụ đồ nghề, đồ Tết, áo mưa. Lúc cần chỉ gõ tên để tìm.</div>') + gnNut('cho', 'Ghi chỗ để đồ');
}
function vQua() {
  var A = gnL('qua').sort(by('ngay', true)), B = A.filter(function (r) { return !S.qa || r.nhom === S.qa; });
  if (!A.length) return '<div class="card pad">Ghi quà và tiền mừng nhà mình nhận hoặc tặng: cưới hỏi, đầy tháng, tân gia. Lần sau tra lại theo tên.</div>' + gnNut('qua', 'Ghi quà, tiền mừng');
  return gnTim('Tìm theo tên, dịp') + '<div class="seg two">' + [['', 'Tất cả'], ['Nhà mình nhận', 'Nhận'], ['Nhà mình tặng', 'Tặng']].map(function (x) { return '<button data-qa="' + x[0] + '" class="' + ((S.qa || '') === x[0] ? 'on' : '') + '" aria-pressed="' + ((S.qa || '') === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><div class="card">' + B.map(function (r) { return gnDong(r, r.ten, [r.nhom === 'Nhà mình nhận' ? 'Nhận' : 'Tặng', r.dip, r.noidung].filter(Boolean).join(' · '), '<b class="gia">' + esc(r.gia) + '</b>' + (r.ngay ? '<br>' + dmy(r.ngay) : '')); }).join('') + '<div class="empty" id="gnKo"' + (B.length ? ' hidden' : '') + '>Không có dòng nào.</div></div>' + gnNut('qua', 'Ghi quà, tiền mừng');
}
function vNoi() {
  var A = gnL('noi').sort(by('ngay', true));
  return (A.length ? '<div class="card">' + A.map(function (r) { var p = mem1(r.ai); return '<button class="row mcd" data-open="gn:' + esc(r.id) + '">' + av(r.ai) + '<span class="g"><span class="cau">' + esc(r.noidung) + '</span><span class="s">' + esc(r.ai) + (p && p.sinh && r.ngay >= p.sinh ? ', ' + age(p.sinh, r.ngay) : '') + ' · ' + dmy(r.ngay) + '</span></span></button>'; }).join('') + '</div>' : '<div class="card pad">Câu nói ngộ nghĩnh, lần đầu làm được việc gì đó. App ghi kèm tuổi của con lúc ấy.</div>') + gnNut('noi', 'Ghi kỷ niệm của con');
}
function vSize() {
  var A = gnL('size'), T = PH.size.f[1][4];
  return D.tv.map(function (p) { var L = A.filter(function (r) { return r.ai === p.ten; }).sort(function (a, b) { return T.indexOf(a.ten) - T.indexOf(b.ten) || (a.ngay < b.ngay ? 1 : -1); });
    return '<div class="card szc"><div class="szt">' + av(p.ten) + '<span class="g"><b>' + esc(p.ten) + '</b><span class="s">' + (p.sinh ? age(p.sinh) : '') + '</span></span><button class="link" data-gnm="size" data-ai="' + esc(p.ten) + '">Thêm size</button></div>' + L.map(function (r) { return '<button class="row" data-open="gn:' + esc(r.id) + '"><span class="g"><span class="t">' + esc(r.ten) + '</span>' + (r.dip || r.noidung || r.ngay ? '<br><span class="s">' + esc([r.dip, r.noidung, r.ngay ? 'ghi ' + dmy(r.ngay) : ''].filter(Boolean).join(' · ')) + '</span>' : '') + '</span><span class="when"><b class="gia">' + esc(r.gia) + '</b>' + (r.nhom ? '<br><span class="' + (/chật/.test(r.nhom) ? 'late' : '') + '">' + esc(r.nhom) + '</span>' : '') + '</span></button>'; }).join('') + '</div>'; }).join('');
}
function gnMo(k, ai) { if (k === 'mk') { if (mkMo()) mkForm(null); else { if (dlg.open) dlg.close(); S.gd = 'mk'; S.gdp = ''; render(); scrollTo(0, 0); } return; } var K = D.tv.filter(kid); form('gn', null, { phan: PH[k].luu, ai: ai || ((k === 'noi' || k === 'thu') && K.length === 1 ? K[0].ten : ''), ngay: k === 'thu' || k === 'qua' || k === 'noi' || k === 'size' ? today() : '' }); }
/* ---------- Ba mục của Tiện ích: Chơi gì với con (choi), Truyện và hát ru (tr), Sổ công thức (ct) ----------
   Trò chơi và truyện có sẵn nằm ở mau.js; phần nhà mình ghi thêm nằm trong bảng gn. Công thức là chính các món của bảng ma */
PH.choi = { luu: 'Trò chơi của con', ten: 'trò chơi của con', f: [['ai', 'Của ai', 'who', 1], ['ten', 'Tên trò', 'text', 1], ['nhom', 'Con thấy sao', 'pick', 0, ['Thích', 'Chưa hợp']], ['noidung', 'Cách chơi', 'area']] };
PH.tr = { luu: 'Truyện, bài hát ru', ten: 'truyện, bài hát ru', f: [['ten', 'Tên truyện, bài hát', 'text', 1], ['nhom', 'Loại', 'pick', 1, ['Hát ru', 'Đồng dao', 'Truyện', 'Khác']], ['noidung', 'Lời (tối đa 4.900 ký tự, truyện dài thì chia phần)', 'area', 1], ['gia', 'Ai hay hát, hay kể', 'text']] };
var cungTen = function (a, b) { return boDau(a).trim() === boDau(b).trim(); };

/* Chơi gì với con. Bé sinh sớm từ 3 tuần thì tính tuổi theo ngày dự sinh tới khi tròn 24 tháng */
function choiTuoi(p, t) { var som = p.dusinh && dn(p.dusinh) - dn(p.sinh) >= 21 && months(p.sinh, t) < 24; return { m: Math.max(0, months(som ? p.dusinh : p.sinh, t)), som: som }; }
var choiBe = function (t) { return D.tv.filter(function (p) { return p.sinh && p.sinh <= t && months(p.sinh, t) < 84; }); };
var choiCua = function (p) { return gnL('choi').filter(function (r) { return r.ai === p.ten; }); };
function choiDs(p, t) {   // trò hợp tuổi, bỏ trò nhà mình ghi là chưa hợp; trò tự ghi luôn có mặt
  var m = choiTuoi(p, t).m, N = choiCua(p), L = M.choi.filter(function (x) { return m >= x.tu && m < x.den; }).map(function (x) { return Object.assign({ r: N.find(function (r) { return cungTen(r.ten, x.ten); }) }, x); });
  N.forEach(function (r) { if (!M.choi.some(function (x) { return cungTen(x.ten, r.ten); })) L.push({ ten: r.ten, cach: r.noidung, giup: '', luu: '', cho: '', r: r, rieng: 1 }); });
  return L;
}
function vChoi(t) {
  var K = choiBe(t); if (!K.length) return '<div class="card pad">Mục này gợi ý trò chơi cho bé dưới 7 tuổi. Thêm con vào danh sách thành viên và ghi ngày sinh là dùng được.</div>';
  var p = K.find(function (x) { return x.ten === S.cAi; }) || K[0], T = choiTuoi(p, t), A = choiDs(p, t), hop = function (x) { return !(x.r && x.r.nhom === 'Chưa hợp'); };
  var B = A.filter(function (x) { return hop(x) && (!S.cCho || !x.cho || x.cho === S.cCho); }), o = B.find(function (x) { return x.ten === S.cTen; }) || B[(dn(t) % B.length + B.length) % B.length], thich = o && o.r && o.r.nhom === 'Thích';
  var nut = function (k, v, on, chu) { return '<button data-' + k + '="' + esc(v) + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + esc(chu) + '</button>'; };
  var dong = function (x) { return '<button class="row" data-cten="' + esc(x.ten) + '"><span class="g"><span class="t">' + esc(x.ten) + '</span>' + (x.giup || x.rieng ? '<br><span class="s">' + esc(x.rieng ? 'Nhà mình thêm' : x.giup) + '</span>' : '') + '</span>' + (x.r && x.r.nhom ? '<span class="when">' + esc(x.r.nhom === 'Thích' ? 'Con thích' : x.r.nhom) + '</span>' : '') + '</button>'; };
  return (K.length > 1 ? '<div class="seg two">' + K.map(function (x) { return nut('cai', x.ten, x === p, x.ten + ' · ' + age(x.sinh)); }).join('') + '</div>' : '') +
    '<div class="seg two">' + [['', 'Tất cả'], ['Trong nhà', 'Trong nhà'], ['Ngoài trời', 'Ngoài trời']].map(function (x) { return nut('ccho', x[0], (S.cCho || '') === x[0], x[1]); }).join('') + '</div>' +
    (o ? '<div class="card pad choi" id="choiThe"><span class="s">' + esc(o.rieng ? 'Nhà mình thêm' : o.cho) + '</span><b>' + esc(o.ten) + '</b>' + (o.cach ? '<p class="gnd">' + esc(o.cach) + '</p>' : '') + (o.giup ? '<p class="s">Giúp con: ' + esc(o.giup.charAt(0).toLowerCase() + o.giup.slice(1)) + '</p>' : '') + (o.luu ? '<p class="cluu">' + ic('canh') + '<span>' + esc(o.luu) + '</span></p>' : '') +
      '<div class="hai"><button class="btn main" data-act="choiKhac"' + (B.length < 2 ? ' disabled' : '') + '>Trò khác</button><button class="btn' + (thich ? ' chon' : '') + '" data-cdanh="Thích" aria-pressed="' + !!thich + '">' + ic('heart') + (thich ? 'Con thích' : 'Đánh dấu thích') + '</button></div><div class="cphu">' + (o.r ? '<button class="link" data-open="gn:' + esc(o.r.id) + '">Sửa ghi chú</button>' : '') + '<button class="link" data-cdanh="Chưa hợp">Chưa hợp với con</button></div></div>'
      : '<div class="card pad">' + (S.cCho === 'Ngoài trời' ? 'Chưa có trò ngoài trời cho tuổi này. Bấm “Tất cả” để xem trò khác.' : 'Không còn trò nào hợp. Mở phần “Chưa hợp” ở dưới để lấy lại.') + '</div>') +
    '<h2>Trò hợp tuổi này<span class="s">' + T.m + ' tháng' + (T.som ? ', tính theo ngày dự sinh' : '') + '</span></h2>' + card(B.filter(function (x) { return x !== o; }).sort(function (a, b) { return (b.r ? 1 : 0) - (a.r ? 1 : 0); }).map(dong), 'Không còn trò nào khác.') +
    '<button class="btn full" data-gnm="choi" data-ai="' + esc(p.ten) + '">Thêm trò nhà mình hay chơi</button>' +
    (A.some(function (x) { return !hop(x); }) ? '<h2>Chưa hợp</h2><div class="card">' + A.filter(function (x) { return !hop(x); }).map(function (x) { return '<div class="row"><span class="g t">' + esc(x.ten) + '</span><button class="link" data-clai="' + esc(x.r.id) + '">Gợi ý lại</button></div>'; }).join('') + '</div>' : '') +
    '<p class="hint">Khoảng tuổi là ước lượng, mỗi bé một khác. Các trò được soạn lại từ gợi ý của <a href="https://www.cdc.gov/act-early/milestones/index.html" target="_blank" rel="noopener">CDC Hoa Kỳ</a> và trò dân gian. Luôn có người lớn ở cạnh khi bé chơi.</p>';
}
function choiDanh(v) {   // bấm lại lần nữa thì bỏ dấu
  var t = today(), K = choiBe(t), p = K.find(function (x) { return x.ten === S.cAi; }) || K[0], ten = document.querySelector('#choiThe b').textContent, r = choiCua(p).find(function (x) { return cungTen(x.ten, ten); });
  if (v !== 'Chưa hợp') S.cTen = ten; else S.cTen = '';
  push([r ? { t: 'gn', id: r.id, d: { nhom: r.nhom === v ? '' : v } } : { t: 'gn', id: rid(), n: 1, d: { phan: PH.choi.luu, ai: p.ten, ten: ten, nhom: v, noidung: '' } }]);
}

/* Truyện, hát ru. Bản nhà mình trùng tên thì thay bản có sẵn. S.tr = id dòng gn, hoặc "san:số" */
var CO = ['nho', 'vua', 'to'], coChu = function () { var c = ls.get('cochu'); return CO.indexOf(c) >= 0 ? c : 'vua'; };
var trDs = function () { var N = gnL('tr'); return N.map(function (r) { return { k: r.id, nhom: r.nhom, ten: r.ten, loi: r.noidung, r: r }; }).concat(M.truyen.map(function (x, i) { return { k: 'san:' + i, nhom: x.nhom, ten: x.ten, loi: x.loi }; }).filter(function (x) { return !N.some(function (r) { return cungTen(r.ten, x.ten); }); })); };
function vTr() {
  var A = trDs(), x = S.tr && (A.find(function (y) { return y.k === S.tr; }) || (/^san:/.test(S.tr) && A.find(function (y) { return y.r && cungTen(y.ten, M.truyen[S.tr.slice(4)].ten); }))), K = PH.tr.f[1][4];
  if (x) return '<h2 class="bten">' + esc(x.ten) + '</h2><div class="seg two" role="group" aria-label="Cỡ chữ">' + [['nho', 'Chữ vừa'], ['vua', 'Chữ lớn'], ['to', 'Chữ rất lớn']].map(function (c) { return '<button data-cochu="' + c[0] + '" class="' + (coChu() === c[0] ? 'on' : '') + '" aria-pressed="' + (coChu() === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>' +
    '<div class="card pad doc ' + coChu() + (x.nhom === 'Truyện' ? '' : ' tho') + '">' + (x.nhom === 'Truyện' ? esc(x.loi) : String(x.loi || '').split('\n').map(function (l) { return '<span>' + (esc(l) || '&nbsp;') + '</span>'; }).join('')) + '</div>' + (x.r ? (x.r.gia ? '<p class="hint">Hay hát, hay kể: ' + esc(x.r.gia) + '</p>' : '') + '<button class="btn full" data-open="gn:' + esc(x.r.id) + '">Sửa</button>' :
      '<button class="btn full" data-trchep="' + x.k + '">Sửa theo lời nhà mình</button><p class="hint">' + (x.nhom === 'Truyện' ? 'Kể lại ngắn gọn từ truyện dân gian, ngụ ngôn.' : 'Lời dân gian, mỗi vùng hát một khác.') + '</p>');
  return gnTim('Tìm theo tên hoặc lời') + '<div class="seg">' + [''].concat(K.filter(function (l) { return A.some(function (y) { return y.nhom === l; }); })).map(function (l) { return '<button data-trl="' + l + '" class="' + ((S.trL || '') === l ? 'on' : '') + '" aria-pressed="' + ((S.trL || '') === l) + '">' + (l || 'Tất cả') + '</button>'; }).join('') + '</div>' +
    '<div class="card">' + A.filter(function (y) { return !S.trL || y.nhom === S.trL; }).map(function (y) { return '<button class="row" data-tr="' + esc(y.k) + '" data-tim="' + esc(boDau(y.ten + ' ' + y.loi)) + '"><span class="g"><span class="t">' + esc(y.ten) + '</span><br><span class="s">' + esc([y.nhom, y.r ? 'Nhà mình ghi' : '', y.r && y.r.gia].filter(Boolean).join(' · ')) + '</span></span>' + ic('right') + '</button>'; }).join('') + '<div class="empty" id="gnKo" hidden>Không tìm thấy.</div></div>' + gnNut('tr', 'Thêm truyện, bài hát');
}

/* Sổ công thức: món trong bảng ma có ghi cách nấu. S.ct = id món */
var dongChu = function (s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
var mon1 = function (id) { return D.ma.find(function (r) { return r.id === id; }); };
function vCt() {
  var r = S.ct && mon1(S.ct); if (r) return vCtMon(r);
  var ten = function (a, b) { return a.ten.localeCompare(b.ten, 'vi'); }, A = D.ma.filter(function (x) { return x.cach; }).sort(ten), B = D.ma.filter(function (x) { return !x.cach; }).sort(ten);
  return anTab('ct') + (A.length ? gnTim('Tìm món, nguyên liệu, người dạy') + '<div class="card">' + A.map(function (x) { return '<button class="row" data-ct="' + esc(x.id) + '" data-tim="' + esc(boDau([x.ten, x.loai, x.nl, x.cua].join(' '))) + '"><span class="g"><span class="t">' + esc(x.ten) + '</span><br><span class="s">' + esc([x.loai, x.cua ? 'Học từ ' + x.cua : ''].filter(Boolean).join(' · ')) + '</span></span>' + ic('right') + '</button>'; }).join('') + '<div class="empty" id="gnKo" hidden>Không tìm thấy.</div></div>'
    : '<div class="card pad">Ghi lại cách nấu món ông bà, ba mẹ hay làm. Món ở đây dùng chung với phần Thực đơn, nên không phải nhập hai lần.</div>') +
    '<button class="btn main full" data-new="ma">Thêm công thức</button>' +
    (B.length ? '<h2>Chưa ghi cách nấu</h2><div class="chips">' + B.map(function (x) { return '<button data-open="ma:' + esc(x.id) + '">' + ic('plus') + esc(x.ten) + '</button>'; }).join('') + '</div>' : '');
}
function vCtMon(r) {
  var nl = tachTen(r.nl), thieu = nl.filter(function (x) { var y = timTen(D.dc, x); return !y || y.xong; }), L = dongChu(r.luong), C1 = dongChu(r.cach).map(function (x) { return x.replace(/^(?:bước\s*)?\d{1,2}\s*[.):]\s+/i, ''); });
  return '<h2 class="bten">' + esc(r.ten) + '</h2><p class="hint cts">' + esc([r.loai, r.cua ? 'Học từ ' + r.cua : ''].filter(Boolean).join(' · ')) + '</p>' +
    '<h2>Nguyên liệu</h2><div class="card pad ctn">' + (L.length ? '<ul>' + L.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : nl.length ? '<ul>' + nl.map(function (x) { return '<li>' + esc(hoa(x)) + '</li>'; }).join('') + '</ul>' : '<span class="s">Chưa ghi.</span>') +
    (nl.length ? thieu.length ? '<button class="btn full" data-nl="' + esc(thieu.join(',')) + '">Thêm ' + thieu.length + ' nguyên liệu vào cần mua</button>' : '<p class="hint">Nguyên liệu đã có trong danh sách cần mua.</p>' : '') + '</div>' +
    '<h2>Cách nấu</h2>' + (C1.length ? '<ol class="card pad ctb">' + C1.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '<div class="card pad"><span class="s">Chưa ghi.</span></div>') +
    (r.ghichu ? '<h2>Ghi chú, lời dặn</h2><div class="card pad gnd ctg">' + esc(r.ghichu) + '</div>' : '') + '<button class="btn full" data-open="ma:' + esc(r.id) + '">Sửa công thức</button>';
}
/* Đang đọc truyện, nấu ăn hoặc chơi cờ thì giữ màn hình sáng, nếu trình duyệt có hỗ trợ. 15 phút không chạm thì thôi, chạm lại thì giữ tiếp */
var khoaSang = null, xinSang = false;
function giuSang() {
  var can = S.tab === 'ich' && ((S.ich === 'tr' && !!S.tr) || (S.ich === 'ct' && !!S.ct) || (S.ich === 'logic' && (!!S.lgk || (S.lg === 'rubik' && !!S.rb))) || S.ich === 'bt') && document.visibilityState === 'visible' && Date.now() - lanCham < 9e5;
  if (!can) { if (khoaSang) { khoaSang.release().catch(function () {}); khoaSang = null; } return; }
  if (khoaSang || xinSang || !navigator.wakeLock) return; xinSang = true;
  navigator.wakeLock.request('screen').then(function (k) { xinSang = false; khoaSang = k; k.addEventListener('release', function () { if (khoaSang === k) khoaSang = null; }); giuSang(); }).catch(function () { xinSang = false; });
}
document.addEventListener('visibilitychange', giuSang); setInterval(giuSang, 30000);

/* ---------- Trò chơi logic: luật và máy chơi ở logic.js, bài dạy ở noi-dung.js. Mọi nút đi qua data-lg="lệnh:giá trị" ----------
   S.lg = trò đang mở, S.lgt = phần đang xem (choi, day, luat), S.lgn = 1 khi xem bài cho người lớn, S.lgk = đang chơi gì (van, san, bai) hoặc trống.
   Ván đang dở chỉ lưu trên máy này (khóa lg_<trò>), không lên Google Sheet. Mục chung cho cả nhà, không chia theo từng người */
var LO = window.LOGIC, LD = window.DAYLOGIC, LGV = {}, lgHen = 0, lgCho = '';   // LGV: ván của từng trò; lgCho: máy đang nghĩ cho ván nào
var MUCMAY = ['Mới học', 'Dễ', 'Vừa', 'Khó'];
var lgTuoi = function (m) { return m % 12 === 0 ? m / 12 + ' tuổi' : m % 12 === 6 ? Math.floor(m / 12) + ' tuổi rưỡi' : Math.floor(m / 12) + ' tuổi ' + m % 12 + ' tháng'; };
var lgBuoc = function (g) { return S.lgn ? LD[g].lon : LD[g].buoc; };
var lgNut = function (lenh, chu, cls, khoa) { return '<button class="btn ' + (cls || '') + '" data-lg="' + esc(lenh) + '"' + (khoa ? ' disabled' : '') + '>' + chu + '</button>'; };
var lgSeg = function (ten, lenh, L, v) { return '<div class="lb">' + ten + '</div><div class="seg two" role="group" aria-label="' + ten + '">' + L.map(function (x) { return '<button data-lg="' + lenh + ':' + x[0] + '" class="' + (String(x[0]) === String(v) ? 'on' : '') + '" aria-pressed="' + (String(x[0]) === String(v)) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
var lgLuu = function (g) { ls.set('lg_' + g, JSON.stringify(LGV[g])); };
var lgVan = function (g) {   // đọc ván đã lưu; dữ liệu hỏng hoặc khác bản thì bỏ, không để đứng màn hình
  if (LGV[g] === undefined) { LGV[g] = ls.json('lg_' + g, null); if (LGV[g]) try { lgVanVe(g, 1); lgMoTa(g, LGV[g]); } catch (e) { LGV[g] = null; ls.set('lg_' + g, 'null'); } } return LGV[g];
};
var LGCD = { cap: { cap: 1, kieu: 'mot', muc: 0 }, quy: { cap: 1, tu: 1 }, thap: { n: 3 }, caro: { n: 3, kieu: 'may', muc: 0, ben: 1, hai: 0 }, sudo: { n: 4, cap: 1, hinh: 1 }, oaq: { kieu: 'may', muc: 0, ben: 1, non: 0 }, ma: { cap: 1, kieu: 'mot', muc: 0 }, vua: { the: 'du', kieu: 'may', muc: 0, ben: 1 }, tuong: { the: 'du', kieu: 'may', muc: 0, ben: 1 } };
var lgCd = function (g, o) { var c = Object.assign({}, LGCD[g], ls.json('lgcd_' + g, {})); if (o) { Object.assign(c, o); ls.set('lgcd_' + g, JSON.stringify(c)); } return c; };   // o: đổi cài đặt và nhớ lại cho lần sau
var LGLUOT = { caro: 1, oaq: 1, vua: 1, tuong: 1 }, LGMOT = { quy: 1, thap: 1, sudo: 1 };   // LGLUOT: trò luôn có hai bên, chọn được bên đi trước. LGMOT: trò một người
var lgAi = function (v, t) { return v.kieu === 'may' ? (t === (v.ben || 1) ? 'Mình' : 'Máy') : t > 0 ? 'Người 1' : 'Người 2'; };
var lgKy = function (k, x) { var K = ls.json('lgky', {}); if (x !== undefined) { K[k] = x; ls.set('lgky', JSON.stringify(K)); } return K[k]; };   // kỷ lục, chỉ trên máy này
function lgXong(g, v, thang, it) {   // ghi kỷ lục một lần cho mỗi ván. it = [khóa, số] càng nhỏ càng tốt
  if (v.ghi) return; v.ghi = 1; if (v.kieu === 'may' && thang === (v.ben || 1)) lgKy(g + '.' + v.muc, (lgKy(g + '.' + v.muc) || 0) + 1);
  if (it) { var c = lgKy(it[0]); if (c === undefined || it[1] < c) { lgKy(it[0], it[1]); v.ky = c === undefined ? 0 : 1; } }
}
function lgKyVe(g, c) {
  var L = [], x; if (c.kieu === 'may') { MUCMAY.forEach(function (t, i) { if (x = lgKy(g + '.' + i)) L.push(t + ' ' + x + ' ván'); }); return L.length ? '<p class="hint">Đã thắng máy trên điện thoại này: ' + L.join(', ') + '.</p>' : ''; }
  if (g !== 'quy' && g !== 'sudo' && c.kieu !== 'hai' && (x = lgKy(g + '.k' + (g === 'thap' ? c.n : c.cap)))) return '<p class="hint">Tốt nhất trên điện thoại này: ' + x + (g === 'cap' ? ' lượt lật.' : g === 'thap' ? ' nước, ít nhất có thể là ' + (Math.pow(2, c.n) - 1) + '.' : ' lần đoán.') + '</p>'; return '';
}
function lgKqThi(g, v, thang, ly) {   // kết quả của các trò thi điểm hoặc thi nhanh
  var ta = thang === 1; return '<div class="card pad lgkq ' + (thang && (v.kieu === 'hai' || ta) ? 'vui' : '') + '" role="status"><b>' + (!thang ? 'Hai bên hòa nhau' : v.kieu === 'may' ? (ta ? '🎉 Mình thắng rồi!' : 'Máy thắng ván này') : '🎉 ' + lgAi(v, thang) + ' thắng!') + '</b><p class="s">' + ly + '</p>' + lgNut('moi', 'Ván mới', 'main full') + '</div>';
}
var lgDo = function (g, v) { return !!v && !v.xong && (g === 'sudo' ? v.b.some(function (x, i) { return x !== v.de[i]; }) : g === 'cap' ? v.luot > 0 : g === 'quy' ? v.cau > 1 && v.cau <= 5 : g === 'thap' ? v.nuoc.length > 0 : g === 'ma' ? v.lan.length > 0 : v.nuoc.length > 0); };

/* Trang đầu */
function vLogic(t) {
  if (S.lg === 'rubik') return RB.man();
  if (S.lg) return S.lgk ? '<div class="lgv" id="lgv">' + { van: lgVanVe, san: lgSanVe, bai: lgBaiVe }[S.lgk](S.lg) + '</div>' : lgTrang(S.lg, t);
  var G = Object.keys(LD);
  return '<div class="kh9 mucs" role="group" aria-label="Các trò chơi"><button data-lg="mo:rubik" style="--c:' + RBM.mau + '"><i>' + ic(RBM.ic) + '</i>Rubik<span class="s">Từ 8 tuổi</span></button>' + G.map(function (g) { var x = LD[g]; return '<button data-lg="mo:' + g + '" style="--c:' + x.mau + '"><i>' + ic(x.ic) + '</i>' + x.ten + '<span class="s">Từ ' + lgTuoi(x.buoc[0].tu) + '</span></button>'; }).join('') + '</div>' +
    '<p class="cluu">' + ic('canh') + '<span>' + window.DAYLOGIC_NHAC.chu + ' <a href="' + window.DAYLOGIC_NHAC.link[1] + '" target="_blank" rel="noopener">' + window.DAYLOGIC_NHAC.link[0] + '</a></span></p><p class="hint">Cả nhà chơi chung. Tuổi ghi dưới mỗi trò là tuổi bé có thể bắt đầu làm quen, chỉ là ước lượng. Căn cứ ghi ở cuối phần Học chơi của từng trò, riêng Rubik ghi ở màn chọn khối.</p>';
}
function lgTrang(g, t) {
  var tab = S.lgt || 'choi';
  return '<div class="seg two">' + [['choi', 'Chơi'], ['day', 'Học chơi'], ['luat', 'Luật chơi']].map(function (x) { return '<button data-lg="phan:' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '" aria-pressed="' + (tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' + (tab === 'day' ? lgDay(g) : tab === 'luat' ? lgLuat(g) : lgChon(g));
}
function lgDay(g) {
  var x = LD[g], lon = !!S.lgn, mo = S.lgb === undefined || S.lgb === '' ? 0 : S.lgb;
  return '<div class="seg two" role="group" aria-label="Bài cho ai">' + [[0, 'Dạy bé'], [1, 'Người lớn mới học']].map(function (k) { return '<button data-lg="cho:' + k[0] + '" class="' + (lon === !!k[0] ? 'on' : '') + '" aria-pressed="' + (lon === !!k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div>' +
    lgBuoc(g).map(function (b, i) {
      var on = mo === i;
      return '<div class="card lgb' + (on ? ' mo' : '') + '" id="lgb' + i + '"><button class="row" data-lg="mobuoc:' + i + '" aria-expanded="' + on + '"><span class="lgso">' + (i + 1) + '</span><span class="g"><span class="t">' + b.ten + '</span><br><span class="s">' + (lon ? b.muc : 'Khoảng từ ' + lgTuoi(b.tu)) + '</span></span></button>' +
        (on ? '<div class="lgn">' + (lon ? '' : '<p><b>' + b.muc + '</b></p>') + '<ol>' + b.lam.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol><p class="cluu">' + ic('dau') + '<span>' + (lon ? 'Mục tiêu: ' : 'Sang bước sau khi: ') + b.xong.charAt(0).toLowerCase() + b.xong.slice(1) + '</span></p>' +
          lgNut('thu:' + i, b.thu.k === 'di' ? 'Xem cách đi từng quân' : b.thu.k === 'san' ? 'Mở trò săn sao' : b.thu.k === 'bai' ? 'Mở các bài chiếu hết' : 'Chơi thử bước này', 'main full') + '</div>' : '') + '</div>';
    }).join('') + (lon ? '' : '<h2>Căn cứ về tuổi</h2><p class="lgp">' + x.nguon + (x.link ? '<br>' + x.link.map(function (l) { return '<a href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + '</a>'; }).join(' · ') : '') + '</p>');
}
function lgLuat(g) {
  var h = '', Q = window.DAYLOGIC_QUAN[g];
  if (Q) {
    var i = S.lgq || 0, q = Q[i], can = {}, dich = {}, b = new Int8Array(g === 'vua' ? 64 : 90); q[3].forEach(function (o) { dich[o] = 1; b[o] = -1; }); q[4].forEach(function (o) { can[o] = 1; b[o] = 1; }); b[q[2]] = q[0];
    h = '<div class="chips lgq" role="group" aria-label="Chọn quân">' + Q.map(function (x, k) { return '<button data-lg="quan:' + k + '" class="' + (k === i ? 'on' : '') + '" aria-pressed="' + (k === i) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      lgBan(g, b, { di: LO.sanDi(g === 'vua' ? 'v' : 't', q[0], q[2], dich, can), chon: q[2], tinh: 1 }) + '<div class="card pad"><b>' + q[1] + '</b><p class="lgp">' + q[5] + '</p><p class="s">Chấm tròn là chỗ đi được, vòng tròn là quân ăn được.</p></div>';
  }
  return h + LD[g].luat.map(function (x) { return '<h2>' + x[0] + '</h2><div class="card pad lgl"><ul>' + x[1].map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul></div>'; }).join('');
}

/* Chọn ván */
var LGTHE = { vua: { du: ['Đủ quân', LO.DAU.v], dua: ['Đua tốt', '8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1'], tot: ['Vua và Tốt', '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1'], xe: ['Vua, Xe và Tốt', 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1'], chap: ['Chấp Hậu', 0, 5] },
  tuong: { du: ['Đủ quân', LO.DAU.t], it: ['Tướng, Xe và Tốt', 'r3k3r/9/9/p1p1p1p1p/9/9/P1P1P1P1P/9/9/R3K3R w - - 0 1'], chma: ['Chấp hai Mã', 0, 2, 2], chxe: ['Chấp một Xe', 0, 4, 1] } };
function lgChon(g) {
  var c = lgCd(g), v = lgVan(g), do_ = lgDo(g, v), co = g === 'vua' || g === 'tuong', h = '';
  if (do_) h += '<div class="card pad"><b>Có ván đang chơi dở</b><p class="s">' + lgMoTa(g, v) + '</p>' + lgNut('tiep', 'Chơi tiếp', 'main full') + '</div>';
  h += '<div class="card pad lgc"><b>' + (do_ ? 'Ván mới, thay ván đang dở' : 'Ván mới') + '</b>';
  if (g === 'cap') h += lgSeg('Số cặp', 'cd:cap', [[1, '3 cặp'], [2, '6 cặp'], [3, '10 cặp']], c.cap);
  if (g === 'quy') h += lgSeg('Mức', 'cd:cap', [1, 2, 3, 4, 5].map(function (x) { return [x, x]; }), c.cap) + '<p class="hint">' + QUYM[c.cap - 1] + '</p>' + lgSeg('Tự đổi mức theo con', 'cd:tu', [[1, 'Có'], [0, 'Không']], c.tu) + (c.tu ? '<p class="hint">Đúng ngay 4 câu liền thì lên mức, 2 câu liền phải chọn lại thì xuống mức. Mức 5 chỉ mở khi ba mẹ tự chọn.</p>' : '');
  if (g === 'sudo') h += lgSeg('Cỡ bàn', 'cd:n', [[4, '4 × 4'], [6, '6 × 6'], [9, '9 × 9']], c.n) + (c.n < 9 ? lgSeg('Điền bằng', 'cd:hinh', [[1, 'Hình'], [0, 'Số']], c.hinh) : '') + lgSeg('Mức', 'cd:cap', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']], c.cap);
  if (g === 'caro') h += lgSeg('Cỡ bàn', 'cd:n', [[3, '3 × 3'], [6, '6 × 6'], [10, '10 × 10'], [15, '15 × 15']], c.n) + '<p class="hint">' + (c.n === 3 ? 'Ba' : c.n === 6 ? 'Bốn' : 'Năm') + ' quân thẳng hàng là thắng.' + (c.n === 15 ? ' Ô nhỏ nên bấm hai lần vào cùng một ô để đặt quân.' : '') + '</p>' + (c.n > 6 ? lgSeg('Bị chặn hai đầu', 'cd:hai', [[0, 'Vẫn thắng'], [1, 'Chưa thắng']], c.hai) : '');
  if (co) h += '<div class="lb">Bàn cờ</div><div class="chips" role="group" aria-label="Bàn cờ">' + Object.keys(LGTHE[g]).map(function (k) { return '<button data-lg="cd:the:' + k + '" class="' + (c.the === k ? 'on' : '') + '" aria-pressed="' + (c.the === k) + '">' + LGTHE[g][k][0] + '</button>'; }).join('') + '</div>' + (LGTHE[g][c.the][2] ? '<p class="hint">' + (c.kieu === 'may' ? 'Máy' : 'Bên đi sau') + ' ' + LGTHE[g][c.the][0].toLowerCase() + ', để ván cân sức hơn.</p>' : c.the === 'dua' ? '<p class="hint">Ai đưa được một Tốt tới hàng cuối trước thì thắng.</p>' : '');
  if (g === 'thap') h += lgSeg('Số đĩa', 'cd:n', [2, 3, 4, 5, 6, 7].map(function (x) { return [x, x]; }), c.n) + '<p class="hint">Ít nhất ' + (Math.pow(2, c.n) - 1) + ' nước là xong.</p>';
  if (g === 'ma') h += lgSeg('Mức', 'cd:cap', [[1, 'Làm quen'], [2, 'Dễ'], [3, 'Vừa'], [4, 'Khó']], c.cap) + '<p class="hint">' + MAC[c.cap - 1].ta + '</p>';
  if (g === 'oaq') h += lgSeg('Quan còn dưới 5 dân (quan non)', 'cd:non', [[0, 'Chưa được ăn'], [1, 'Được ăn']], c.non);
  if (g === 'cap' || g === 'ma') h += lgSeg('Chơi với', 'cd:kieu', [['mot', 'Một mình'], ['may', 'Máy'], ['hai', 'Hai người']], c.kieu) + (c.kieu === 'mot' ? '' : '<p class="hint">' + { cap: 'Lần lượt lật hai thẻ. Đúng thì được giữ và lật tiếp.', ma: c.kieu === 'may' ? 'Cùng đoán một mã, lần lượt mỗi bên một lần. Ai ra trước thì thắng.' : 'Một người đặt mã, đưa máy cho người kia đoán. Sau đó đổi vai.' }[g] + '</p>') + (c.kieu === 'may' ? lgSeg('Mức của máy', 'cd:muc', MUCMAY.map(function (x, i) { return [i, x]; }), c.muc) : '');
  if (LGLUOT[g]) h += lgSeg('Chơi với', 'cd:kieu', [['may', 'Máy'], ['hai', 'Hai người']], c.kieu) + (c.kieu === 'may' ? lgSeg('Mức của máy', 'cd:muc', MUCMAY.map(function (x, i) { return [i, x]; }), c.muc) + lgSeg(g === 'oaq' ? 'Ai đi trước' : 'Mình cầm', 'cd:ben', g === 'oaq' ? [[1, 'Mình'], [-1, 'Máy']] : g === 'caro' ? [[1, 'X, đi trước'], [-1, 'O, đi sau']] : g === 'vua' ? [[1, 'Trắng, đi trước'], [-1, 'Đen, đi sau']] : [[1, 'Đỏ, đi trước'], [-1, 'Đen, đi sau']], c.ben) : '');
  h += lgNut('moi', 'Bắt đầu', 'main full') + lgKyVe(g, c) + '</div>';
  if (co) { var B = window.DAYLOGIC_BAI[g], X = ls.json('lgbai_' + g, []); h += '<h2>Tập từng phần</h2><div class="card"><button class="row" data-lg="san"><span class="g"><span class="t">Đi săn sao</span><br><span class="s">Học cách đi của từng quân</span></span>' + ic('right') + '</button><button class="row" data-lg="bai"><span class="g"><span class="t">Chiếu hết trong một nước</span><br><span class="s">Đã giải ' + X.length + '/' + B.length + ' bài</span></span>' + ic('right') + '</button></div>'; }
  if (g === 'tuong') h += lgSeg('Chữ trên quân', 'chu', [['hai', 'Hán và Việt'], ['viet', 'Chữ Việt'], ['han', 'Chữ Hán']], lgChu());
  return h;
}
function lgMoTa(g, v) {
  var voi = v.kieu === 'may' ? 'với máy mức ' + MUCMAY[v.muc] : v.kieu === 'hai' ? 'hai người' : 'một mình', muc = ['dễ', 'vừa', 'khó'];
  if (g === 'cap') return v.b.length / 2 + ' cặp, ' + voi + ', đã lật ' + v.luot + ' lượt';
  if (g === 'quy') return 'Mức ' + v.cap + ', câu ' + v.cau + '/5';
  if (g === 'thap') return v.n + ' đĩa, đã đi ' + v.nuoc.length + ' nước';
  if (g === 'ma') return 'Mức ' + ['làm quen'].concat(muc)[v.cap - 1] + ', ' + voi + ', đã đoán ' + v.lan.length + ' lần';
  if (g === 'sudo') return v.n + ' × ' + v.n + ', mức ' + muc[v.cap - 1] + ', còn ' + v.b.filter(function (x) { return !x; }).length + ' ô trống';
  return (g === 'oaq' ? '' : (g === 'caro' ? 'Bàn ' + v.n + ' × ' + v.n : LGTHE[g][v.the][0]) + ', ') + voi + ', đã đi ' + v.nuoc.length + ' ' + (g === 'oaq' ? 'lượt' : 'nước');
}

/* ---------- Bàn cờ ---------- */
var QUANV = [null,
  '<path d="M22.500 6.500a6 6 0 0 1 4 10.400l2.300 2.600q.700 1.500-1 1.500h-1.300c.200 5 2 8.500 5.500 11.500H13c3.500-3 5.300-6.500 5.500-11.500h-1.300q-1.700 0-1-1.500l2.300-2.600a6 6 0 0 1 4-10.400z"/><path d="M11 33.500h23q1.500 0 1.500 1.500v3.500h-26V35q0-1.500 1.500-1.500z"/>',
  '<path d="M12.500 32.500c-.500-6 3-9 6.500-12.500-2 .300-3.500 1.800-5 2-1.500 1.500-3.300 2-4.500.500-1.300-1.600-.500-3 .300-4.500 1.700-3 2.700-6.500 6.200-8.500l.500-4.500 4 3.200C29 9 34 17 33 32.500z"/><path class="ve" d="M17.500 13.300h.01M10.800 20.300h.01M24.500 11.500c4 3.500 5.300 9 5.300 15.500"/><path d="M11 33.500h23q1.500 0 1.500 1.500v3.500h-26V35q0-1.500 1.500-1.500z"/>',
  '<circle cx="22.500" cy="7" r="2.700"/><path d="M22.500 9.700c6 4 8.500 9 6.500 13.300-.600 1.300-1.500 2-2.500 2.500l1.500 7H17l1.500-7c-1-.500-1.900-1.200-2.500-2.500-2-4.300.500-9.300 6.500-13.300z"/><path class="ve" d="M22.500 14v7M19.300 17.300h6.400"/><path d="M11 33.500h23q1.500 0 1.500 1.500v3.500h-26V35q0-1.500 1.500-1.500z"/>',
  '<path d="M12 7.500h5v3.500h3V7.500h5v3.500h3V7.500h5V14q0 1.500-1.300 2.200L29.500 18l1.300 14.500H14.200L15.500 18l-2.200-1.800Q12 15.500 12 14z"/><path class="ve" d="M16 18h13"/><path d="M11 33.500h23q1.500 0 1.500 1.500v3.500h-26V35q0-1.500 1.500-1.500z"/>',
  '<path d="M13.500 32.500L9 14.500l7 8 1.500-12 5 11 5-11 1.500 12 7-8-4.500 18z"/><circle cx="8.700" cy="12.500" r="2.300"/><circle cx="17" cy="8.500" r="2.300"/><circle cx="28" cy="8.500" r="2.300"/><circle cx="36.300" cy="12.500" r="2.300"/><path class="ve" d="M14.500 28.500h16"/><path d="M11 33.500h23q1.500 0 1.500 1.500v3.500h-26V35q0-1.500 1.500-1.500z"/>',
  '<path d="M21 3.500h3V6h2.500v3H24v3.500h-3V9h-2.500V6H21z"/><path d="M22.500 12.500c3 0 4 2.500 3.500 5 3-3 9.500-2.500 10 2.500.400 5-4 8-5.500 12.500h-16C13 28 8.600 25 9 20c.500-5 7-5.500 10-2.500-.500-2.500.500-5 3.500-5z"/><path class="ve" d="M22.500 19v9M15 28.500h15"/><path d="M11 33.500h23q1.500 0 1.500 1.500v3.500h-26V35q0-1.500 1.500-1.500z"/>'];
var TENV = ['', 'Tốt', 'Mã', 'Tượng', 'Xe', 'Hậu', 'Vua'], TENT = ['', 'Tốt', 'Mã', 'Tượng', 'Xe', 'Pháo', 'Tướng', 'Sĩ'], HAN = { '1': ['', '兵', '馬', '相', '車', '炮', '帥', '仕'], '-1': ['', '卒', '馬', '象', '車', '砲', '將', '士'] };
var lgChu = function () { return ls.get('lgchu') || 'hai'; };
var quanV = function (p) { return '<svg viewBox="4 1 37 39" class="qv ' + (p > 0 ? 'tr' : 'de') + '" aria-hidden="true">' + QUANV[Math.abs(p)] + '</svg>'; };
var quanT = function (p) {
  var k = lgChu(), a = Math.abs(p), v = TENT[a], h = HAN[p > 0 ? 1 : -1][a], w = v.length > 4 ? ' textLength="27" lengthAdjust="spacingAndGlyphs"' : '';
  return '<svg viewBox="0 0 40 40" class="qt ' + (p > 0 ? 'do' : 'de') + '" aria-hidden="true"><circle cx="20" cy="20" r="18.500"/><circle cx="20" cy="20" r="16"/>' + (k === 'han' ? '<text class="han" x="20" y="28" font-size="22">' + h + '</text>' : k === 'viet' ? '<text x="20" y="24.800" font-size="13.500"' + w + '>' + v + '</text>' : '<text class="han" x="20" y="21.500" font-size="16.500">' + h + '</text><text x="20" y="32" font-size="9.800">' + v + '</text>') + '</svg>';
};
var SAO = '<svg viewBox="0 0 24 24" class="sao" aria-hidden="true"><path d="M12 2l3 6.600 7.200.800-5.400 4.800 1.500 7.100L12 17.700l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z"/></svg>', DA = '<svg viewBox="0 0 24 24" class="da" aria-hidden="true"><path d="M3 19l2-8 5-5 6 1 5 6 .500 6z"/><path d="M8 11l3-2M14 13l3 1"/></svg>';
var toaDo = function (g, o) { return g === 'vua' ? 'abcdefgh'[o % 8] + (8 - (o >> 3)) : 'cột ' + (o % 9 + 1) + ' hàng ' + (10 - Math.floor(o / 9)); };
/* o: di (các ô đi được), chon, cu (hai ô nước vừa đi), dau (ô tô đậm), doa, chieu, dao (xoay bàn), sao, da, ve (chạy hoạt hình), tinh (chỉ xem) */
function lgBan(g, b, o) {
  var C = g === 'vua' ? 8 : 9, N = b.length, co = function (L, i) { return L && L.indexOf(i) >= 0; }, h = '', T = g === 'vua' ? TENV : TENT;
  for (var k = 0; k < N; k++) {
    var i = o.dao ? N - 1 - k : k, p = b[i], sao = co(o.sao, i), da = co(o.da, i), di = co(o.di, i), c = [];
    if (g === 'vua') c.push(((i >> 3) + i) & 1 ? 'toi' : 'sang'); if (o.chon === i) c.push('chon'); if (co(o.cu, i)) c.push('cu'); if (co(o.dau, i)) c.push('dau'); if (co(o.doa, i)) c.push('doa'); if (o.chieu === i) c.push('chieu'); if (di) c.push(p || sao ? 'an' : 'di');
    var ten = toaDo(g, i) + ', ' + (sao ? 'ngôi sao' : da ? 'hòn đá' : p ? T[Math.abs(p)] + ' ' + (p > 0 ? (g === 'vua' ? 'trắng' : 'đỏ') : 'đen') : 'trống') + (di ? ', đi được' : ''), tr = '';
    if (o.ve && o.ve[1] === i) { var a = o.dao ? N - 1 - o.ve[0] : o.ve[0]; tr = ' style="--dx:' + (a % C - k % C) + ';--dy:' + (Math.floor(a / C) - Math.floor(k / C)) + '"'; }
    var trong = (sao ? SAO : da ? DA : p ? (g === 'vua' ? quanV(p) : quanT(p)) : '');
    h += (o.tinh ? '<span' : '<button data-lg="o:' + i + '" aria-label="' + ten + '"') + ' class="' + c.join(' ') + '">' + (trong ? '<span class="qu' + (tr ? ' chay' : '') + '"' + tr + '>' + trong + '</span>' : '') + (o.tinh ? '</span>' : '</button>');
  }
  var ke = '';
  if (g === 'tuong') {
    var d = ''; for (var r = 0; r < 10; r++) d += 'M5 ' + (5 + r * 10) + 'H85'; for (var q = 0; q < 9; q++) d += q === 0 || q === 8 ? 'M' + (5 + q * 10) + ' 5V95' : 'M' + (5 + q * 10) + ' 5V45M' + (5 + q * 10) + ' 55V95';
    d += 'M35 5L55 25M55 5L35 25M35 75L55 95M55 75L35 95';
    ke = '<svg class="ke" viewBox="0 0 90 100" aria-hidden="true"><path d="' + d + '"/><text x="24" y="52">SÔNG</text><text x="66" y="52">SÔNG</text></svg>';
  }
  return '<div class="ban ' + (g === 'vua' ? 'bv' : 'btg') + (o.tinh ? ' tinh' : '') + '"' + (o.tinh ? ' role="img" aria-label="Hình minh họa cách đi"' : ' role="group" aria-label="Bàn cờ"') + '>' + ke + h + '</div>';
}

/* ---------- Ván cờ vua, cờ tướng: nuoc = danh sách nước đi, thế cờ luôn dựng lại từ đó ---------- */
var lgNhoT = {};
function lgThe(g, v) {   // thế cờ hiện tại, khóa các thế đã qua, nước nào có chiếu
  var k = g + v.id + '.' + v.nuoc.length + '.' + (v.nuoc[v.nuoc.length - 1] || ''); if (lgNhoT.k === k) return lgNhoT;
  var s = LO.docFen(g === 'vua' ? 'v' : 't', v.fen, v.the === 'dua'), ks = [LO.khoa(s)], ch = [], an = [];
  v.nuoc.forEach(function (m) { var u = LO.di(s, m); if (u.an) an.push(u.an); ks.push(LO.khoa(s)); ch.push(LO.chieu(s, s.t)); });
  return lgNhoT = { k: k, s: s, ks: ks, ch: ch, an: an, het: LO.het(s, ks, ch), ds: LO.hopLe(s) };
}
var LYDO = { chieuhet: 'Chiếu hết.', chieumai: 'Chiếu lặp lại mãi thì bị xử thua.', laplai: 'Thế cờ lặp lại ba lần.', khongan: 'Đi quá nhiều nước mà không ăn quân.', thieuquan: 'Hai bên không đủ quân để chiếu hết.', toi: 'Tốt đã tới hàng cuối.', hetquan: 'Đã ăn hết quân bên kia.', tac: 'Hết nước đi nên đếm Tốt.' };
var benTen = function (g, t) { return g === 'oaq' ? (t > 0 ? 'Người 1' : 'Người 2') : g === 'caro' ? (t > 0 ? 'X' : 'O') : g === 'vua' ? (t > 0 ? 'Trắng' : 'Đen') : t > 0 ? 'Đỏ' : 'Đen'; };
function lgKq(g, v, H) {   // dòng báo kết quả
  var ta = v.kieu === 'may' && H.thang === v.ben, ly = H.vi === 'hetnuoc' ? (g === 'vua' ? 'Bên tới lượt hết nước đi mà không bị chiếu.' : 'Bên tới lượt hết nước đi thì thua.') : H.vi === 'thang' ? '' : H.vi === 'day' ? 'Đã kín bàn.' : H.chu || LYDO[H.vi];
  return '<div class="card pad lgkq ' + (H.thang && (v.kieu === 'hai' || ta) ? 'vui' : '') + '" role="status"><b>' + (!H.thang ? 'Hòa cờ' : v.kieu === 'may' ? (ta ? '🎉 Mình thắng rồi!' : 'Máy thắng ván này') : '🎉 ' + benTen(g, H.thang) + ' thắng!') + '</b>' + (ly ? '<p class="s">' + ly + '</p>' : '') + (!ta && H.thang && v.kieu === 'may' ? '<p class="s">Đi lại vài nước để thử cách khác, hoặc chơi ván mới.</p>' : '') + '<div class="hai">' + lgNut('lui', 'Đi lại') + lgNut('moi', 'Ván mới', 'main') + '</div></div>';
}
function lgAnDuoc(g, T, ben) {   // quân bên "ben" đã ăn được
  var d = {}, h = ''; T.an.forEach(function (p) { if (p * ben < 0) d[Math.abs(p)] = (d[Math.abs(p)] || 0) + 1; });
  (g === 'vua' ? [5, 4, 3, 2, 1] : [4, 5, 2, 3, 7, 1]).forEach(function (q) { if (d[q] > 0) h += '<span class="lga">' + (g === 'vua' ? quanV(-ben * q) : quanT(-ben * q)) + (d[q] > 1 ? '<small>' + d[q] + '</small>' : '') + '</span>'; }); return h;
}
var lgHang = function (g, T, v, ben) { var luot = !T.het && T.s.t === ben; return '<div class="lgh' + (luot ? ' luot' : '') + '"><b>' + (v.kieu === 'may' ? (ben === v.ben ? 'Mình' : 'Máy, mức ' + MUCMAY[v.muc]) : 'Bên ' + benTen(g, ben).toLowerCase()) + '</b><span class="g">' + lgAnDuoc(g, T, ben) + '</span>' + (luot ? '<span class="s">' + (v.kieu === 'may' && ben !== v.ben ? 'Đang nghĩ…' : 'Tới lượt') + '</span>' : '') + '</div>'; };
function lgVanVe(g) {
  var v = lgVan(g); if (!v) { S.lgk = ''; return lgTrang(g, today()); }
  var rieng = { caro: caroVe, sudo: sudoVe, cap: capVe, quy: quyVe, oaq: oaqVe, thap: thapVe, ma: maVe }[g]; if (rieng) return rieng(v);
  var T = lgThe(g, v), s = T.s, dao = (v.kieu === 'may' && v.ben < 0) !== !!v.dao, cuoi = v.nuoc[v.nuoc.length - 1], may = v.kieu === 'may' && s.t !== v.ben, chon = S.lgo, di = chon === undefined || T.het || may ? null : T.ds.filter(function (m) { return LO.tu(m) === chon; }).map(LO.den), ty = dao ? 1 : -1, gy = v.gy && v.gy.n === v.nuoc.length ? v.gy : null, doa = null;
  if (S.lgdoa && !T.het) { var ben = v.kieu === 'may' ? v.ben : s.t, r = LO.chep(s); r.t = -ben; r.e = -1; doa = LO.sinh(r, true).map(LO.den).filter(function (o) { return s.b[o] * ben > 0; }); }
  var chieu = LO.chieu(s, s.t), O = { dao: dao, chon: di ? chon : undefined, di: di, cu: cuoi !== undefined ? [LO.tu(cuoi), LO.den(cuoi)] : null, chieu: chieu ? LO.vuaO(s, s.t) : -1, doa: doa, dau: gy ? (gy.buoc > 1 ? [LO.tu(gy.m), LO.den(gy.m)] : [LO.tu(gy.m)]) : null, ve: S.lgve === v.nuoc.length && cuoi !== undefined ? [LO.tu(cuoi), LO.den(cuoi)] : null }; S.lgve = '';
  var tin = T.het ? '' : S.lgP ? '' : chieu ? (may ? 'Máy đang bị chiếu.' : 'Chiếu! ' + (g === 'vua' ? 'Vua' : 'Tướng') + ' ' + benTen(g, s.t).toLowerCase() + ' phải thoát: chạy, che hoặc ăn quân đang chiếu.') : gy && !may ? (gy.buoc > 1 ? 'Thử đi quân này tới ô đang tô.' : 'Nhìn quân đang tô: nó đi đâu thì hay? Bấm Gợi ý lần nữa để xem.') : S.lgdoa && !may ? (doa.length ? 'Ô viền đỏ là quân của mình đang có thể bị ăn.' : 'Không quân nào của mình đang bị dọa.') : '';
  return lgHang(g, T, v, ty * 1) + lgBan(g, s.b, O) + lgHang(g, T, v, -ty) + (T.het ? lgKq(g, v, T.het) : '<p class="lgtin" role="status">' + tin + '</p>') +
    (S.lgP ? '<div class="card pad"><b>Tốt tới hàng cuối, đổi thành quân nào?</b><div class="lgpc">' + [5, 4, 3, 2].map(function (q) { return '<button class="btn" data-lg="phong:' + q + '">' + quanV(q * s.t) + TENV[q] + '</button>'; }).join('') + '</div></div>' : '') +
    '<div class="lgd">' + (T.het ? '' : lgNut('lui', 'Đi lại', '', !v.nuoc.length || (v.kieu === 'may' && v.ben < 0 && v.nuoc.length < 2)) + lgNut('goiy', 'Gợi ý', '', may) + '<button class="btn' + (S.lgdoa ? ' lgon' : '') + '" data-lg="doa" aria-pressed="' + !!S.lgdoa + '">Quân bị dọa</button>') + lgNut('dao', 'Xoay bàn') + '</div>';
}
function lgDi(g, m) { var v = LGV[g]; v.nuoc.push(m); v.gy = null; S.lgo = undefined; S.lgP = null; S.lgve = v.nuoc.length; var H = lgThe(g, v).het; v.xong = H ? 1 : 0; if (H) lgXong(g, v, H.thang); lgLuu(g); render(); }
function lgBamO(g, o) {
  var v = LGV[g], T = lgThe(g, v), s = T.s; if (T.het || (v.kieu === 'may' && s.t !== v.ben)) return; S.lgP = null;
  if (S.lgo !== undefined) { var L = T.ds.filter(function (m) { return LO.tu(m) === S.lgo && LO.den(m) === o; }); if (L.length > 1) { S.lgP = { a: S.lgo, z: o }; render(); return; } if (L.length) { lgDi(g, L[0]); return; } }
  S.lgo = s.b[o] * s.t > 0 && S.lgo !== o ? o : undefined; render();
}
function lgFen(g, c) {
  var X = LGTHE[g][c.the]; if (X[1]) return X[1]; var s = LO.docFen(g === 'vua' ? 'v' : 't', g === 'vua' ? LO.DAU.v : LO.DAU.t), ben = c.kieu === 'may' ? -c.ben : -1, n = X[3] || 1; for (var i = 0; i < s.b.length && n; i++) if (s.b[i] === ben * X[2]) { s.b[i] = 0; n--; } return LO.raFen(s);
}
var lgDang = function () { return S.tab === 'ich' && S.ich === 'logic' && S.lgk === 'van'; };
/* Tới lượt ai: 1 hoặc -1. Các trò có danh sách nước thì suy từ số nước, trò khác giữ ở v.ai. Trả v.ben khi chưa ai được đi */
var lgLuot = function (g, v) { return LGLUOT[g] ? (g === 'vua' || g === 'tuong' ? lgThe(g, v).s.t : v.nuoc.length % 2 ? -1 : 1) : (g === 'cap' && (v.xem || v.mo.length === 2)) ? 1 : v.ai; };
var lgKhoa = function (g, v) { return g + v.id + '.' + (LGLUOT[g] ? v.nuoc.length : v.bc); };   // bc đếm mọi thay đổi của ván
var LGMAY = {
  vua: function (v) { var T = lgThe('vua', v), m = LO.mayDi(T.s, v.muc, T.ks); if (m !== null) lgDi('vua', m); }, tuong: function (v) { var T = lgThe('tuong', v), m = LO.mayDi(T.s, v.muc, T.ks); if (m !== null) lgDi('tuong', m); },
  caro: function (v) { caroDat(v, LO.caroMay(caroThe(v), v.muc)); }, oaq: function (v) { oaqDat(v, LO.oqMay(oaqThe(v).s, v.muc)); },
  cap: function (v) {   // nhớ cặp nào thì lật cặp đó, không thì lật thẻ chưa biết
    var con = v.b.map(function (_, i) { return i; }).filter(function (i) { return !v.xong2[i] && v.mo.indexOf(i) < 0; }), biet = function (i) { return v.nho[i] !== undefined; }, a = v.mo[0], doi = con.filter(function (i) { return biet(i) && (a === undefined ? con.some(function (k) { return k !== i && biet(k) && v.b[k] === v.b[i]; }) : v.b[a] === v.b[i]); }), la = con.filter(function (i) { return !biet(i); });
    capLat(v, LO.chon(doi.length ? doi : la.length ? la : con));
  },
  ma: function (v) { var k = MAC[v.cap - 1], C = Math.random() < [.15, .5, .85, 1][v.muc] ? LO.maCon(k, v.lan) : LO.maDs(k.dai, k.mau, k.lap); maDoan(v, LO.chon(C)); }
};
/* Máy đi: vẽ xong màn hình rồi mới nghĩ, người dùng rời màn hoặc đi lại thì bỏ */
function lgSau() {
  var mal = main.querySelector('.mal'); if (mal) mal.scrollTop = mal.scrollHeight;   // xoay ngang: danh sách các lần đoán cuộn riêng, luôn thấy lần mới nhất
  if (S.lgF) { var f = main.querySelector('[data-lg="' + S.lgF.replace(/["\\]/g, '\\$&') + '"]'); S.lgF = ''; if (f && document.activeElement !== f) f.focus({ preventScroll: true }); }
  var kq = main.querySelector('.lgkq'); if (kq && !S.lgkq) kq.scrollIntoView({ block: 'nearest' }); S.lgkq = !!kq;   // ván vừa xong thì đưa kết quả vào tầm mắt
  var g = S.lg, v = lgDang() && LGV[g]; if (S.lgA && !(v && S.lgA.v === v)) S.lgA = null;
  if (!v || v.kieu !== 'may' || v.xong || lgLuot(g, v) === (v.ben || 1)) { clearTimeout(lgHen); lgCho = ''; return; } if (S.lgA) return;
  var k = lgKhoa(g, v); if (lgCho === k) return; clearTimeout(lgHen); lgCho = k;
  lgHen = setTimeout(function () { lgCho = ''; if (lgDang() && S.lg === g && LGV[g] === v && k === lgKhoa(g, v)) LGMAY[g](v); }, { cap: 900, ma: 1300 }[g] || 550);
}

/* ---------- Đi săn sao ---------- */
function lgSanVe(g) {
  var c = S.lgs, G = g === 'vua' ? 'v' : 't', Q = window.DAYLOGIC_QUAN[g].filter(function (x) { return G === 'v' || x[0] < 6; }); if (!c || c.g !== G) c = S.lgs = lgSanMoi(G, 4, 1);
  var con = c.sao.filter(function (_, i) { return c.con >> i & 1; }), het1 = !con.length, dich = {}, can = {}, b = new Int8Array(G === 'v' ? 64 : 90); con.forEach(function (o) { dich[o] = 1; }); c.can.forEach(function (o) { can[o] = 1; }); b[c.o] = c.q;
  var di = het1 ? [] : LO.sanDi(G, c.q, c.o, dich, can), ten = TENQ(g)[c.q], ket = !het1 && !di.length, ve = S.lgve === 'san' && c.tu !== undefined ? [c.tu, c.o] : null; S.lgve = '';
  return '<div class="chips lgq" role="group" aria-label="Chọn quân">' + Q.map(function (x) { return '<button data-lg="sanq:' + x[0] + '" class="' + (x[0] === c.q ? 'on' : '') + '" aria-pressed="' + (x[0] === c.q) + '">' + x[1] + '</button>'; }).join('') + '</div>' + '<div class="seg two" role="group" aria-label="Mức">' + ['Dễ', 'Vừa', 'Khó'].map(function (x, i) { return '<button data-lg="sanc:' + (i + 1) + '" class="' + (c.cap === i + 1 ? 'on' : '') + '" aria-pressed="' + (c.cap === i + 1) + '">' + x + '</button>'; }).join('') + '</div>' +
    lgBan(g, b, { di: di, chon: c.o, sao: con, da: c.can, dau: c.chi === undefined ? null : [c.chi], ve: ve }) +
    (het1 ? '<div class="card pad lgkq vui" role="status"><b>🎉 Lấy hết sao rồi!</b><p class="s">Đi ' + c.nuoc.length + ' nước' + (c.nuoc.length <= c.it ? ', không thể ngắn hơn được nữa.' : '. Có cách chỉ cần ' + c.it + ' nước, thử lại xem?') + '</p><div class="hai">' + lgNut('sanl', 'Làm lại') + lgNut('sanm', 'Bàn mới', 'main') + '</div></div>'
      : '<p class="lgtin" role="status">' + (ket ? ten + ' hết đường đi. Bấm Đi lại để thử cách khác.' : c.kho ? 'Từ đây không lấy hết sao được nữa. Bấm Đi lại.' : 'Đưa ' + ten + ' đi lấy hết sao. Đã đi ' + c.nuoc.length + ' nước, ít nhất là ' + c.it + '.' + (c.q === 5 && G === 't' ? ' Pháo phải nhảy qua đúng một quân hoặc hòn đá mới lấy được sao.' : c.q === 1 && G === 'v' ? ' Tốt đi thẳng, lấy sao theo đường chéo.' : '')) + '</p><div class="lgd">' + lgNut('sanu', 'Đi lại', '', !c.nuoc.length) + lgNut('sang', 'Chỉ một nước') + lgNut('sanm', 'Bàn khác') + '</div>');
}
var TENQ = function (g) { return g === 'vua' ? TENV : TENT; };
function lgSanMoi(G, q, cap) { var d = LO.sanTao(G, q, cap); d.goc = d.o; d.con = (1 << d.sao.length) - 1; d.nuoc = []; return d; }
function lgSanDi(o) {
  var c = S.lgs, dich = {}, can = {}; c.sao.forEach(function (x, i) { if (c.con >> i & 1) dich[x] = 1; }); c.can.forEach(function (x) { can[x] = 1; }); if (LO.sanDi(c.g, c.q, c.o, dich, can).indexOf(o) < 0) return;
  c.nuoc.push([c.o, c.con]); c.tu = c.o; c.o = o; var i = c.sao.indexOf(o); if (i >= 0) c.con &= ~(1 << i); c.chi = undefined; c.kho = false; S.lgve = 'san'; render();
}

/* ---------- Bài chiếu hết trong một nước ---------- */
function lgBai(g, i) { var x = window.DAYLOGIC_BAI[g][i].split('|'), f = x[0].split('~'), s = LO.docFen(g === 'vua' ? 'v' : 't', f[0] + ' w ' + (f[1] || '-') + ' - 0 1'); return { s: s, m: LO.hopLe(s).find(function (m) { return LO.tenNuoc(s, m) === x[1]; }) }; }
function lgBaiVe(g) {
  var B = window.DAYLOGIC_BAI[g], X = ls.json('lgbai_' + g, []), c = S.lgx; if (!c || c.g !== g) { var dau = B.findIndex(function (_, k) { return X.indexOf(k) < 0; }); c = S.lgx = { g: g, i: Math.max(0, dau) }; }
  var P = lgBai(g, c.i), s = P.s, b = s.b, H = LO.hopLe(s), vua = g === 'vua' ? 'Vua' : 'Tướng', O = { chon: S.lgo, di: S.lgo === undefined || c.xong ? null : H.filter(function (m) { return LO.tu(m) === S.lgo; }).map(LO.den) };
  if (c.xong) { LO.di(s, P.m); O.cu = [LO.tu(P.m), LO.den(P.m)]; O.chieu = LO.vuaO(s, -1); if (S.lgve === 'bai') O.ve = O.cu; } else if (c.chi) O.dau = c.chi > 1 ? [LO.tu(P.m), LO.den(P.m)] : [LO.tu(P.m)]; S.lgve = '';
  return '<div class="lgbt"><button class="gear" data-lg="baiq:-1" aria-label="Bài trước"' + (c.i ? '' : ' disabled') + '>' + ic('left') + '</button><span><b>Bài ' + (c.i + 1) + '/' + B.length + '</b><span class="s">' + (X.indexOf(c.i) >= 0 ? 'Đã giải' : 'Chưa giải') + ' · ' + benTen(g, 1) + ' đi</span></span><button class="gear" data-lg="baiq:1" aria-label="Bài sau"' + (c.i < B.length - 1 ? '' : ' disabled') + '>' + ic('right') + '</button></div>' + lgBan(g, b, O) +
    (c.xong ? '<div class="card pad lgkq vui" role="status"><b>🎉 Chiếu hết!</b><p class="s">' + vua + ' đen không chạy, không che, không ăn được quân đang chiếu.</p>' + (c.i < B.length - 1 ? lgNut('baiq:1', 'Bài tiếp theo', 'main full') : '<p>Đây là bài cuối.</p>') + '</div>'
      : '<p class="lgtin" role="status">' + (c.tin || 'Tìm một nước để ' + vua + ' đen hết đường thoát.') + '</p><div class="lgd">' + lgNut('baig', c.chi === 1 ? 'Chỉ luôn nước đi' : 'Gợi ý', '', c.chi > 1) + '</div>');
}
function lgBaiDi(g, o) {
  var c = S.lgx, P = lgBai(g, c.i), s = P.s; if (c.xong) return;
  if (S.lgo !== undefined) {
    var L = LO.hopLe(s).filter(function (m) { return LO.tu(m) === S.lgo && LO.den(m) === o; });
    if (L.length) {
      if (L.indexOf(P.m) >= 0) { c.xong = 1; c.tin = ''; S.lgve = 'bai'; var X = ls.json('lgbai_' + g, []); if (X.indexOf(c.i) < 0) { X.push(c.i); ls.set('lgbai_' + g, JSON.stringify(X)); } }
      else { LO.di(s, L[0]); var n = LO.hopLe(s), vua = g === 'vua' ? 'Vua' : 'Tướng'; c.tin = !LO.chieu(s, s.t) ? 'Nước này chưa chiếu ' + vua + '. Thử lại nhé.' : n.some(function (m) { return Math.abs(s.b[LO.tu(m)]) === 6; }) ? 'Có chiếu, nhưng ' + vua + ' đen vẫn chạy được. Thử lại nhé.' : 'Có chiếu, nhưng bên đen che hoặc ăn được quân đang chiếu. Thử lại nhé.'; }
      S.lgo = undefined; render(); return;
    }
  }
  S.lgo = s.b[o] > 0 && S.lgo !== o ? o : undefined; render();
}

/* ---------- Caro: nuoc = các ô đã đặt theo thứ tự ---------- */
function caroThe(v) { var b = Array(v.n * v.n).fill(0), t = 1, w = null; v.nuoc.forEach(function (o) { b[o] = t; t = -t; }); var x = { n: v.n, k: v.n === 3 ? 3 : v.n === 6 ? 4 : 5, haiDau: !!v.hai && v.n > 6, b: b, t: t }; if (v.nuoc.length) w = LO.caroThang(x, v.nuoc[v.nuoc.length - 1]); x.w = w; x.het = w ? { thang: -t, vi: 'thang' } : v.nuoc.length === b.length ? { thang: 0, vi: 'day' } : null; return x; }
function caroVe(v) {
  var x = caroThe(v), may = v.kieu === 'may' && x.t !== v.ben, cuoi = v.nuoc[v.nuoc.length - 1], gy = v.gy && v.gy.n === v.nuoc.length ? v.gy.m : -1, moi = S.lgve === v.nuoc.length; S.lgve = '';
  return '<div class="lgh luot"><b>' + (x.het ? 'Hết ván' : v.kieu === 'may' ? (may ? 'Máy đang nghĩ…' : 'Tới lượt mình') : 'Tới lượt ' + benTen('caro', x.t)) + '</b><span class="g"></span><span class="s">' + (v.kieu === 'may' ? 'Mình là ' + benTen('caro', v.ben) + ' · Máy: ' + MUCMAY[v.muc] : x.k + ' quân là thắng') + '</span></div><div class="ban bc c' + v.n + '" style="--n:' + v.n + '" role="group" aria-label="Bàn caro">' + x.b.map(function (p, o) { return '<button data-lg="o:' + o + '" class="' + [p > 0 ? 'cx' : p < 0 ? 'co' : '', x.w && x.w.indexOf(o) >= 0 ? 'win' : '', o === cuoi && !x.w ? 'cu' : '', o === cuoi && moi ? 'moi' : '', o === S.lgo ? 'thu' : '', o === gy ? 'dau' : ''].join(' ') + '" aria-label="Hàng ' + (Math.floor(o / v.n) + 1) + ' cột ' + (o % v.n + 1) + ', ' + (p > 0 ? 'X' : p < 0 ? 'O' : 'trống') + '">' + (p || o === S.lgo ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + ((p || x.t) > 0 ? '<path d="M5 5l14 14M19 5L5 19"/>' : '<circle cx="12" cy="12" r="7.500"/>') + '</svg>' : '') + '</button>'; }).join('') + '</div>' +
    (x.het ? lgKq('caro', v, x.het) : '<p class="lgtin" role="status">' + (S.lgo !== undefined ? 'Bấm lần nữa vào ô đó để đặt quân.' : gy >= 0 ? 'Thử đặt vào ô đang tô.' : '') + '</p><div class="lgd">' + lgNut('lui', 'Đi lại', '', !v.nuoc.length || (v.kieu === 'may' && v.ben < 0 && v.nuoc.length < 2)) + lgNut('goiy', 'Gợi ý', '', may) + '</div>');
}
function caroDat(v, o) { v.nuoc.push(o); v.gy = null; S.lgo = undefined; S.lgve = v.nuoc.length; var H = caroThe(v).het; v.xong = H ? 1 : 0; if (H) lgXong('caro', v, H.thang); lgLuu('caro'); render(); }
function caroBam(o) { var v = LGV.caro, x = caroThe(v); if (x.het || x.b[o] || (v.kieu === 'may' && x.t !== v.ben)) return; if (v.n === 15 && S.lgo !== o) { S.lgo = o; render(); return; } caroDat(v, o); }

/* ---------- Sudoku: de = đề, b = đang điền, nh = ghi nháp, ls = để đi lại ---------- */
var TRAI = ['', '🍎', '🍌', '🍇', '🥕', '🐟', '🌻'], TENTRAI = ['', 'táo', 'chuối', 'nho', 'cà rốt', 'cá', 'hoa'];
function sudoVe(v) {
  var n = v.n, G = LO.sdNhom(n), R = G.R, C = G.C, het1 = v.b.every(function (x, i) { return x === v.giai[i]; }), c = v.o, trung = {}, gy = v.gy, so = c !== undefined && c !== null ? v.b[c] : 0, viet = function (x) { return v.hinh ? TRAI[x] : x; }, ten = function (x) { return v.hinh ? TENTRAI[x] : 'số ' + x; };
  v.b.forEach(function (x, i) { if (x) G.K[i].forEach(function (k) { if (v.b[k] === x) trung[i] = 1; }); });
  var kin = v.b.indexOf(0) < 0, con = function (x) { return n - v.b.filter(function (y) { return y === x; }).length; };
  return '<div class="lgh luot"><b>' + n + ' × ' + n + ', mức ' + ['dễ', 'vừa', 'khó'][v.cap - 1] + '</b><span class="g"></span><span class="s">' + (het1 ? 'Xong' : 'Còn ' + v.b.filter(function (x) { return !x; }).length + ' ô') + '</span></div><div class="ban bs s' + n + (v.hinh ? ' hinh' : '') + '" style="--n:' + n + '" role="group" aria-label="Bàn sudoku">' + v.b.map(function (x, i) {
    var r = Math.floor(i / n), q = i % n, sai = v.bao && x && x !== v.giai[i];
    return '<button data-lg="o:' + i + '" class="' + [v.de[i] ? 'de' : '', q % C === C - 1 && q < n - 1 ? 'vp' : '', r % R === R - 1 && r < n - 1 ? 'vd' : '', gy && gy.nhom.indexOf(i) >= 0 ? 'nhom' : c !== undefined && c !== null && !het1 && !gy && G.K[c].indexOf(i) >= 0 ? 'kem' : '', i === c && !het1 ? 'chon' : '', so && x === so && i !== c ? 'cung' : '', trung[i] || sai ? 'sai' : ''].join(' ') + '" aria-label="Hàng ' + (r + 1) + ' cột ' + (q + 1) + ', ' + (x ? ten(x) : 'trống') + '">' + (x ? viet(x) : v.nh[i] ? '<span class="nhap">' + Array.from({ length: n }, function (_, k) { return '<i>' + (v.nh[i] >> k + 1 & 1 ? viet(k + 1) : '') + '</i>'; }).join('') + '</span>' : '') + '</button>'; }).join('') + '</div>' +
    (het1 ? '<div class="card pad lgkq vui" role="status"><b>🎉 Xong bàn này rồi!</b><p class="s">' + (v.goi ? 'Đã dùng gợi ý ' + v.goi + ' lần.' : 'Không cần gợi ý lần nào.') + '</p>' + lgNut('moi', 'Bàn mới', 'main full') + '</div>'
      : '<p class="lgtin" role="status">' + (gy ? gy.chu : v.tin ? v.tin : Object.keys(trung).length ? 'Ô đỏ đang bị trùng trong hàng, cột hoặc khối.' : kin ? 'Đã kín bàn nhưng còn ô chưa đúng.' : c === undefined || c === null ? 'Chọn một ô trống rồi chọn ' + (v.hinh ? 'hình' : 'số') + ' ở dưới.' : '') + '</p><div class="lgs k' + n + '" role="group" aria-label="Điền vào ô">' + Array.from({ length: n }, function (_, k) { var x = k + 1; return '<button data-lg="so:' + x + '" aria-label="Điền ' + ten(x) + ', còn ' + con(x) + '"' + (con(x) <= 0 && !v.but ? ' class="du"' : '') + '>' + viet(x) + '</button>'; }).join('') + '</div><div class="lgd">' + lgNut('sdlui', 'Đi lại', '', !v.ls.length) + lgNut('so:0', 'Xóa') + '<button class="btn' + (v.but ? ' lgon' : '') + '" data-lg="but" aria-pressed="' + !!v.but + '">Bút chì</button>' + lgNut('sdgoi', 'Gợi ý') + '<button class="btn' + (v.bao ? ' lgon' : '') + '" data-lg="bao" aria-pressed="' + !!v.bao + '">Báo sai</button></div>');
}
function sudoDien(x) {
  var v = LGV.sudo, c = v.o; v.gy = null; v.tin = ''; if (c === undefined || c === null || v.xong) { v.tin = v.xong ? '' : 'Chọn một ô trống trước.'; render(); return; } if (v.de[c]) { v.tin = 'Ô này là của đề, không sửa được.'; render(); return; }
  v.ls.push([c, v.b[c], v.nh[c]]); if (v.ls.length > 200) v.ls.shift();
  if (v.but && x) { if (!v.b[c]) v.nh[c] ^= 1 << x; else v.ls.pop(); } else { var bo = x === v.b[c] ? 0 : x; if (!x) v.nh[c] = 0; v.b[c] = bo; if (bo) LO.sdNhom(v.n).K[c].forEach(function (k) { if (v.nh[k] >> bo & 1) { v.ls[v.ls.length - 1].push([k, v.nh[k]]); v.nh[k] &= ~(1 << bo); } }); }
  v.xong = v.b.every(function (y, i) { return y === v.giai[i]; }) ? 1 : 0; lgLuu('sudo'); render();
}
function sudoGoi() {   // lần đầu chỉ chỗ nhìn, lần sau mới điền
  var v = LGV.sudo, ten = function (x) { return v.hinh ? 'hình ' + TENTRAI[x] : 'số ' + x; }; v.tin = '';
  if (v.gy && v.gy.r) { var r = v.gy.r; v.gy = null; v.o = r.o; var but = v.but; v.but = 0; v.goi++; if (v.b[r.o] !== r.so) sudoDien(r.so); v.but = but; lgLuu('sudo'); return; }
  var sai = []; v.b.forEach(function (x, i) { if (x && x !== v.giai[i]) sai.push(i); }); if (sai.length) { v.o = sai[0]; v.gy = { nhom: sai, chu: (sai.length > 1 ? sai.length + ' ô đang tô' : 'Ô đang tô') + ' chưa đúng. Xóa đi rồi nghĩ lại nhé.' }; render(); return; }
  var b = LO.sdBuoc(v.b, v.n, false), sau = !b; if (sau) b = LO.sdBuoc(v.b, v.n, true); if (!b) return; var k = { khoi: 'khối', hang: 'hàng', cot: 'cột' }[b.kieu]; if (b.kieu === 'o') v.o = b.o; else v.o = null;
  v.gy = { r: { o: b.o, so: b.so }, nhom: b.kieu === 'o' ? [b.o] : b.nhom, chu: (sau ? 'Bước này phải loại trừ sâu, nên ghi nháp trước. ' : '') + (b.kieu === 'o' ? 'Nhìn ô đang tô: hàng, cột và khối của nó còn thiếu ' + (v.hinh ? 'hình' : 'số') + ' nào?' : 'Nhìn ' + k + ' đang tô: ' + ten(b.so) + ' chỉ còn đặt được vào một ô. Ô nào?') + ' Bấm Gợi ý lần nữa để điền.' }; render();
}

/* ---------- Tìm cặp giống nhau ---------- */
var HINHTHU = '🐶 🐱 🐰 🐻 🐸 🐵 🐔 🐟 🐝 🦋 🐘 🐢'.split(' '), TENTHU = 'chó mèo thỏ gấu ếch khỉ gà cá ong bướm voi rùa'.split(' ');
function capMoi(c) { var n = [3, 6, 10][c.cap - 1], L = LO.tron(HINHTHU.map(function (_, i) { return i; })).slice(0, n); return { id: Date.now(), cap: c.cap, kieu: c.kieu, muc: c.muc, b: LO.tron(L.concat(L)), mo: [], xong2: {}, luot: 0, diem: [0, 0], ai: 1, xem: 1, nho: {}, bc: 0 }; }
function capVe(v) {
  var n = v.b.length / 2, hai = v.kieu !== 'mot', may = v.kieu === 'may' && v.ai < 0;
  return '<div class="lgh luot"><b>' + (v.xem ? 'Nhìn kỹ nhé…' : v.xong ? 'Hết thẻ' : !hai ? 'Lật hai thẻ giống nhau' : v.kieu === 'may' ? (may ? 'Máy đang lật…' : 'Tới lượt mình') : 'Lượt của ' + lgAi(v, v.ai).toLowerCase()) + '</b><span class="g"></span><span class="s">' + (hai ? lgAi(v, 1) + ': ' + v.diem[0] + ' · ' + lgAi(v, -1) + ': ' + v.diem[1] : 'Đã lật ' + v.luot + ' lượt') + '</span></div><div class="ban bm2 m' + n + '" role="group" aria-label="Các thẻ">' + v.b.map(function (x, i) { var mo = v.xem || v.xong2[i] || v.mo.indexOf(i) >= 0; return '<button data-lg="o:' + i + '" class="' + (mo ? 'mo ' : '') + (v.xong2[i] ? 'xg' : '') + '" aria-label="Thẻ ' + (i + 1) + ', ' + (mo ? TENTHU[x] : 'đang úp') + '">' + (mo ? HINHTHU[x] : '') + '</button>'; }).join('') + '</div>' +
    (v.xong ? (hai ? lgKqThi('cap', v, Math.sign(v.diem[0] - v.diem[1]), lgAi(v, 1) + ' được ' + v.diem[0] + ' cặp, ' + lgAi(v, -1).toLowerCase() + ' ' + v.diem[1] + ' cặp.') : '<div class="card pad lgkq vui" role="status"><b>🎉 Tìm hết ' + n + ' cặp!</b><p class="s">Tổng cộng ' + v.luot + ' lượt lật.' + (v.ky ? ' Ít lượt nhất từ trước tới giờ!' : '') + '</p>' + lgNut('moi', 'Ván mới', 'main full') + '</div>') : '<p class="lgtin" role="status">' + (v.tin || '') + '</p>' + (v.xem ? lgNut('capup', 'Úp thẻ, bắt đầu', 'main full') : ''));
}
function capBam(i) { var v = LGV.cap; if (v.xem || v.xong || v.xong2[i] || v.mo.length < 2 && v.mo.indexOf(i) >= 0 || (v.kieu === 'may' && v.ai < 0)) return; capLat(v, i); }
function capLat(v, i) {
  if (v.mo.length === 2) { v.mo = []; clearTimeout(v.hen); } v.mo.push(i); v.tin = ''; v.bc++; if (v.kieu === 'may' && Math.random() < [.25, .5, .8, 1][v.muc]) v.nho[i] = 1;
  if (v.mo.length === 2) {
    v.luot++; var a = v.mo[0], ten = TENTHU[v.b[i]], hai = v.kieu !== 'mot'; if (v.b[a] === v.b[i]) { v.xong2[a] = v.xong2[i] = 1; v.diem[v.ai > 0 ? 0 : 1]++; v.mo = []; v.tin = 'Đúng rồi, hai con ' + ten + '!' + (hai ? ' ' + lgAi(v, v.ai) + ' được lật tiếp.' : ''); if (Object.keys(v.xong2).length === v.b.length) { v.xong = 1; lgXong('cap', v, Math.sign(v.diem[0] - v.diem[1]), hai ? null : ['cap.k' + v.cap, v.luot]); } }
    else { v.tin = 'Một con ' + TENTHU[v.b[a]] + ', một con ' + ten + '. Nhớ chỗ nhé.'; if (hai) v.ai = -v.ai; v.hen = setTimeout(function () { v.mo = []; v.bc++; if (LGV.cap === v && S.lg === 'cap' && lgDang()) render(); }, 1700); }
  } render();
}

/* ---------- Đố quy luật (khóa quy) ---------- */
var HINHQ = [['Tròn', '#e4572e', '<circle cx="20" cy="20" r="14"/>'], ['Vuông', '#2b7bba', '<rect x="7" y="7" width="26" height="26" rx="4"/>'], ['Tam giác', '#f2b134', '<path d="M20 5l16 28H4z"/>'], ['Sao', '#8a5cc2', '<path d="M20 4l4.900 10.700 11.600 1.300-8.700 7.900 2.400 11.500L20 29.600 9.800 35.400l2.400-11.500L3.500 16l11.600-1.300z"/>'], ['Tim', '#e2659a', '<path d="M20 35C8 26 4 20 4 14a8.200 8.200 0 0 1 16-2.500A8.200 8.200 0 0 1 36 14c0 6-4 12-16 21z"/>'], ['Lá', '#3a9d5d', '<path d="M33 6c2 16-5 27-18 27-3 0-6-1-8-3C7 16 17 6 33 6z"/>']];
var hinhQ = function (x) { var h = HINHQ[x]; return '<svg viewBox="0 0 40 40" aria-hidden="true" fill="' + h[1] + '" stroke="#0003" stroke-width="1.500" stroke-linejoin="round">' + h[2] + '</svg>'; };
var QUYM = ['Hai hình thay nhau: tìm hình tiếp theo hoặc hình bị thiếu.', 'Đoạn lặp có hai hình giống nhau: xếp tiếp hai hình.', 'Đoạn lặp dài hơn, và làm lại quy luật bằng hình khác.', 'Chỉ ra đoạn cứ lặp lại, làm lại quy luật khó.', 'Tháp cao dần và dãy số, cho trẻ lớn và người lớn.'];
function quyMoi(c, o) {   // tu = 1: tự đổi mức. Mở từ một bước học chơi thì giữ đúng mức của bước đó
  var cu = LGV.quy, v = { cap: c.cap, tu: o && o.cap && o.tu === undefined ? 0 : c.tu, cau: 1, dung1: 0, doi: 0 }; v.ch = cu && cu.cap === v.cap && cu.tu && v.tu ? cu.ch : 0; quyCau(v); return v;
}
function quyCau(v) {   // ra một câu, tránh ra hai câu cùng kiểu liền nhau. ch: số câu liền đúng ngay (dương) hoặc phải chọn lại (âm)
  if (v.tu && v.ch >= 4 && v.cap < 4) { v.cap++; v.doi = 1; v.ch = 0; } else if (v.tu && v.ch <= -2 && v.cap > 1) { v.cap--; v.doi = -1; v.ch = 0; } else v.doi = 0;
  if (v.tu) lgCd('quy', { cap: v.cap }); v.q = LO.quyTao(v.cap, v.q && v.q.k); v.dat = []; v.sai = []; v.loi = 0; v.xg = 0;
}
function quyBam(v, i) {
  if (v.xg || v.sai.indexOf(i) >= 0) return; var q = v.q;
  if (!LO.quyDung(q, v.dat, q.chon[i])) { v.sai.push(i); v.loi++; } else { v.dat.push(q.chon[i]); v.sai = []; if (v.dat.length === q.hoi.length) { v.xg = 1; if (!v.loi) v.dung1++; v.ch = v.loi ? Math.min(v.ch, 0) - 1 : Math.max(v.ch, 0) + 1; } } render();
}
var quySo = function (d) { var L = [], c = 0; d.forEach(function (x, i) { c++; if (x !== d[i + 1] || i === d.length - 1) { L.push(['không', 'một', 'hai', 'ba', 'bốn'][c]); c = 0; } }); return L; };   // tròn tròn vuông thành hai, một
var quyThap = function (n) { var h = ''; for (var i = 0; i < n; i++) h += '<rect x="11" y="' + (36 - i * 4.3).toFixed(1) + '" width="18" height="3.600" rx="1"/>'; return '<svg viewBox="0 0 40 40" aria-hidden="true" fill="#2b7bba">' + h + '</svg>'; };
function quyVe(v) {
  if (v.cau > 5) { var len = v.tu && v.ch >= 4 && v.cap < 4, xuong = v.tu && v.ch <= -2 && v.cap > 1; return '<div class="card pad lgkq vui" role="status"><b>🎉 Xong 5 câu!</b><p class="s">Đúng ngay lần đầu ' + v.dung1 + ' câu.' + (len ? ' Lượt sau lên mức ' + (v.cap + 1) + '.' : xuong ? ' Lượt sau về mức ' + (v.cap - 1) + ' cho vừa sức.' : !v.tu && v.dung1 === 5 && v.cap < 5 ? ' Có thể thử mức khó hơn.' : '') + '</p>' + lgNut('moi', 'Chơi tiếp 5 câu', 'main full') + '</div><p class="lgtin">Thử ngoài màn hình: nhờ con xếp một dãy thìa, nĩa theo quy luật rồi đố lại ba mẹ.</p>'; }
  var q = v.q, so = q.k === 'so', tang = q.k === 'tang', n = q.doan ? q.doan.length : 0, ke = n && (v.xg || v.loi > 1), ve = function (x) { return so ? '<b>' + x + '</b>' : tang ? quyThap(x) : hinhQ(x); }, ten = function (x) { return so ? String(x) : tang ? 'Tháp ' + x + ' tầng' : HINHQ[x][0]; };
  var o = function (x, i, hoi, cho) { var d = hoi >= 0 ? v.dat[hoi] : x, co = d !== undefined; return '<span role="img" class="' + (co ? hoi >= 0 ? 'dg' : '' : 'hoi' + (cho ? ' nay' : '')) + (ke ? ' d' + Math.floor(i / n) % 2 : '') + '" aria-label="' + (co ? ten(d) : cho ? 'Ô cần tìm' : 'Ô trống') + '">' + (co ? ve(d) : cho ? '?' : '') + '</span>'; };
  var day = function (L, cls) { return '<div class="quy' + cls + '">' + L.map(function (x, i) { var h = q.k === 'doi' ? -1 : q.hoi.indexOf(i); return o(x, i, h, h === v.dat.length); }).join('') + '</div>'; };
  var hoi = { thieu: 'Hình nào bị thiếu?', tiep: q.hoi.length > 1 ? 'Xếp tiếp cho hết dãy. Đọc to từng hình nhé.' : 'Tới hình nào? Đọc to từng hình nhé.', doi: 'Xếp dãy dưới giống kiểu dãy trên, nhưng bằng hình khác.', doan: 'Đoạn nào cứ lặp lại để thành cả dãy này?', tang: 'Tháp tiếp theo cao mấy tầng?', so: 'Số nào vào ô có dấu hỏi?' }[q.k];
  var doan = (q.doan || []), docs = n ? quySo(doan) : [], vi = q.vi || (q.k === 'doi' ? 'Hình khác nhau nhưng cùng một kiểu' : 'Đoạn lặp: ' + doan.map(function (x) { return HINHQ[x][0].toLowerCase(); }).join(', ')) + (docs.length === 2 ? '. Đọc theo số: ' + docs.concat(docs).join(', ') + '.' : '.');
  var nhac = v.loi > 1 ? (n ? 'Mỗi màu nền là một đoạn lặp. ' + (q.k === 'doi' ? 'Chỗ nào ở trên giống nhau thì ở dưới cũng giống nhau.' : q.k === 'doan' ? '' : 'So đoạn đang làm với đoạn đầu.') : tang ? 'Đếm số tầng từng tháp, xem mỗi lần thêm mấy tầng.' : 'Tính xem mỗi số hơn kém số trước bao nhiêu.') : v.loi ? 'Chưa đúng. Đọc lại từ đầu dãy nhé.' : v.doi ? (v.doi > 0 ? 'Con làm tốt, lên mức ' : 'Về mức ') + v.cap + '.' : '';
  return '<div class="lgh luot"><b>Câu ' + v.cau + '/5</b><span class="s">Mức ' + v.cap + '</span></div><div class="card pad quyk"><p class="lgp">' + hoi + '</p>' + day(q.day, so ? ' so' : q.k === 'doi' ? ' deu" style="--n:' + (n === 3 ? 6 : 4) : '') + (q.k === 'doi' ? '<div class="quy duoi deu" style="--n:' + (n === 3 ? 6 : 4) + '">' + q.hoi.map(function (_, i) { return o(0, i, i, i === v.dat.length); }).join('') + '</div>' : '') + '</div>' +
    (v.xg ? '<div class="card pad lgkq vui" role="status"><b>Đúng rồi!</b><p class="s">' + vi + ' Hỏi con: “Sao con biết?”</p>' + lgNut('quytiep', v.cau < 5 ? 'Câu tiếp' : 'Xem kết quả', 'main full') + '</div>'
      : '<div class="quyc' + (q.k === 'doan' ? ' doan' : '') + '" role="group" aria-label="Chọn">' + q.chon.map(function (x, i) { var L = [].concat(x); return '<button data-lg="quyc:' + i + '" aria-label="' + L.map(ten).join(', ') + '"' + (v.sai.indexOf(i) >= 0 ? ' disabled' : '') + '>' + L.map(ve).join('') + '</button>'; }).join('') + '</div>' + (v.dat.length ? '<div class="lgd">' + lgNut('quylui', 'Xếp lại hình vừa rồi') + '</div>' : '') + '<p class="lgtin" role="status">' + nhac + '</p>');
}

/* ---------- Ô ăn quan: nuoc = [ô bốc, hướng theo vòng]. S.lgA = đang chạy hình rải quân ---------- */
function oaqThe(v) { var s = LO.oqMoi(v.non), an = 0; v.nuoc.forEach(function (m) { an = LO.oqDi(s, m[0], m[1]); }); return { s: s, an: an }; }
var DAN = Array.from({ length: 16 }, function (_, j) { var r = 4.6 * Math.sqrt(j), a = j * 2.4; return '<circle cx="' + (20 + r * Math.cos(a)).toFixed(1) + '" cy="' + (20 + r * Math.sin(a)).toFixed(1) + '" r="3.600"/>'; });
function oaqVe(v) {
  var A = S.lgA && S.lgA.v === v ? S.lgA : null, T = oaqThe(v), F = A ? A.F[A.i] : null, s = F ? F.s : T.s, dao = v.kieu === 'may' && v.ben < 0, may = v.kieu === 'may' && T.s.t !== v.ben, het = T.s.xong && !A, luot = A ? -T.s.t : T.s.t, gy = v.gy && v.gy.n === v.nuoc.length && !A ? v.gy.m : null, L = {}, duoi = dao ? -1 : 1, chon = S.lgo;
  if (!A && !may && !het) LO.oqNuoc(T.s).forEach(function (m) { L[m[0]] = 1; });
  var o = function (k, cls) {   // k: vị trí trên màn hình, đếm từ ô dưới bên trái
    var i = dao ? (k + 6) % 12 : k, q = s.q[i], n = s.d[i], quan = i === 5 || i === 11, ten = quan ? 'Ô quan' + (q ? ', còn quan' : '') + ', ' + n + ' dân' : 'Ô dân ' + (k < 6 ? k + 1 : 11 - k) + (k < 6 ? ' hàng dưới, ' : ' hàng trên, ') + n + ' dân', c = [cls, L[i] ? 'duoc' : '', chon === i ? 'chon' : '', gy && gy[0] === i ? 'dau' : '', F && F.o === i ? (F.k === 'an' ? 'an' : 'hot') : ''].join(' ');
    return (L[i] ? '<button data-lg="o:' + i + '" aria-label="' + ten + '"' : '<span role="img" aria-label="' + ten + '"') + ' class="oq ' + c + '">' + (quan ? (q ? '<svg class="oqq" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="20" rx="12" ry="17"/><text x="20" y="25">10</text></svg>' : '') : '') + '<svg viewBox="0 0 40 40" class="oqd" aria-hidden="true">' + DAN.slice(0, n).join('') + '</svg><b>' + n + '</b>' + (L[i] ? '</button>' : '</span>');
  }, h = '', k;
  h += o(11, 'q1'); for (k = 10; k > 5; k--) h += o(k, 'hgt'); h += o(5, 'q2'); for (k = 0; k < 5; k++) h += o(k, 'du');
  var hang = function (t) { var d = s.an[t > 0 ? 0 : 1]; return '<div class="lgh' + (!het && luot === t ? ' luot' : '') + '"><b>' + lgAi(v, t) + '</b><span class="g"></span><span class="s">' + (!het && luot === t ? (A ? 'Đang rải… ' : may ? 'Đang nghĩ… ' : 'Tới lượt · ') : '') + '<b>' + String(d).replace('-', '−') + '</b> điểm</span></div>'; };
  var len = chon !== undefined && (dao ? (chon + 6) % 12 : chon) > 5, tin = A ? F.tin : may ? '' : chon !== undefined ? 'Rải sang bên nào?' : gy ? 'Thử bốc ô đang tô, rải sang ' + (gy[1] > 0 !== ((dao ? (gy[0] + 6) % 12 : gy[0]) > 5) ? 'phải' : 'trái') + '.' : v.nuoc.length ? (T.an ? lgAi(v, -T.s.t) + ' vừa ăn được ' + T.an + ' điểm.' : lgAi(v, -T.s.t) + ' không ăn được quân nào.') : 'Chọn một ô dân ở ' + (v.kieu === 'hai' ? 'hàng dưới' : 'phía mình') + '.', d = T.s.an;
  return hang(-duoi) + '<div class="ban boq" role="group" aria-label="Bàn ô ăn quan">' + h + '</div>' + hang(duoi) +
    (het ? lgKq('oaq', v, { thang: Math.sign(d[0] - d[1]), chu: (T.s.kho >= 60 ? 'Nhiều lượt liền không ai ăn được nên chia đều quân còn lại. ' : 'Hết quan, tàn dân. ') + lgAi(v, 1) + ' ' + String(d[0]).replace('-', '−') + ' điểm, ' + lgAi(v, -1).toLowerCase() + ' ' + String(d[1]).replace('-', '−') + ' điểm.' })
      : '<p class="lgtin" role="status">' + tin + '</p>' + (A ? '<div class="lgd">' + lgNut('boqua', 'Xem ngay kết quả') + '</div>' : chon !== undefined ? '<div class="hai">' + lgNut('huong:' + (len ? 1 : -1), '← Sang trái', 'main') + lgNut('huong:' + (len ? -1 : 1), 'Sang phải →', 'main') + '</div>' : '<div class="lgd">' + lgNut('lui', 'Đi lại', '', !v.nuoc.length || (v.kieu === 'may' && v.ben < 0 && v.nuoc.length < 2)) + lgNut('goiy', 'Gợi ý', '', may) + '</div>'));
}
function oaqBam(o) { var v = LGV.oaq; if (S.lgA || v.xong) return; S.lgo = S.lgo === o ? undefined : o; render(); }
function oaqDat(v, m) {
  if (!m || S.lgA || v.xong) return; var s = oaqThe(v).s, F = [], tay = 0, tong = 0; v.nuoc.push(m); v.gy = null; S.lgo = undefined;
  LO.oqDi(s, m[0], m[1], function (k, o, x) { if (k === 'boc') tay = x; if (k === 'an') tong += x; F.push({ s: LO.oqChep(s), o: o, k: k, tin: k === 'boc' ? 'Bốc ' + x + ' quân.' : k === 'rai' ? (x ? 'Còn ' + x + ' quân trên tay.' : 'Hết quân trên tay.') : k === 'an' ? 'Ăn ' + x + ' điểm!' : k === 'non' ? 'Quan non, chưa được ăn.' : k === 'gieo' ? 'Hàng bên kia hết dân, phải gieo lại 5 dân.' : 'Hết quan rồi. Dân còn lại về bên của mình.' }); });
  if (s.xong) { v.xong = 1; lgXong('oaq', v, Math.sign(s.an[0] - s.an[1])); } lgLuu('oaq');
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { render(); return; } var A = S.lgA = { v: v, F: F, i: 0 }; render(); oaqChay(A);
}
function oaqChay(A) {
  var k = A.F[A.i].k; setTimeout(function () { if (S.lgA !== A) return; if (!lgDang() || !$('lgv')) { S.lgA = null; return; } if (++A.i >= A.F.length) { S.lgA = null; render(); return; } $('lgv').innerHTML = oaqVe(A.v); oaqChay(A); }, k !== 'rai' && k !== 'boc' ? 900 : A.i < 12 ? 270 : A.i < 40 ? 150 : 80);
}

/* ---------- Tháp Hà Nội: v = cọc của từng đĩa, đĩa 0 nhỏ nhất; nuoc = [từ cọc, tới cọc] ---------- */
var MAUDIA = ['#ef7a5f', '#f2b134', '#62b97f', '#4fb6c2', '#6aa6dc', '#a98ad6', '#ea8ab3'];
var thapDuoc = function (v, a, b) { var x = v.indexOf(a), y = v.indexOf(b); return x >= 0 && (y < 0 || y > x); };
function thapVe(v) {
  var it = Math.pow(2, v.n) - 1, gy = v.gy, n = v.nuoc.length, cuoi = v.nuoc[n - 1], roi = S.lgve === 'thap'; S.lgve = '';
  var h = '<div class="lgh luot"><b>Đã đi ' + n + ' nước</b><span class="g"></span><span class="s">Ít nhất là ' + it + '</span></div><div class="ban bth" style="--n:' + v.n + '" role="group" aria-label="Ba cọc">' + [0, 1, 2].map(function (c) {
    var D = []; v.v.forEach(function (x, i) { if (x === c) D.push(i); });
    return '<button data-lg="o:' + c + '" aria-label="Cọc ' + (c + 1) + (c === 2 ? ', cọc đích' : '') + ', ' + (D.length ? D.length + ' đĩa, trên cùng là đĩa ' + (D[0] + 1) : 'trống') + '" class="' + (S.lgo === c ? 'chon ' : '') + (gy && gy.nuoc.indexOf(c) >= 0 ? 'dau' : '') + '"><i class="coc"></i><span class="dias">' + D.map(function (i, j) { return '<i class="dia' + (!j && S.lgo === c ? ' dnhac' : '') + (!j && roi && cuoi[1] === c ? ' roi' : '') + '" style="width:' + Math.round(34 + 62 * i / Math.max(1, v.n - 1)) + '%;background:' + MAUDIA[i] + '">' + (i + 1) + '</i>'; }).join('') + '</span><small>' + (c === 2 ? 'Cọc 3, đích' : 'Cọc ' + (c + 1)) + '</small></button>';
  }).join('') + '</div>';
  if (v.xong) return h + '<div class="card pad lgkq vui" role="status"><b>🎉 Chuyển hết tháp rồi!</b><p class="s">Đi ' + n + ' nước' + (n === it ? ', không thể ít hơn được nữa.' : ', ít nhất có thể là ' + it + '.') + (v.goi ? ' Có dùng gợi ý ' + v.goi + ' lần.' : '') + '</p><div class="hai">' + lgNut('moi', 'Làm lại', v.n < 7 ? '' : 'main') + (v.n < 7 ? lgNut('thapto', 'Thêm một đĩa', 'main') : '') + '</div></div>';
  return h + '<p class="lgtin" role="status">' + (S.lgtin || (S.lgo !== undefined ? 'Bấm cọc muốn đặt đĩa xuống.' : gy ? 'Đưa đĩa trên cùng từ cọc ' + (gy.nuoc[0] + 1) + ' sang cọc ' + (gy.nuoc[1] + 1) + '. Từ đây còn ít nhất ' + gy.con + ' nước.' : 'Chuyển hết đĩa sang cọc 3. Bấm một cọc để nhấc đĩa trên cùng.')) + '</p><div class="lgd">' + lgNut('lui', 'Đi lại', '', !n) + lgNut('goiy', 'Gợi ý') + lgNut('moi', 'Làm lại từ đầu', '', !n) + '</div>';
}
function thapBam(c) {
  var v = LGV.thap, a = S.lgo; if (v.xong) return; S.lgtin = ''; S.lgo = undefined;
  if (a === undefined) { if (v.v.indexOf(c) < 0) S.lgtin = 'Cọc này không có đĩa.'; else S.lgo = c; }
  else if (a !== c) {
    if (!thapDuoc(v.v, a, c)) S.lgtin = 'Đĩa to không được nằm trên đĩa nhỏ hơn.';
    else { v.v[v.v.indexOf(a)] = c; v.nuoc.push([a, c]); v.gy = null; S.lgve = 'thap'; if (v.v.every(function (x) { return x === 2; })) { v.xong = 1; lgXong('thap', v, 0, v.goi ? null : ['thap.k' + v.n, v.nuoc.length]); } lgLuu('thap'); }
  } render();
}

/* ---------- Đoán mật mã: ro = báo rõ từng ô ---------- */
var MAC = [{ dai: 3, mau: 4, lap: 0, ro: 1, max: 8, ta: 'Mã 3 hình khác nhau, chọn trong 4 hình. App báo đúng sai từng ô.' }, { dai: 4, mau: 5, lap: 0, ro: 1, max: 8, ta: 'Mã 4 hình khác nhau, chọn trong 5 hình. App báo đúng sai từng ô.' }, { dai: 4, mau: 6, lap: 0, ro: 0, max: 10, ta: 'Mã 4 hình khác nhau, chọn trong 6 hình. App chỉ báo có bao nhiêu hình đúng, không nói ô nào.' }, { dai: 4, mau: 6, lap: 1, ro: 0, max: 10, ta: 'Mã 4 hình, một hình có thể xuất hiện nhiều lần. App chỉ báo số lượng.' }];
function maVe(v) {
  var k = MAC[v.cap - 1], may = v.kieu === 'may' && v.ai < 0, max = maMax(v), o = function (x, i, cls) { return '<span class="mao ' + (cls || '') + '" role="img" aria-label="' + HINHQ[x][0] + '">' + hinhQ(x) + '</span>'; }, DAUM = [['kho', '✕', 'không có'], ['lech', '↔', 'có, sai chỗ'], ['dung', '✓', 'đúng chỗ']];
  var h = '<div class="lgh luot"><b>' + (v.dat ? 'Người 1 đặt mã' : v.xong ? 'Hết ván' : may ? 'Máy đang đoán…' : v.kieu === 'may' ? 'Tới lượt mình' : v.kieu === 'hai' ? 'Người 2 đoán' : 'Đoán mã bí mật') + '</b><span class="g"></span><span class="s">' + (v.dat ? '' : 'Lần ' + Math.min(max, v.lan.length + (v.xong ? 0 : 1)) + '/' + max) + '</span></div>';
  if (v.lan.length) h += '<ol class="mal">' + v.lan.map(function (l, i) { return '<li><span class="mas">' + (v.kieu === 'may' ? lgAi(v, l.ai) : i + 1) + '</span>' + l.thu.map(function (x, j) { return '<span class="mac ' + (k.ro ? DAUM[l.o[j]][0] : '') + '">' + o(x) + (k.ro ? '<i aria-label="' + DAUM[l.o[j]][2] + '">' + DAUM[l.o[j]][1] + '</i>' : '') + '</span>'; }).join('') + (k.ro ? '' : '<span class="mad" role="img" aria-label="' + l.dung + ' đúng chỗ, ' + l.lech + ' sai chỗ"><span>✓ ' + l.dung + '</span><span>↔ ' + l.lech + '</span></span>') + '</li>'; }).join('') + '</ol>';
  if (v.xong) { var trung = v.lan[v.lan.length - 1].dung === k.dai, n = v.lan.length, ma = '<div class="madap"><span class="s">Mã bí mật</span>' + v.ma.map(function (x) { return o(x); }).join('') + '</div>'; return h + ma + (v.kieu === 'may' ? lgKqThi('ma', v, v.thang, v.thang ? lgAi(v, v.thang) + ' đoán ra ở lần thứ ' + n + '.' : 'Hết ' + max + ' lần mà chưa ai đoán ra.') : '<div class="card pad lgkq ' + (trung ? 'vui' : '') + '" role="status"><b>' + (trung ? '🎉 Đoán ra rồi!' : 'Hết lượt đoán') + '</b><p class="s">' + (trung ? 'Đoán đúng ở lần thứ ' + n + '.' + (v.goi ? ' Có dùng gợi ý ' + v.goi + ' lần.' : v.ky ? ' Ít lần nhất từ trước tới giờ!' : '') : 'Xem lại các lần đoán: lần nào báo nhiều dấu đúng nhất?') + '</p>' + lgNut('moi', v.kieu === 'hai' ? 'Đổi vai, đặt mã mới' : 'Mã mới', 'main full') + '</div>'); }
  var du = v.dang.length === k.dai;
  return h + '<div class="mad2" role="group" aria-label="Đang xếp">' + Array.from({ length: k.dai }, function (_, i) { var x = v.dang[i]; return '<button class="modd" data-lg="mab:' + i + '" aria-label="Ô ' + (i + 1) + ', ' + (x === undefined ? 'trống' : HINHQ[x][0] + ', bấm để bỏ') + '"' + (x === undefined || may ? ' disabled' : '') + '>' + (x === undefined ? '' : hinhQ(x)) + '</button>'; }).join('') + '</div><p class="lgtin" role="status">' + (may ? '' : v.tin || (v.dat ? 'Chọn ' + k.dai + ' hình làm mã. Đừng cho người kia nhìn nhé.' : !v.lan.length ? 'Chọn ' + k.dai + ' hình ở dưới rồi bấm Đoán.' : k.ro ? '✓ đúng chỗ, ↔ có nhưng sai chỗ, ✕ không có.' : '✓ số hình đúng chỗ, ↔ số hình có mà sai chỗ.')) + '</p>' +
    '<div class="quyc mah m' + k.mau + '" role="group" aria-label="Các hình">' + Array.from({ length: k.mau }, function (_, x) { return '<button data-lg="mah:' + x + '" aria-label="' + HINHQ[x][0] + '"' + (may || du || (!k.lap && v.dang.indexOf(x) >= 0) ? ' disabled' : '') + '>' + hinhQ(x) + '</button>'; }).join('') + '</div>' + '<div class="mahn">' + lgNut('madoan', v.dat ? 'Xong, đưa máy cho người 2' : 'Đoán', 'main full', !du || may) + (v.dat ? '' : '<div class="lgd">' + lgNut('goiy', 'Gợi ý', '', may) + '</div>') + '</div>';
}
var maMax = function (v) { return v.kieu === 'may' ? 16 : MAC[v.cap - 1].max; };
function maChon(x) { var v = LGV.ma, k = MAC[v.cap - 1]; if (v.xong || v.dang.length >= k.dai || (!k.lap && v.dang.indexOf(x) >= 0)) return; v.dang.push(x); v.tin = ''; render(); }
function maBo(i) { var v = LGV.ma; v.dang.splice(i, 1); v.tin = ''; render(); }
function maGui() {
  var v = LGV.ma, k = MAC[v.cap - 1]; if (v.xong || v.dang.length !== k.dai || (v.kieu === 'may' && v.ai < 0)) return;
  if (v.dat) { v.ma = v.dang; v.dang = []; v.dat = 0; v.tin = 'Mã đã giấu. Người 2 bắt đầu đoán.'; lgLuu('ma'); render(); return; } maDoan(v, v.dang.slice());
}
function maDoan(v, thu) {
  var k = MAC[v.cap - 1], r = LO.maCham(v.ma, thu); v.lan.push({ thu: thu, dung: r[0], lech: r[1], o: r[2], ai: v.ai }); if (v.ai > 0 || v.kieu !== 'may') v.dang = []; v.tin = ''; v.bc++;
  if (r[0] === k.dai) { v.xong = 1; v.thang = v.ai; lgXong('ma', v, v.ai, v.kieu === 'mot' && !v.goi ? ['ma.k' + v.cap, v.lan.length] : null); } else if (v.lan.length >= maMax(v)) { v.xong = 1; v.thang = 0; } else if (v.kieu === 'may') v.ai = -v.ai;
  lgLuu('ma'); render();
}
function maGoi(v) { if (v.dat || (v.kieu === 'may' && v.ai < 0)) return; var C = LO.maCon(MAC[v.cap - 1], v.lan); v.goi++; v.dang = LO.chon(C).slice(); v.tin = C.length === 1 ? 'Chỉ còn đúng một khả năng. App đã xếp sẵn, bấm Đoán nhé.' : 'Còn ' + C.length + ' mã khớp mọi lần báo. App xếp thử một mã trong đó.'; lgLuu('ma'); render(); }

/* ---------- Mọi nút ---------- */
function lgBatDau(g, o) {   // o: cài đặt riêng cho ván này, không ghi đè cài đặt đã nhớ
  var c = Object.assign({}, lgCd(g), o), chung = LGMOT[g] ? {} : { id: Date.now(), kieu: c.kieu, muc: c.muc }; S.lgo = undefined; S.lgP = null; S.lgve = ''; S.lgk = 'van'; S.lgA = null; if (LGV.cap) clearTimeout(LGV.cap.hen);
  if (LGLUOT[g]) { chung.ben = c.kieu === 'may' ? c.ben : 1; chung.nuoc = []; }
  if (g === 'cap') LGV.cap = capMoi(c); else if (g === 'quy') LGV.quy = quyMoi(c, o);
  else if (g === 'sudo') { var d = LO.sdTao(c.n, c.cap); LGV.sudo = Object.assign(chung, { n: c.n, cap: c.cap, hinh: c.n < 9 && c.hinh ? 1 : 0, de: d.de, giai: d.giai, b: d.de.slice(), nh: d.de.map(function () { return 0; }), ls: [], goi: 0, bao: c.n < 9 ? 1 : 0, o: null }); }
  else if (g === 'thap') LGV.thap = Object.assign(chung, { n: c.n, goi: 0, v: Array(c.n).fill(0), nuoc: [] });
  else if (g === 'ma') { var k = MAC[c.cap - 1]; LGV.ma = Object.assign(chung, { cap: c.cap, dat: c.kieu === 'hai' ? 1 : 0, ma: LO.chon(LO.maDs(k.dai, k.mau, k.lap)), lan: [], dang: [], ai: 1, bc: 0, goi: 0 }); }
  else if (g === 'oaq') LGV.oaq = Object.assign(chung, { non: c.non });
  else if (g === 'caro') LGV.caro = Object.assign(chung, { n: c.n, hai: c.hai });
  else LGV[g] = Object.assign(chung, { the: c.the, fen: lgFen(g, c) });
  if (g !== 'cap' && g !== 'quy') lgLuu(g);
}
var LGB = {
  cho: function (g, a) { S.lgn = Number(a); S.lgb = ''; render(); },
  mo: function (g, a) { S.lg = a; S.rb = ''; S.lgt = 'choi'; S.lgk = ''; S.lgb = ''; S.lgq = 0; S.lgY = scrollY; render(); scrollTo(0, 0); },
  phan: function (g, a) { S.lgt = a; S.lgb = ''; render(); },
  mobuoc: function (g, a) { var i = Number(a), o = $('lgb' + i), y = o.getBoundingClientRect().top, dang = o.classList.contains('mo'); S.lgb = dang ? -1 : i; render(); if (!dang) scrollBy(0, $('lgb' + i).getBoundingClientRect().top - y); },
  quan: function (g, a) { S.lgq = Number(a); render(); },
  thu: function (g, a) { var t = lgBuoc(g)[Number(a)].thu, o = Object.assign(LGLUOT[g] ? { ben: 1, hai: 0 } : LGMOT[g] ? {} : { kieu: 'mot' }, t); delete o.k; if (t.k === 'di') { S.lgt = 'luat'; S.lgq = 0; } else if (t.k === 'san') { S.lgk = 'san'; S.lgs = lgSanMoi(g === 'vua' ? 'v' : 't', t.q, t.cap); } else if (t.k === 'bai') { S.lgk = 'bai'; S.lgx = null; S.lgo = undefined; } else if (lgDoDang(g)) { lgHoi(g, o); return; } else lgBatDau(g, o); render(); scrollTo(0, 0); },
  thuthat: function (g) { var o = S.lgcho; S.lgcho = null; dlg.close(); lgBatDau(g, o); render(); scrollTo(0, 0); },
  cd: function (g, a) { var x = a.split(':'), o = {}; o[x[0]] = /^-?\d+$/.test(x[1]) ? Number(x[1]) : x[1]; lgCd(g, o); render(); },
  chu: function (g, a) { ls.set('lgchu', a); render(); },
  tiep: function () { S.lgk = 'van'; S.lgo = undefined; S.lgP = null; S.lgtin = ''; render(); scrollTo(0, 0); },
  moi: function (g) { var v = LGV[g], dang = S.lgk === 'van' && v; if (dang) { var o = {}; ['cap', 'tu', 'n', 'hinh', 'the', 'kieu', 'muc', 'hai', 'non'].forEach(function (k) { if (v[k] !== undefined && !(g === 'sudo' && k === 'hinh' && v.n === 9)) o[k] = v[k]; }); if (v.kieu === 'may') o.ben = v.ben; lgBatDau(g, o); } else lgBatDau(g); render(); scrollTo(0, 0); },
  san: function (g) { S.lgk = 'san'; if (!S.lgs || S.lgs.g !== (g === 'vua' ? 'v' : 't')) S.lgs = null; render(); scrollTo(0, 0); },
  bai: function () { S.lgk = 'bai'; S.lgx = null; S.lgo = undefined; render(); scrollTo(0, 0); },
  o: function (g, a) { var o = Number(a); if (S.lgk === 'san') lgSanDi(o); else if (S.lgk === 'bai') lgBaiDi(g, o); else if (g === 'caro') caroBam(o); else if (g === 'cap') capBam(o); else if (g === 'oaq') oaqBam(o); else if (g === 'thap') thapBam(o); else if (g === 'sudo') { var v = LGV.sudo; if (v.xong) return; v.o = v.o === o ? null : o; v.gy = null; v.tin = ''; render(); } else lgBamO(g, o); },
  phong: function (g, a) { var P = S.lgP, m = P && lgThe(g, LGV[g]).ds.find(function (x) { return LO.tu(x) === P.a && LO.den(x) === P.z && LO.phong(x) === Number(a); }); if (m) lgDi(g, m); },
  lui: function (g) { var v = LGV[g]; S.lgA = null; if (g === 'thap') { var c = v.nuoc.pop(); if (c) { v.v[v.v.indexOf(c[1])] = c[0]; v.xong = 0; v.gy = null; S.lgo = undefined; S.lgtin = ''; lgLuu(g); } render(); return; } var t = function () { return v.nuoc.length % 2 ? -1 : 1; }; v.nuoc.pop(); if (v.kieu === 'may') while (v.nuoc.length && t() !== v.ben) v.nuoc.pop(); v.xong = 0; v.gy = null; S.lgo = undefined; S.lgP = null; S.lgve = ''; lgLuu(g); render(); },
  goiy: function (g) { var v = LGV[g]; if (v.xong || S.lgA) return; if (g === 'thap') { v.gy = LO.thapGoi(v.v); v.goi++; S.lgo = undefined; S.lgtin = ''; render(); return; } if (g === 'ma') { maGoi(v); return; } if (v.kieu === 'may' && lgLuot(g, v) !== v.ben) return; var n = v.nuoc.length; if (g === 'oaq') v.gy = { n: n, m: LO.oqMay(oaqThe(v).s, 3, 500) }; else if (g === 'caro') v.gy = { n: n, m: LO.caroMay(caroThe(v), 3, 500) }; else if (v.gy && v.gy.n === n) v.gy.buoc = 2; else { var T = lgThe(g, v); v.gy = { n: n, buoc: 1, m: LO.mayDi(T.s, 3, T.ks, 600) }; S.lgo = undefined; } render(); },
  doa: function () { S.lgdoa = !S.lgdoa; render(); },
  dao: function (g) { LGV[g].dao = !LGV[g].dao; lgLuu(g); render(); },
  sanq: function (g, a) { S.lgs = lgSanMoi(S.lgs.g, Number(a), S.lgs.cap); render(); }, sanc: function (g, a) { S.lgs = lgSanMoi(S.lgs.g, S.lgs.q, Number(a)); render(); }, sanm: function () { S.lgs = lgSanMoi(S.lgs.g, S.lgs.q, S.lgs.cap); render(); },
  sanl: function () { var c = S.lgs; c.o = c.goc; c.con = (1 << c.sao.length) - 1; c.nuoc = []; c.chi = undefined; c.kho = false; render(); },
  sanu: function () { var c = S.lgs, x = c.nuoc.pop(); if (!x) return; c.o = x[0]; c.con = x[1]; c.chi = undefined; c.kho = false; render(); },
  sang: function () { var c = S.lgs, P = LO.sanGiai(c); if (P) c.chi = P[0]; else c.kho = true; render(); },
  baiq: function (g, a) { S.lgx = { g: g, i: S.lgx.i + Number(a) }; S.lgo = undefined; render(); }, baig: function () { S.lgx.chi = (S.lgx.chi || 0) + 1; S.lgx.tin = S.lgx.chi > 1 ? 'Đưa quân đang tô tới ô đang tô.' : 'Quân đang tô sẽ chiếu hết. Nó phải đi đâu?'; S.lgo = undefined; render(); },
  so: function (g, a) { sudoDien(Number(a)); }, but: function () { LGV.sudo.but = LGV.sudo.but ? 0 : 1; lgLuu('sudo'); render(); }, bao: function () { LGV.sudo.bao = LGV.sudo.bao ? 0 : 1; lgLuu('sudo'); render(); }, sdgoi: sudoGoi,
  sdlui: function () { var v = LGV.sudo, x = v.ls.pop(); if (!x) return; v.b[x[0]] = x[1]; v.nh[x[0]] = x[2]; x.slice(3).forEach(function (y) { v.nh[y[0]] = y[1]; }); v.o = x[0]; v.gy = null; v.tin = ''; v.xong = 0; lgLuu('sudo'); render(); },
  thapto: function () { lgBatDau('thap', { n: LGV.thap.n + 1 }); render(); scrollTo(0, 0); },
  capup: function () { LGV.cap.xem = 0; LGV.cap.bc++; render(); },
  quyc: function (g, a) { quyBam(LGV.quy, Number(a)); }, quylui: function () { var v = LGV.quy; if (!v.xg) v.dat.pop(); v.sai = []; render(); },
  huong: function (g, a) { if (S.lgo !== undefined) oaqDat(LGV.oaq, [S.lgo, Number(a)]); }, boqua: function () { S.lgA = null; render(); }, mah: function (g, a) { maChon(Number(a)); }, mab: function (g, a) { maBo(Number(a)); }, madoan: function () { maGui(); },
  quytiep: function () { var v = LGV.quy; v.cau++; quyCau(v); render(); }
};
var lgDoDang = function (g) { var v = lgVan(g); return lgDo(g, v) && (!v.nuoc || v.nuoc.length > 3); };
function lgHoi(g, o) { S.lgcho = o; box('Đang có ván dở', '<div class="in"><p>' + lgMoTa(g, lgVan(g)) + '. Mở ván mới sẽ thay ván này.</p><div class="hai"><button class="btn" data-lg="giuvan">Chơi tiếp ván cũ</button><button class="btn main" data-lg="thuthat">Mở ván mới</button></div></div>'); }
LGB.giuvan = function () { dlg.close(); LGB.tiep(); };
function lgBam(b) { var x = b.dataset.lg, i = x.indexOf(':'), k = i < 0 ? x : x.slice(0, i); S.lgF = document.activeElement === b ? x : ''; LGB[k](S.lg, i < 0 ? '' : x.slice(i + 1)); }
function lgLui() {   // nút quay lại; trả true nếu đã xử lý
  if (S.lgk) { S.lgk = ''; S.lgA = null; S.lgtin = ''; S.lgo = undefined; S.lgP = null; render(); scrollTo(0, 0); return true; }
  if (S.lg === 'rubik' && RB.lui()) return true;
  if (S.lg) { S.lg = ''; render(); scrollTo(0, S.lgY || 0); return true; } return false;
}

/* Rubik: phần tính và bài dạy ở rubik.js, màn hình ở xem-rubik.js. Không có ván, không thuộc LD. S.rb = đường đi trong phần Rubik */
var RBM = { ic: 'rubikd', mau: '#d3ddfb', phu: '7 loại khối, chơi trên máy, công thức, tìm lời giải, bấm giờ' };
var RB = window.XEMRB({
  S: S, $: $, ic: ic, z2: z2, LS: ls, bao: function (chu) { hoanBao(chu, 'rubik'); },
  ve: function (giu) {   // giu: vẽ lại tại chỗ, giữ nút đang chọn cho bàn phím và trình đọc màn hình
    var e = document.activeElement, v = main.contains(e) && e.dataset.rb; render(); if (!giu) { scrollTo(0, 0); return; }
    var b = v && [].find.call(main.querySelectorAll('[data-rb]'), function (x) { return x.dataset.rb === v; }); if (b) b.focus({ preventScroll: true });
  }
});

/* ---------- Bài tập bảng trắng: đề sinh ở bai-tap.js. Mọi nút đi qua data-bt="lệnh:giá trị" ----------
   Mỗi bé mỗi ngày một dòng gn, cột gia ghi các bài: loại.bậc.lượt.kết quả, cách nhau dấu cách. Kết quả: d tự làm, g cần gợi ý, c chưa được, k không thích.
   Chưa ai chấm hay đổi bài thì chưa có dòng nào, hai máy vẫn ra cùng một đề vì tính từ id của bé và ngày.
   Cài đặt của mỗi bé là một dòng gn riêng. S.btM = phần đang xem, S.btN = 1 khi xem bài ngày mai, S.btK = bài đang mở trong Kho bài */
var BT = window.BAITAP, BTKQ = { d: 'Tự làm được', g: 'Cần gợi ý', c: 'Chưa được', k: 'Không thích' }, btLoai = function (k) { return BT.DS.find(function (x) { return x.k === k; }); };
PH.bt = { luu: 'Bài tập bảng trắng', ten: 'buổi bài tập', f: [['dip', 'Buổi này con thế nào (ví dụ con mệt, thích bài cá sấu)', 'text']] };
/* Nối app với van-nien.js. Ngày lễ được nhắc lưu chung cả nhà ở bảng gn, không có thì không nhắc gì */
PH.lcd = { luu: 'Cài đặt lịch', ten: 'cài đặt lịch', f: [['noidung', 'Ngày lễ được nhắc', 'text']] };
var VN = window.VANNIEN({
  S: S, esc: esc, ic: ic, iso: iso, pt: pt, dn: dn, fromDn: fromDn, last: last, addM: addM, dmy: dmy, THU: THU, thu: thu, rel: rel, toLunar: toLunar, fromLunar: fromLunar, today: today, dlg: dlg,
  toi: function () { return toi(); }, nguoi: function () { return D.tv.filter(function (p) { return p.sinh; }); },
  moc: function (a, b) { return occ(a, b).filter(function (o) { return o.t !== 'le'; }); }, dong: function (o) { return evRow(o); }, them: calNha,
  le: function () { var r = D && gnL('lcd')[0]; return r ? r.noidung : ''; },
  datLe: function (s) { var r = gnL('lcd')[0]; return push([r ? { t: 'gn', id: r.id, d: { noidung: s } } : { t: 'gn', id: rid(), n: 1, d: { phan: PH.lcd.luu, ten: 'Ngày lễ được nhắc', noidung: s } }]); },
  noi: function () { return !!(lichApi() && ls.get('lichma')); }, form: function (t, pre) { form(t, null, t === 'kh' ? Object.assign({ trangthai: 'Chưa làm' }, pre) : pre); }, bao: function (s) { hoanBao(s); },
  hop: function (ten, h) { box(ten, '<div class="in vn">' + h + '</div>'); }, mo: function () { if (S.tab !== 'cal') { sang('cal'); S.y = 1; VN.batDau(); } },
  ve: function vnVe(giu) {   // giu: vẽ lại tại chỗ, không cuộn lên đầu, giữ nút đang chọn cho bàn phím và trình đọc màn hình
    if (dangVe) { setTimeout(function () { vnVe(true); }); return; }   // ô đang gõ bị gỡ giữa lúc vẽ thì tự báo đổi, vẽ lại sau
    var e = document.activeElement, v = main.contains(e) && e.dataset.vl, o = main.contains(e) && e.id === 'vlAy'; render(); if (o && $('vlAy')) { $('vlAy').focus({ preventScroll: true }); $('vlAy').setSelectionRange(4, 4); } if (!giu) { scrollTo(0, 0); return; }
    var b = v && [].find.call(main.querySelectorAll('[data-vl]'), function (x) { return x.dataset.vl === v; }); if (b) b.focus({ preventScroll: true });
  }
});
PH.btc = { luu: 'Cài đặt bài tập', ten: 'cài đặt bài tập', f: [['noidung', 'Cài đặt', 'text']] };
var btBe = function (t) { return D.tv.filter(function (p) { return p.sinh && p.sinh <= t && months(p.sinh, t) >= 30 && months(p.sinh, t) < 96; }); };
var btAi = function () { var K = btBe(today()); return K.find(function (p) { return p.ten === S.btA; }) || K[0]; };
var btDoc = function (s) { return String(s || '').split(/\s+/).map(function (x) { var m = /^([a-z]+)\.([1-4])\.(\d{1,3})\.([dgck]?)$/.exec(x); return m && btLoai(m[1]) ? [m[1], Number(m[2]), Number(m[3]), m[4]] : null; }).filter(Boolean); };
var btViet = function (L) { return L.map(function (x) { return x.join('.'); }).join(' '); };
var btChuKq = function (L) { return L.filter(function (x) { return x[3]; }).map(function (x) { return btLoai(x[0]).ten + ' (bậc ' + x[1] + '): ' + BTKQ[x[3]].toLowerCase(); }).join('\n'); };
/* Một thay đổi của buổi: { tu: bài cũ, den: bài mới, cham: 1 nếu chỉ đổi kết quả }. Gửi kèm trong hàng chờ để khi máy kia vừa chấm bài khác thì cả hai đều còn */
var btCung = function (x) { return function (y) { return x[0] === y[0] && Number(x[1]) === Number(y[1]) && Number(x[2]) === Number(y[2]); }; };
function btNhap(L, o) {
  L = L.map(function (x) { return x.slice(); }); var i = o.tu ? L.findIndex(btCung(o.tu)) : -1, j = L.findIndex(btCung(o.den));
  if (o.cham) { if (j >= 0) L[j][3] = o.den[3]; else if (o.den[3]) L.push(o.den.slice()); } else if (j < 0) { if (i >= 0 && !L[i][3]) L[i] = o.den.slice(); else L.push(o.den.slice()); }
  return L;
}
function btHop(A, B) {   // gộp hai dòng của cùng một ngày, bài nào đã chấm thì giữ
  A = A.map(function (x) { return x.slice(); }); B.forEach(function (x) { if (!x[3]) return; var i = A.findIndex(btCung(x)); if (i < 0) i = A.findIndex(function (y) { return y[0] === x[0] && !y[3]; }); if (i < 0) A.push(x.slice()); else if (!A[i][3]) A[i] = x.slice(); }); return A;
}
var btSoan = function (L) { return { gia: btViet(L), noidung: btChuKq(L) }; };
function btGop() {   // hai máy cùng tạo dòng cho một buổi: gộp vào dòng đầu, bỏ dòng sau
  if (C.demo || Q.length) return; var co = {}, out = [];
  (base.gn || []).forEach(function (r) { if (r.phan !== PH.bt.luu || !r.ngay || !r.ai || !btDoc(r.gia).length) return; var k = r.ai + '|' + r.ngay, a = co[k]; if (!a) { co[k] = { r: r, L: btDoc(r.gia), dip: r.dip || '', n: 1 }; return; } a.L = btHop(a.L, btDoc(r.gia)); if (r.dip && a.dip.indexOf(r.dip) < 0) a.dip = [a.dip, r.dip].filter(Boolean).join('. '); a.n++; out.push({ t: 'gn', id: r.id, x: 1, gop: 1 }); });
  if (!out.length) return; Object.keys(co).forEach(function (k) { var a = co[k]; if (a.n > 1) out.push({ t: 'gn', id: a.r.id, d: Object.assign(btSoan(a.L), { dip: a.dip }) }); }); push(out);
}
function btBuoi(p) {   // các buổi đã ghi, cũ trước. Hai máy lỡ tạo hai dòng cho một ngày thì gộp, bài nào đã chấm thì giữ
  var N = {}, L = []; gnL('bt').forEach(function (r) {
    if (r.ai !== p.ten || !r.ngay) return; var b = btDoc(r.gia), o = N[r.ngay]; if (!b.length) return; if (!o) { L.push(N[r.ngay] = { ngay: r.ngay, bai: b, r: r }); return; }
    o.bai = btHop(o.bai, b);
  }); return L.sort(function (a, b) { return a.ngay < b.ngay ? -1 : 1; });
}
function btCd(p) {   // so = số bài mỗi buổi, cap = mỗi hình có mấy miếng, ko = hình nhà không có, dat = bậc tự đặt
  var r = gnL('btc').find(function (x) { return x.ai === p.ten; }), c = { so: 4, cap: 6, ko: [], dat: {}, r: r };
  String(r && r.noidung || '').split(';').forEach(function (x) { var i = x.indexOf('='), k = x.slice(0, i).trim(), v = x.slice(i + 1).trim(); if (k === 'so' && /^[345]$/.test(v)) c.so = Number(v); if (k === 'cap' && /^\d{1,2}$/.test(v)) c.cap = Number(v);
    if (k === 'ko') c.ko = v.split(' ').filter(function (e) { return BT.HINH.some(function (h) { return h[1] === e; }); }); if (k === 'dat') v.split(' ').forEach(function (y) { var m = /^([a-z]+):([1-4]):(\d{4}-\d\d-\d\d)$/.exec(y); if (m && btLoai(m[1])) c.dat[m[1]] = [Number(m[2]), m[3]]; }); });
  return c;
}
var btCdGhi = function (p, c) { var d = { noidung: 'so=' + c.so + ';cap=' + c.cap + ';ko=' + c.ko.join(' ') + ';dat=' + Object.keys(c.dat).map(function (k) { return k + ':' + c.dat[k].join(':'); }).join(' ') }; return c.r ? { t: 'gn', id: c.r.id, d: d } : { t: 'gn', id: rid(), n: 1, d: Object.assign({ phan: PH.btc.luu, ai: p.ten, ten: 'Cài đặt bài tập của ' + p.ten }, d) }; };
function btNgay(p, ng) {   // bài của một ngày. Bậc chỉ tính từ các buổi trước, nên chấm xong đề hôm đó không đổi
  var A = btBuoi(p), o = A.find(function (x) { return x.ngay === ng; }), c = btCd(p); return { ngay: ng, r: o && o.r, bai: o ? o.bai : BT.ngay(c.so, dn(ng), A.filter(function (x) { return x.ngay < ng; }), c.dat), cd: c };
}
var btHat = function (p, ng, x) { return p.id + '|' + ng + '|' + x[2]; }, btDe = function (p, ng, x, c) { return BT.de(x[0], x[1], btHat(p, ng, x), c); };
var btGhi = function (p, N, doi, them) { var d = btSoan(N.bai); return push([N.r ? { t: 'gn', id: N.r.id, d: d, g: { gia: N.r.gia || '' }, bt: doi ? [doi] : [] } : { t: 'gn', id: rid(), n: 1, d: Object.assign({ phan: PH.bt.luu, ai: p.ten, ngay: N.ngay, ten: 'Buổi ' + dmy(N.ngay) }, d) }].concat(them || [])); };
var btNut = function (lenh, chu, cls, khoa) { return '<button class="btn ' + (cls || '') + '" data-bt="' + esc(lenh) + '"' + (khoa ? ' disabled' : '') + '>' + chu + '</button>'; }, btLink = function (lenh, chu) { return '<button class="link" data-bt="' + esc(lenh) + '">' + chu + '</button>'; };
var btSeg = function (ten, L, v, cls) { return '<div class="seg two ' + (cls || '') + '" role="group" aria-label="' + ten + '">' + L.map(function (x) { return '<button data-bt="' + esc(x[0]) + '" class="' + (x[0] === v ? 'on' : '') + '" aria-pressed="' + (x[0] === v) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>'; };
var btBac = function (b) { return '<span class="btb" role="img" aria-label="Bậc ' + b + ' trên 4">' + [1, 2, 3, 4].map(function (i) { return '<i' + (i <= b ? ' class="on"' : '') + '></i>'; }).join('') + '</span>'; };
function btCan(L, c) {   // miếng cần lấy cho một hay nhiều đề
  var n = {}, s = []; L.forEach(function (d) { d.can.forEach(function (x) { n[x[0]] = (n[x[0]] || 0) + x[1]; }); s = s.concat(d.so); });
  var H = Object.keys(n), z = {}; s.forEach(function (x) { z[x] = (z[x] || 0) + 1; }); s = Object.keys(z).map(function (k) { return k + (z[k] > 1 ? ' (' + z[k] + ' miếng)' : ''); });
  var du = H.reduce(function (t, e) { return t + (c.ko.indexOf(e) >= 0 ? n[e] : c.cap ? Math.max(0, n[e] - c.cap) : 0); }, 0);
  return H.length || s.length ? '<div class="btcan">' + H.map(function (e) { return '<span>' + e + ' ' + n[e] + '</span>'; }).join('') + (s.length ? '<span>Số ' + s.join(', ') + '</span>' : '') + '</div>' + (du ? '<p class="s">Nhà mình thiếu ' + du + ' miếng, vẽ tay phần đó.</p>' : '') : '';
}
var btBang = function (d) { return '<div class="bang">' + d.de + d.khoVe + '</div>'; };
function btThan(d, x, khoa, c) {   // phần chung của thẻ bài: đề, lời nói, miếng cần lấy, gợi ý, đáp án
  var mo = S.btO || {}, can = btCan([d], c), l = btLoai(x[0]);
  return btBang(d) + '<p class="btnoi">“' + esc(d.noi) + '”</p>' + (can ? '<div class="lb">Cần lấy</div>' + can : '') +
    '<div class="hai">' + ['g:Gợi ý', 'd:Đáp án'].map(function (y) { var k = khoa + y.charAt(0), on = !!mo[k]; return '<button class="btn" data-bt="mo:' + k + '" aria-expanded="' + on + '">' + (on ? 'Ẩn ' + y.slice(2).toLowerCase() : y.slice(2)) + '</button>'; }).join('') + '</div>' +
    (mo[khoa + 'g'] ? '<div class="luuy"><b>Khi con bí</b>' + esc(d.goi) + '<b class="btx">Con làm được rồi thì hỏi thêm</b>' + esc(l.hoi) + '</div>' : '') + (mo[khoa + 'd'] ? '<div class="bang dap">' + d.dap + '</div>' : '');
}
function vBt(t) {
  var K = btBe(t); if (!K.length) return '<div class="card pad">Mục này ra bài cho bé từ 2 tuổi rưỡi tới dưới 8 tuổi. Thêm con vào Thành viên và ghi ngày sinh là dùng được.</div>';
  var p = btAi(), m = S.btM || 'nay';
  return (K.length > 1 ? btSeg('Bài của ai', K.map(function (x) { return ['ai:' + x.ten, x.ten + ' · ' + age(x.sinh)]; }), 'ai:' + p.ten) : '') + btSeg('Phần', [['tab:nay', 'Hôm nay'], ['tab:lo', 'Lộ trình'], ['tab:kho', 'Kho bài'], ['tab:cd', 'Cài đặt']], 'tab:' + m) + { nay: btVNay, lo: btVLo, kho: btVKho, cd: btVCd }[m](p, t);
}
function btMo(p, N, i) {   // bài thứ i có đang mở không: theo lần bấm gần nhất, chưa bấm thì chỉ mở bài chưa chấm đầu tiên
  i = Number(i); var x = N.bai[i], v = (S.btX || {})[btKhoa(p, N.ngay, x)]; return v !== undefined ? v : N.ngay > today() || (!x[3] && N.bai.findIndex(function (y) { return !y[3]; }) === i);
}
function btVNay(p, t) {
  var mai = !!S.btN, ng = mai ? fromDn(dn(t) + 1) : t, N = btNgay(p, ng), L = N.bai.map(function (x) { return btDe(p, ng, x, N.cd); }), cham = N.bai.filter(function (x) { return x[3]; }).length, A = btBuoi(p), xong = !mai && cham === N.bai.length;
  return btSeg('Ngày', [['ngay:0', 'Hôm nay'], ['ngay:1', 'Ngày mai']], 'ngay:' + (mai ? 1 : 0)) +
    '<div class="card pad btdau"><b>' + thu(ng) + ', ' + dmy(ng).slice(0, 5) + '</b><p class="s">' + N.bai.length + ' bài' + (mai ? '. Xem trước để chuẩn bị. Đề có thể đổi sau khi chấm bài hôm nay.' : cham ? ', đã chấm ' + cham : '. Con mệt thì dừng, không cần làm hết.') + '</p><details' + (S.btCan ? ' open' : '') + ' class="btct"><summary data-bt="can">Nam châm cho cả buổi</summary>' + (btCan(L, N.cd) || '<p class="s">Buổi này chỉ cần bút.</p>') + '</details>' + btNut('giay:nay', 'Xem bản A4 để in', 'full') + '</div>' +
    N.bai.map(function (x, i) {
      var l = btLoai(x[0]), bay = BT.bacCua(x[0], A, N.cd.dat).bac, mo = btMo(p, N, i), doi = x[3] && bay !== BT.bacCua(x[0], A.filter(function (y) { return y.ngay < ng; }), N.cd.dat).bac ? 'Lần tới dạng này ra ở bậc ' + bay + ': ' + l.bac[bay - 1].toLowerCase() + '.' : '';
      return '<section class="card pad btc' + (mo ? '' : ' gon') + '" id="btB' + i + '" aria-label="Bài ' + (i + 1) + '"><button class="btt" data-bt="gon:' + i + '" aria-expanded="' + mo + '"><span class="lgso' + (x[3] ? ' xg' : '') + '">' + (x[3] ? '✓' : i + 1) + '</span><span class="g"><b>' + l.ten + '</b><span class="s">' + (x[3] ? BTKQ[x[3]] + ' · ' : i === 0 ? 'Khởi động · ' : '') + l.bac[x[1] - 1] + '</span></span>' + btBac(x[1]) + '<span class="btmt">' + ic('right') + '</span></button>' + (doi ? '<p class="s btdoi" role="status">' + doi + '</p>' : '') + (!mo ? '' : btThan(L[i], x, i, N.cd) +
        (mai ? '' : '<div class="lb">Con làm thế nào?</div><div class="btkq" role="group" aria-label="Kết quả bài ' + (i + 1) + '">' + Object.keys(BTKQ).map(function (k) { return '<button data-bt="cham:' + i + ':' + k + '" class="' + (x[3] === k ? 'on' : '') + '" aria-pressed="' + (x[3] === k) + '">' + BTKQ[k] + '</button>'; }).join('') + '</div>') +
        (x[3] ? '<p class="s">Bấm lại kết quả để bỏ chấm. Bỏ chấm rồi mới đổi bài được.</p>' : '<div class="cphu">' + btLink('chon:' + i, S.btD === String(i) ? 'Thôi đổi' : 'Đổi bài') + '</div>' + (S.btD !== String(i) ? '' : '<div class="btkq">' + btNut('doi:' + i, 'Đề khác') + btNut('dang:' + i, 'Dạng khác') + btNut('bac:' + i + ':-1', 'Dễ hơn', '', x[1] < 2) + btNut('bac:' + i + ':1', 'Khó hơn', '', x[1] > 3) + '</div>'))) + '</section>';
    }).join('') + (mai ? '' : '<div class="card pad"><b>' + (xong ? 'Xong buổi hôm nay' : 'Ghi chú buổi học') + '</b><p class="s">' + (N.r && N.r.dip ? esc(N.r.dip) : 'Con thích bài nào, kẹt ở đâu, lúc đó con có mệt không.') + '</p>' + btNut('ghichu', N.r && N.r.dip ? 'Sửa ghi chú' : 'Ghi chú', 'full') + '</div>');
}
function btVLo(p, t) {
  var A = btBuoi(p), c = btCd(p), tu = fromDn(dn(t) - 27), B = A.filter(function (x) { return x.ngay >= tu && x.bai.some(function (y) { return y[3]; }); }), T = B.reduce(function (o, x) { return o.concat(x.bai.filter(function (y) { return y[3]; })); }, []), tl = T.filter(function (y) { return y[3] === 'd'; }).length;
  return '<div class="card pad nums"><div><b>' + B.length + '</b><span>buổi trong 4 tuần</span></div><div><b>' + T.length + '</b><span>bài đã chấm</span></div><div><b>' + tl + '</b><span>bài tự làm được</span></div></div>' +
    Object.keys(BT.NHOM).map(function (g) { return '<h2>' + BT.NHOM[g] + '</h2><div class="card">' + BT.DS.filter(function (x) { return x.nhom === g; }).map(function (l) { var v = BT.bacCua(l.k, A, c.dat), cu = ''; A.forEach(function (n) { n.bai.forEach(function (y) { if (y[0] === l.k && y[3]) cu = BTKQ[y[3]].toLowerCase() + ' ' + dmy(n.ngay).slice(0, 5); }); });
      return '<button class="row" data-bt="xem:' + l.k + ':' + v.bac + '"><span class="g"><span class="t">' + l.ten + '</span><br><span class="s">' + l.ren + '</span><br><span class="s">' + (cu ? 'Gần nhất: ' + cu + (v.d && v.bac < 4 ? '. Tự làm liền ' + v.d + '/3 lần' : '') : 'Chưa làm') + '</span></span>' + btBac(v.bac) + '</button>'; }).join('') + '</div>'; }).join('') +
    '<p class="hint">Tự làm được 3 lần liền thì lên một bậc, 2 lần liền chưa được thì xuống một bậc. “Cần gợi ý” thì giữ nguyên. Bài đầu buổi dễ hơn một bậc nếu lần trước con chưa tự làm được. Đây là quy tắc của app để chọn đề vừa sức, không phải thước đo phát triển.</p>' +
    '<h2>Các buổi đã học</h2>' + card(A.slice().reverse().filter(function (x) { return x.bai.some(function (y) { return y[3]; }) || x.r.dip; }).slice(0, S.all ? 400 : 8).map(function (x) { return '<button class="row" data-open="gn:' + esc(x.r.id) + '"><span class="g"><span class="t">' + thu(x.ngay) + ', ' + dmy(x.ngay).slice(0, 5) + '</span><br><span class="s">' + (esc(btChuKq(x.bai)).replace(/\n/g, '<br>') || 'Chưa chấm bài nào') + (x.r.dip ? '<br>Ghi chú: ' + esc(x.r.dip) : '') + '</span></span></button>'; }), 'Chưa có buổi nào. Chấm một bài ở phần Hôm nay là có dòng đầu tiên.') +
    (A.length > 8 ? '<button class="btn full" data-act="all">' + (S.all ? 'Thu gọn' : 'Xem tất cả') + '</button>' : '');
}
function btKho(p) { var c = btCd(p), k = S.btK = S.btK || { k: 'sudo', b: BT.bacCua('sudo', btBuoi(p), c.dat).bac, h: 0 }; return { k: k, x: [k.k, k.b, k.h, ''], c: c, hat: btHat(p, today(), [k.k, k.b, k.h]) }; }
function btVKho(p) {
  var o = btKho(p), co1 = btNgay(p, today()).bai.find(btCung(o.x)), l = btLoai(o.k.k), d = BT.de(l.k, o.k.b, o.hat, o.c), bay = BT.bacCua(l.k, btBuoi(p), o.c.dat).bac;
  return Object.keys(BT.NHOM).map(function (g) { return '<div class="lb">' + BT.NHOM[g] + '</div><div class="chips btch" role="group" aria-label="' + BT.NHOM[g] + '">' + BT.DS.filter(function (x) { return x.nhom === g; }).map(function (x) { return '<button data-bt="xem:' + x.k + '" class="' + (x === l ? 'on' : '') + '" aria-pressed="' + (x === l) + '">' + x.ten + '</button>'; }).join('') + '</div>'; }).join('') +
    '<section class="card pad btc" id="btK"><div class="btt"><span class="g"><b>' + l.ten + '</b><span class="s">Rèn: ' + l.ren.charAt(0).toLowerCase() + l.ren.slice(1) + '</span></span></div>' + btSeg('Bậc', [1, 2, 3, 4].map(function (b) { return ['kb:' + b, 'Bậc ' + b]; }), 'kb:' + o.k.b) + '<p class="s btm">' + l.bac[o.k.b - 1] + (bay === o.k.b ? '. Đây là bậc hiện nay của ' + esc(p.ten) : '') + '.</p>' + btThan(d, o.x, 'k', o.c) +
    '<div class="hai btn2">' + btNut('kde', 'Đề khác', 'main') + btNut('kthem', co1 ? co1[3] ? 'Đã làm hôm nay' : 'Đã có hôm nay' : 'Thêm vào hôm nay', '', !!co1) + '</div>' + btNut('giay:kho', 'In 4 đề cùng dạng', 'full') + '<div class="cphu">' + (bay === o.k.b ? '' : btLink('dat', 'Chọn bậc ' + o.k.b + ' cho ' + esc(p.ten))) + '</div></section>';
}
function btVCd(p) {
  var c = btCd(p), li = function (a, b) { return '<li><b>' + a + '</b> ' + b + '</li>'; }, ng = function (u, x) { return '<a href="' + u + '" target="_blank" rel="noopener">' + x + '</a>'; };
  return '<div class="card pad"><div class="lb btl0">Số bài mỗi buổi</div>' + btSeg('Số bài mỗi buổi', [['so:3', '3 bài'], ['so:4', '4 bài'], ['so:5', '5 bài']], 'so:' + c.so) + '<div class="lb">Mỗi hình nam châm có khoảng mấy miếng</div>' + btSeg('Số miếng', [['cap:4', '4'], ['cap:6', '6'], ['cap:8', '8'], ['cap:0', 'Vẽ tay được']], 'cap:' + c.cap) +
    '<div class="lb">Nhà mình có những hình nào</div><div class="chips" role="group" aria-label="Hình nam châm">' + BT.HINH.map(function (h) { var co = c.ko.indexOf(h[1]) < 0; return '<button data-bt="hinh:' + h[1] + '" class="' + (co ? 'on' : '') + '" aria-pressed="' + co + '">' + h[1] + ' ' + h[0] + '</button>'; }).join('') + '</div><p class="hint">Bỏ chọn hình không có. App ưu tiên ra đề đủ miếng, thiếu thì báo để vẽ thêm. Buổi hôm nay chưa chấm sẽ đổi theo.</p></div>' +
    '<h2>Đọc thêm</h2><details class="card khn2"><summary>Cách dùng mỗi ngày</summary><div class="btcach"><ol>' + li('Vẽ trước khi gọi con.', 'Mở “Hôm nay”, vẽ khung và gắn nam châm theo hình. Xem “Ngày mai” nếu muốn chuẩn bị từ tối.') + li('Đọc câu trong ngoặc kép rồi chờ.', 'Để con tự thử, đếm thầm tới mười trước khi giúp.') + li('Giúp từng nấc.', 'Hỏi một câu, rồi chỉ vào chỗ cần nhìn, cuối cùng mới làm mẫu một ô. Đừng làm hộ cả bài.') + li('Hỏi “vì sao con nghĩ vậy”.', 'Con nêu được lý do hợp lý thì tính là đúng, dù khác đáp án.') + li('Dừng khi con chán.', 'Bấm “Không thích” thì dạng đó nghỉ khoảng hai tuần.') + li('Chấm ngay sau khi xong.', 'App dùng kết quả này để chọn bậc cho lần sau, hai điện thoại cùng thấy.') + '</ol></div></details>' +
    '<details class="card khn2"><summary>Vì sao chọn như vậy</summary><div class="btcach"><ul>' +
    li('Làm bằng tay.', 'Tổng hợp 29 nghiên cứu cho thấy luyện không gian với đồ vật thật giúp môn toán nhiều hơn luyện không có đồ vật. ' + ng('https://www.nature.com/articles/s41539-022-00128-9', 'Hawes và cộng sự, 2022')) +
    li('Chơi có người lớn dẫn.', 'Với toán đầu đời, chơi có hướng dẫn cho kết quả tốt hơn dạy trực tiếp ở mức nhỏ. ' + ng('https://pmc.ncbi.nlm.nih.gov/articles/PMC9545698', 'Skene và cộng sự, 2022')) +
    li('Khó dần, lặp lại.', 'Kỹ năng nhớ và tự kiểm soát chỉ tiến bộ khi được luyện nhiều lần và tăng dần độ khó. Tổng quan này xét trẻ từ 4 tuổi. ' + ng('https://hceconomics.uchicago.edu/research/published-research/interventions-shown-aid-executive-function-development-children-4-12', 'Diamond và Lee, 2011')) +
    li('Suy luận loại trừ.', 'Trẻ 3 đến 5 tuổi bắt đầu làm được trong thí nghiệm, nhưng nghiên cứu lặp lại cho thấy tới 5 tuổi mới vững. Vì thế bậc 3, 4 của “Ai ở nhà nào” khó với bé 3 tuổi. ' + ng('https://www.sciencedirect.com/science/article/abs/pii/S0010027716301263', 'Mody và Carey, 2016') + ' · ' + ng('https://www.sciencedirect.com/science/article/abs/pii/S0010027720303267', 'Nghiên cứu lặp lại, 2020')) +
    li('Theo bậc và theo dõi.', 'Hướng dẫn dạy toán cho trẻ 3 đến 6 tuổi của Bộ Giáo dục Mỹ khuyên dạy số theo trình tự (bằng chứng mức vừa) và chọn bài theo mức con đang có (bằng chứng mức thấp). ' + ng('https://ies.ed.gov/ncee/wwc/practiceguide/18', 'WWC')) +
    '</ul><p class="s">Thứ tự các bậc, ngưỡng lên xuống và bậc bắt đầu là do app tự đặt, chưa có nghiên cứu nào kiểm chứng đúng bộ bài này.</p></div></details>';
}

/* Bản A4: mỗi tờ 4 bài, kích thước cố định 794 x 1123. Trên máy tính thì in, trên điện thoại thì đổi thành ảnh để gửi hoặc in từ bảng chia sẻ */
function btGiay(kieu) {
  var p = btAi(), t = today(), c = btCd(p), L, ten, ng = S.btN ? fromDn(dn(t) + 1) : t;
  if (kieu === 'kho') { var o = btKho(p), l = btLoai(o.k.k), co = {}; L = []; for (var i = 0; L.length < 4 && i < 30; i++) { var d = BT.de(l.k, o.k.b, btHat(p, t, [l.k, o.k.b, o.k.h + i]), c); if (co[d.de] && i < 26) continue; co[d.de] = 1; L.push([l.ten, d]); } ten = l.ten + ', bậc ' + o.k.b; }
  else { var N = btNgay(p, ng); L = N.bai.map(function (x) { return [btLoai(x[0]).ten, btDe(p, ng, x, c)]; }); ten = 'Bài tập ngày ' + dmy(ng); }
  S.btP = { L: L, ten: ten, ai: p.ten, dap: 0 };
  var may = matchMedia('(pointer:fine)').matches; box('Bản A4', '<div class="in btin"><div class="hai">' + btNut('indap', 'Kèm đáp án') + (may ? btNut('in', 'In hoặc lưu PDF', 'main') : btNut('gui', 'Gửi hoặc in', 'main')) + '</div><p class="hint" id="btTin" role="status">' + (may ? '' : 'Bấm “Gửi hoặc in”, rồi chọn In hoặc Lưu ảnh trong bảng chia sẻ.') + '</p><div id="btTo"></div><style>@page{size:A4;margin:0}</style></div>'); btGiayVe();
}
function btTo() {   // HTML của các tờ
  var P = S.btP, h = '', to = function (L, dap, k) { return '<div class="to4' + (L.length < 3 ? ' it' : '') + '"><div class="to4d"><b>' + esc(P.ten) + (dap ? ' · Đáp án' : '') + '</b><span>' + (dap ? 'Dành cho ba mẹ' : 'Tên: ' + esc(P.ai)) + '</span></div><div class="to4l">' + L.map(function (x, i) { return '<div class="to4b"><b>' + (k + i + 1) + '. ' + esc(x[0]) + '</b>' + (dap ? '' : '<p>' + esc(x[1].noi) + '</p>') + '<div class="bang">' + (dap ? x[1].dap : x[1].de + x[1].khoVe) + '</div></div>'; }).join('') + '</div></div>'; };
  for (var d = 0; d <= P.dap; d++) for (var i = 0; i < P.L.length; i += 4) h += to(P.L.slice(i, i + 4), d, i); return h;
}
function btVua(o) {   // chữ to nhất mà vẫn vừa khung; đo từng phần tử vì hàng canh giữa có thể tràn về bên trái
  o.querySelectorAll('.to4b').forEach(function (b) {
    var g = b.querySelector('.bang'), z = g.querySelector('svg,div') ? 30 : 20, tran = function () { var k = b.getBoundingClientRect(); return b.scrollHeight > b.clientHeight + 1 || Array.from(g.querySelectorAll('*')).some(function (e) { var r = e.getBoundingClientRect(); return r.width && (r.left < k.left + 2 || r.right > k.right - 2 || r.bottom > k.bottom - 2); }); };
    g.style.fontSize = z + 'px'; while (z > 8 && tran()) { z -= .5; g.style.fontSize = z + 'px'; }
  });
}
function btGiayVe() { var o = $('btTo'); if (!o) return; o.innerHTML = '<div class="btto">' + btTo() + '</div>'; var x = o.firstChild; btVua(x); var k = Math.min(1, o.clientWidth / 794); x.style.transform = 'scale(' + k + ')'; o.style.height = x.offsetHeight * k + 'px'; }
function btChup(to) {   // vẽ một tờ ra canvas: nền, viền, chữ, hình SVG theo đúng vị trí trên màn hình
  var Z = 2, cv = document.createElement('canvas'), g = cv.getContext('2d'), goc = to.getBoundingClientRect(), cho = []; cv.width = 794 * Z; cv.height = 1123 * Z; g.scale(Z, Z); g.fillStyle = '#fff'; g.fillRect(0, 0, 794, 1123);
  var tron = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  var di = function (e) {
    var s = getComputedStyle(e), b = e.getBoundingClientRect(), x = b.left - goc.left, y = b.top - goc.top, w = b.width, h = b.height; if (!w || !h || s.visibility === 'hidden') return;
    if (e.tagName.toLowerCase() === 'svg') { var c = e.cloneNode(true); c.removeAttribute('class'); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w * Z); c.setAttribute('height', h * Z); cho.push(new Promise(function (ok) { var i = new Image(); i.onload = function () { g.save(); if (e.classList.contains('w-lat')) { g.translate(2 * x + w, 0); g.scale(-1, 1); } g.drawImage(i, x, y, w, h); g.restore(); ok(); }; i.onerror = ok; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); })); return; }
    var r = /%/.test(s.borderTopLeftRadius) ? 999 : parseFloat(s.borderTopLeftRadius) || 0, v = ['Top', 'Right', 'Bottom', 'Left'].map(function (k) { return s['border' + k + 'Style'] === 'none' ? 0 : parseFloat(s['border' + k + 'Width']); });
    if (!/, 0\)$|^transparent$/.test(s.backgroundColor)) { g.fillStyle = s.backgroundColor; tron(x, y, w, h, r); g.fill(); }
    g.strokeStyle = s.borderTopColor; g.setLineDash(s.borderTopStyle === 'dashed' ? [4, 3] : []);
    if (v[0] && v.every(function (q) { return q === v[0]; })) { g.lineWidth = v[0]; tron(x + v[0] / 2, y + v[0] / 2, w - v[0], h - v[0], r); g.stroke(); }
    else [[0, x, y, x + w, y], [1, x + w, y, x + w, y + h], [2, x, y + h, x + w, y + h], [3, x, y, x, y + h]].forEach(function (q) { var d = v[q[0]] / 2; if (!d) return; g.strokeStyle = s['border' + ['Top', 'Right', 'Bottom', 'Left'][q[0]] + 'Color']; g.lineWidth = d * 2; var a = q[0] === 1 ? -d : q[0] === 3 ? d : 0, b2 = q[0] === 0 ? d : q[0] === 2 ? -d : 0; g.beginPath(); g.moveTo(q[1] + a, q[2] + b2); g.lineTo(q[3] + a, q[4] + b2); g.stroke(); });
    g.setLineDash([]);
    e.childNodes.forEach(function (n) {
      if (n.nodeType === 1) di(n); if (n.nodeType !== 3 || !n.data.trim()) return;
      g.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; g.fillStyle = s.color; g.textBaseline = 'alphabetic';
      var R = document.createRange(), dong = [], i = 0; Array.from(n.data).forEach(function (ch) { R.setStart(n, i); R.setEnd(n, i += ch.length); var q = R.getClientRects(), k = q[q.length - 1], l = dong[dong.length - 1]; if (!k || (!k.width && !/\S/.test(ch))) return; if (l && Math.abs(l.y - k.top) < 3) l.s += ch; else dong.push({ s: ch, x: k.left, y: k.top, h: k.height }); });
      dong.forEach(function (l) { var m = g.measureText(l.s), a = m.fontBoundingBoxAscent || parseFloat(s.fontSize) * .95, d = m.fontBoundingBoxDescent || parseFloat(s.fontSize) * .25; g.fillText(l.s, l.x - goc.left, l.y - goc.top + (l.h - a - d) / 2 + a); });
    });
    if (e.tagName === 'S') { g.strokeStyle = s.color; g.lineWidth = 1.500; g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke(); }
    if (e.classList.contains('w-bot')) cho.push(Promise.resolve().then(function () { g.strokeStyle = '#e23d3d'; g.lineWidth = 2.500; g.beginPath(); g.moveTo(x + w * .1, y + h * .9); g.lineTo(x + w * .9, y + h * .1); g.stroke(); }));
  };
  di(to); return Promise.all(cho).then(function () { return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', .92); }); });
}
function btGui(b) {
  var o = document.createElement('div'), tin = function (s) { if ($('btTin')) $('btTin').textContent = s; }; if (S.btF) { btChia(S.btF, tin); return; }
  o.className = 'btto btan'; o.innerHTML = btTo(); dlg.appendChild(o); btVua(o); b.disabled = true; tin('Đang tạo ảnh…');
  Promise.all(Array.from(o.children, btChup)).then(function (B) { if (!B.every(Boolean)) throw 0; S.btF = B.map(function (x, i) { return new File([x], 'bai-tap-' + (i + 1) + '.jpg', { type: 'image/jpeg' }); }); btChia(S.btF, tin); }).catch(function () { tin('Chưa tạo được ảnh. Chụp màn hình tờ bên dưới để dùng tạm.'); }).then(function () { o.remove(); b.disabled = false; });
}
function btChia(A, tin) {
  if (navigator.canShare && navigator.canShare({ files: A })) navigator.share({ files: A }).then(function () { tin(''); }, function (e) { if (e.name === 'AbortError') tin(''); else if (e.name === 'NotAllowedError') tin('Ảnh đã xong. Bấm “Gửi hoặc in” lần nữa.'); else tin('Máy không mở được bảng chia sẻ.'); });
  else { A.forEach(function (f) { var a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 6e4); }); tin('Đã tải ảnh về máy.'); }
}

var BTB = {   // các nút. a = phần sau dấu hai chấm
  ai: function (a) { S.btA = a; S.btK = null; S.btO = {}; render(); }, tab: function (a) { S.btM = a; S.btO = {}; S.btD = ''; S.all = false; render(); scrollTo(0, 0); }, ngay: function (a) { S.btN = a === '1'; S.btO = {}; render(); },
  can: function () { S.btCan = !S.btCan; }, mo: function (a) { S.btO = S.btO || {}; S.btO[a] = !S.btO[a]; render(); },
  xem: function (a) { a = a.split(':'); var p = btAi(), tu = S.btM !== 'kho'; S.btK = { k: a[0], b: Number(a[1]) || BT.bacCua(a[0], btBuoi(p), btCd(p).dat).bac, h: 0 }; S.btM = 'kho'; S.btO = {}; render(); $('btK').scrollIntoView({ block: 'start', behavior: tu ? 'auto' : 'smooth' }); },
  kb: function (a) { S.btK.b = Number(a); S.btK.h = 0; S.btO = {}; render(); }, kde: function () { S.btK.h = (S.btK.h + 1) % 999; S.btO = {}; render(); },
  dat: function () { var p = btAi(), c = btCd(p); c.dat[S.btK.k] = [S.btK.b, today()]; push([btCdGhi(p, c)]); },
  kthem: function () { var p = btAi(), N = btNgay(p, today()), x = [S.btK.k, S.btK.b, S.btK.h, '']; if (N.bai.some(btCung(x))) return; N.bai.push(x); btGhi(p, N, { den: x }); },
  so: function (a) { var p = btAi(), c = btCd(p); c.so = Number(a); push([btCdGhi(p, c)]); }, cap: function (a) { var p = btAi(), c = btCd(p); c.cap = Number(a); push([btCdGhi(p, c)]); },
  hinh: function (a) { var p = btAi(), c = btCd(p), i = c.ko.indexOf(a); if (i >= 0) c.ko.splice(i, 1); else if (c.ko.length < BT.HINH.length - 4) c.ko.push(a); push([btCdGhi(p, c)]); },
  cham: function (a) { a = a.split(':'); var p = btAi(), N = btNgay(p, today()), x = N.bai[a[0]], mo = S.btX || {}, bo = x[3] === a[1]; x[3] = bo ? '' : a[1]; mo[btKhoa(p, N.ngay, x)] = bo ? true : undefined; S.btX = mo;
    if (!btGhi(p, N, { den: x.slice(), cham: 1 }) || bo) return; var e = $('btB' + a[0]); if (e && e.getBoundingClientRect().top < 0) e.scrollIntoView({ block: 'start' }); if (e) e.querySelector('button').focus({ preventScroll: true }); },
  gon: function (a) { var p = btAi(), N = btNgay(p, S.btN ? fromDn(dn(today()) + 1) : today()), x = N.bai[a], mo = S.btX || {}; mo[btKhoa(p, N.ngay, x)] = !btMo(p, N, a); S.btX = mo; render(); }, chon: function (a) { S.btD = S.btD === a ? '' : a; render(); },
  doi: function (a) { btSua(a, function (x) { x[2] = (x[2] + 1) % 999; }); },
  bac: function (a) { a = a.split(':'); var c, p = btAi(); btSua(a[0], function (x, N) { x[1] = Math.max(1, Math.min(4, x[1] + Number(a[1]))); x[2] = 0; c = N.cd; c.dat[x[0]] = [x[1], N.ngay]; return btCdGhi(p, c); }); },
  dang: function (a) { btSua(a, function (x, N) { var l = btLoai(x[0]), L = BT.DS.filter(function (y) { return y.nhom === l.nhom; }), i = L.indexOf(l), y; do { i = (i + 1) % L.length; y = L[i]; } while (y !== l && N.bai.some(function (z) { return z[0] === y.k; })); x[0] = y.k; x[1] = BT.bacCua(y.k, btBuoi(btAi()), N.cd.dat).bac; x[2] = 0; }); },
  ghichu: function () { var p = btAi(), N = btNgay(p, today()); if (!N.r) { if (!btGhi(p, N)) return; N = btNgay(p, today()); } if (N.r) form('gn', D.gn.find(function (r) { return r.id === N.r.id; })); },
  giay: function (a) { S.btF = null; btGiay(a); }, indap: function (a, b) { S.btP.dap = S.btP.dap ? 0 : 1; S.btF = null; b.classList.toggle('lgon', !!S.btP.dap); b.setAttribute('aria-pressed', !!S.btP.dap); btGiayVe(); }, in: function () { if (C.demo) $('btTin').textContent = 'Bản chạy thử không in được. Trong app thật, nút này mở hộp thoại in.'; else window.print(); }, gui: function (a, b) { btGui(b); }
};
function btSua(i, f) { var p = btAi(), N = btNgay(p, S.btN ? fromDn(dn(today()) + 1) : today()), x = N.bai[i]; if (!x || x[3]) return; var tu = x.slice(), them = f(x, N), mo = S.btX || {}; while (N.bai.some(function (y) { return y !== x && btCung(x)(y); })) x[2] = (x[2] + 1) % 999; mo[btKhoa(p, N.ngay, x)] = true; S.btX = mo; S.btO = {}; btGhi(p, N, { tu: tu, den: x.slice() }, them ? [them] : []); }
var btKhoa = function (p, ng, x) { return [p.id, ng, x[0], x[1], x[2]].join('|'); };
function btBam(b) { var x = b.dataset.bt, i = x.indexOf(':'); BTB[i < 0 ? x : x.slice(0, i)](i < 0 ? '' : x.slice(i + 1), b); }
addEventListener('resize', function () { if ($('btTo')) btGiayVe(); });

/* Nút riêng của tab */
var ICHA = {
  choiKhac: function () { var t = today(), K = choiBe(t), p = K.find(function (x) { return x.ten === S.cAi; }) || K[0], L = choiDs(p, t).filter(function (x) { return !(x.r && x.r.nhom === 'Chưa hợp') && (!S.cCho || !x.cho || x.cho === S.cCho); }), i = L.findIndex(function (x) { return x.ten === document.querySelector('#choiThe b').textContent; }); S.cTen = L[(i + 1) % L.length].ten; render(); },
  calCu: function () { S.calCu = !S.calCu; render(); },
  ichLui: function () { if (S.ich === 'logic' && !S.gn && lgLui()) return; if (S.gn) S.gn = ''; else if (S.ich === 'tr' && S.tr) { S.tr = ''; render(); scrollTo(0, S.docY || 0); return; } else if (S.ich === 'ct' && S.ct) { S.ct = ''; if (S.ctTu) S.ich = S.ctTu; S.ctTu = ''; render(); scrollTo(0, S.docY || 0); return; } else S.ich = ICH[S.ich].cha || ''; S.all = false; render(); scrollTo(0, 0); },
  choThem: function () { var o = $('choTen'), L = tachTen(o.value); if (!L.length) { o.focus(); return; } o.value = ''; choGhi(L); $('choTen').focus(); },
  mangThem: function () { var o = $('mangTen'), L = tachTen(o.value); if (!L.length) { o.focus(); return; } o.value = ''; mangGhi(L); $('mangTen').focus(); },
  mangMau: function () { mangGhi(M.mang[S.mg]); },
  mangLai: function () { push(gnL('mang').filter(function (r) { return r.nhom === S.mg && r.xong; }).map(function (r) { return { t: 'gn', id: r.id, d: { xong: '' } }; })); },
  monMau: function () { push(M.monan.map(function (x) { return { t: 'ma', id: rid(), n: 1, d: { ten: x[0], loai: x[1], nl: x[2] } }; })); },
  monGoi: function () { S.gy = goiMon(today()); render(); },
  monChon: function () { var t = today(), r = tuNg(t), m = S.gy.join(', '); S.gy = null; push([r ? { t: 'tu', id: r.id, d: { mon: m } } : { t: 'tu', id: rid(), n: 1, d: { ngay: t, mon: m } }]); },
  vnLui: function () { var x = S.vnX; S.vnX = null; push([{ t: 'vn', id: x.id, d: { gan: x.cu } }]); }
};
function mangGhi(L) { var A = gnL('mang').filter(function (r) { return r.nhom === S.mg; }), out = []; L.forEach(function (x) { if (!timTen(A, x) && !out.some(function (o) { return boDau(o.d.ten) === boDau(x); })) out.push({ t: 'gn', id: rid(), n: 1, d: { phan: PH.mang.luu, nhom: S.mg, ten: x.charAt(0).toUpperCase() + x.slice(1), xong: '' } }); }); if (out.length) push(out); else render(); }
document.addEventListener('input', function (e) {
  if (e.target.id === 'gnTim') { gnLoc(); return; }
  var k = e.target.dataset && e.target.dataset.dn; if (!k) return; var t = today();
  if (/^dnA/.test(k)) S.dnA[Number(k.slice(3))] = e.target.value.trim(); else S[k] = e.target.value;
  var o = k === 'dnD' ? 'd' : /^dnA/.test(k) ? 'a' : 'k'; $('kq_' + o).innerHTML = dnKq(o, t);
});
document.addEventListener('keydown', function (e) { var k = e.key === 'Enter' && !e.isComposing && e.target.dataset && e.target.dataset.enter; if (k) { e.preventDefault(); ICHA[k](); } });

/* ---------- Tab Gia đình: Thành viên, Cội nguồn, Dòng thời gian nhà mình, Kỷ niệm, Thư gửi con, Nếp nhà, Album. Dữ liệu nằm chung bảng gn ---------- */
Object.assign(PH, {
  moc: { luu: 'Dòng thời gian nhà mình', nhan: 'Dòng thời gian', ten: 'mốc của nhà mình', ic: 'gio', mau: '#d6e4f8', f: [['ten', 'Chuyện gì (ví dụ Dọn về nhà mới)', 'text', 1], ['gia', 'Khi nào (2020, 6/2020 hoặc 14/3/2020)', 'text', 1], ['nhom', 'Loại', 'pick', 0, ['Cưới hỏi', 'Con cái', 'Nhà cửa', 'Chuyến đi', 'Công việc', 'Khác']], ['ai', 'Của ai', 'whos'], ['noidung', 'Kể thêm', 'area']], ve: function () { return vMocNha(); } },
  thu: { luu: 'Thư gửi con', ten: 'thư gửi con', ic: 'thu', mau: '#ffd3cc', f: [['ai', 'Gửi cho', 'who', 1], ['ten', 'Tiêu đề', 'text', 1], ['noidung', 'Nội dung', 'area', 1], ['nhom', 'Người viết', 'pick', 0, ['Ba', 'Mẹ', 'Ba và mẹ']], ['ngay', 'Ngày viết', 'date', 1, 'past'], ['mo', 'Ngày mở thư (để trống nếu mở lúc nào cũng được)', 'date']], ve: function (t) { return vThu(t); } },
  nep: { luu: 'Nếp nhà', ten: 'nếp nhà', ic: 'home', mau: '#fbe7b5', f: [['ten', 'Điều hai vợ chồng đã thống nhất', 'text', 1], ['nhom', 'Nhóm', 'pick', 0, ['Dạy con', 'Ăn uống', 'Giờ giấc', 'Điện thoại, tivi', 'Việc nhà', 'Khác']], ['noidung', 'Giải thích, cách làm', 'area']], ve: function () { return vNep(); } },
  al: { luu: 'Album ảnh', ten: 'album ảnh', ic: 'anh', mau: '#e8dcf5', f: [['ten', 'Tên album', 'text', 1], ['gia', 'Đường dẫn chia sẻ (https://…)', 'text', 1], ['ngay', 'Ngày chụp hoặc ngày bắt đầu', 'date'], ['noidung', 'Ghi chú', 'text']], ve: function () { return vAlbum(); } }
});
var GDO = ['gp', 'moc', 'noi', 'thu', 'nep', 'al'];
function vGd() {
  var t = today();
  if (S.gdp && mem1(S.gdp)) return vHoSo(mem1(S.gdp), t);
  if (S.gd === 'tv') return D.tv.map(function (p) { return '<button class="card hsn" data-gdp="' + esc(p.ten) + '">' + av(p.ten) + '<span class="g"><b>' + esc(p.ten) + '</b><span class="s">' + esc([p.vaitro, age(p.sinh)].filter(Boolean).join(' · ')) + '</span>' + (p.monthich ? '<span class="s">Thích ăn: ' + esc(p.monthich) + '</span>' : '') + '</span>' + ic('right') + '</button>'; }).join('') + '<button class="btn main full" data-new="tv">Thêm thành viên</button>';
  if (S.gd) return BAN4() ? PH[S.gd].ve(t) : CAN4;
  return '<button class="card lichto tvto" data-gd="tv"><span class="tvh">' + D.tv.slice(0, 4).map(function (p) { return av(p.ten); }).join('') + '</span><span class="g"><b>Thành viên</b><span class="s">' + D.tv.length + ' người</span></span>' + ic('right') + '</button>' +
    '<div class="kh9 mucs" role="group" aria-label="Các mục gia đình">' + GDO.map(function (k) { var o = k === 'gp' ? { luu: 'Cội nguồn', ic: 'cay', mau: '#cdeae6' } : PH[k]; var so = o.n ? o.n(t) : 0; return '<button ' + (k === 'gp' ? 'data-tab="gp"' : 'data-gd="' + k + '"') + ' style="--c:' + o.mau + '"><i>' + ic(o.ic) + '</i>' + (o.nhan || o.luu) + (so ? '<u aria-label="' + so + ' mục">' + so + '</u>' : '') + '</button>'; }).join('') + '</div>' + gdChuY(t);
}
function vHoSo(p, t) {
  var l = p.sinh && toLunar(p.sinh), q = p.sinh && pt(p.sinh), y = pt(t)[0], sn = q && iso(y, q[1], Math.min(q[2], last(y, q[1]))); if (sn && sn < t) sn = iso(y + 1, q[1], Math.min(q[2], last(y + 1, q[1])));
  var dl = function (L) { L = L.filter(function (x) { return x[1]; }); return L.length ? '<dl>' + L.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>' : ''; }, sz = gnL('size').filter(function (r) { return r.ai === p.ten; });
  var th = dl([['Sở thích', esc(p.sothich)], ['Món thích', esc(p.monthich)], ['Món kỵ, không thích', esc(p.monky)], ['Dị ứng', esc(p.diung)]]);
  return '<div class="hsd1">' + av(p.ten) + '<b>' + esc(p.hoten || p.ten) + '</b><span class="s">' + esc([p.vaitro, age(p.sinh)].filter(Boolean).join(' · ')) + '</span></div>' +
    '<h2>Hồ sơ<button data-open="tv:' + esc(p.id) + '">Sửa</button></h2><div class="card">' + (dl([['Ngày sinh', p.sinh ? thu(p.sinh) + ', ' + dmy(p.sinh) : ''], ['Âm lịch', l ? l.d + '/' + l.m + (l.leap ? ' nhuận' : '') + ', năm ' + ccNam(l.y) : ''], ['Sinh nhật tới', sn ? (sn === t ? 'Hôm nay' : cachNay(sn, t)) + ', tròn ' + (pt(sn)[0] - q[0]) + ' tuổi' : ''], ['Nhóm máu', p.mau && p.mau !== 'Chưa rõ' ? esc(p.mau) : ''], ['Điện thoại', esc(p.sdt)]]) || '<div class="empty">Chưa ghi ngày sinh.</div>') + '</div>' +
    '<h2>Sở thích, món ăn' + (BAN4() ? '<button data-tvg="' + esc(p.id) + '">' + (p.sothich || p.monthich || p.monky ? 'Sửa' : 'Ghi') + '</button>' : '') + '</h2><div class="card">' + (th || '<div class="empty">Chưa ghi gì.</div>') + '</div>' +
    (sz.length ? '<h2>Size</h2><div class="card">' + sz.map(function (r) { return gnDong(r, r.ten, [r.dip, r.nhom].filter(Boolean).join(' · '), '<b class="gia">' + esc(r.gia) + '</b>'); }).join('') + '</div>' : '') + '<button class="btn full" data-go="' + esc(p.ten) + ':chung">Xem sức khỏe của ' + esc(p.ten) + '</button>';
}
/* Mốc nhà mình: ngày ghi dạng 2020, 6/2020, 14/3/2020. Ngày sinh và ngày kỷ niệm lấy sẵn từ dữ liệu đang có */
function mocNg(s) { var m = /^\s*(?:(?:(\d{1,2})\s*\/\s*)?(\d{1,2})\s*\/\s*)?((?:19|20)\d\d)\s*$/.exec(s || ''); if (!m) return null; var y = Number(m[3]), th = Number(m[2] || 0), d = Number(m[1] || 0); return (m[2] && (th < 1 || th > 12)) || (m[1] && (d < 1 || d > last(y, th))) ? null : [y, th, d]; }
function vMocNha() {
  var A = gnL('moc').map(function (r) { return { n: mocNg(r.gia) || [0, 0, 0], ten: r.ten, s: [r.nhom, r.ai].filter(Boolean).join(' · '), ke: r.noidung, o: 'gn:' + r.id }; }), co = {}; A.forEach(function (x) { co[x.n.join()] = 1; });
  var tu = function (d, ten, s, o) { var n = pt(d); if (!co[n.join()]) A.push({ n: n, ten: ten, s: s, o: o }); };
  D.tv.forEach(function (p) { if (p.sinh && (p.vaitro === 'Con' || kid(p))) tu(p.sinh, p.ten + ' chào đời', 'Lấy từ hồ sơ', 'tv:' + p.id); });
  D.sk.forEach(function (r) { if (r.loai === 'Kỷ niệm' && r.ngay && r.ngay <= today()) tu(r.ngay, r.ten, 'Lấy từ Lịch', 'sk:' + r.id); });
  A.sort(function (a, b) { return b.n[0] - a.n[0] || b.n[1] - a.n[1] || b.n[2] - a.n[2]; }); var nam = null;
  return (A.length ? A.map(function (x, i) {
    var dau = x.n[0] !== nam, het = i === A.length - 1 || A[i + 1].n[0] !== x.n[0]; nam = x.n[0];
    return (dau ? '<h2>' + (x.n[0] || 'Chưa rõ năm') + '</h2><div class="card">' : '') + '<button class="row" data-open="' + esc(x.o) + '"><span class="day">' + (x.n[2] ? '<b>' + x.n[2] + '</b><span>Th ' + x.n[1] + '</span>' : x.n[1] ? '<span>Tháng</span><b>' + x.n[1] + '</b>' : '<b>•</b>') + '</span><span class="g"><span class="t">' + esc(x.ten) + '</span>' + (x.s ? '<br><span class="s">' + esc(x.s) + '</span>' : '') + (x.ke ? '<span class="s gnd">' + esc(x.ke) + '</span>' : '') + '</span></button>' + (het ? '</div>' : ''); }).join('') : '<div class="card pad">Ngày cưới, dọn nhà, chuyến đi đáng nhớ. Chỉ nhớ năm hoặc tháng cũng ghi được.</div>') + gnNut('moc', 'Thêm mốc của nhà mình');
}
/* Thư: chưa tới ngày mở thì app che nội dung. Trong Google Sheet vẫn đọc được */
var thuKhoa = function (r, t) { return r.mo && r.mo > t; };
function vThu(t) {
  var A = gnL('thu').sort(by('ngay', true));
  return (A.length ? D.tv.filter(function (p) { return A.some(function (r) { return r.ai === p.ten; }); }).map(function (p) { return '<h2>Gửi ' + esc(p.ten) + '</h2><div class="card">' + A.filter(function (r) { return r.ai === p.ten; }).map(function (r) { var k = thuKhoa(r, t); return '<button class="row" data-thu="' + esc(r.id) + '"><span class="tht' + (k ? ' khoa' : '') + '">' + ic(k ? 'khoa' : 'thu') + '</span><span class="g"><span class="t">' + esc(r.ten) + '</span><br><span class="s">' + esc([r.nhom ? r.nhom + ' viết' : 'Viết', dmy(r.ngay)].join(' ') + (k ? ' · mở ngày ' + dmy(r.mo) : '')) + '</span></span></button>'; }).join('') + '</div>'; }).join('') : '<div class="card pad">Viết cho con vài dòng, đặt ngày mở nếu muốn, ví dụ sinh nhật 18 tuổi.</div>') + gnNut('thu', 'Viết thư cho con') +
    '<p class="hint">Trước ngày mở, app che nội dung thư. Ai xem được Google Sheet vẫn đọc được.</p>';
}
function thuXem(r) {
  var t = today(), k = thuKhoa(r, t), p = mem1(r.ai);
  box(r.ten, '<div class="in thx">' + (k ? '<p>Thư này mở ngày ' + dmy(r.mo) + (p && p.sinh ? ', lúc ' + esc(p.ten) + ' ' + age(p.sinh, r.mo) : '') + '. ' + cachNay(r.mo, t) + '.</p>' : '<p class="thn">' + esc(r.noidung) + '</p><p class="s">' + esc([r.nhom, dmy(r.ngay)].filter(Boolean).join(', ')) + (p && p.sinh && r.ngay >= p.sinh ? ', lúc ' + esc(p.ten) + ' ' + age(p.sinh, r.ngay) : '') + '</p>') + '<button class="btn full" data-thusua="' + esc(r.id) + '">' + (k ? 'Vẫn mở để sửa' : 'Sửa thư') + '</button></div>');
}
function vNep() {
  var A = gnL('nep'), K = PH.nep.f[1][4].concat('');
  return (A.length ? K.map(function (l) { var B = A.filter(function (r) { return (K.indexOf(r.nhom) < 0 ? '' : r.nhom || '') === l; }); return B.length ? '<h2>' + (l || 'Chưa xếp nhóm') + '</h2><div class="card">' + B.map(function (r) { return '<button class="row" data-open="gn:' + esc(r.id) + '"><span class="g"><span class="t">' + esc(r.ten) + '</span>' + (r.noidung ? '<span class="s gnd">' + esc(r.noidung) + '</span>' : '') + '</span></button>'; }).join('') + '</div>' : ''; }).join('') : '<div class="card pad">Những điều hai vợ chồng đã thống nhất, ví dụ giờ đi ngủ của con, bao lâu được xem tivi. Khi phân vân thì mở ra xem lại.</div>') + gnNut('nep', 'Thêm nếp nhà');
}
function vAlbum() {
  var A = gnL('al').sort(by('ngay', true));
  return (A.length ? '<div class="card">' + A.map(function (r) { var ok = /^https:\/\//.test(r.gia); return '<div class="row alb">' + (ok ? '<a class="g" href="' + esc(r.gia) + '" target="_blank" rel="noopener noreferrer">' : '<span class="g">') + '<span class="t">' + esc(r.ten) + '</span><br><span class="s">' + esc([r.ngay ? dmy(r.ngay) : '', r.noidung, ok ? '' : 'Đường dẫn chưa đúng'].filter(Boolean).join(' · ') || 'Mở album') + '</span>' + (ok ? '</a>' : '</span>') + '<button class="link" data-open="gn:' + esc(r.id) + '">Sửa</button></div>'; }).join('') + '</div>' : '') + gnNut('al', 'Thêm album') +
    '<p class="hint">App chỉ lưu đường dẫn, ảnh vẫn nằm ở Google Photos hoặc iCloud. Album đã tạo đường dẫn chia sẻ thì ai có đường dẫn đều có thể xem được, nên đừng gửi cho người ngoài.</p>';
}
ICHA.gdLui = function () { if (S.gdp) S.gdp = ''; else S.gd = ''; render(); scrollTo(0, 0); };

/* ---------- Thông tin nhà (không khóa) và Tài khoản chung (mã hóa ngay trên điện thoại) ----------
   Mỗi mục Tài khoản chung là một dòng gn, mọi ô nằm trong chuỗi AES-GCM ở cột Nội dung, Google Sheet không đọc được.
   Khóa dữ liệu là 32 byte ngẫu nhiên, được bọc bằng khóa sinh từ mật khẩu chung (PBKDF2-SHA256) và lưu ở dòng "Khóa tài khoản chung".
   Cũng khóa dữ liệu đó được bọc thêm một lần bằng mã khôi phục (100 bit ngẫu nhiên, app chỉ hiện một lần), nằm ở phần r của cùng dòng.
   Đổi mật khẩu chỉ bọc lại khóa dữ liệu nên không phải mã hóa lại từng mục. Bản đã giải mã chỉ nằm trong bộ nhớ tạm, không ghi xuống máy. */
Object.assign(PH, {
  nha: { luu: 'Thông tin nhà', ten: 'thông tin nhà', ic: 'the', mau: '#d6e4f8', f: [['nhom', 'Nhóm', 'pick', 1, ['Địa chỉ', 'Điện, nước, internet', 'Thợ sửa chữa', 'Khác']], ['ten', 'Tên (ví dụ Điện, Thợ điện lạnh)', 'text', 1], ['gia', 'Mã khách hàng, địa chỉ hoặc số điện thoại', 'text', 1], ['dip', 'Nhà cung cấp, nơi làm', 'text'], ['noidung', 'Ghi chú', 'area']], ve: function () { return vNha(); } },
  mk: { luu: 'Tài khoản chung', ten: 'tài khoản chung', ic: 'khoa', mau: '#cfe9dc', f: [['ten', 'Tên (ví dụ Wifi nhà)', 'text', 1], ['nhom', 'Loại', 'pick', 0, ['Wifi', 'Camera', 'Truyền hình', 'Khác']], ['dip', 'Tên wifi hoặc tên đăng nhập', 'text'], ['gia', 'Mật khẩu', 'text', 1], ['noidung', 'Ghi chú', 'area']], ve: function () { return vMk(); } },
  mkk: { luu: 'Khóa tài khoản chung', ten: 'khóa', f: [] }
});
PH.viec = { luu: 'Việc nhà định kỳ', ten: 'việc nhà định kỳ', ic: 'choi', mau: '#e3efb8', f: [], n: function (t) { return D.vn.filter(function (r) { var h = vnHan(r); return h && h <= t; }).length; }, ve: function (t) { return vViec(t); } };   // dữ liệu ở bảng vn, không nằm trong gn
GDO.push('viec', 'nha', 'mk');
function chep(s, b) {
  var cu = b.textContent, xong = function (m) { b.textContent = m; setTimeout(function () { if (b.textContent === m) b.textContent = cu; }, 1800); };
  (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(function () { xong('Đã chép'); }, function () { xong('Không chép được'); });
}
function vNha() {
  var A = gnL('nha'), K = PH.nha.f[0][4];
  return (A.length ? K.map(function (l) { var B = A.filter(function (r) { return (K.indexOf(r.nhom) < 0 ? 'Khác' : r.nhom) === l; }); return B.length ? '<h2>' + l + '</h2><div class="card">' + B.map(function (r) {
    return '<div class="row nhd"><button data-open="gn:' + esc(r.id) + '"><span class="t">' + esc(r.ten) + '</span><span class="nhg">' + esc(r.gia) + '</span>' + (r.dip || r.noidung ? '<span class="s gnd">' + esc([r.dip, r.noidung].filter(Boolean).join('\n')) + '</span>' : '') + '</button><button class="link" data-chep="' + esc(r.gia) + '" aria-label="Chép ' + esc(r.ten) + '">Chép</button></div>'; }).join('') + '</div>' : ''; }).join('') : '<div class="card pad">Địa chỉ nhà, mã khách hàng điện, nước, internet, số thợ sửa chữa.</div>') + gnNut('nha', 'Thêm thông tin nhà') +
    '<p class="hint">Phần này không khóa. Mật khẩu thì ghi ở ô Tài khoản chung.</p>';
}

var MK = { k: {}, m: {}, hien: '', er: '', ban: false, cuoi: 0, HAN: 300000, LAP: 600000 };
var b64 = function (u) { var s = ''; new Uint8Array(u).forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s); };
var ub64 = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
var mkByte = function (s) { return new TextEncoder().encode(s); };
var mkNgau = function (n) { return crypto.getRandomValues(new Uint8Array(n)); };
var mkDoc = function (s) { try { var o = JSON.parse(s); return o && o.v === 1 && o.n && o.c ? o : null; } catch (e) { return null; } };
var mkMo = function () { return Object.keys(MK.k).length > 0; };
var mkGcm = function (iv, them) { return { name: 'AES-GCM', iv: iv, additionalData: mkByte(them) }; };
function mkTuMk(mk, muoi, lap) {   // NFC để chữ có dấu gõ ở hai máy cho cùng một chuỗi
  return crypto.subtle.importKey('raw', mkByte(mk.normalize('NFC')), 'PBKDF2', false, ['deriveKey']).then(function (g) { return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: muoi, iterations: lap }, g, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); });
}
function mkGoi(mk, tho, them) {
  var muoi = mkNgau(16), iv = mkNgau(12);
  return mkTuMk(mk, muoi, MK.LAP).then(function (k) { return crypto.subtle.encrypt(mkGcm(iv, them), k, tho); }).then(function (c) { return { i: MK.LAP, s: b64(muoi), n: b64(iv), c: b64(c) }; });
}
function mkMoGoi(mk, o, them) {   // trả về khóa dữ liệu dạng byte, null nếu sai
  if (!o || !o.s || !(o.i >= 100000 && o.i <= 5000000)) return Promise.resolve(null);
  return mkTuMk(mk, ub64(o.s), o.i).then(function (k) { return crypto.subtle.decrypt(mkGcm(ub64(o.n), them), k, ub64(o.c)); }).catch(function () { return null; });
}
var mkBoc = function (mk, tho, id, khoi) { return mkGoi(mk, tho, 'gd-khoa:' + id).then(function (o) { return JSON.stringify(Object.assign({ v: 1 }, o, khoi ? { r: khoi } : {})); }); };
var mkBocMa = function (ma, tho, id) { return mkGoi(ma, tho, 'gd-khoiphuc:' + id); };
var mkThao = function (mk, r) { return mkMoGoi(mk, mkDoc(r.noidung), 'gd-khoa:' + r.id); };
var mkThaoMa = function (ma, r) { return mkMoGoi(ma, (mkDoc(r.noidung) || {}).r, 'gd-khoiphuc:' + r.id); };
/* Mã khôi phục: 20 ký tự, bỏ I L O U cho khỏi đọc nhầm */
var mkMaMoi = function () { return Array.from(mkNgau(20), function (x) { return '0123456789ABCDEFGHJKMNPQRSTVWXYZ'.charAt(x & 31); }).join(''); };
var mkMaGon = function (s) { return s.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); };
function mkMaHien(ma) {
  var d = ma.match(/.{4}/g).join('-');
  box('Mã khôi phục', '<div class="in" id="mkHien"><p>Quên mật khẩu chung thì dùng mã này để đặt mật khẩu mới. <b>App chỉ hiện mã một lần.</b></p><p class="mkma">' + d.replace(/-/g, '-<wbr>') + '</p><button class="btn full" data-chep="' + d + '">Chép mã</button><p>Ghi ra giấy cất ở nhà, hoặc lưu vào app Mật khẩu của iPhone. Ai có mã này và xem được Google Sheet hoặc app trên máy bạn thì mở được mọi mục.</p><button class="btn main full" data-act="close">Tôi đã cất mã</button></div>');
}
var mkNap = function (tho) { return crypto.subtle.importKey('raw', tho, 'AES-GCM', false, ['encrypt', 'decrypt']); };
function mkGiai() {   // giải mã các mục mới hoặc vừa đổi rồi vẽ lại
  var K = MK.k, cho = gnL('mk').filter(function (r) { var o = mkDoc(r.noidung); return o && K[o.k] && (!MK.m[r.id] || MK.m[r.id].src !== r.noidung); });
  if (!cho.length) return;
  Promise.all(cho.map(function (r) {
    var o = mkDoc(r.noidung);
    return Promise.resolve().then(function () { return crypto.subtle.decrypt(mkGcm(ub64(o.n), 'gd-muc:' + o.k + ':' + r.id), K[o.k], ub64(o.c)); }).then(function (x) { return JSON.parse(new TextDecoder().decode(x)); }).catch(function () { return null; }).then(function (x) { if (K === MK.k) MK.m[r.id] = { src: r.noidung, o: x }; });
  })).then(function () { if (K === MK.k && S.gd === 'mk') render(); });
}
function mkKhoaLai() {
  if (!mkMo()) return;
  MK.k = {}; MK.m = {}; MK.hien = '';
  if (ed && ed.t === 'gn' && phMa(ed.v.phan) === 'mk') { ed = null; if (dlg.open) dlg.close(); }
  if (dlg.open && dlg.querySelector('#mkDoi,#mkMa,#mkHien')) dlg.close();
  if (!dlg.open) dlg.innerHTML = '';
  if (S.gd === 'mk') render();
}
var mkHan = function () { if (mkMo() && Date.now() - MK.cuoi > MK.HAN) mkKhoaLai(); };
['pointerdown', 'keydown'].forEach(function (n) { document.addEventListener(n, function () { mkHan(); MK.cuoi = Date.now(); }, true); });
setInterval(mkHan, 15000);
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') mkHan(); else if (MK.hien) { MK.hien = ''; if (S.gd === 'mk') render(); } });
var mkO = function (id, nhan, act) { return '<label for="' + id + '">' + nhan + '</label><input id="' + id + '" type="password" data-giu="1" ' + (act ? 'data-enter="' + act + '" ' : '') + 'maxlength="200" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">'; };
var mkEr = function () { return '<p class="er" role="alert">' + esc(MK.er) + '</p>'; };
function vMk() {
  var Kh = gnL('mkk'), A = gnL('mk');
  if (!window.crypto || !crypto.subtle) return '<div class="card pad">Trình duyệt này không hỗ trợ mã hóa, hãy mở app bằng Safari hoặc Chrome bản mới.</div>';
  if (!Kh.length && A.length) return '<div class="card pad">Dòng “Khóa tài khoản chung” trong sheet Ghi chú chung đã bị xóa, nên chưa mở được ' + A.length + ' mục. Trong Google Sheet, vào Tệp > Nhật ký phiên bản để khôi phục dòng đó. Đừng xóa các mục còn lại.</div>';
  if (!Kh.length) return '<div class="card pad mkf"><p>Đặt một mật khẩu chung cho hai vợ chồng. Mật khẩu wifi, camera, truyền hình được mã hóa trên điện thoại trước khi gửi lên Google Sheet.</p>' + mkO('mkA', 'Mật khẩu chung') + mkO('mkB', 'Nhập lại mật khẩu', 'mkTao') + mkEr() + '<button class="btn main full" data-act="mkTao"' + (MK.ban ? ' disabled' : '') + '>' + (MK.ban ? 'Đang tạo…' : 'Đặt mật khẩu') + '</button><p class="hint">Ít nhất 10 ký tự, không chỉ toàn số. Nên ghép 3 đến 4 từ dễ nhớ.</p></div>' +
    '<div class="card pad mkc2">Đặt xong, app hiện <b>mã khôi phục</b> một lần để phòng khi quên mật khẩu. Mất cả mật khẩu lẫn mã thì không ai mở lại được. Đừng lưu ngân hàng, email chính hay mã OTP ở đây.</div>';
  if (!mkMo()) return '<div class="card pad mkf"><div class="mkl">' + ic('khoa') + '</div><p class="mkg">' + (A.length ? A.length + ' mục đang khóa' : 'Đang khóa') + '</p>' + mkO('mkP', 'Mật khẩu chung', 'mkMoRa') + mkEr() + '<button class="btn main full" data-act="mkMoRa"' + (MK.ban ? ' disabled' : '') + '>' + (MK.ban ? 'Đang mở…' : 'Mở khóa') + '</button><button class="link" data-act="mkQuen">Quên mật khẩu</button></div>';
  mkGiai();
  var L = [], cho = 0, hong = 0, khac = 0;
  A.forEach(function (r) { var o = mkDoc(r.noidung), x = MK.m[r.id]; if (!o) hong++; else if (!MK.k[o.k]) khac++; else if (!x || x.src !== r.noidung) cho++; else if (!x.o) hong++; else L.push(Object.assign({}, x.o, { id: r.id })); });
  var loai = PH.mk.f[1][4], nh = function (r) { return loai.indexOf(r.nhom) < 0 ? 'Khác' : r.nhom; };
  L.sort(function (a, b) { return loai.indexOf(nh(a)) - loai.indexOf(nh(b)) || String(a.ten).localeCompare(String(b.ten), 'vi'); });
  return (L.length ? L.map(function (r) {
    var h = MK.hien === r.id;
    return '<div class="card mkc"><div class="mkt"><b>' + esc(r.ten) + '</b><button class="link" data-mks="' + esc(r.id) + '">Sửa</button></div>' +
      (r.dip ? '<div class="mkd"><span class="g"><span class="s">' + (r.nhom === 'Wifi' ? 'Tên wifi' : 'Tên đăng nhập') + '</span><span class="mkv">' + esc(r.dip) + '</span></span><button class="link" data-mkc="' + esc(r.id) + ':dip">Chép</button></div>' : '') +
      '<div class="mkd"><span class="g"><span class="s">Mật khẩu</span><span class="mkv' + (h ? ' ma' : '') + '">' + (h ? esc(r.gia) : '••••••••') + '</span></span><button class="link" data-mkh="' + esc(r.id) + '">' + (h ? 'Ẩn' : 'Hiện') + '</button><button class="link" data-mkc="' + esc(r.id) + ':gia">Chép</button></div>' + (r.noidung ? '<p class="s gnd">' + esc(r.noidung) + '</p>' : '') + '</div>'; }).join('') : cho ? '<div class="card pad">Đang mở…</div>' : '<div class="card pad">Chưa có mục nào.</div>') + gnNut('mk', 'Thêm tài khoản') +
    (khac ? '<p class="hint">' + khac + ' mục được khóa bằng mật khẩu khác. Bấm Khóa lại rồi nhập mật khẩu đó.</p>' : '') + (hong ? '<p class="hint late">' + hong + ' mục không đọc được, có thể ô trong Google Sheet đã bị sửa.</p>' : '') +
    '<div class="mkn"><button class="btn" data-act="mkKhoa">Khóa lại</button><button class="btn" data-act="mkDoiMo">Đổi mật khẩu</button></div><button class="link mkmn" data-act="mkMaMo">Tạo mã khôi phục mới</button><p class="hint">App tự khóa sau 5 phút không dùng.</p>';
}
var mkYeu = function (a, b) { return a.length < 10 ? 'Mật khẩu cần ít nhất 10 ký tự.' : /^\d+$/.test(a) ? 'Mật khẩu không nên chỉ toàn số.' : new Set(a).size < 5 ? 'Mật khẩu lặp lại quá nhiều, hãy chọn cụm khác.' : a.normalize('NFC') !== b.normalize('NFC') ? 'Hai ô chưa giống nhau.' : ''; };
function mkBao(m) { MK.er = m; MK.ban = false; render(); }
function mkMoiNhat() {   // lấy dữ liệu mới nhất trước khi tạo khóa, để hai máy không tạo hai khóa
  if (C.demo) return Promise.resolve('');
  return new Promise(function (ok) {
    var het = Date.now() + 70000, goi = false, ph = phien, xem = function () {
      if (ph !== phien) { ok('Đã dừng vì vừa gỡ dữ liệu hoặc đổi mã.'); return; }
      if (net) { if (Date.now() > het) ok('Google trả lời quá chậm.'); else setTimeout(xem, 200); return; }
      if (!goi || (choGui().length && !err)) { goi = true; err = ''; sync(); if (!net) { ok('Chưa kết nối được tới Google Sheet.'); return; } setTimeout(xem, 200); return; }
      ok(err);
    }; xem();
  });
}
function mkGhi(id, o) { return { t: 'gn', id: id, n: 1, d: o }; }
Object.assign(ICHA, {
  mkTao: function () {
    if (MK.ban) return; var a = $('mkA').value, l = mkYeu(a, $('mkB').value); if (l) { mkBao(l); return; }
    MK.er = ''; MK.ban = true; render();
    mkMoiNhat().then(function (e) {
      if (e) { mkBao('Cần có mạng để đặt mật khẩu lần đầu. ' + e); return; }
      if (gnL('mkk').length) { mkBao('Máy kia đã đặt mật khẩu chung. Hãy nhập mật khẩu đó.'); return; }
      var id = rid(), tho = mkNgau(32), ma = mkMaMoi();
      return mkBocMa(ma, tho, id).then(function (o) { return mkBoc(a, tho, id, o); }).then(function (s) { return mkNap(tho).then(function (k) {
        MK.ban = false; MK.er = ''; MK.cuoi = Date.now(); MK.k = {}; MK.k[id] = k;
        if (!push([mkGhi(id, { phan: PH.mkk.luu, ten: 'Đừng xóa dòng này: khóa của Tài khoản chung', noidung: s })])) { MK.k = {}; mkBao('Máy hết chỗ lưu tạm, chưa đặt được.'); return; }
        mkMaHien(ma);
      }); });
    }).catch(function () { mkBao('Chưa tạo được khóa trên máy này.'); });
  },
  mkMoRa: function () {
    if (MK.ban) return; var o = $('mkP'), a = o.value; if (!a) { o.focus(); return; }
    MK.er = ''; MK.ban = true; render(); var K = {};
    Promise.all(gnL('mkk').map(function (r) { return mkThao(a, r).then(function (t) { return t && mkNap(t).then(function (k) { K[r.id] = k; }); }); })).then(function () {
      if ($('mkP')) $('mkP').value = '';
      if (!Object.keys(K).length) { mkBao('Mật khẩu chưa đúng.'); if ($('mkP')) $('mkP').focus(); return; }
      MK.ban = false; MK.k = K; MK.m = {}; MK.cuoi = Date.now(); render();
    }).catch(function () { mkBao('Chưa mở được trên máy này.'); });
  },
  mkKhoa: mkKhoaLai,
  mkQuen: function () { box('Quên mật khẩu', '<form novalidate id="mkQF"><label for="mkR">Mã khôi phục (20 ký tự)</label><input id="mkR" maxlength="40" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false">' + mkO('mkA2', 'Mật khẩu mới') + mkO('mkB2', 'Nhập lại mật khẩu mới') + '<p class="er" id="er" role="alert"></p><button class="btn main full">Đặt mật khẩu mới</button><p class="hint">Các mục đã lưu vẫn còn, mã khôi phục vẫn dùng được cho lần sau.</p></form><details class="mkm"><summary>Mất cả mã khôi phục</summary><p>Hãy hỏi người còn lại trước. Nếu không ai còn mật khẩu hay mã thì không mở lại được. Muốn làm lại từ đầu, vào sheet Ghi chú chung trong Google Sheet, xóa mọi dòng có Phần là “Khóa tài khoản chung” và “Tài khoản chung”. Các mục cũ sẽ mất.</p></details>'); },
  mkMaMo: function () { box('Tạo mã khôi phục mới', '<form novalidate id="mkMa"><p>Dùng khi làm mất mã, hoặc nghi mã đã lộ. Mã cũ sẽ hết dùng được trong app.</p>' + mkO('mkC', 'Mật khẩu chung đang dùng') + '<p class="er" id="er" role="alert"></p><button class="btn main full">Tạo mã mới</button></form>'); },
  mkDoiMo: function () { box('Đổi mật khẩu chung', '<form novalidate id="mkDoi">' + mkO('mkC', 'Mật khẩu đang dùng') + mkO('mkA2', 'Mật khẩu mới') + mkO('mkB2', 'Nhập lại mật khẩu mới') + '<p class="er" id="er" role="alert"></p><button class="btn main full">Đổi mật khẩu</button><p class="hint">Nhớ báo cho người còn lại. Nếu nghi mật khẩu cũ đã lộ, hãy đổi luôn mật khẩu wifi, camera, vì bản cũ của Google Sheet vẫn mở được bằng mật khẩu cũ.</p></form>'); }
});
/* Ba form dùng chung: đổi mật khẩu, đặt lại bằng mã khôi phục, tạo mã khôi phục mới */
function mkFormLuu(kieu) {
  var n = dlg.querySelector('form .btn.main'), bao = function (m) { if ($('er')) $('er').textContent = m; n.disabled = false; }, a = $('mkA2') && $('mkA2').value, cu = $('mkC') && $('mkC').value, ma = kieu === 'mkMa' ? mkMaMoi() : $('mkR') && mkMaGon($('mkR').value);
  var l = kieu === 'mkQF' && ma.length !== 20 ? 'Mã khôi phục có 20 ký tự, bạn mới nhập ' + ma.length + '.' : a === null ? '' : mkYeu(a, $('mkB2').value); if (l) { bao(l); return; }
  n.disabled = true; $('er').textContent = '';
  var out = [], K = {}, truoc = {}; gnL('mkk').forEach(function (r) { truoc[r.id] = r.noidung; });
  mkMoiNhat().then(function (e) { if (e) { bao('Cần có mạng để làm việc này. ' + e); return; } return Promise.all(gnL('mkk').filter(function (r) { return kieu === 'mkQF' || MK.k[r.id]; }).map(function (r) {
    return (kieu === 'mkQF' ? mkThaoMa(ma, r) : mkThao(cu, r)).then(function (t) {
      var o = mkDoc(r.noidung); if (!t) return;
      return (kieu === 'mkMa' ? mkBocMa(ma, t, r.id).then(function (g) { return JSON.stringify(Object.assign({}, o, { r: g })); }) : mkBoc(a, t, r.id, o.r)).then(function (s) { out.push({ t: 'gn', id: r.id, d: { noidung: s }, g: { noidung: r.noidung } }); return mkNap(t); }).then(function (k) { K[r.id] = k; });
    }); })).then(function () {
    if (!out.length) { bao(kieu === 'mkQF' ? 'Mã khôi phục chưa đúng.' : gnL('mkk').some(function (r) { return truoc[r.id] !== r.noidung; }) ? 'Máy kia vừa đổi mật khẩu chung. Hãy nhập mật khẩu mới đó.' : 'Mật khẩu đang dùng chưa đúng.'); return; }
    if (!push(out)) { bao('Máy hết chỗ lưu tạm, chưa lưu được.'); return; }
    return mkMoiNhat().then(function (e) {   // chỉ báo xong khi Sheet đã giữ đúng khóa mới
    if (!C.demo && (e || !out.every(function (o) { return gnL('mkk').some(function (r) { return r.id === o.id && r.noidung === o.d.noidung; }) && !Q.some(function (q) { return q.t === 'gn' && q.id === o.id; }); }))) {
      Q = Q.filter(function (q) { return !out.some(function (o) { return q.t === 'gn' && q.id === o.id; }); }); ls.set('queue', JSON.stringify(Q)); rebuild(); render();
      bao(e ? 'Chưa rõ đã lưu được hay chưa. ' + e + (kieu === 'mkMa' ? ' Hãy tạo mã lại khi có mạng.' : ' Khi có mạng, hãy thử mở khóa bằng mật khẩu mới trước.') : 'Máy kia vừa đổi khóa chung. Hãy làm lại.'); return;
    }
    dlg.close(); dlg.innerHTML = '';
    if (kieu === 'mkQF') { MK.k = K; MK.m = {}; MK.er = ''; MK.cuoi = Date.now(); render(); }
    if (kieu === 'mkMa') mkMaHien(ma);
    }); }); }).catch(function () { bao('Chưa làm được trên máy này.'); });
}
function mkForm(r) {
  form('gn', r, { phan: PH.mk.luu });
  ['gia', 'dip'].forEach(function (k) { var o = $('f_' + k); ['autocapitalize', 'autocorrect'].forEach(function (x) { o.setAttribute(x, 'off'); }); o.spellcheck = false; });
}
function mkLuu(d, bao) {
  var id = ed.id, moi = !ed.r, cu = ed.r && gnL('mk').find(function (r) { return r.id === id; }), k = cu ? mkDoc(cu.noidung).k : Object.keys(MK.k).sort()[0], K = MK.k[k], iv = mkNgau(12), n = dlg.querySelector('.btn.main');
  if (!K) { bao('Đã khóa. Hãy mở khóa lại.'); return; }
  n.disabled = true;
  crypto.subtle.encrypt(mkGcm(iv, 'gd-muc:' + k + ':' + id), K, mkByte(JSON.stringify({ ten: d.ten, nhom: d.nhom, dip: d.dip, gia: d.gia, noidung: d.noidung }))).then(function (c) {
    var s = JSON.stringify({ v: 1, k: k, n: b64(iv), c: b64(c) }); n.disabled = false;
    if (s.length > 4900) { bao('Ghi chú dài quá, hãy viết ngắn lại.', 'noidung'); return; }   // Apps Script cắt ô ở 5.000 ký tự, cắt là hỏng
    if (!push([moi ? mkGhi(id, { phan: PH.mk.luu, ten: 'Đã mã hóa', noidung: s }) : { t: 'gn', id: id, d: { noidung: s }, g: { noidung: cu.noidung } }])) { bao('Máy hết chỗ lưu tạm, chưa lưu được.'); return; }
    ed = null; dlg.close(); dlg.innerHTML = '';
  }).catch(function () { n.disabled = false; bao('Chưa mã hóa được trên máy này.'); });
}

/* ---------- Form ---------- */
var box = function (title, html) { dlg.innerHTML = '<div class="dh">' + esc(title) + '<button type="button" data-act="close" aria-label="Đóng">' + ic('x') + '</button></div>' + html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
var ed = null;
function form(t, r, pre, nhom) {
  var isNew = !r, v = Object.assign({}, r || pre || {}); ed = { t: t, r: r, v: v, del: false, id: r ? r.id : rid(), f: (t === 'gn' ? PH[phMa(v.phan)] : F[t]).f.filter(function (f) { return nhom ? NHOM[nhom][1].indexOf(f[0]) >= 0 : (t !== 'gp' && t !== 'tv') || !COT[t][1][f[0]]; }).filter(function (f) { return t !== 'gc' || !v.bai || f[0] === 'noidung'; }).filter(function (f) { return t !== 'xn' || ['ai', 'dot', 'ngay', 'ma'].indexOf(f[0]) < 0; }) }; cat = null;
  var opt = function (k, list, multi) { return '<div class="chips" role="group" data-k="' + k + '"' + (multi ? ' data-multi="1"' : '') + '>' + list.map(function (o) { return '<button type="button" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>'; };
  var ppl = D.tv.map(function (p) { return p.ten; }), h = ed.f.map(function (f) {
    var k = f[0], ty = f[2], id = 'f_' + k, lb = f[1] + (f[3] ? ' *' : ''), val = v[k] === undefined ? '' : v[k], c;
    if (ty === 'pick' || ty === 'who' || ty === 'whos') { var ls1 = ty === 'pick' ? f[4].slice() : ppl.slice(); names(ty === 'pick' ? '' : val).concat(ty === 'pick' && val ? [val] : []).forEach(function (x) { if (ls1.indexOf(x) < 0) ls1.push(x); }); return '<div data-f="' + k + '"><div class="lb">' + lb + '</div>' + opt(k, ls1, ty === 'whos') + '</div>'; }
    if (ty === 'mons') { var lm = D.ma.map(function (x) { return x.ten; }); names(val).forEach(function (x) { if (lm.indexOf(x) < 0) lm.push(x); }); return '<div data-f="' + k + '"><div class="lb">' + lb + '</div>' + opt(k, lm, true) + '</div>'; }
    if (ty === 'rel') return '<div data-f="' + k + '"><div class="lb">' + lb + '</div><div id="rel_' + k + '"></div></div>';
    if (ty === 'area') c = '<textarea id="' + id + '" data-dai="4900">' + esc(val) + '</textarea>';
    else if (ty === 'date') c = '<input id="' + id + '" type="date" value="' + esc(val) + '"' + (f[4] === 'past' ? ' max="' + today() + '"' : '') + '>';
    else if (ty === 'time') c = '<input id="' + id + '" type="time" value="' + gioD(val) + '">';
    else c = '<input id="' + id + '" data-dai="200" autocomplete="off" ' + (ty === 'num' ? 'inputmode="decimal" value="' + esc(String(val).replace('.', ',')) + '"' : ty === 'tel' ? 'type="tel" value="' + esc(val) + '"' : ty === 'lunar' ? 'placeholder="Ví dụ 10/3" value="' + esc(val) + '"' : 'value="' + esc(val) + '"') + '>';
    return '<div data-f="' + k + '"><label for="' + id + '">' + lb + '</label>' + c + '</div>';
  }).join('');
  box(t === 'gc' && v.bai ? 'Ghi chú của nhà mình' : nhom ? NHOM[nhom][0] + ': ' + gpTen(r) : (isNew ? 'Thêm ' : 'Sửa ') + (t === 'gn' ? PH[phMa(v.phan)] : F[t]).ten, '<form novalidate>' + (t === 'tv' && !nhom ? '<div id="hinhF"></div>' : '') + h + '<p class="er" id="er" role="alert"></p><div class="acts">' + (isNew || nhom ? '' : '<button type="button" class="btn del" data-act="del">Xóa</button>') + '<button class="btn main">Lưu</button></div>' + suaDong(r) + '</form>');
  if ((t === 'sk' || t === 'kh') && ls.get('lichma')) $('f_ten').insertAdjacentHTML('afterend', '<p class="hint">Tên này hiện trong Google Calendar, đừng ghi chi tiết sức khỏe. ' + (t === 'kh' ? 'Chọn loại Sức khỏe thì lịch chỉ ghi “Việc sức khỏe”.' : 'Chọn loại Lịch khám thì lịch chỉ ghi “Lịch khám”.') + '</p>');
  if ((t === 'kh' || t === 'sk' || t === 'dk') && ls.get('lichma')) { var b1 = Number(ls.get('lichban') || 1) < 2; if (b1 || t !== 'kh') $('f_gio').insertAdjacentHTML('afterend', '<p class="hint">' + (b1 ? 'Script lịch chưa cập nhật nên ' + (t === 'kh' ? 'việc có giờ' : 'sự kiện có giờ') + ' vẫn nhắc lúc 7:00 sáng.' : 'Google Calendar nhắc lúc 20:00 hôm trước và trước giờ này một tiếng.') + '</p>'); }
  chipsUI(); if (t === 'tv' && !nhom) hinhUI();
  ed.mo = [t, r, pre, nhom]; ed.el = dlg.querySelector('form'); ed.nk = t === 'gn' && phMa(v.phan) === 'mk' ? '' : t + ':' + (r ? r.id + (nhom ? ':' + nhom : '') : 'moi:' + [v.phan, v.ai, v.dot, v.bai, v.bm, v.vc, t === 'tu' ? v.ngay : ''].map(function (x) { return x || ''; }).join('|'));
  if (t === 'gp') { dlg.querySelector('form').insertAdjacentHTML('beforeend', '<datalist id="gpDL">' + D.gp.filter(function (p) { return p.id !== ed.id && (p.ten || p.goi || p.tg); }).map(function (p) { return '<option value="' + esc(gpRef(p)) + '">'; }).join('') + '</datalist>'); relUI('bm'); relUI('vc'); }
  ed.goc = nhapO(); nhapLay(); dlg.querySelectorAll('[data-dai]').forEach(daiVe);
}
/* Nháp: chữ đang gõ dở giữ trên máy theo từng form, chỉ các ô đã đổi. Không giữ Tài khoản chung và ảnh. Tự bỏ sau 30 ngày */
function nhapO() { var o = {}; ed.f.forEach(function (f) { var e = $('f_' + f[0]); o[f[0]] = String((e ? e.value : ed.v[f[0]]) || ''); }); return o; }
function nhapDs() { var N = ls.json('nhap', {}), han = Date.now() - 30 * 864e5; Object.keys(N).sort(function (a, b) { return N[b].l - N[a].l; }).forEach(function (k, i) { if (i > 19 || N[k].l < han) delete N[k]; }); return N; }
function nhapGhi(N) { if (Object.keys(N).length) ls.set('nhap', JSON.stringify(N)); else ls.del('nhap'); }
function nhapLuu() {
  if (!ed || !ed.nk || !dlg.open || !ed.goc || !ed.el || !ed.el.isConnected) return;
  var o = nhapO(), v = {}; Object.keys(o).forEach(function (k) { if (o[k] !== ed.goc[k]) v[k] = o[k]; });
  var N = nhapDs(); if (Object.keys(v).length) { N[ed.nk] = { l: Date.now(), v: v }; if (ed.r) { var g = N[ed.nk].g = {}; Object.keys(v).forEach(function (k) { g[k] = ed.ng && ed.ng[k] !== undefined ? ed.ng[k] : ed.r[k] === undefined ? '' : ed.r[k]; }); } } else if (N[ed.nk]) delete N[ed.nk]; else return; nhapGhi(N);
}
function nhapXoa() { if (!ed || !ed.nk) return; var N = nhapDs(); delete N[ed.nk]; nhapGhi(N); ed.nk = ''; }
function nhapLay() {
  var n = ed.nk && nhapDs()[ed.nk]; if (!n) return;
  ed.f.forEach(function (f) { var k = f[0], e = $('f_' + k); if (n.v[k] === undefined) return; if (e) e.value = n.v[k]; else ed.v[k] = n.v[k]; if (f[2] === 'rel') relUI(k); }); chipsUI();
  var doi = []; if (ed.r && n.g) { ed.ng = {}; ed.f.forEach(function (f) { var k = f[0]; if (n.v[k] === undefined || n.g[k] === undefined) return; ed.ng[k] = n.g[k]; if (chuan(n.g[k]) !== chuan(ed.r[k]) && chuan(n.v[k]) !== chuan(ed.goc[k])) doi.push([f[1], xdXem(ed.t, f, k, ed.r[k], [ed.r])]); }); }
  ed.el.insertAdjacentHTML('afterbegin', '<p class="hint nhapb">Đã lấy lại phần đang gõ dở. <button type="button" class="link" data-act="nhapBo">Bỏ nháp</button></p>' + (doi.length ? '<p class="nhapd">Sau khi bạn gõ nháp, ô này đã được sửa ở nơi khác. Khi lưu, app sẽ hỏi giữ bản nào.' + doi.map(function (x) { return '<br><b>' + esc(x[0]) + ':</b> ' + esc(x[1]); }).join('') + '</p>' : ''));
}
dlg.addEventListener('input', nhapLuu);
/* Phần chọn hình trong hồ sơ. Cần Apps Script bản 2 vì bản 1 không có cột Hình */
var HTEN = { ba: 'Ba', me: 'Mẹ', trai: 'Bé trai', gai: 'Bé gái', betrai: 'Em bé trai', begai: 'Em bé gái', ong: 'Ông', baa: 'Bà', chu: 'Chữ cái' }, cat = null;
function hinhUI() {
  var o = $('hinhF'), v = String(ed.v.hinh || ''), mau = ed.r ? col(ed.r.ten) : MAUSAC[D.tv.length % MAUSAC.length]; if (!o) return;
  var ten = $('f_ten') ? $('f_ten').value : '', thu = function (h) { return veHinh(Object.assign({}, ed.v, { ten: ten || '?', hinh: h }), mau); };
  if (!C.demo && Number(ls.get('ban') || 1) < 2) { o.innerHTML = '<div class="lb">Hình</div><p class="hint">Cần cập nhật Apps Script lên bản 2 để chọn icon hoặc tải ảnh. Hiện app tự chọn hình theo vai trò, giới tính và tuổi.</p>'; return; }
  o.innerHTML = '<div class="lb">Hình</div>' + (cat ? '<div class="cat"><canvas id="catC" width="160" height="160" aria-label="Kéo ảnh để chỉnh vị trí"></canvas><div class="g"><label for="catZ">Phóng to</label><input id="catZ" type="range" min="1" max="4" step="0.02" value="' + cat.z + '"><p class="hint">Kéo ảnh để chỉnh vị trí khuôn mặt.</p></div></div>' : '') +
    '<div class="hs" role="group" aria-label="Chọn hình">' + (ANH.test(v) && !cat ? '<button type="button" class="on" aria-pressed="true">' + thu(v) + 'Ảnh</button>' : '') +
    [['', 'Tự động']].concat(Object.keys(HTEN).map(function (k) { return ['icon:' + k, HTEN[k]]; })).map(function (x) { return '<button type="button" data-hinh="' + x[0] + '" class="' + (v === x[0] ? 'on' : '') + '" aria-pressed="' + (v === x[0]) + '">' + thu(x[0]) + x[1] + '</button>'; }).join('') +
    '</div><button type="button" class="btn full" data-act="anh">' + (ANH.test(v) ? 'Đổi ảnh khác' : 'Tải ảnh lên') + '</button><input type="file" id="anhF" accept="image/*" hidden>';
  if (cat) catVe();
}
function catVe() {   // vẽ phần ảnh trong khung vuông, giữ ảnh luôn phủ kín khung
  var c = $('catC'), i = cat.i, k = Math.max(160 / i.naturalWidth, 160 / i.naturalHeight) * cat.z, w = i.naturalWidth * k, h = i.naturalHeight * k, g = c.getContext('2d');
  cat.x = Math.min(0, Math.max(160 - w, cat.x)); cat.y = Math.min(0, Math.max(160 - h, cat.y));
  g.fillStyle = '#fff'; g.fillRect(0, 0, 160, 160); g.imageSmoothingQuality = 'high'; g.drawImage(i, cat.x, cat.y, w, h);
}
function catLay() {   // JPEG 160x160, giảm chất lượng tới khi dưới 24.000 ký tự
  var q = 0.85, s; do { s = $('catC').toDataURL('image/jpeg', q); q -= 0.1; } while (s.length > 24000 && q > 0.2);
  ed.v.hinh = s;
}
function anhMo(f) {
  var u = URL.createObjectURL(f), i = new Image();
  i.onload = function () { URL.revokeObjectURL(u); if (!$('hinhF')) return; var k = Math.max(160 / i.naturalWidth, 160 / i.naturalHeight); cat = { i: i, z: 1, x: (160 - i.naturalWidth * k) / 2, y: (160 - i.naturalHeight * k) / 3 }; hinhUI(); catLay(); hinhUI(); $('er').textContent = ''; };
  i.onerror = function () { URL.revokeObjectURL(u); if ($('er')) $('er').textContent = 'Không đọc được ảnh này. Hãy thử ảnh JPG hoặc PNG.'; };
  i.src = u;
}
dlg.addEventListener('input', function (e) {
  if (e.target.id !== 'catZ') return;
  var z = Number(e.target.value), t = z / cat.z; cat.x = 80 - (80 - cat.x) * t; cat.y = 80 - (80 - cat.y) * t; cat.z = z; catVe(); catLay();
});
dlg.addEventListener('pointerdown', function (e) {
  if (e.target.id !== 'catC') return; var c = e.target, X = e.clientX, Y = e.clientY, k = 160 / c.getBoundingClientRect().width; c.setPointerCapture(e.pointerId);
  c.onpointermove = function (m) { cat.x += (m.clientX - X) * k; cat.y += (m.clientY - Y) * k; X = m.clientX; Y = m.clientY; catVe(); };
  c.onpointerup = c.onpointercancel = function () { c.onpointermove = null; catLay(); };
});
function chipsUI() {
  dlg.querySelectorAll('.chips').forEach(function (g) { var on = g.dataset.multi ? names(ed.v[g.dataset.k]) : [ed.v[g.dataset.k]]; g.querySelectorAll('button').forEach(function (b) { var s = on.indexOf(b.dataset.v) >= 0; b.className = s ? 'on' : ''; b.setAttribute('aria-pressed', s); }); });
  var show = function (k, on) { var e = dlg.querySelector('[data-f="' + k + '"]'); if (e) e.hidden = !on; };
  if (ed.t === 'sk') {
    var amt = ed.v.lap === AMT, am = amt || ed.v.lap === 'Hằng năm (âm lịch)', o = $('f_am'); show('am', am); show('ngay', !am); show('truoc', amt && BAN4()); show('gio', !amt); show('den', ed.v.lap === HTU); dlg.querySelector('[for=f_ngay]').textContent = ed.v.lap === HTU ? 'Buổi đầu tiên *' : 'Ngày *';
    dlg.querySelector('[for=f_am]').textContent = amt ? 'Các ngày âm lịch trong tháng *' : 'Ngày âm lịch (ngày/tháng) *'; o.placeholder = amt ? 'Ví dụ 1, 15' : 'Ví dụ 10/3'; if (amt && !o.value) o.value = '1, 15';
  }
  if (ed.t === 'ti') show('ngay', ed.v.trangthai === 'Đã tiêm');
  if (ed.t === 'be') { var lk = ed.v.loai === 'Lần khám'; show('loai', BAN4()); show('den', !lk); dlg.querySelector('[for=f_tu]').textContent = lk ? 'Ngày khám *' : 'Từ ngày *'; }
}
/* Ô chữ gần đầy hoặc quá dài thì hiện số ký tự ở dưới. Không dùng maxlength vì trình duyệt cắt chữ dán vào mà không báo */
var daiSo = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.'); };
var daiChu = function (ten, n, toi) { return ten + ' dài ' + daiSo(n) + ' ký tự, tối đa ' + daiSo(toi) + '. Bớt ' + daiSo(n - toi) + ' ký tự' + (toi > 1000 ? ' hoặc chia thành hai phần' : '') + ' rồi lưu lại.'; };
function daiVe(e) {
  var toi = +e.dataset.dai, n = e.value.trim().length, p = $('dai_' + e.id); if (n <= toi * .9) { if (p) p.remove(); return; }
  if (!p) { p = document.createElement('p'); p.id = 'dai_' + e.id; e.insertAdjacentElement('afterend', p); }
  p.className = n > toi ? 'er dai' : 'hint dai'; p.textContent = n > toi ? 'Thừa ' + daiSo(n - toi) + ' ký tự, chưa lưu được. Tối đa ' + daiSo(toi) + '.' : 'Đã dùng ' + daiSo(n) + '/' + daiSo(toi) + ' ký tự.';
}
dlg.addEventListener('input', function (e) { if (e.target.dataset.dai) daiVe(e.target); });
function save() {
  var bad = function (m, k) { $('er').textContent = m; var e = k && $('f_' + k); if (e) e.focus(); return false; }, d = {}, t = ed.t;
  for (var i = 0; i < ed.f.length; i++) {
    var f = ed.f[i], k = f[0], el = $('f_' + k), v = el ? el.value.trim() : ed.v[k] || '';
    if (dlg.querySelector('[data-f="' + k + '"]').hidden) v = '';
    else if (f[3] && !v) return bad('Cần điền: ' + f[1].toLowerCase() + '.', k);
    if (el && el.type === 'date' && el.validity.badInput) return bad(f[1] + ' chưa đủ ngày, tháng, năm.', k);
    if (v && f[2] === 'date' && f[4] === 'past' && v > today()) return bad(f[1] + ' không thể ở tương lai.', k);
    if (v && f[2] === 'num') { var n = Number(v.replace(',', '.')); if (isNaN(n)) return bad(f[1] + ' phải là số.', k); if (n < f[4][0] || n > f[4][1]) return bad(f[1] + ' phải từ ' + vn(f[4][0]) + ' đến ' + vn(f[4][1]) + '.', k); v = n; }
    if (v && f[2] === 'lunar' && t === 'sk' && ed.v.lap === AMT) { var N = amNg(v); if (!N) return bad('Ghi các ngày âm trong tháng, cách nhau bằng dấu phẩy, ví dụ 1, 15.', k); v = N.join(', '); }
    else if (v && f[2] === 'lunar') { var l = amOf(v); if (!l) return bad('Ngày âm lịch ghi dạng ngày/tháng, ví dụ 10/3.', k); v = l[0] + '/' + l[1]; }
    if (el && el.dataset.dai && String(v).length > +el.dataset.dai && String(v) !== String(ed.v[k] === undefined ? '' : ed.v[k]).trim()) return bad(daiChu(f[1].replace(/ \(.*$/, ''), String(v).length, +el.dataset.dai), k);
    d[k] = v;
  }
  if (t === 'gn' && phMa(ed.v.phan) === 'mk') { mkLuu(d, bad); return; }
  if (t === 'gn' && !ed.r) d.phan = ed.v.phan;
  if (t === 'gn' && phMa(ed.v.phan) === 'moc') { var mn = mocNg(d.gia); if (!mn) return bad('Ghi năm, tháng/năm hoặc ngày/tháng/năm, ví dụ 6/2020.', 'gia'); d.gia = mn.slice().reverse().filter(Boolean).join('/'); }
  if (t === 'gn' && phMa(ed.v.phan) === 'al' && !/^https:\/\/[^\s]+$/.test(d.gia)) return bad('Đường dẫn phải bắt đầu bằng https://', 'gia');
  if (t === 'gn' && d.mo && d.mo <= d.ngay) return bad('Ngày mở phải sau ngày viết.', 'mo');
  if (t === 'ma' && /,/.test(d.ten)) return bad('Tên món không dùng dấu phẩy.', 'ten');
  if ((t === 'dc' || t === 'ma' || t === 'vn') && D[t].some(function (x) { return x.id !== ed.id && boDau(x.ten).trim() === boDau(d.ten).trim() && (t !== 'dc' || !x.xong || ed.r); })) return bad('Đã có ' + d.ten + ' trong danh sách.', 'ten');
  if (t === 'dc' && !ed.r) { var cu = timTen(D.dc, d.ten); if (cu) ed.id = cu.id; d.xong = ''; }
  if (t === 'tu') { var tr = tuNg(d.ngay); if (tr && tr.id !== ed.id) return bad('Ngày này đã có thực đơn, hãy sửa ở ngày đó.', 'ngay'); }
  if ((t === 'kh' || t === 'sk' || t === 'dk') && $('f_gio').validity.badInput) return bad((t === 'kh' ? 'Giờ nhắc' : 'Giờ') + ' chưa đủ giờ và phút.', 'gio');
  if (t === 'dk' && d.gio && !d.hen) return bad('Chọn ngày hẹn cụ thể thì mới đặt được giờ hẹn.', 'hen');
  if (t === 'sk' && d.den && d.den < d.ngay) return bad('Ngày kết thúc phải từ buổi đầu tiên trở đi.', 'den');
  if (t === 'kh' && d.gio && !d.han) return bad('Chọn ngày hạn thì mới đặt được giờ nhắc.', 'han');
  if (t === 'be' && d.den && d.den < d.tu) return bad('Đến ngày phải sau từ ngày.', 'den');
  if (t === 'td' && d.nhiet === '' && !d.thuoc && d.non === '' && d.di === '' && !d.ghichu) return bad('Cần điền ít nhất một ô: nhiệt độ, thuốc, nôn, đi ngoài hoặc ghi chú.', 'nhiet');
  if (t === 'dk' && !d.hen && !(d.gan && d.cach)) return bad('Cần ngày hẹn, hoặc lần khám gần nhất kèm số tháng.', d.gan ? 'cach' : 'gan');
  if (t === 'xn') {
    d.kq = d.kq.replace(/^([<>≤≥]?=?\s*\d+),(\d+)$/, '$1.$2'); if (!ed.r) { ['ai', 'dot', 'ngay'].forEach(function (k) { d[k] = ed.v[k]; }); d.ma = xnMa(d.ten); if (d.ma && D.xn.some(function (x) { return x.dot === d.dot && x.ma === d.ma; })) return bad('Đợt này đã có ' + XN[d.ma].ten + '. Mở kết quả đó để sửa.', 'ten'); }
    var moi1 = !ed.r || ['kq', 'dv', 'tc'].some(function (k) { return String(ed.r[k] || '') !== d[k]; }); if (!d.co || (ed.r && moi1 && d.co === ed.r.co && d.co !== 'Không lệch')) d.co = xnCo({ ma: ed.r ? ed.r.ma : d.ma, kq: d.kq, tc: d.tc });
  }
  if (t === 'kk' && d.link && !/^https:\/\//.test(d.link)) return bad('Link phải bắt đầu bằng https://', 'link');
  if (t === 'cs' && !d.can && !d.cao && !d.tthu) return bad('Cần điền ít nhất một chỉ số.', 'can');
  if (t === 'cs' && !d.tthu !== !d.ttruong) return bad('Huyết áp cần cả số trên và số dưới.', 'tthu');
  if (t === 'tv' && d.ten !== undefined) { if (/,/.test(d.ten)) return bad('Tên gọi không dùng dấu phẩy.', 'ten'); if (D.tv.some(function (p) { return p.id !== ed.id && p.ten.toLowerCase() === d.ten.toLowerCase(); })) return bad('Đã có người tên gọi này.', 'ten'); }
  if (t === 'gp') {
    if (!d.ten && !d.goi && !d.tg && !ed.r) return bad('Cần điền họ tên, tên thường gọi hoặc cách gọi.', 'ten');
    var ml = mocDoc(d.moc).find(function (x) { return x.loi; }); if (ml) return bad('Mỗi mốc cần bắt đầu bằng năm, ví dụ 1990: Cưới. Dòng cần sửa: ' + ml.loi, 'moc');
    if (/[()]/.test(d.tg)) d.tg = d.tg.replace(/[()]/g, '').trim();
    if (d.ai && D.gp.some(function (p) { return p.id !== ed.id && p.ai === d.ai; })) return bad(d.ai + ' đã được nối với người khác trong Cội nguồn.');
    var tren = gpIdx().ids(d.bm), qua = {}, c = tren.slice(), z; while ((z = c.pop())) if (!qua[z]) { qua[z] = 1; if (z === ed.id) return bad('Cha mẹ không thể là con cháu của chính người này.'); c = c.concat(G.bm[z] || []); }
  }
  if (t === 'kn' && !ed.r) d.muc = 'Nâng cao';
  if (t === 'gc' && !ed.r && ed.v.bai) { d.bai = ed.v.bai; d.ten = ed.v.ten; }
  if (t === 'tv' && $('hinhF')) d.hinh = ed.v.hinh || '';
  if (t === 'tk' && d.tuan && tkTuan(d.tuan) === null) return bad('Tuổi thai ghi dạng 32t4n (32 tuần 4 ngày).', 'tuan');
  if (ed.r) Object.keys(d).forEach(function (k) { if (String(ed.r[k] === undefined ? '' : ed.r[k]) === String(d[k])) delete d[k]; });
  if (ed.r && !Object.keys(d).length) { nhapXoa(); dlg.close(); return; }
  if (t === 'tv' && ed.r && S.who === ed.r.ten && d.ten) S.who = d.ten;
  var them = [{ t: t, id: ed.id, d: d, n: ed.r ? 0 : 1 }], cuR = ed.r;
  if (t === 'gp') {
    var moi = Object.assign({}, ed.v, d, { id: ed.id }), ref = gpRef(moi);
    if (d.goi !== undefined || d.tg !== undefined) d.goi = [moi.goi, moi.tg ? '(' + moi.tg + ')' : ''].filter(Boolean).join(' '); delete d.tg;
    if (ed.con) them.push({ t: 'gp', id: ed.con.id, d: { bm: G.bm[ed.con.id].map(function (i) { return gpRef(G.by[i]); }).concat(ref).join(', ') } });
    if (ed.r && (d.ten !== undefined || d.goi !== undefined)) D.gp.forEach(function (p) {   // đổi tên thì sửa tên trong các ô quan hệ
      var o = {}; ['bm', 'vc'].forEach(function (k) { if (names(p[k]).some(function (x) { return x.slice(x.lastIndexOf('#') + 1) === ed.id && x !== ref; })) o[k] = names(p[k]).map(function (x) { return x.slice(x.lastIndexOf('#') + 1) === ed.id ? ref : x; }).join(', '); });
      if (Object.keys(o).length && p.id !== ed.id) them.push({ t: 'gp', id: p.id, d: o });
    });
    if (!ed.r) { S.gpp = ed.id; S.tab = 'gp'; }
  }
  if (t === 'kk' && ed.r && (d.ngay || d.ai)) D.xn.forEach(function (x) { if (x.dot === ed.id) them.push({ t: 'xn', id: x.id, d: Object.assign({}, d.ngay ? { ngay: d.ngay } : {}, d.ai ? { ai: d.ai } : {}) }); });   // đổi ngày, đổi người thì kết quả đi theo
  if (cuR) { var con1 = D[t].some(function (x) { return x.id === ed.id; }), thoR = veTho(t, cuR); cuR = Object.assign({}, cuR, t === 'gp' ? {} : thoR, ed.ng); them[0].g = {}; Object.keys(d).forEach(function (k) { them[0].g[k] = t === 'gp' && k === 'goi' ? [cuR.goi, cuR.tg ? '(' + cuR.tg + ')' : ''].filter(Boolean).join(' ') : cuR[k] === undefined ? '' : cuR[k]; }); if (!con1) them[0].mat = thoR; }   // dòng đã bị xóa trong lúc đang gõ
  if (!push(them)) return bad('Máy hết chỗ lưu tạm, chưa lưu được.');
  nhapXoa();
  if (t === 'kk' && !ed.r) { S.who = d.ai; S.sub = 'kham'; S.mo = true; S.ca = false; S.muc = ''; S.bai = ''; S.tab = 'health'; render(); xnNhap(ed.id); return; }
  if (t === 'xn') { kkXem(ed.r ? ed.r.dot : d.dot); return; }
  dlg.close();
}
function del(b) {
  if (ed.t === 'tv') { var n = TB.reduce(function (s, t) { return s + (t === 'tv' ? 0 : of(t, ed.r.ten).length); }, 0); if (n) { $('er').textContent = 'Còn ' + n + ' ghi chép của ' + ed.r.ten + '. Cần xóa các ghi chép đó trước.'; return; } }
  var con = ed.t === 'kk' ? D.xn.filter(function (x) { return x.dot === ed.id; }) : [];
  if (!ed.del && ed.t === 'gp') { var I = gpIdx(), noi = [['con', I.kids], ['vợ hoặc chồng', I.vc], ['cha mẹ', I.bm]].map(function (x) { var L = x[1][ed.id] || []; return L.length ? x[0] + ' ' + L.slice(0, 4).map(function (i) { return gpTen(I.by[i]); }).join(', ') + (L.length > 4 ? ' và ' + (L.length - 4) + ' người nữa' : '') : ''; }).filter(Boolean); if (noi.length) $('er').textContent = 'Đang nối với: ' + noi.join('; ') + '. Xóa thì những người này mất đường nối qua ' + gpTen(I.by[ed.id] || ed.r) + '.'; }
  if (!ed.del) { ed.del = true; b.textContent = 'Bấm lần nữa để xóa' + (con.length ? ' cả ' + con.length + ' kết quả' : ''); if (BAN4() && !$('txH')) dlg.querySelector('.acts').insertAdjacentHTML('afterend', '<p class="hint" id="txH" role="status">Xóa rồi vẫn lấy lại được trong ' + TXN + ' ngày, ở Cài đặt > Thùng rác.</p>'); return; }
  if (push(xoaIt(ed.t, ed.id))) { nhapXoa(); dlg.close(); hoanMo(txId(ed.id)); } else $('er').textContent = 'Máy hết chỗ lưu tạm, chưa xóa được.';
}
function xoaIt(t, id) {   // xóa một dòng, đợt khám thì cả kết quả của nó. Kèm bản lúc bấm, để biết máy kia có vừa sửa không
  var H = thoHet(), tim = function (B, t, id) { return boId((B[t] || []).find(function (r) { return r.id === id; })); }, con = t === 'kk' ? D.xn.filter(function (x) { return x.dot === id; }) : [];
  return [{ t: t, id: id, x: 1, g: tim(H, t, id), g0: tim(base, t, id) }].concat(con.map(function (x) { return { t: 'xn', id: x.id, x: 1, theo: id, gx: tim(H, 'xn', x.id) }; }));
}
function doTick(t, r, cho) {
  if (t === 'sk') { var L = cbNg(r), i = L.indexOf(cho); if (i < 0) L.push(cho); else L.splice(i, 1); L = L.sort().slice(-60); push([{ t: t, id: r.id, d: { xong: L[L.length - 1] || '', xongds: L.join(', ') } }]); }
  else if (t === 'dc' || t === 'gn') push([{ t: t, id: r.id, d: { xong: r.xong ? '' : today() } }]);
  else if (t === 'vn') { S.vnX = { id: r.id, cu: r.gan || '' }; push([{ t: t, id: r.id, d: { gan: today() } }]); }
  else if (t === 'kh') push([{ t: t, id: r.id, d: { trangthai: r.trangthai === 'Xong' ? 'Chưa làm' : 'Xong' } }]);
  else if (t === 'kn') push([{ t: t, id: r.id, d: { ngay: r.ngay ? '' : today() } }]);
  else if (r.trangthai === 'Đã tiêm') form('ti', r);
  else { form('ti', r); ed.v.trangthai = 'Đã tiêm'; $('f_ngay').value = r.trangthai === 'Chưa rõ' ? '' : today(); chipsUI(); ed.goc = nhapO(); }
}
var genT = function (p) { return M.tiem.map(function (m) { var h = m.thang === null ? '' : addM(p.sinh, m.thang); return { t: 'ti', id: rid(), n: 1, d: { ai: p.ten, vacxin: m.vacxin, mui: m.mui, phong: m.phong, ghichu: m.ghichu, hen: h, ngay: '', trangthai: h && h < today() ? 'Chưa rõ' : 'Chưa tiêm' } }; }); };
var genM = function (p) { return M.moc.map(function (m) { return { t: 'kn', id: rid(), n: 1, d: { ai: p.ten, thang: m.thang, muc: m.muc, linhvuc: m.linhvuc, ten: m.ten, ngay: '' } }; }); };
function setup(m) {
  box('Kết nối Google Sheet', '<form novalidate id="setupF">' + (conf() ? '' : (C.apiUrl ? '<p>Link trong config.js chưa đúng. Cần link bắt đầu bằng https://script.google.com/macros/s/ và kết thúc bằng /exec.</p>' : '') + '<label for="s_api">Link /exec của Apps Script</label><input id="s_api" autocapitalize="off" value="' + esc(ls.get('api') || '') + '">') + '<label for="s_key">Mã của điện thoại này</label><input id="s_key" autocapitalize="off" autocomplete="off" spellcheck="false" value="' + esc(m ? '' : ls.get('key') || '') + '"><p class="er" id="er">' + esc(m || '') + '</p><button class="btn main full">Kết nối</button></form>');
}
function doSetup() {
  var a = $('s_api'), k = $('s_key').value.trim();
  if (a) { if (!EXEC.test(a.value.trim())) { $('er').textContent = 'Link phải có dạng https://script.google.com/macros/s/…/exec'; return; } ls.set('api', a.value.trim()); }
  if (k.length < 20) { $('er').textContent = 'Mã chưa đủ ký tự.'; return; }
  if (!ls.set('key', k)) { $('er').textContent = 'Trình duyệt không cho lưu trên máy này.'; return; }
  huyLuot(); dlg.close(); render(); sync();
}
/* Giá trị một ô để so hai bản. Thư chưa tới ngày mở và Tài khoản chung thì không hiện nội dung */
var che = function (t, k, A) { return t !== 'gn' || ['phan', 'ten', 'ai', 'ngay', 'mo'].indexOf(k) >= 0 ? '' : A.some(function (r) { return /^mkk?$/.test(phMa(r.phan)); }) ? '(đã khóa)' : A.some(function (r) { return phMa(r.phan) === 'thu' && thuKhoa(r, today()); }) ? '(thư chưa tới ngày mở)' : ''; };
var xdXem = function (t, o, k, v, A) { return v === '' || v === undefined ? '(trống)' : che(t, k, A) || (o && o[2] === 'date' ? dmy(v) : /^data:/.test(v) ? '(ảnh)' : String(v)); };
function xdDoi(it) {   // một máy sửa, một máy xóa
  var a = it.mat ? Object.assign({}, it.mat) : D[it.t].find(function (r) { return r.id === it.id; }) || {}, v = it.mat ? it.d : it.xd, b = Object.assign({}, a, v), f = it.t === 'gn' ? PH[phMa(a.phan)].f : F[it.t].f, k = it.t + ':' + esc(it.id), co = Object.keys(v).filter(function (c) { return c !== 'sua'; });
  return '<p class="s">' + (it.mat ? 'Máy kia đã xóa dòng này. Máy này vừa sửa:' : co.length ? 'Máy này xóa dòng này. Máy kia vừa sửa:' : 'Máy này xóa đợt khám này. Máy kia vừa thêm hoặc sửa kết quả xét nghiệm.') + '</p>' + co.map(function (c) { var o = f.find(function (y) { return y[0] === c; }), n = COT[it.t][1][c]; return '<div class="xdo"><b>' + esc(o ? o[1] : c === 'hinh' ? 'Hình' : n ? n[0] : c) + '</b><p>' + esc(xdXem(it.t, o, c, v[c], [a, b])) + '</p></div>'; }).join('') +
    '<div class="xdn">' + (it.mat ? '<button class="btn main" data-xdc="them:' + k + '">Thêm lại dòng này</button><button class="btn del" data-xdc="bo:' + k + '">Bỏ, để máy kia xóa</button>' : '<button class="btn main" data-xdc="giu:' + k + '">Giữ lại dòng này</button><button class="btn del" data-xdc="xoa:' + k + '">Vẫn xóa</button>') + '</div>';
}
function loiMo() {   // danh sách dòng bị giữ lại: sai dữ liệu, hoặc máy kia vừa sửa cùng ô
  var L = dongLoi(); if (!L.length) { dlg.close(); return; }
  var X = L.filter(function (it) { return it.xd && !it.x; }), S1 = L.filter(function (it) { return it.loi && !it.xd && !it.mat; }), X2 = L.filter(function (it) { return it.mat || (it.x && it.xd); }), dong = function (it, duoi, nut) {
    var r = D[it.t].find(function (x) { return x.id === it.id; }), a = r || Object.assign({}, it.mat, it.d), ten = it.t === 'gn' ? PH[phMa(a.phan)].ten : F[it.t].ten;
    return '<div class="row loid"><span class="g"><span class="t">' + esc(a.ten || a.vacxin || a.ai || ten) + '</span><br><span class="s">' + esc(ten.charAt(0).toUpperCase() + ten.slice(1)) + '</span>' + duoi + '</span>' + nut(r, it.t + ':' + esc(it.id)) + '</div>';
  };
  box('Chưa gửi được', '<div class="in">' + (X.length ? '<p>Hai máy cùng sửa một chỗ. Hãy chọn bản muốn giữ.</p><div class="card">' + X.map(function (it) {
    var f = it.t === 'gn' ? PH[phMa((D.gn.find(function (r) { return r.id === it.id; }) || {}).phan)].f : F[it.t].f, k = it.t + ':' + esc(it.id), gh = xdGhep(it);
    var A1 = D[it.t].find(function (r) { return r.id === it.id; }) || {}, A2 = Object.assign({}, A1, it.xd);
    return dong(it, Object.keys(it.xd).map(function (c) { var o = f.find(function (y) { return y[0] === c; }); return '<div class="xdo"><b>' + esc(o ? o[1] : c) + '</b><span class="s">Máy này</span><p>' + esc(xdXem(it.t, o, c, it.d[c], [A1, A2])) + '</p><span class="s">Trong Sheet</span><p>' + esc(xdXem(it.t, o, c, it.xd[c], [A1, A2])) + '</p></div>'; }).join('') +
      '<div class="xdn"><button class="btn" data-xdc="minh:' + k + '">Giữ của máy này</button><button class="btn" data-xdc="kia:' + k + '">Giữ của Sheet</button>' + (gh ? '<button class="btn main" data-xdc="ghep:' + k + '">Ghép cả hai</button>' : '') + '</div>', function () { return ''; });
  }).join('') + '</div>' : '') + (X2.length ? '<p>Một máy sửa, một máy xóa cùng một dòng. Hãy chọn.</p><div class="card">' + X2.map(function (it) { return dong(it, xdDoi(it), function () { return ''; }); }).join('') + '</div>' : '') + (S1.length ? '<p>Google Sheet báo sai dữ liệu nên các dòng này chỉ nằm trên máy này. Mọi thay đổi khác vẫn gửi bình thường.</p><div class="card">' + S1.map(function (it) {
    return dong(it, '<br><span class="s er">' + esc(it.loi) + '</span>', function (r, k) { return (r && !(it.t === 'gn' && phMa(r.phan) === 'mk') ? '<button class="link" data-lois="' + k + '">Sửa</button>' : '') + '<button class="link lob" data-lob="' + k + '">Bỏ</button>'; });
  }).join('') + '</div><p class="hint">Sửa lại cho đúng rồi lưu, app sẽ tự gửi. Bỏ là xóa thay đổi này trên máy.</p>' : '') + '</div>');
}
function xdGhep(it) {   // ghép ô nhiều dòng: bản trong Sheet trước, thêm các dòng chỉ có ở máy này. Quá dài thì không ghép
  var gnr = it.t === 'gn' && D.gn.find(function (r) { return r.id === it.id; }) || {}; if (/^mkk?$/.test(phMa(gnr.phan))) return null;   // chữ đã mã hóa thì không ghép được
  var f = it.t === 'gn' ? PH[phMa(gnr.phan)].f : F[it.t].f, o = {}, co = false;
  var dai = Object.keys(it.xd).some(function (k) {
    if (!f.some(function (x) { return x[0] === k && x[2] === 'area'; }) || !it.d[k] || !it.xd[k]) return false; co = true;
    var a = String(it.xd[k]).split('\n'), b = String(it.d[k]).split('\n').filter(function (x) { return x.trim() && a.indexOf(x) < 0; }); o[k] = a.concat(b).join('\n'); return o[k].length > 4900;
  });
  return co && !dai ? o : null;
}
function xdChon(v) {
  var kieu = v.split(':')[0], khoa = v.slice(kieu.length + 1), i = Q.findIndex(function (it) { return (it.xd || it.mat) && it.t + ':' + it.id === khoa; }), it = Q[i]; if (!it) { loiMo(); return; }
  if (it.mat || it.x) {
    var moi = kieu === 'them' ? [{ t: it.t, id: it.id, n: 1, d: Object.assign({}, it.mat, it.d) }] : kieu === 'xoa' ? (it.t === 'kk' ? (base.xn || []).filter(function (r) { return r.dot === it.id; }).map(function (r) { return { t: 'xn', id: r.id, x: 1 }; }) : []).concat({ t: it.t, id: it.id, x: 1 }) : [];
    var ds = dauSua(); if (kieu === 'xoa') moi = txGoi(moi).map(function (y) { y.d.sua = ds; return y; }).concat(moi);
    Q = Q.slice(0, i).concat(moi, Q.slice(i + 1)); ls.set('queue', JSON.stringify(Q)); rebuild(); render(); loiMo(); sync(); return;
  }
  var n = { t: it.t, id: it.id, d: Object.assign({}, it.d, kieu === 'ghep' ? xdGhep(it) : {}), g: Object.assign({}, it.g, it.xd) };
  if (kieu === 'kia') Object.keys(it.xd).forEach(function (k) { delete n.d[k]; delete n.g[k]; });
  if (Object.keys(n.d).some(function (k) { return k !== 'sua'; })) Q[i] = n; else Q.splice(i, 1);
  ls.set('queue', JSON.stringify(Q)); rebuild(); render(); loiMo(); sync();
}
function tenMo() {   // nối lại ghi chép mang tên lạ
  var K = Object.keys(laTen); if (!K.length) { dlg.close(); return; }
  box('Tên không khớp', '<div class="in"><p>Các ghi chép này mang tên không có trong Thành viên nên không hiện ở trang của ai. Chọn đúng người để nối lại.</p>' + K.map(function (x) {
    var dem = {}; laTen[x].forEach(function (o) { dem[o[0]] = (dem[o[0]] || 0) + 1; });
    return '<div class="card pad"><b>' + esc(x) + '</b><p class="s">' + Object.keys(dem).map(function (t) { return dem[t] + ' ' + F[t].ten; }).join(', ') + '</p><div class="chips">' + D.tv.map(function (p) { return '<button data-noiten="' + esc(JSON.stringify([x, p.ten])) + '">' + esc(p.ten) + '</button>'; }).join('') + '</div><button class="link" data-boten="' + esc(x) + '">Để nguyên, đừng báo nữa</button></div>';
  }).join('') + '</div>');
}
function noiTen(x, ten) {
  var L = (laTen[x] || []).map(function (o) { var r = D[o[0]].find(function (y) { return y.id === o[1]; }); return { t: o[0], id: o[1], d: { ai: names(r.ai).map(function (y) { return y === x ? ten : y; }).filter(function (y, i, a) { return a.indexOf(y) === i; }).join(', ') } }; });
  if (push(L)) tenMo();
}
/* ---------- Ai sửa, lúc nào: mỗi lần lưu, push() ghi vào cột "Sửa lần cuối" dạng "26/12/2026 05:49 Ba" ---------- */
var toi = function () { return D.tv.find(function (p) { return p.id === ls.get('toi'); }); };
var dauSua = function () { return dmy(today()) + ' ' + gioNay() + ' ' + (toi() ? toi().ten : '(máy chưa chọn tên)'); };
var suaDoc = function (s) { var m = /^(\d\d)\/(\d\d)\/(\d{4}) (\d\d:\d\d) (.+)$/.exec(s || ''); return m && { ng: m[3] + '-' + m[2] + '-' + m[1], gio: m[4], ai: m[5].charAt(0) === '(' ? '' : m[5] }; };
var loaiDong = function (t, r) { return (t === 'gn' ? PH[phMa(r.phan)] : F[t]).ten; };
var hoa = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
function tenDong(t, r) {   // tên ngắn của một dòng, dùng cho tìm kiếm, thay đổi gần đây, khôi phục
  var k = t === 'gn' ? phMa(r.phan) : '', co = function (L, noi) { return L.filter(Boolean).join(noi); };
  if (k === 'mk') return 'Mục đã khóa';
  if (k === 'mkk') return 'Khóa của Tài khoản chung';
  if (k === 'thu' && !r.ten && thuKhoa(r, today())) return 'Thư';
  var s = t === 'gp' ? gpTen(r) : t === 'xn' ? co([r.ten, co([xnChu(r), r.dv], ' ')], ': ') : t === 'ti' ? co([r.vacxin, r.mui], ', ')
    : t === 'cs' ? co([r.can ? kg(r.can) + ' kg' : '', r.cao ? vn(r.cao) + ' cm' : '', r.tthu ? r.tthu + '/' + r.ttruong : ''], ', ')
    : t === 'td' ? co([r.nhiet ? vn(r.nhiet) + ' °C' : '', r.thuoc], ', ')
    : t === 'tu' ? 'Thực đơn ' + dmy(r.ngay) : t === 'tk' ? 'Khám thai lần ' + r.lan : t === 'kk' ? 'Đợt khám ' + dmy(r.ngay)
    : t === 'dk' ? 'Khám ' + String(r.loai || '').toLowerCase() : t === 'gn' && !r.ten ? String(r.noidung || '').split('\n')[0] : r.ten;
  s = String(s || '').trim() || hoa(loaiDong(t, r));
  return s.length > 90 ? s.slice(0, 88) + '…' : s;
}
function sang(tab) {   // sang một tab ở trạng thái đầu, đóng hộp đang mở
  if (dlg.open) dlg.close();
  ['gpp', 'gpn', 'gpm', 'calTu', 'ich', 'gn', 'tr', 'ct', 'ctTu', 'lg', 'lgk', 'gd', 'gdp', 'bai', 'muc'].forEach(function (k) { S[k] = ''; });
  S.calCu = false; S.gps = []; S.gy = null; S.mo = false; S.ca = false; S.all = false; S.y = 0; S.tab = tab;
}
function moDong(t, id) {
  var r = D[t].find(function (x) { return x.id === id; }), k = t === 'gn' && r && phMa(r.phan); if (!r) return;
  if (t === 'kk') { kkXem(id); return; }
  if (t === 'xn' && D.kk.some(function (x) { return x.id === r.dot; })) { kkXem(r.dot); return; }
  if (k === 'thu') { thuXem(r); return; }
  if (t === 'tv') { sang('gd'); S.gdp = r.ten; }
  else if (t === 'gp' && BAN3()) { sang('gp'); S.gpp = id; }
  else if (k === 'mk') { sang('gd'); S.gd = 'mk'; }
  else if (k === 'tr') { sang('ich'); S.ich = 'tr'; S.tr = id; }
  else if (k === 'lcd') sang('cal');
  else if (k === 'bt' || k === 'btc') { sang('ich'); S.ich = 'bt'; S.btA = r.ai; S.btM = k === 'bt' ? 'lo' : 'cd'; }
  else if (t === 'ma' && r.cach) { sang('ich'); S.ich = 'ct'; S.ct = id; }
  else if (t === 'gc') { sang('health'); S.bai = r.bai || 'gc:' + id; }
  else { form(t, r); return; }
  render(); scrollTo(0, 0);
}
function suaMo() {   // 50 thay đổi mới nhất. Từ 4 dòng cùng loại lưu một lượt thì gộp
  var A = [], N = {}, ng = '', h = '';
  TB.forEach(function (t) { D[t].forEach(function (r) {
    var s = suaDoc(r.sua); if (!s || (t === 'gn' && phMa(r.phan) === 'mkk')) return;
    var o = { t: t, r: r, s: s, loai: loaiDong(t, r) }, k = [s.ng, s.gio, s.ai, o.loai].join('|'); (N[k] = N[k] || []).push(o);
  }); });
  Object.keys(N).forEach(function (k) { if (N[k].length > 3) A.push(Object.assign({ n: N[k].length }, N[k][0])); else A = A.concat(N[k]); });
  A.sort(function (a, b) { var x = a.s.ng + a.s.gio, y = b.s.ng + b.s.gio; return x < y ? 1 : x > y ? -1 : 0; }).slice(0, 50).forEach(function (a) {
    if (a.s.ng !== ng) { h += (ng ? '</div>' : '') + '<h2>' + (a.s.ng === today() ? 'Hôm nay' : thu(a.s.ng) + ', ' + dmy(a.s.ng)) + '</h2><div class="card">'; ng = a.s.ng; }
    var duoi = (a.s.ai || 'Chưa rõ ai') + ' sửa lúc ' + a.s.gio + (a.n ? '' : ' · ' + a.loai), trong = '<span class="g"><span class="t">' + esc(a.n ? a.n + ' ' + a.loai : (a.t !== 'tv' && a.r.ai ? a.r.ai + ': ' : '') + tenDong(a.t, a.r)) + '</span><br><span class="s">' + esc(duoi) + '</span></span>';
    h += a.n ? '<div class="row">' + trong + '</div>' : '<button class="row" data-kqm="' + a.t + ':' + esc(a.r.id) + '">' + trong + '</button>';
  });
  box('Thay đổi gần đây', '<div class="in">' + (toi() || C.demo ? '' : '<button class="btn full" data-act="toiMo">Chọn máy này của ai</button>') + (h ? h + '</div>' : '<p>Chưa có thay đổi nào được ghi lại.</p>') + '<p class="hint">Mỗi dòng chỉ giữ lần sửa cuối. Dòng đã xóa nằm ở Cài đặt > Thùng rác. App không ghi việc sửa thẳng trong Google Sheet và các thay đổi trước khi có mục này.</p></div>');
}
function toiMo() {
  box('Máy này của ai', '<div class="in"><p>App ghi tên này kèm giờ mỗi khi máy này lưu thay đổi. Mỗi điện thoại chọn một lần.</p><div class="card">' + D.tv.map(function (p) {
    var on = ls.get('toi') === p.id; return '<button class="row" data-toi="' + esc(p.id) + '" aria-pressed="' + on + '">' + av(p.ten) + '<span class="g t">' + esc(p.ten) + '</span>' + (on ? ic('dau') : '') + '</button>';
  }).join('') + '</div></div>');
}
var suaDong = function (r) { var s = r && suaDoc(r.sua); return s ? '<p class="hint suac">' + esc((s.ai || 'Chưa rõ ai') + ' sửa lần cuối lúc ' + s.gio + ', ' + dmy(s.ng)) + '</p>' : ''; };

/* ---------- Tìm chung mọi mục ---------- */
var timD = null, timL = [];
var timChu = function (s) { return ' ' + boDau(s).replace(/[^a-z0-9\/.,:]+/g, ' ').trim() + ' '; };
/* Dạng viết khác để tìm cho ra: số điện thoại viết liền, "Wi-Fi" thành "wifi", chữ sau dấu "/", tháng/năm của một ngày */
var timNoi = function (s) {
  var ra = [], x; s = boDau(s);
  (s.match(/\d[\d .\-()]{6,}\d/g) || []).forEach(function (y) { x = y.replace(/\D/g, ''); if (x.length >= 8) ra.push(x); });
  (s.match(/[a-z0-9]+(-[a-z0-9]+)+/g) || []).forEach(function (y) { ra.push(y.replace(/-/g, '')); });
  s.split(/\s+/).forEach(function (y) { if (/\//.test(y) && /[a-z]/.test(y)) ra.push(y.replace(/\//g, ' ')); });
  return timChu(ra.concat(s.match(/\d{1,2}\/\d{4}/g) || []).join(' '));
};
function timTu(q) {   // các cách hiểu câu tìm; mỗi cách là các từ, mỗi từ có vài dạng
  var s = boDau(q), K = [s], so = s.replace(/[ .\-()]/g, ''); if (/^\d{5,}$/.test(so)) K.push(so); if (/[a-z0-9]-[a-z0-9]/.test(s)) K.push(s.replace(/([a-z0-9])-(?=[a-z0-9])/g, '$1'));
  return K.map(function (x) { return timChu(x).trim().split(' ').map(function (w) { return w.replace(/^[.,:\/]+|[.,:\/]+$/g, ''); }).filter(Boolean).map(function (w) { return [w].concat(/^\d+\.\d+$/.test(w) ? w.replace('.', ',') : [], /^\d\/\d{4}$/.test(w) ? '0' + w : []); }); }).filter(function (W) { return W.length; });
}
var timCo = function (o, W) { return W.every(function (w) { return w.some(function (a) { return o.indexOf((/^\d{5,}$/.test(a) ? '' : ' ') + a) >= 0; }); }); };
function timDong(t, r, t0) {   // chữ để tìm của một dòng. Không lấy Tài khoản chung; thư chưa tới ngày mở chỉ lấy tiêu đề
  var k = t === 'gn' ? phMa(r.phan) : '', kin = k === 'thu' && thuKhoa(r, t0); if (k === 'mk' || k === 'mkk' || k === 'btc' || k === 'lcd') return null;
  var ten = kin ? r.ten || 'Thư' : tenDong(t, r), O = [];
  (k ? PH[k] : F[t]).f.forEach(function (f) {
    var c = f[0], v = r[c]; if (v === undefined || v === '' || (t === 'xn' && (c === 'dot' || c === 'ma')) || (kin && ['ten', 'ai', 'ngay', 'mo'].indexOf(c) < 0)) return;
    O.push((f[2] === 'date' ? dmy(v) : f[2] === 'num' ? String(v).replace('.', ',') : f[2] === 'rel' ? names(v).map(function (x) { return x.replace(/ #[^#]*$/, ''); }).join(', ') : String(v)).normalize('NFC'));
  });
  return { ten: ten, loai: loaiDong(t, r), ai: t === 'tv' ? '' : r.ai || '', ng: r.ngay || r.tu || r.han || r.hen || r.het || '', a: timChu(ten) + timNoi(ten), b: timChu(ten + ' ' + loaiDong(t, r) + ' ' + O.join(' ')) + O.map(timNoi).join(''), O: O };
}
function timRac(du) {   // mục trong Thùng rác khớp câu tìm, tính cả kết quả xét nghiệm nằm trong đợt khám
  if (!BAN4()) return '';
  var t0 = today(), L = txDs().filter(function (o) { return o.L.some(function (x) { var y = timDong(x[0], x[2], t0); return y && du(y.b); }); }); if (!L.length) return '';
  return '<h2>Trong Thùng rác</h2><div class="card">' + L.slice(0, 5).map(function (o) { return '<button class="row" data-tx="' + esc(o.r.id) + '"><span class="g"><span class="t">' + esc(txTen(o)) + '</span><br><span class="s">' + esc(hoa(txDuoi(o)) + (o.s ? ' · xóa ngày ' + dmy(o.s.ng) : '')) + '</span></span><span class="when">' + txCon(o.con) + '</span></button>'; }).join('') + '</div>' + (L.length > 5 ? '<button class="btn full" data-act="txHop">Mở Thùng rác, còn ' + (L.length - 5) + ' mục khớp</button>' : '');
}
function timLap() {
  if (timD === D) return;
  timD = D; timL = []; var t0 = today();
  TB.forEach(function (t) { D[t].forEach(function (r) {
    if (t === 'gn' && phMa(r.phan) === 'choi' && !r.noidung && M.choi.some(function (x) { return cungTen(x.ten, r.ten); })) return;   // chỉ là dấu thích, chưa hợp của trò có sẵn, đã có ở phần dưới
    var x = timDong(t, r, t0); if (x) { x.nut = 'data-kqm="' + t + ':' + esc(r.id) + '"'; timL.push(x); }
  }); });
  var gom = function (x, ra) { if (typeof x === 'string') ra.push(x.normalize('NFC')); else if (Array.isArray(x)) x.forEach(function (y) { gom(y, ra); }); return ra; };
  CN.khan.concat(CN.bai, CN.dd || [], CN.kq || []).forEach(function (b) {
    var O = gom(b.m || [], []); timL.push({ nut: 'data-kqb="' + esc(b.k) + '"', ten: b.ten, loai: 'cẩm nang', ai: '', ng: '', a: timChu(b.ten), b: timChu(b.ten + ' cẩm nang ' + O.join(' ')), O: O });
  });
  var san = function (muc, gia, ten, loai, ai, O) { O = O.filter(Boolean).map(function (y) { return y.normalize('NFC'); }); timL.push({ nut: 'data-kqt="' + muc + '" data-kqv="' + esc(gia) + '" data-kqa="' + esc(ai) + '"', ten: ten, loai: loai, ai: ai, ng: '', a: timChu(ten), b: timChu(ten + ' ' + loai + ' ' + O.join(' ')), O: O }); };
  Object.keys(LD).forEach(function (g) { san('logic', g, LD[g].ten, 'trò chơi logic', '', [LD[g].phu]); }); san('logic', 'rubik', 'Rubik', 'trò chơi logic', '', [RBM.phu, 'Rubic 2×2, 3×3, 4×4, 5×5, tam giác, Megaminx']);
  if (!BAN4()) return;
  if (btBe(t0).length) BT.DS.forEach(function (l) { san('bt', l.k, l.ten, 'bài tập bảng trắng', '', [l.ren].concat(l.bac)); });
  trDs().forEach(function (y) { if (!y.r) san('tr', y.k, y.ten, y.nhom, '', [y.loi]); });
  choiBe(t0).forEach(function (p) { choiDs(p, t0).forEach(function (x) { if (!x.rieng && !(x.r && x.r.nhom === 'Chưa hợp')) san('choi', x.ten, x.ten, 'chơi gì với con', p.ten, [x.cach, x.giup, x.luu]); }); });
}
function timTrich(x, W) {   // đoạn chữ quanh từ khớp đầu tiên không nằm trong tên
  W = W.find(function (V) { return timCo(x.b, V); }) || W[0]; var w = W.find(function (y) { return !timCo(x.a, [y]); }), k; if (!w) return '';
  for (var i = 0; i < x.O.length; i++) {
    var s = x.O[i].replace(/\s+/g, ' '), y = ' ' + boDau(s).replace(/[^a-z0-9\/.,:]/g, ' '), p = -1; for (k = 0; k < w.length && p < 0; k++) p = y.indexOf(' ' + w[k]);
    if (p < 0) { if (!timCo(timNoi(s), [w])) continue; p = 0; }
    var a = p < 40 ? 0 : s.lastIndexOf(' ', p - 25) + 1; return (a ? '…' : '') + s.slice(a, a + 90) + (s.length > a + 90 ? '…' : '');
  }
  return '';
}
function timVe() {
  var q = $('tatTim').value, W = timTu(q), K = $('tatKq'); S.tt = q;
  if (q.trim().length < 2 || !W.length) { K.innerHTML = '<p class="hint">Gõ có dấu hoặc không dấu. Có thể tìm theo ngày, ví dụ 26/12/2026.</p>'; return; }
  timLap(); var du = function (o) { return W.some(function (V) { return timCo(o, V); }); }, A = timL.filter(function (x) { return du(x.b); });
  var cum = timChu(q).trimEnd(), qd = q.normalize('NFC').toLowerCase().trim(), coDau = boDau(qd) !== qd, dung = function (o) { o = ' ' + o.toLowerCase().replace(/[\s,.;:()\/“”"–-]+/g, ' '); return qd.split(/\s+/).every(function (w) { return o.indexOf(' ' + w) >= 0; }); };
  A.forEach(function (x) {   // đúng tên, tên có cả cụm, tên có đủ từ, nội dung có cả cụm, còn lại. Gõ có dấu thì trùng dấu lên trước. Sau đó tới ngày mới hơn
    var h = x.a.trim() === cum.trim() ? 0 : x.a.indexOf(cum) >= 0 ? 1 : du(x.a) ? 2 : x.b.indexOf(cum) >= 0 ? 3 : 4;
    x.h = coDau && !dung(h < 3 ? x.ten.normalize('NFC') : x.O.join(' ')) ? h + 4.5 : h;
  });
  A.sort(function (a, b) { return a.h - b.h || (a.ng < b.ng ? 1 : a.ng > b.ng ? -1 : 0); });
  var rac = timRac(du);
  K.innerHTML = (A.length ? '<p class="hint" role="status">' + A.length + ' kết quả' + (A.length > 50 ? ', đang hiện 50. Gõ thêm chữ để thu hẹp' : '') + '.</p><div class="card">' + A.slice(0, 50).map(function (x) {
    var tr = timTrich(x, W); return '<button class="row" ' + x.nut + '><span class="g"><span class="t">' + esc(x.ten) + '</span><br><span class="s">' + esc([hoa(x.loai), x.ai, x.ng ? dmy(x.ng) : ''].filter(Boolean).join(' · ')) + (tr ? '<br>' + esc(tr) : '') + '</span></span></button>';
  }).join('') + '</div>' : '<p role="status">' + (rac ? 'Trong app không còn, nhưng có mục khớp đã bị xóa.' : 'Không thấy kết quả nào.') + '</p>') + rac;
}
function timMo() {
  if (!base) return;
  timD = null; box('Tìm trong app', '<div class="in timt"><div class="timk">' + ic('tim') + '<input id="tatTim" type="search" autocomplete="off" placeholder="Tên, bệnh, ghi chú, ngày…" aria-label="Tìm trong mọi mục" value="' + esc(S.tt || '') + '"></div><div id="tatKq"></div></div>');
  timVe(); $('tatTim').focus(); $('tatTim').select();
}
dlg.addEventListener('input', function (e) { if (e.target.id === 'tatTim') timVe(); });

/* ---------- Thùng rác: dòng bị xóa được chép vào trang tính "Thùng rác" (bảng tx) trước khi xóa, giữ 30 ngày.
   Cả đợt khám và các kết quả của nó nằm chung một mục. Ô Google Sheet nhận tối đa 5.000 ký tự nên nội dung cắt thành nhiều cột,
   mỗi đoạn bọc trong dấu | để Sheet không bỏ khoảng trắng ở hai đầu ---------- */
var TXN = 30, TXC = 'abcdefghij'.split('').map(function (c) { return 'n' + c; }), TXD = 4800;
F.tx = { ten: 'mục trong Thùng rác', f: [] };   // ngoài TB: không vào tìm kiếm, sao lưu, đếm ghi chép
COT.tx = ['Thùng rác', { ten: ['Tên', 's'], loai: ['Loại', 's'], ai: ['Của ai', 's'], anh: ['Ảnh', 's'], sua: ['Xóa lúc', 's'] }];
TXC.forEach(function (c, i) { COT.tx[1][c] = ['Nội dung ' + (i + 1), 's']; });
var txId = function (id) { return ('x' + id).slice(0, 40); };
function txGoi(items) {   // các dòng thùng rác cần ghi kèm khi xóa
  var xoa = items.filter(function (it) { return it.x && it.t !== 'tx' && !it.gop; }); if (!xoa.length || !base || !BAN4()) return [];
  var X = thoHet(), dong = function (it) { return X[it.t].find(function (r) { return r.id === it.id; }); }, dot = xoa.filter(function (it) { return it.t === 'kk'; }).map(function (it) { return it.id; }), ra = [];
  var cha = function (it) { var r = it.t === 'xn' && dong(it); return it.theo || (r && dot.indexOf(r.dot) >= 0 ? r.dot : ''); };
  xoa.forEach(function (it) {
    var r = dong(it); if (!r || cha(it)) return;
    var L = [[it.t, it.id, boId(r)]].concat(xoa.filter(function (c) { return c !== it && cha(c) === it.id && dong(c); }).map(function (c) { return [c.t, c.id, boId(dong(c))]; })), anh = L[0][2].hinh || '';
    L.forEach(function (x) { Object.keys(x[2]).forEach(function (k) { if (x[2][k] === '' || (k === 'hinh' && x[2] === L[0][2])) delete x[2][k]; }); });
    var s = JSON.stringify(L), d = { ten: tenDong(it.t, r), loai: loaiDong(it.t, r), ai: r.ai || '', anh: anh }; if (s.length > TXD * TXC.length) return;
    TXC.forEach(function (c, i) { var y = s.slice(i * TXD, (i + 1) * TXD); d[c] = y && '|' + y + '|'; });
    ra.push({ t: 'tx', id: txId(it.id), n: 1, d: d });
  });
  return ra;
}
function txMo(r) {   // [[bảng, id, dòng], …], dòng đầu là dòng chính. Hỏng thì null
  try {
    var L = JSON.parse(TXC.map(function (c) { return String(r[c] || '').replace(/^\||\|$/g, ''); }).join(''));
    if (!L.length || !L.every(function (x) { return TB.indexOf(x[0]) >= 0 && /^[\w-]{4,40}$/.test(x[1]) && x[2] && typeof x[2] === 'object'; })) return null;
    if (r.anh) L[0][2].hinh = r.anh;
    var cu = L[0][2].ai; if (cu && r.ai && cu !== r.ai) L.forEach(function (x) { if (x[2].ai === cu) x[2].ai = r.ai; });   // người đã đổi tên gọi từ lúc xóa
    return L;
  } catch (e) { return null; }
}
var txDs = function () {   // mục đang có thể lấy lại, mới xóa ở trên. Dòng gốc còn trong app thì không phải đã xóa
  return (D.tx || []).map(function (r) { var L = txMo(r), s = suaDoc(r.sua); return L && { r: r, L: L, s: s, con: s ? TXN - (dn(today()) - dn(s.ng)) : TXN }; }).filter(function (o) { return o && o.con >= 0 && !D[o.L[0][0]].some(function (x) { return x.id === o.L[0][1]; }); }).sort(function (a, b) { var x = a.s ? a.s.ng + a.s.gio : '', y = b.s ? b.s.ng + b.s.gio : ''; return x < y ? 1 : x > y ? -1 : 0; });
};
function txDon() {   // sau khi đồng bộ xong: bỏ mục quá 30 ngày và mục mà dòng gốc đã có lại
  if (C.demo || Q.length) return;
  var bo = function (L) { if (L.length) push(L.slice(0, 50).map(function (r) { return { t: 'tx', id: r.id, x: 1 }; })); };
  var qua = function (r) { var s = suaDoc(r.sua); return s && dn(today()) - dn(s.ng) > TXN; }, L = (D.tx || []).filter(function (r) { var g = txMo(r); return g && D[g[0][0]].some(function (x) { return x.id === g[0][1]; }); });
  if (L.length) { bo(L); return; }
  if (!D.tx.some(qua) || txGio) return; txGio = true;   // ngày trên máy có thể sai: hỏi giờ của trang web, lệch quá một ngày hoặc không hỏi được thì để lần sau
  fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then(function (x) { var g = Date.parse(x.headers.get('date') || ''); if (Math.abs(Date.now() - g) < 864e5 && base && !Q.length) bo(D.tx.filter(qua)); }).catch(function () {}).finally(function () { txGio = false; });
}
var txGio = false;
var txDuoi = function (o) { return [o.r.loai, o.L.length > 1 ? 'kèm ' + (o.L.length - 1) + ' kết quả' : ''].filter(Boolean).join(', '); };
var txTen = function (o) { return (o.L[0][0] !== 'tv' && o.r.ai ? o.r.ai + ': ' : '') + o.r.ten; };
var txCon = function (n) { return n < 1 ? 'Ngày cuối' : 'Còn ' + n + ' ngày'; };
function txHop() {
  var L = txDs(), ng = null, h = '';
  if (!BAN4()) { box('Thùng rác', '<div class="in">' + CAN4 + '</div>'); return; }
  L.forEach(function (o) {
    var d = o.s ? o.s.ng : ''; if (d !== ng) { h += (ng === null ? '' : '</div>') + '<h2>' + (!d ? 'Chưa rõ ngày' : d === today() ? 'Xóa hôm nay' : 'Xóa ' + thu(d).toLowerCase() + ', ' + dmy(d)) + '</h2><div class="card">'; ng = d; }
    h += '<button class="row" data-tx="' + esc(o.r.id) + '"><span class="g"><span class="t">' + esc(txTen(o)) + '</span><br><span class="s">' + esc(hoa(txDuoi(o)) + (o.s ? ' · ' + (o.s.ai || 'Chưa rõ ai') + ' xóa lúc ' + o.s.gio : '')) + '</span></span><span class="when' + (o.con < 4 ? ' late' : '') + '">' + txCon(o.con) + '</span></button>';
  });
  box('Thùng rác', '<div class="in">' + (h ? '<p class="hint">Bấm vào một mục để xem và lấy lại. Quá ' + TXN + ' ngày thì app xóa hẳn.</p>' + h + '</div><p class="er" id="er" role="alert"></p><button class="btn del full" data-act="txHet">Dọn sạch thùng rác</button>' : '<p>Chưa có gì trong thùng rác. Dòng bị xóa trong app sẽ nằm ở đây ' + TXN + ' ngày.</p>') +
    '<p class="hint">Dòng xóa thẳng trong Google Sheet không vào đây.</p></div>');
}
function txXem(id) {
  var o = txDs().find(function (x) { return x.r.id === id; }); if (!o) { txHop(); return; }
  var t = o.L[0][0], r = o.L[0][2], f = t === 'gn' ? PH[phMa(r.phan)].f : F[t].f;
  var O = f.filter(function (x) { return r[x[0]] !== undefined && r[x[0]] !== '' && x[0] !== 'dot' && x[0] !== 'ma' && ['text', 'area', 'date', 'num', 'pick', 'who', 'whos', 'tel', 'time', 'mons'].indexOf(x[2]) >= 0; });
  box(o.r.ten, '<div class="in"><p class="s">' + esc(hoa(txDuoi(o))) + (o.s ? '. ' + esc(o.s.ai || 'Chưa rõ ai') + ' xóa lúc ' + o.s.gio + ', ' + dmy(o.s.ng) : '') + '. ' + txCon(o.con) + '.</p><div class="card pad">' + (O.map(function (x) { return '<div class="xdo"><b>' + esc(x[1].replace(/ \(.*\)$/, '')) + '</b><p>' + esc(xdXem(t, x, x[0], r[x[0]], [r])) + '</p></div>'; }).join('') || '<p class="s">Không có nội dung khác.</p>') + '</div>' +
    '<button class="btn full" data-act="txHop">Về thùng rác</button><div class="kpc"><p class="er" id="er" role="alert"></p><button class="btn del" data-txb="' + esc(id) + '">Xóa hẳn</button><button class="btn main" data-txl="' + esc(id) + '">Lấy lại' + (o.L.length > 1 ? ' cả đợt khám' : '') + '</button></div></div>');
}
var txTim = function (id) { return txDs().find(function (x) { return x.r.id === id; }); };
var txGhi = function (o) { return o.L.map(function (x) { return { t: x[0], id: x[1], n: 1, d: x[2] }; }).concat({ t: 'tx', id: o.r.id, x: 1 }); };
function txTrung(o) {   // dòng đang có trong app mà bản lấy lại sẽ đụng: cùng ngày thực đơn, cùng tên, cùng chỉ số trong một đợt khám
  var t = o.L[0][0], r = o.L[0][2], k = function (x) { return boDau(x || '').trim(); };
  if (t === 'tu') return tuNg(r.ngay);
  if (t === 'xn') return r.ma && D.xn.find(function (x) { return x.dot === r.dot && x.ma === r.ma; });
  return ['tv', 'ma', 'dc', 'vn'].indexOf(t) >= 0 && r.ten ? D[t].find(function (x) { return k(x.ten) === k(r.ten); }) : null;
}
function txCha(o) {   // người, đợt khám mà bản này thuộc về nhưng không còn trong app. co: còn trong thùng rác
  var A = txDs(), ra = { co: [], mat: [], dot: false }, xet = function (o) {
    var t = o.L[0][0], r = o.L[0][2], them = function (p) { if (ra.co.indexOf(p) < 0) { ra.co.push(p); xet(p); } };
    if (t === 'xn' && !D.kk.some(function (x) { return x.id === r.dot; })) { var d = A.find(function (p) { return p.L[0][0] === 'kk' && p.L[0][1] === r.dot; }); if (d) them(d); else ra.dot = true; }
    if (t !== 'tv') names(r.ai).forEach(function (n) { if (mem1(n)) return; var p = A.find(function (q) { return q.L[0][0] === 'tv' && q.L[0][2].ten === n; }); if (p) them(p); else if (ra.mat.indexOf(n) < 0) ra.mat.push(n); });
  };
  xet(o); return ra;
}
function txLay(id, cach) {   // cach: ca = kèm người, đợt khám; rieng = chỉ mục này; gop, thay = khi đụng dòng đang có
  var o = txTim(id); if (!o) { txHop(); return; }
  var t = o.L[0][0], r = o.L[0][2], tr = txTrung(o), ch = txCha(o), them = [], ghi = '', nut = function (c, chu, chinh) { return '<button class="btn full' + (chinh ? ' main' : '') + '" data-txl="' + esc(id) + '" data-cach="' + c + '">' + chu + '</button>'; };
  var hoi = function (dau, h) { box(dau, '<div class="in">' + h + '<p class="er" id="er" role="alert"></p><button class="btn full" data-tx="' + esc(id) + '">Thôi</button></div>'); };
  if (tr && cach !== 'gop' && cach !== 'thay') {
    if (t === 'tu') hoi('Ngày này đã có món', '<p>' + thu(r.ngay) + ', ' + dmy(r.ngay) + ' đang có: ' + esc(tr.mon) + '.</p><p>Trong thùng rác: ' + esc(r.mon) + '.</p>' + nut('gop', 'Ghép cả hai', 1) + nut('thay', 'Thay bằng món trong thùng rác'));
    else if (t === 'tv') hoi('Đã có người cùng tên', '<p>App đang có một người tên ' + esc(tr.ten) + '. App nối ghi chép theo tên gọi, nên hai người cùng tên sẽ lẫn ghi chép của nhau.</p><p>Đổi tên gọi của người đang có trước, rồi vào thùng rác lấy lại.</p><button class="btn main full" data-open="tv:' + esc(tr.id) + '">Đổi tên người đang có</button>');
    else hoi('App đang có dòng này', '<p>Trong app đã có ' + esc(tenDong(t, tr)) + '. Nếu thay, bản đang có sẽ vào thùng rác.</p>' + nut('thay', 'Thay bằng bản trong thùng rác', 1));
    return;
  }
  if (ch.dot) { hoi('Chưa lấy lại được', '<p>Đợt khám của kết quả này đã xóa và không còn trong thùng rác. Lấy lại thì kết quả không nằm ở đâu cả.</p><p>Có thể xem nội dung ở đây rồi nhập vào một đợt khám khác.</p>'); return; }
  if (ch.co.length && cach !== 'ca' && cach !== 'rieng') {
    hoi('Lấy lại cùng nhau', '<p>' + esc(o.r.ten) + ' thuộc về mục cũng đã xóa: ' + esc(ch.co.map(txTen).join('; ')) + '. Lấy lại riêng thì nó không hiện đúng chỗ.</p>' + nut('ca', 'Lấy lại tất cả', 1) + (t === 'xn' ? '' : nut('rieng', 'Chỉ lấy lại mục này'))); return;
  }
  if (cach === 'ca') ch.co.slice().reverse().forEach(function (p) { them = them.concat(txGhi(p)); });
  var L = txGhi(o); if (t === 'gp' && r.ai && D.gp.some(function (p) { return p.ai === r.ai; })) { L[0].d = Object.assign({}, r, { ai: '' }); ghi = r.ai + ' đã nối với người khác trong Cội nguồn, nên bản này không nối lại.'; }
  if (tr && cach === 'gop') L = [{ t: 'tu', id: tr.id, d: { mon: monGop([tr.mon, r.mon]) }, g: { mon: tr.mon || '' } }, L[1]];
  if (tr && cach === 'thay') them = them.concat(xoaIt(t, tr.id));
  if (!push(them.concat(L))) { $('er').textContent = 'Máy hết chỗ lưu tạm, chưa lấy lại được.'; return; }
  if (cach === 'gop') { box('Đã ghép', '<div class="in"><p>' + thu(r.ngay) + ', ' + dmy(r.ngay) + ': ' + esc(L[0].d.mon) + '.</p><button class="btn full" data-act="txHop">Về thùng rác</button></div>'); return; }
  box('Đã lấy lại', '<div class="in"><p>' + esc([o].concat(cach === 'ca' ? ch.co : []).map(txTen).join('; ')) + ' đã về chỗ cũ.' + (ghi ? ' ' + esc(ghi) : '') + '</p>' + (ch.mat.length ? '<p>' + esc(ch.mat.join(', ')) + ' không còn trong danh sách Thành viên, nên ghi chép này chưa hiện đúng chỗ. Bấm thanh báo ở đầu màn hình để nối với người khác.</p>' : '') + '<button class="btn main full" data-kqm="' + t + ':' + esc(o.L[0][1]) + '">Mở mục này</button><button class="btn full" data-act="txHop">Về thùng rác</button></div>');
}
/* Thanh Hoàn tác hiện vài giây ngay sau khi xóa. Hết giờ thì vẫn lấy lại được trong Thùng rác */
var hoanO = null, hoanHen = 0;
function hoanBao(chu, id) {
  if (!hoanO) { hoanO = document.createElement('div'); hoanO.id = 'hoan'; hoanO.setAttribute('role', 'status'); document.body.appendChild(hoanO); }
  clearTimeout(hoanHen); hoanO.hidden = false; hoanO.innerHTML = '<span>' + esc(chu) + '</span>' + (id ? '<button data-hoan="' + esc(id) + '">Hoàn tác</button>' : ''); hoanHen = setTimeout(hoanTat, id ? 8000 : 3000);
}
function hoanTat() { clearTimeout(hoanHen); if (hoanO) { hoanO.hidden = true; hoanO.innerHTML = ''; } }
function hoanMo(id) { var o = txTim(id); if (o) hoanBao('Đã xóa ' + txTen(o) + '.', id); else hoanTat(); }
function hoanLai(id) {
  var o = txTim(id), ch = o && txCha(o); hoanTat(); if (!o) return;
  if (txTrung(o) || ch.co.length || ch.dot) { txLay(id); return; }   // máy kia vừa ghi dòng trùng, hoặc vừa xóa người, đợt khám chứa nó
  if (push(txGhi(o))) hoanBao('Đã lấy lại ' + txTen(o) + '.');
}
function txBo(b, id) {   // xóa hẳn một mục, hoặc cả thùng rác khi không có id
  if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = id ? 'Bấm lần nữa để xóa hẳn' : 'Bấm lần nữa để xóa hẳn tất cả'; return; }
  if (push((id ? [{ id: id }] : D.tx).map(function (r) { return { t: 'tx', id: r.id, x: 1 }; }))) txHop(); else $('er').textContent = 'Máy hết chỗ lưu tạm, chưa xóa được.';
}

/* ---------- Sao lưu ra file và khôi phục. Khôi phục không bao giờ xóa dòng nào ---------- */
var SL = 'gia-dinh-sao-luu', slF = null, kpL = [];
function thoHet() { var X = JSON.parse(JSON.stringify(base)); TB.forEach(function (t) { X[t] = X[t] || []; }); apply(X, Q); return X; }   // như trong Sheet, tính cả thay đổi chưa gửi
var slChu = function () { return ls.get('saoluu') ? 'Lần gần nhất ở máy này: ' + ls.get('saoluu') + '.' : 'Máy này chưa sao lưu lần nào.'; };
function slMo() {
  if (!base) return;
  var X = thoHet(); delete X.tx; var n = TB.reduce(function (s, t) { return s + X[t].length; }, 0), luc = dmy(today()) + ' ' + gioNay();
  slF = { luc: luc, f: new File([JSON.stringify({ loai: SL, ban: 1, luc: luc, bang: X })], 'gia-dinh-' + today() + '-' + gioNay().replace(':', '') + '.json', { type: 'application/json' }) };
  box('Sao lưu và khôi phục', '<div class="in"><p>File chứa toàn bộ ' + n + ' dòng của app. <span id="slT">' + slChu() + '</span></p>' + (err || !lanDoc || trongDs.length ? '<p class="er">Máy chưa đọc được Google Sheet lúc này, file có thể thiếu thay đổi của máy kia.</p>' : '') +
    '<button class="btn main full" data-act="slLuu">Lưu hoặc gửi file</button><p class="hint">File không khóa và có dữ liệu sức khỏe của cả nhà, nên cất ở nơi chỉ hai vợ chồng mở được. Riêng Tài khoản chung vẫn khóa bằng mật khẩu chung.</p>' +
    '<button class="btn full" data-act="kpChon">Khôi phục từ file</button><input type="file" id="kpF" accept=".json,application/json" hidden><p class="hint">App so file với dữ liệu hiện nay rồi để bạn chọn từng dòng cần lấy lại.</p><p class="er" id="er" role="alert"></p></div>');
}
function slLuu() {
  var a = slF; if (!a) return;
  var xong = function () { ls.set('saoluu', a.luc); if ($('slT')) $('slT').textContent = slChu(); render(); };
  var tai = function () { var l = document.createElement('a'), u = URL.createObjectURL(a.f); l.href = u; l.download = a.f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); xong(); };
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [a.f] })) navigator.share({ files: [a.f] }).then(xong, function (e) { if (e.name !== 'AbortError') tai(); }); else tai();
}
function kpDoc(L) {   // chỉ nhận ô chữ và số có tên cột hợp lệ
  return (Array.isArray(L) ? L : []).filter(function (r) { return r && /^[\w-]{4,40}$/.test(r.id); }).map(function (r) {
    var o = { id: r.id }; Object.keys(r).forEach(function (k) { if (/^[a-z]{1,12}$/.test(k) && k !== 'id' && k !== 'sua' && (typeof r[k] === 'string' || typeof r[k] === 'number')) o[k] = r[k]; }); return o;
  });
}
function kpSo(j) {   // so file với dữ liệu hiện nay: dòng đã mất và dòng đã sửa sau khi sao lưu
  if (!j || j.loai !== SL || !j.bang || typeof j.bang !== 'object') throw new Error('File này không phải file sao lưu của app Gia Đình.');
  var X = thoHet(), B = {}, mat = [], doi = [], note = [], doiTen = {}, khoa = {}, boMk = 0, laKhoa = function (r) { return phMa(r.phan) === 'mkk'; }, coKhoa = X.gn.some(laKhoa);
  TB.forEach(function (t) { B[t] = kpDoc(j.bang[t]); });
  B.tv.forEach(function (o) { var n = X.tv.find(function (p) { return p.id === o.id; }); if (n && o.ten && n.ten !== o.ten) doiTen[o.ten] = n.ten; });   // thành viên đã đổi tên sau khi sao lưu
  (coKhoa ? X : B).gn.filter(laKhoa).forEach(function (r) { khoa[r.id] = 1; });
  var trung = function (t, r, k) { return X[t].some(function (x) { return x[k] && r[k] && boDau(x[k]).trim() === boDau(r[k]).trim(); }); };
  TB.forEach(function (t) { B[t].forEach(function (r) {
    if (t !== 'tv' && r.ai) r.ai = names(r.ai).map(function (x) { return doiTen[x] || x; }).join(', ');
    var c = X[t].find(function (x) { return x.id === r.id; }), k = t === 'gn' ? phMa(r.phan) : '', d = {}, g = {};
    if (!c) {
      Object.keys(r).forEach(function (y) { if (y !== 'id' && r[y] !== '') d[y] = r[y]; });
      if (!Object.keys(d).length || (k === 'mkk' && coKhoa) || (t === 'tu' && trung(t, r, 'ngay')) || ((t === 'dc' || t === 'ma') && trung(t, r, 'ten'))) return;
      if (k === 'mk' && !khoa[(mkDoc(r.noidung) || {}).k]) { boMk++; return; }
      if (t === 'tv' && trung(t, r, 'ten')) { note.push('Bỏ qua hồ sơ ' + r.ten + ' trong file vì app đang có người cùng tên.'); return; }
      mat.push({ t: t, r: r, it: { t: t, id: r.id, n: 1, d: d } }); return;
    }
    if (t === 'gn' && (/^mkk?$/.test(k) || /^mkk?$/.test(phMa(c.phan)))) return;   // không bao giờ ghi đè Tài khoản chung
    Object.keys(r).forEach(function (y) { if (y !== 'id' && chuan(r[y]) !== chuan(c[y])) { d[y] = r[y]; g[y] = c[y] === undefined ? '' : c[y]; } });
    if (Object.keys(d).length) doi.push({ t: t, r: c, it: { t: t, id: r.id, d: d, g: g } });
  }); });
  if (boMk) note.push('Bỏ qua ' + boMk + ' mục Tài khoản chung vì khóa của chúng không còn.');
  return { mat: mat, doi: doi, note: note, luc: String(j.luc || '') };
}
function kpKhac(o, f) {   // các ô khác nhau của một dòng đã sửa
  var xem = function (y, v) { var z = f.find(function (q) { return q[0] === y; }); v = chuan(v); return v === '' ? '(trống)' : /^data:/.test(v) ? '(ảnh)' : /^\d{4}-\d\d-\d\d$/.test(v) ? dmy(v) : z && z[2] === 'num' ? v.replace('.', ',') : v.length > 140 ? v.slice(0, 138) + '…' : v; };
  var kin = function (y) { return che(o.t, y, [o.r, Object.assign({}, o.r, o.it.d)]); };
  return Object.keys(o.it.d).map(function (y) {
    var z = f.find(function (q) { return q[0] === y; }), c = COT[o.t][1][y];
    return '<span class="kpd"><b>' + esc(z ? z[1] : y === 'hinh' ? 'Hình' : c ? c[0] : y) + '</b>Hiện nay: ' + esc(kin(y) || xem(y, o.it.g[y])) + '<br>Trong file: ' + esc(kin(y) || xem(y, o.it.d[y])) + '</span>';
  }).join('');
}
function kpNhom(A, khac) {   // mỗi loại một nhóm, nhóm dài thì gập lại
  var N = {}; A.forEach(function (o) { var k = loaiDong(o.t, o.r); (N[k] = N[k] || []).push(o); });
  return Object.keys(N).map(function (k) {
    return '<details class="card kpn"' + (N[k].length <= 8 ? ' open' : '') + '><summary>' + esc(hoa(k)) + '<span class="s">' + N[k].length + '</span></summary>' + (N[k].length > 1 ? '<label class="row cb"><input type="checkbox" data-kpn="1"><span class="g">Chọn cả nhóm</span></label>' : '') + N[k].map(function (o) {
      var i = kpL.push(o.it) - 1, r = o.r, duoi = [o.t === 'tv' ? '' : r.ai, r.ngay || r.tu ? dmy(r.ngay || r.tu) : ''].filter(Boolean).join(' · ');
      return '<label class="row cb"><input type="checkbox" data-kp="' + i + '"><span class="g"><span class="t">' + esc(tenDong(o.t, r)) + '</span>' + (duoi ? '<br><span class="s">' + esc(duoi) + '</span>' : '') + (khac ? kpKhac(o, (o.t === 'gn' ? PH[phMa(r.phan)] : F[o.t]).f) : '') + '</span></label>';
    }).join('') + '</details>';
  }).join('');
}
function kpMo(j) {
  if (err || net || !lanDoc || trongDs.length) { sync(); throw new Error('Cần đọc xong Google Sheet trước khi khôi phục. Chờ một lát rồi chọn lại file.'); }
  var p = kpSo(j); kpL = []; var a = kpNhom(p.mat), b = kpNhom(p.doi, true);
  box('Khôi phục từ file', '<div class="in"><p>File sao lưu lúc ' + esc(p.luc) + '.</p>' + p.note.map(function (n) { return '<p class="hint">' + esc(n) + '</p>'; }).join('') + (kpL.length ?
    (a ? '<h2>Có trong file, app không còn (' + p.mat.length + ')</h2><p class="hint">Gồm cả dòng bạn đã chủ động xóa.</p>' + a : '') + (b ? '<h2>Đã sửa sau khi sao lưu (' + p.doi.length + ')</h2><p class="hint">Chọn dòng nào thì dòng đó trở về như trong file.</p>' + b : '') +
    '<div class="kpc"><p class="er" id="er" role="alert"></p><button class="btn" data-act="kpHet">Chọn hết</button><button class="btn main" data-act="kpOk" id="kpB" disabled>Khôi phục</button></div>' : '<p>App đang có đủ mọi dòng trong file, không có gì cần khôi phục.</p>') + '</div>');
}
var kpO = function (g) { return Array.from((g || dlg).querySelectorAll('[data-kp]')); }, kpC = function (g) { return kpO(g).filter(function (o) { return o.checked; }); };
function kpTheo(o) {   // đợt khám và kết quả xét nghiệm của nó đi cùng nhau
  var i = kpL[o.dataset.kp]; if (!i || !i.n) return;
  if (i.t === 'kk') kpO().forEach(function (x) { var q = kpL[x.dataset.kp]; if (q.t === 'xn' && q.n && q.d.dot === i.id) x.checked = o.checked; });
  if (i.t === 'xn' && o.checked) kpO().forEach(function (x) { var q = kpL[x.dataset.kp]; if (q.t === 'kk' && q.n && q.id === i.d.dot) x.checked = true; });
}
function kpDem() {
  var n = kpC().length, b = $('kpB'); if (!b) return;
  b.disabled = !n; b.textContent = n ? 'Khôi phục ' + n + ' dòng' : 'Khôi phục'; delete b.dataset.sure; $('er').textContent = '';
  dlg.querySelector('[data-act=kpHet]').textContent = n && n === kpO().length ? 'Bỏ chọn hết' : 'Chọn hết';
  dlg.querySelectorAll('[data-kpn]').forEach(function (h) { var g = h.closest('details'); h.checked = kpC(g).length === kpO(g).length; });
}
function kpOk() {
  var L = kpC().map(function (o) { return kpL[o.dataset.kp]; }), can = {}, b = $('kpB'); if (!L.length) return;
  L.forEach(function (i) { var x = i.t === 'gn' && phMa(i.d.phan) === 'mk' && mkDoc(i.d.noidung); if (x) can[x.k] = 1; });   // lấy lại mục đã khóa thì lấy lại cả khóa của nó
  kpL.forEach(function (i) { if (i.t === 'gn' && can[i.id] && L.indexOf(i) < 0) L.push(i); });
  var de = L.filter(function (i) { return !i.n; }).length, them = L.length - de;
  if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Bấm lần nữa'; $('er').textContent = [them ? 'Thêm lại ' + them + ' dòng' : '', de ? 'đổi ' + de + ' dòng về như trong file' : ''].filter(Boolean).join(', ').replace(/^đ/, 'Đ') + '.'; return; }
  L.sort(function (x, y) { return (x.t === 'tv' && !x.n) - (y.t === 'tv' && !y.n); });   // đổi tên thành viên chạy sau cùng để kéo theo mọi ghi chép
  if (!push(L)) { $('er').textContent = 'Máy hết chỗ lưu tạm, chưa khôi phục được.'; return; }
  kpL = []; box('Khôi phục từ file', '<div class="in"><p role="status">Đã khôi phục ' + L.length + ' dòng. App đang gửi lên Google Sheet.</p><button class="btn full" data-act="close">Đóng</button></div>');
}
document.addEventListener('change', function (e) {
  var o = e.target;
  if (o.dataset.kpn) { kpO(o.closest('details')).forEach(function (x) { x.checked = o.checked; kpTheo(x); }); kpDem(); return; }
  if (o.dataset.kp) { kpTheo(o); kpDem(); return; }
  if (o.id !== 'kpF' || !o.files[0]) return;
  o.files[0].text().then(function (x) { kpMo(JSON.parse(x)); }).catch(function (er) { if ($('er')) $('er').textContent = er instanceof SyntaxError ? 'Không đọc được file này.' : er.message; o.value = ''; });
});
function trongMo() {
  if (!trongDs.length) return; var L = trongDs.map(function (t) { return '“' + COT[t][0] + '” (máy này còn ' + base[t].length + ' dòng)'; }).join(', ');
  box('Trang tính đang trống', '<div class="in"><p>Google Sheet không còn dòng nào ở trang tính ' + esc(L) + '. Có thể trang tính bị xóa hoặc đổi tên. App đang giữ bản cũ trên máy này.</p><p>Cách lấy lại đủ nhất: mở Google Sheet, vào Tệp > Nhật ký phiên bản, khôi phục bản trước đó, rồi bấm Đọc lại.</p><button class="btn main full" data-act="sync">Đọc lại Google Sheet</button><button class="btn full" data-act="slMo">Sao lưu bản trên máy ra file</button><button class="btn del full" data-act="trongOk">Đúng là đã xóa hết</button></div>');
}
Object.assign(ICHA, {
  trongOk: function () { var b = dlg.querySelector('[data-act=trongOk]'); if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Bấm lần nữa để bỏ bản trên máy'; return; } trongNhan = true; dlg.close(); sync(); },
  txHop: txHop, txHet: function () { txBo(dlg.querySelector('[data-act=txHet]')); },
  tim: timMo, suaMo: suaMo, toiMo: toiMo, slMo: slMo, slLuu: slLuu, kpOk: kpOk, kpChon: function () { $('kpF').click(); },
  kpHet: function () { var L = kpO(), v = L.some(function (o) { return !o.checked; }); L.forEach(function (o) { o.checked = v; }); kpDem(); }
});

/* ---------- Tóm tắt cho bác sĩ: gom từ hồ sơ, số đo, bệnh, xét nghiệm, tiêm. Ô trống ghi "Chưa ghi", không đoán là không có ---------- */
var TBP = [['hs', 'Hồ sơ'], ['do', 'Số đo'], ['nay', 'Đang ốm'], ['om', 'Ốm, khám 12 tháng qua'], ['xn', 'Xét nghiệm'], ['ti', 'Tiêm'], ['hoi', 'Câu hỏi'], ['gc', 'Ghi chú hồ sơ'], ['ts', 'Tiền sử gia đình']];
function tbLay(p) {   // [mã phần, tên, các dòng chữ]
  var t = today(), n = dn(t), nam = addM(t, -12), P = [], gon = function (s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).join('; '); };
  var them = function (k, ten, L) { L = L.filter(Boolean); if (L.length) P.push([k, ten, L]); }, O = function (a, b) { b = gon(b); return b ? a + ': ' + b : ''; }, V = tqThe(p), sinh = of('cs', p.ten).find(function (r) { return r.ngay === p.sinh && r.can; });
  var mon = D.mn.filter(function (r) { return names(r.ai).indexOf(p.ten) >= 0 && /dị ứng/.test(r.pu); }).map(function (r) { return r.ten + (/xác nhận/.test(r.pu) ? ' (bác sĩ xác nhận)' : ' (nghi ngờ)'); });
  them('hs', p.hoten || p.ten, [O('Ngày sinh', p.sinh ? dmy(p.sinh) + ' (' + age(p.sinh) + ')' : 'Chưa ghi'), O('Giới tính', p.gioi), O('Nhóm máu', p.mau), O('Dị ứng', p.diung || 'Chưa ghi'), O('Món ăn dị ứng', mon.join(', ')), O('Bệnh nền', p.benhnen || 'Chưa ghi'),
    p.sinh && months(p.sinh, t) < 36 ? O('Lúc sinh', [tkSinh(p) ? tkNgay(tkSinh(p)) : '', sinh ? kg(sinh.can) + ' kg' : '', p.cachsinh].filter(Boolean).join(', ')) : '']);
  var truoc = function (k, r, dv) { var a = of('cs', p.ten).filter(function (x) { return x[k] && x.ngay && x.ngay < r.ngay; }).sort(by('ngay', true))[0]; return a ? ', lần trước ' + (k === 'can' ? kg : vn)(a[k]) + dv + ' (' + dmy(a.ngay) + ')' : ''; };
  them('do', 'Số đo', [V.w && 'Cân nặng: ' + kg(V.w.can) + ' kg (' + dmy(V.w.ngay) + ')' + truoc('can', V.w, ' kg'), V.c && 'Chiều cao: ' + vn(V.c.cao) + ' cm (' + dmy(V.c.ngay) + ')' + truoc('cao', V.c, ' cm'), V.b && 'Huyết áp: ' + V.b.tthu + '/' + (V.b.ttruong || '?') + ' (' + dmy(V.b.ngay) + ')']);
  var B = of('be', p.ten).sort(by('tu', true)), nay = B.filter(sick), benh = function (r) { return [r.sot ? 'sốt cao nhất ' + vn(r.sot) + '°C' : '', O('chẩn đoán', r.chandoan), O('thuốc', r.thuoc), O('nơi khám', r.noi), gon(r.ghichu)].filter(Boolean).join(', '); };
  var T = nay.length ? of('td', p.ten).filter(function (r) { return r.ngay && n - dn(r.ngay) <= 3 && r.ngay <= t; }).sort(function (a, b) { return tdPh(b) - tdPh(a); }) : [];
  them('nay', 'Đang ốm', nay.map(function (r) { return [r.ten + ', từ ' + dmy(r.tu) + ' (ngày thứ ' + (n - dn(r.tu) + 1) + ')', benh(r)].filter(Boolean).join(', '); }).concat(T.slice(0, 12).map(function (r) {
    return dmy(r.ngay).slice(0, 5) + ' ' + r.gio + ': ' + [r.nhiet ? vn(r.nhiet) + '°C' : '', O('uống', r.thuoc), Number(r.non) ? 'nôn ' + r.non + ' lần' : '', Number(r.di) ? 'đi ngoài ' + r.di + ' lần' : '', gon(r.ghichu)].filter(Boolean).join(', ');
  }), T.length > 12 ? 'Còn ' + (T.length - 12) + ' lần ghi trước đó trong 3 ngày.' : ''));
  var cu = B.filter(function (r) { return r.tu && r.tu >= nam && nay.indexOf(r) < 0; });
  them('om', 'Ốm, khám 12 tháng qua', cu.slice(0, 8).map(function (r) { return dmy(r.tu) + (r.den && r.den > r.tu ? ' đến ' + dmy(r.den) : '') + ': ' + [r.ten, benh(r)].filter(Boolean).join(', '); }).concat(cu.length > 8 ? 'Còn ' + (cu.length - 8) + ' lần khác.' : ''));
  var K = tqKham(p), k = K.K[0], so1 = function (o) { var r = xnR(o.L[0]), x = o.L[0].r, c = xnDanh(x), tt = xnTuoi(x); return o.c.ten + ': ' + xnChu(x) + (x.dv ? ' ' + x.dv : '') + (c && c !== 'Dương tính' ? ', ' + c.toLowerCase() : '') + (r.tc && !tt ? ' (phiếu ghi ' + r.tc.replace(/(\d)\.(\d)/g, '$1,$2') + (r.dv && r.dv !== x.dv ? ' ' + r.dv : '') + ')' : ''); };
  if (k) them('xn', kkTen(k) + ' ' + dmy(k.ngay), [O('Nơi khám', k.noi), O('Vấn đề ghi trên phiếu', k.vande), O('Bác sĩ dặn', k.denghi)].concat(K.xau.length ? ['Ngoài khoảng tham chiếu:'].concat(K.xau.map(function (o) { return '- ' + so1(o); })) : K.con.length ? 'Các chỉ số đã nhập không bị đánh dấu lệch.' : '', k.tin === CHUA ? 'Số liệu chưa đối chiếu phiếu gốc.' : ''));
  var M1 = {}, ten = [], A = of('ti', p.ten), hen = dotToi(t).filter(function (x) { return x.p === p; })[0], cr = A.filter(function (r) { return r.trangthai === 'Chưa rõ'; }).length;
  A.filter(function (r) { return r.trangthai === 'Đã tiêm'; }).sort(by('ngay')).forEach(function (r) { if (!M1[r.vacxin]) { M1[r.vacxin] = []; ten.push(r.vacxin); } M1[r.vacxin].push(r.ngay ? dmy(r.ngay) : 'không rõ ngày'); });
  them('ti', 'Đã tiêm', ten.map(function (x) { return x + ': ' + M1[x].join(', '); }).concat(hen ? 'Đợt tới ' + dmy(hen.d) + ': ' + hen.L.map(tenMui).join('; ') : '', cr ? cr + ' mũi chưa rõ đã tiêm hay chưa.' : ''));
  them('hoi', 'Muốn hỏi bác sĩ', of('hb', p.ten).filter(hbCho).map(function (r) { return '- ' + gon(r.ten); }));
  them('gc', 'Ghi chú hồ sơ', [gon(p.ghichu)]);
  them('ts', 'Tiền sử gia đình', D.ts.map(function (r) { return [r.nguoi, r.ben].filter(Boolean).join(', ') + ': ' + r.ten + (r.tuoi ? ', phát hiện lúc ' + r.tuoi : '') + (r.chac ? ' (' + r.chac.toLowerCase() + ')' : ''); }));
  return P;
}
var tbBo = null, tbP = null;   // phần không đưa vào. Ghi chú và tiền sử gia đình mặc định không đưa
var tbChon = function () { return tbLay(tbP).filter(function (x) { return !tbBo[x[0]]; }); };
var tbChu = function () { return 'TÓM TẮT SỨC KHỎE, ' + dmy(today()) + '\n\n' + tbChon().map(function (x) { return x[1].toUpperCase() + '\n' + x[2].join('\n'); }).join('\n\n') + '\n\nGia đình tự ghi, chưa ghi không có nghĩa là không có.'; };
function tbVe() {
  var co = tbLay(tbP).map(function (x) { return x[0]; });
  $('tbC').innerHTML = TBP.filter(function (x) { return x[0] !== 'hs' && co.indexOf(x[0]) >= 0; }).map(function (x) { var on = !tbBo[x[0]]; return '<button type="button" data-tbk="' + x[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + x[1] + '</button>'; }).join('');
  $('tbN').innerHTML = '<p class="s">Tóm tắt sức khỏe, ' + dmy(today()) + '</p>' + tbChon().map(function (x) { return '<h3>' + esc(x[1]) + '</h3>' + x[2].map(function (d) { var m = /^((?!- )[^:,]{2,60}): (.+)$/.exec(d); return '<p>' + (m ? '<b>' + esc(m[1]) + ':</b> <span' + (m[1] === 'Dị ứng' && m[2] !== 'Chưa ghi' ? ' class="bad"' : '') + '>' + esc(m[2]) + '</span>' : esc(d)) + '</p>'; }).join(''); }).join('') + '<p class="s">Gia đình tự ghi, chưa ghi không có nghĩa là không có.</p>';
}
function tbMo() {
  tbP = mem1(S.who); if (!tbP) return; tbBo = { gc: 1, ts: 1 };
  var gui = !!navigator.share, may = matchMedia('(pointer:fine)').matches;
  box('Tóm tắt cho bác sĩ', '<div class="in tbs"><p class="s">Bấm để bỏ bớt hoặc thêm phần muốn đưa bác sĩ xem.</p><div class="chips" id="tbC" role="group" aria-label="Các phần"></div><div class="card pad" id="tbN"></div><div class="tbn">' + (gui ? '<button class="btn main full" data-act="tbGui">Gửi đi</button>' : '') + '<button class="btn full' + (gui ? '' : ' main') + '" data-act="tbChep">Chép chữ</button>' + (may ? '<button class="btn full" data-act="tbIn">In hoặc lưu PDF</button>' : '') + '<p class="hint" id="tbT" role="status">Nội dung gửi đi là thông tin sức khỏe, chỉ gửi cho người cần xem.</p></div></div>');
  tbVe();
}
Object.assign(ICHA, {
  tbMo: tbMo, tbIn: function () { window.print(); },
  tbGui: function () { navigator.share({ title: 'Tóm tắt sức khỏe', text: tbChu() }).catch(function (e) { if (e.name !== 'AbortError' && $('tbT')) $('tbT').textContent = 'Chưa gửi được, hãy bấm Chép chữ rồi dán vào tin nhắn.'; }); },
  tbChep: function () { var x = function (s) { if ($('tbT')) $('tbT').textContent = s; }; (navigator.clipboard ? navigator.clipboard.writeText(tbChu()) : Promise.reject()).then(function () { x('Đã chép. Dán vào tin nhắn để gửi.'); }, function () { x('Máy không cho chép, hãy chọn chữ ở trên rồi chép.'); }); },
  slHoan: function () { ls.set('slhoan', fromDn(dn(today()) + 30)); render(); }
});
/* ---------- Nhắc sao lưu: cuối tab Sắp tới, khi máy này quá 30 ngày chưa lưu file ---------- */
function nhaSl(t) {
  if (C.demo) return ''; var m = /^(\d\d)\/(\d\d)\/(\d{4})/.exec(ls.get('saoluu') || ''), n = m ? dn(t) - dn(m[3] + '-' + m[2] + '-' + m[1]) : 0;
  if ((m && n < 30) || (ls.get('slhoan') || '') > t) return '';
  return '<h2>Sao lưu</h2><div class="card pad nsl"><b>' + (m ? 'Đã ' + n + ' ngày máy này chưa sao lưu' : 'Máy này chưa sao lưu lần nào') + '</b><p class="s">Giữ một file ở ngoài, phòng khi Google Sheet bị xóa nhầm. Một trong hai máy làm là đủ.</p><div class="hai"><button class="btn main" data-act="slMo">Sao lưu</button><button class="btn" data-act="slHoan">Để 30 ngày nữa</button></div></div>';
}

function settings() {
  var gd = '<div class="nend"><button class="btn full" data-act="nenMo" aria-expanded="false" aria-controls="nenDs">Giao diện: <span id="nenT">' + TENNEN[nen()] + '</span>' + ic('xuong') + '</button><div id="nenDs" role="group" aria-label="Giao diện" hidden>' + ['light', 'dark', ''].map(function (v) { return '<button data-nen="' + v + '" class="' + (nen() === v ? 'on' : '') + '" aria-pressed="' + (nen() === v) + '">' + TENNEN[v] + ic('dau') + '</button>'; }).join('') + '</div></div>';
  box('Cài đặt', '<div class="in">' + (C.demo ? '<p>Đây là bản chạy thử với gia đình giả. Mọi thay đổi mất khi tải lại trang và không gửi đi đâu.</p>' + '<button class="btn full" data-act="txHop">Thùng rác' + (txDs().length ? ': ' + txDs().length + ' mục' : '') + '</button>' + gd : '<p>' + (choGui().length ? choGui().length + ' thay đổi chưa gửi.' : dongLoi().length ? 'Các thay đổi khác đã nằm trong Google Sheet.' : 'Mọi thay đổi đã nằm trong Google Sheet.') + '</p>' + (dongLoi().length ? '<button class="btn full" data-act="loi">Xem ' + dongLoi().length + ' dòng chưa gửi được</button>' : '') + '<button class="btn full" data-act="sync">Tải lại từ Google Sheet</button><button class="btn full" data-act="nap">Nạp dữ liệu từ file</button><input type="file" id="napF" accept=".json,application/json" hidden><button class="btn full" data-act="slMo">Sao lưu và khôi phục</button><button class="btn full" data-act="suaMo">Thay đổi gần đây</button>' + '<button class="btn full" data-act="txHop">Thùng rác' + (txDs().length ? ': ' + txDs().length + ' mục' : '') + '</button>' + '<button class="btn full" data-act="toiMo">Máy này của: ' + esc(toi() ? toi().ten : 'chưa chọn') + '</button><button class="btn full" data-act="rekey">Đổi mã</button>' + (lichApi() ? '<button class="btn full" data-act="lich">Nhắc qua lịch: <span id="lichT">' + lichChu()[0] + '</span></button>' : '') + gd + (tuChoi > 2 && choGui().length ? '<button class="btn del full" data-act="drop">Bỏ ' + choGui().length + ' thay đổi chưa gửi</button>' : '') + '<button class="btn del full" data-act="out">Gỡ dữ liệu khỏi máy này</button><p class="er" id="er"></p><p class="hint">Máy giữ một bản sao để mở nhanh và dùng khi mất mạng.<span id="banT"></span></p>') + '</div>');
  if (!C.demo && self.caches) caches.open('gia-dinh-bo').then(function (c) { return c.match('app.js'); }).then(function (r) { var d = r && new Date(r.headers.get('last-modified')); if (d && !isNaN(d) && $('banT')) $('banT').textContent = ' Bản app: ' + z2(d.getHours()) + ':' + z2(d.getMinutes()) + ' ngày ' + z2(d.getDate()) + '/' + z2(d.getMonth() + 1) + '/' + d.getFullYear() + '.'; }).catch(function () {});
}
/* ---------- Nạp file dữ liệu: {loai:'gia-dinh-nap', nguoi:[...], dong:[{t,id,d}]}. Chỉ thêm, không sửa ghi chép đang có ---------- */
var napL = [];
function napPlan(j) {
  if (!j || j.loai !== 'gia-dinh-nap' || !Array.isArray(j.nguoi) || !Array.isArray(j.dong)) throw new Error('File này không phải file nạp của app Gia Đình.');
  var out = [], ten = {}, dem = {}, bo = 0, note = [], day = { cs: 'ngay', be: 'tu', ti: 'ngay' };
  var clean = function (t, d) { var o = {}; F[t].f.concat(t === 'kn' ? [['muc'], ['linhvuc']] : []).forEach(function (f) { if (d[f[0]] !== undefined && d[f[0]] !== '') o[f[0]] = d[f[0]]; }); return o; };
  j.nguoi.forEach(function (p) {
    var same = D.tv.find(function (q) { return q.sinh && q.sinh === p.sinh; }) || D.tv.find(function (q) { return q.ten.toLowerCase() === p.ten.toLowerCase(); }), d = clean('tv', p);
    if (!same && p.chi) { var vt = D.tv.filter(function (q) { return p.vaitro && q.vaitro === p.vaitro; }); if (vt.length === 1) same = vt[0]; else { if (j.dong.some(function (r) { return r.d.ai === p.ten; })) throw new Error('Chưa rõ ' + p.ten + ' là ai trong app. Mở hồ sơ người đó, điền Vai trò và Ngày sinh rồi nạp lại.'); note.push('Không thấy ' + p.ten + ' trong app, bỏ qua hồ sơ này'); return; } }   // file chỉ bổ sung cho người đã có
    if (!same) { ten[p.ten] = p.ten; out.push({ t: 'tv', id: rid(), n: 1, d: d }); note.push('Thêm thành viên ' + p.ten); return; }
    if (d.sinh && same.sinh && d.sinh !== same.sinh) note.push('Ngày sinh của ' + same.ten + ' trong app là ' + dmy(same.sinh) + ', trong file là ' + dmy(d.sinh) + '. App giữ nguyên, bạn kiểm tra lại');
    ten[p.ten] = same.ten; Object.keys(d).forEach(function (k) { if (same[k]) delete d[k]; }); if (d.ten) delete d.ten;
    Object.keys(p.noi || {}).forEach(function (k) { var O = { ghichu: 'Ghi chú', benhnen: 'Bệnh nền', diung: 'Dị ứng', sausinh: 'Xét nghiệm sau sinh', tomtat: 'Tóm tắt thai kỳ', thaime: 'Lưu ý về mẹ' }; if (!O[k]) return; var v = String(p.noi[k]), c = String(same[k] || ''); if (c.indexOf(v) < 0) { d[k] = c ? c + '\n' + v : v; note.push(same.ten + ': viết thêm vào cuối ô ' + O[k]); } });
    if (Object.keys(d).length) out.push({ t: 'tv', id: same.id, d: d });
    note.push(p.ten + (same.ten !== p.ten ? ' ghi vào ' + same.ten + ' đang có' : ' đã có, chỉ điền ô còn trống'));
    var c = of('ti', same.ten).filter(function (r) { return r.trangthai !== 'Đã tiêm' && r.id.indexOf('nap-') !== 0; }).length;
    if (c && j.dong.some(function (r) { return r.t === 'ti' && r.d.ai === p.ten; })) note.push(same.ten + ' đang có ' + c + ' mũi chưa tiêm từ trước, có thể trùng với file. Kiểm tra lại ở mục Tiêm sau khi nạp');
  });
  j.dong.forEach(function (r) {
    if (!F[r.t] || r.t === 'tv' || !/^[\w-]{4,40}$/.test(r.id)) throw new Error('File có dòng không hợp lệ.');
    var d = clean(r.t, r.d), k = day[r.t]; d.ai = names(d.ai).map(function (x) { return ten[x] || x; }).join(', ');
    var dup = D[r.t].some(function (q) { return q.id === r.id || (k && d[k] && q[k] === d[k] && q.ai === d.ai && (r.t !== 'ti' || q.vacxin === d.vacxin)); });
    if (dup) { bo++; return; }
    out.push({ t: r.t, id: r.id, n: 1, d: d }); var c = r.t + '|' + (r.t === 'gp' ? 'Cội nguồn' : d.ai); dem[c] = (dem[c] || 0) + 1;
  });
  (Array.isArray(j.noi) ? j.noi : []).forEach(function (r) {   // viết thêm vào dòng đã có, không đụng chữ cũ
    if (!F[r.t] || r.t === 'tv' || !r.noi) throw new Error('File có dòng không hợp lệ.'); var q = D[r.t].find(function (x) { return x.id === r.id; }), d = {}; if (!q) { note.push('Không thấy dòng "' + r.nhan + '" để bổ sung, bỏ qua'); return; }
    F[r.t].f.forEach(function (f) { var k = f[0], v = r.noi[k] && String(r.noi[k]), c = String(q[k] || ''); if (v && (f[2] === 'area' || (f[2] === 'num' && !c)) && c.indexOf(v) < 0) d[k] = c ? c + '\n' + v : r.noi[k]; });
    if (Object.keys(d).length) { out.push({ t: r.t, id: q.id, d: d }); note.push('Bổ sung vào "' + r.nhan + '" đang có'); } });
  return { items: out, dem: dem, bo: bo, note: note };
}
document.addEventListener('input', function (e) {
  if (e.target.dataset && e.target.dataset.xchon) { var xk = e.target.dataset.xchon, xd = $('ds_' + xk); xd.innerHTML = xhDs(xk, e.target.value); xd.scrollTop = 0; return; }
  if (e.target.id === 'gpTim') { S.gpt = e.target.value; gpTimKq(); return; }
  var k = e.target.dataset && e.target.dataset.rel; if (!k) return;
  var i = gpIdx().ids(e.target.value)[0]; if (!i || e.target.value.indexOf('#') < 0) return;
  ed.v[k] = G.ids(ed.v[k]).concat(i).map(function (y) { return gpRef(G.by[y]); }).filter(function (y, n, a) { return a.indexOf(y) === n; }).join(', '); relUI(k);
});
document.addEventListener('keydown', function (e) {   // Enter: chọn người đầu danh sách
  var k = e.key === 'Enter' && !e.isComposing && e.target.dataset && e.target.dataset.xchon; if (!k || !e.target.value.trim()) return;
  var b = $('ds_' + k).querySelector('button'); if (b) b.click();
});
document.addEventListener('change', function (e) {
  if (e.target.id === 'anhF' && e.target.files[0]) { anhMo(e.target.files[0]); return; }
  if (e.target.id !== 'napF' || !e.target.files[0]) return;
  e.target.files[0].text().then(function (x) {
    var j = JSON.parse(x); if (j && j.loai === SL) { kpMo(j); return; } if (!BAN3() && (j.dong || []).some(function (r) { return r.t === 'gp'; })) throw new Error('File gia phả cần Apps Script bản 3. Cập nhật Apps Script, mở lại app rồi nạp.');
    if (!BAN4() && (j.dong || []).some(function (r) { return r.t === 'tk'; })) throw new Error('File thai kỳ cần Apps Script bản 4. Cập nhật Apps Script, mở lại app rồi nạp.');
    var p = napPlan(j), TEN = { gp: 'người', cs: 'lần đo', ti: 'mũi, đợt tiêm', be: 'đợt bệnh, lần khám', sk: 'sự kiện', kn: 'mốc kỹ năng', kh: 'việc', tk: 'lần khám thai', gc: 'bài', hb: 'câu hỏi', db: 'nơi khám', mn: 'món', td: 'lần theo dõi', dk: 'lịch khám', ts: 'bệnh trong nhà', kk: 'đợt khám', xn: 'kết quả xét nghiệm', dc: 'món cần mua', ma: 'món ăn', tu: 'ngày thực đơn', vn: 'việc nhà', gt: 'giấy tờ', gn: 'ghi chú' }; napL = p.items;
    box('Nạp dữ liệu', '<div class="in"><div class="card">' + p.note.map(function (n) { return '<div class="row">' + esc(n) + '</div>'; }).join('') + Object.keys(p.dem).map(function (k) { var a = k.split('|'); return '<div class="row"><span class="g">' + esc(a[1]) + '</span><b>' + p.dem[k] + ' ' + TEN[a[0]] + '</b></div>'; }).join('') + '</div>' + (p.bo ? '<p>Bỏ qua ' + p.bo + ' dòng đã có.</p>' : '') + '<p class="er" id="er"></p>' + (napL.length ? '<button class="btn main full" data-act="napOk">Nạp vào app và Google Sheet</button>' : '<p>Không có gì mới để nạp.</p>') + '<p class="hint">Chỉ thêm dòng mới, điền ô còn trống và viết tiếp vào cuối ghi chú, không sửa chữ đang có.</p></div>');
  }).catch(function (er) { $('er').textContent = er instanceof SyntaxError ? 'Không đọc được file này.' : er.message; });
});
function addMenu() {
  if (S.tab === 'gd' && BAN4()) { box('Ghi mới', '<div class="in menu">' + [['gnm', 'noi', 'noi', 'Kỷ niệm của con'], ['gnm', 'moc', 'gio', 'Mốc của nhà mình'], ['gnm', 'thu', 'thu', 'Thư gửi con'], ['gnm', 'nep', 'home', 'Nếp nhà'], ['gnm', 'al', 'anh', 'Album ảnh'], ['new', 'vn', 'choi', 'Việc nhà định kỳ'], ['gnm', 'nha', 'the', 'Thông tin nhà'], ['gnm', 'mk', 'khoa', 'Tài khoản chung'], ['new', 'gp', 'cay', 'Người trong Cội nguồn'], ['new', 'tv', 'user', 'Thành viên'], ['new', 'sk', 'cal', 'Sự kiện, ngày giỗ']].map(function (x) { return '<button data-' + x[0] + '="' + x[1] + '">' + ic(x[2]) + x[3] + '</button>'; }).join('') + '</div>'); return; }
  if (S.tab === 'ich' && BAN4()) { box('Ghi mới', '<div class="in menu">' + [['new', 'dc', 'cho', 'Món cần mua'], ['new', 'ma', 'noi2', 'Món ăn, công thức nấu'], ['gnm', 'tr', 'sach', 'Truyện, bài hát ru'], ['new', 'gt', 'the', 'Giấy tờ, bảo hành'], ['gnm', 'ghi', 'but', 'Ghi chú'], ['gnm', 'cho', 'hop', 'Chỗ để đồ'], ['gnm', 'qua', 'qua', 'Quà, tiền mừng'], ['gnm', 'size', 'ao', 'Size quần áo, giày dép'], ['new', 'sk', 'cal', 'Sự kiện'], ['new', 'kh', 'list', 'Việc, kế hoạch']].map(function (x) { return '<button data-' + x[0] + '="' + x[1] + '">' + ic(x[2]) + x[3] + '</button>'; }).join('') + '</div>'); return; }
  box('Ghi mới', '<div class="in menu">' + [['be', 'heart', 'Đợt ốm, lần khám'], ['cs', 'ruler', 'Cân nặng, chiều cao, huyết áp'], ['ti', 'shot', 'Mũi tiêm'], ['sk', 'cal', 'Sự kiện, ngày giỗ']].concat(BAN4() && !D.sk.some(function (r) { return r.lap === AMT; }) ? [['ram', 'trang', 'Rằm, mùng 1 âm lịch']] : [], [ ['kh', 'list', 'Việc, kế hoạch'], ['tv', 'user', 'Thành viên']]).concat(BAN4() ? [['td', 'nhiet', 'Nhiệt độ, thuốc khi ốm'], ['kk', 'list', 'Đợt khám sức khỏe']] : [], BAN3() ? [['gp', 'cay', 'Người trong Cội nguồn']] : []).map(function (x) { return '<button data-new="' + x[0] + '">' + ic(x[1]) + x[2] + '</button>'; }).join('') + '</div>');
}
function start(t, ai) {
  if (t !== 'tv' && !D.tv.length) t = 'tv';
  if (t === 'gp') { form('gp', null, {}); return; }
  if (t === 'ram') { form('sk', null, { ten: RAM, loai: RAM, lap: AMT, am: '1, 15', truoc: 'Mua hoa quả thắp hương' }); return; }
  var one = ai ? ai : S.tab === 'health' && S.mo ? S.who : D.tv.length === 1 ? D.tv[0].ten : '', d = today();
  form(t, null, { tv: {}, vn: { dv: 'Tháng' }, gt: { bao: 30 }, sk: { lap: 'Không', ngay: S.tab === 'cal' && S.vn || d }, cs: { ai: one, ngay: d }, ti: { ai: one, trangthai: 'Đã tiêm', ngay: d }, be: { ai: one, tu: d, loai: 'Đợt ốm' }, kn: { ai: one }, hb: { ai: one }, mn: { ai: S.muc === 'dd' && mem1(S.dd) ? S.dd : one, ngay: d }, dk: { ai: one }, kk: { ai: one, loai: 'Hằng năm', tin: 'Theo phiếu gốc' }, td: { ai: S.muc === 'om' && mem1(S.omAi) ? S.omAi : one, ngay: d, gio: gioNay() }, tk: { ai: one, lan: tkL({ ten: one }).reduce(function (m, r) { return Math.max(m, Number(r.lan) || 0); }, 0) + 1 }, kh: { trangthai: 'Chưa làm', han: S.tab === 'cal' && S.vn !== d && S.vn || '' } }[t]);
}

/* ---------- Sự kiện bấm ---------- */
document.addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return; var x = b.dataset, f;
  if (x.nen !== undefined) {   // chọn xong thì thu lại
    if (x.nen) ls.set('nen', x.nen); else ls.del('nen'); datNen(); $('nenT').textContent = TENNEN[x.nen];
    b.parentNode.querySelectorAll('button').forEach(function (c) { c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', c === b); });
    nenMo(); document.querySelector('[data-act=nenMo]').focus({ preventScroll: true }); return;
  }
  var find = function (s) { var i = s.indexOf(':'), t = s.slice(0, i), id = s.slice(i + 1); return [t, D[t].find(function (r) { return r.id === id; })]; };
  if (x.tab) { if (x.tab === S.tab || x.tab !== 'gp') { S.gpp = ''; S.gpn = ''; S.gpm = ''; S.gps = []; } S.calTu = x.tab === 'cal' && S.tab === 'ich' ? 'ich' : ''; S.ich = ''; S.lg = ''; S.lgk = ''; S.gn = ''; S.tr = ''; S.ct = ''; S.ctTu = ''; S.gd = ''; S.gdp = ''; S.gy = null; S.tab = x.tab; S.mo = false; S.ca = false; S.bai = ''; S.muc = ''; S.all = false; S.y = 0; render(); scrollTo(0, 0); if (x.xuong && $(x.xuong)) $(x.xuong).scrollIntoView(); }
  else if (x.ich) { S.ich = x.ich; S.lg = ''; S.lgk = ''; S.gn = ''; S.tr = ''; S.ct = ''; S.ctTu = ''; S.trL = ''; S.all = false; S.vnX = null; render(); scrollTo(0, 0); }
  else if (x.lg) lgBam(b);
  else if (x.bt) btBam(b);
  else if (x.cai) { S.cAi = x.cai; S.cTen = ''; render(); }
  else if (x.ccho !== undefined) { S.cCho = x.ccho; S.cTen = ''; render(); }
  else if (x.cten) { S.cTen = x.cten; render(); scrollTo(0, 0); }
  else if (x.cdanh) choiDanh(x.cdanh);
  else if (x.clai) push([{ t: 'gn', id: x.clai, d: { nhom: '' } }]);
  else if (x.trl !== undefined) { S.trL = x.trl; render(); }
  else if (x.tr) { S.docY = scrollY; S.tr = x.tr; render(); scrollTo(0, 0); }
  else if (x.cochu) { ls.set('cochu', x.cochu); render(); }
  else if (x.trchep) { f = M.truyen[Number(x.trchep.slice(4))]; form('gn', null, { phan: PH.tr.luu, nhom: f.nhom, ten: f.ten, noidung: f.loi }); }
  else if (x.ct) { S.docY = scrollY; S.ctTu = S.ich === 'an' ? 'an' : ''; S.ich = 'ct'; S.ct = x.ct; render(); scrollTo(0, 0); }
  else if (x.gn) { S.gn = x.gn; render(); scrollTo(0, 0); }
  else if (x.gd) { S.gd = x.gd; S.gdp = ''; render(); scrollTo(0, 0); }
  else if (x.gdp) { S.gdp = x.gdp; render(); scrollTo(0, 0); }
  else if (x.tvg) form('tv', D.tv.find(function (p) { return p.id === x.tvg; }), null, 'thich');
  else if (x.thu || x.thusua) { f = D.gn.find(function (r) { return r.id === (x.thu || x.thusua); }); if (f) { if (x.thu) thuXem(f); else form('gn', f); } }
  else if (x.gnm) gnMo(x.gnm, x.ai);
  else if (x.chep !== undefined) chep(x.chep, b);
  else if (x.mkh) { MK.hien = MK.hien === x.mkh ? '' : x.mkh; render(); }
  else if (x.mkc) { f = x.mkc.split(':'); if (MK.m[f[0]]) chep(MK.m[f[0]].o[f[1]], b); }
  else if (x.mks) { f = MK.m[x.mks]; if (f) mkForm(Object.assign({}, f.o, { id: x.mks, phan: PH.mk.luu })); }
  else if (x.mg) { S.mg = x.mg; render(); }
  else if (x.qa !== undefined) { S.qa = x.qa; render(); }
  else if (x.cholai) push([{ t: 'dc', id: x.cholai, d: { xong: '' } }]);
  else if (x.nl) choGhi(tachTen(x.nl));
  else if (x.tu) { f = tuNg(x.tu); if (D.ma.length) form('tu', f || null, { ngay: x.tu }); }
  else if (x.vnm) form('vn', null, { ten: x.vnm, dv: 'Tháng' });
  else if (x.dnl) form('sk', null, { lap: 'Không', ngay: x.dnl });
  else if (x.gp) { (S.gps = S.gps || []).push([S.gpp || '', S.gpn || '', scrollY, S.gpm || '']); S.gpp = x.gp; render(); scrollTo(0, 0); }
  else if (x.gpm || x.xh) { (S.gps = S.gps || []).push([S.gpp || '', S.gpn || '', scrollY, S.gpm || '']); S.gpp = ''; S.gpn = ''; S.gpm = x.gpm || 'xh'; S.xmo = ''; if (x.xh) { S.xb = x.xh; if (S.xa === S.xb) S.xa = ''; } render(); scrollTo(0, 0); }
  else if (x.xa) { S.xa = x.xa; S.xmo = ''; render(); }
  else if (x.xbo) { S[x.xbo] = ''; S.xmo = x.xbo; render(); }
  else if (x.xchn) { f = x.xchn.indexOf(':'); S[x.xchn.slice(0, f)] = x.xchn.slice(f + 1); S.xmo = ''; render(); }
  else if (x.nhom) form('gp', gpIdx().by[S.gpp], null, x.nhom);
  else if (x.anhsd) anhBox(x.anhsd === '1');
  else if (x.gpn) { S.gps = [['', '', scrollY]]; S.gpn = x.gpn; S.gpp = ''; S.gpo = {}; S.sd = null; render(); scrollTo(0, 0); }
  else if (x.gpa) { S.gpa = x.gpa === '1' ? '1' : ''; S.gpo = {}; S.sd = null; render(); }
  else if (x.gpv) { S.gpv = x.gpv === 'ds' ? 'ds' : ''; render(); scrollTo(0, 0); }
  else if (x.sdz) { f = $('sd'); if (x.sdz === '0') { sdZ(sdVua(f), 0, 0); sdToi(f); } else sdZ(S.sd.z * x.sdz, f.clientWidth / 2, f.clientHeight / 2); }
  else if (x.gpo) { S.gpo[x.gpo] = !x.mo; f = document.querySelector('.sdh[data-id="' + CSS.escape(x.gpo) + '"]'); if (f) { f = f.getBoundingClientRect(); S.sdg = { id: x.gpo, x: f.left, y: f.top }; } render(); }
  else if (x.gpt) gpThem(x.gpt);
  else if (x.gor) { f = x.gor.split(':'); ed.v[f[0]] = gpIdx().ids(ed.v[f[0]]).filter(function (i) { return i !== f[1]; }).map(function (i) { return gpRef(G.by[i]); }).join(', '); relUI(f[0]); }
  else if (x.ca) { S.ca = S.mo || !S.ca; S.mo = false; S.all = false; render(); }
  else if (x.xem) xnXem(x.xem);
  else if (x.dotKham) kkXem(x.dotKham);
  else if (x.nhap) xnNhap(x.nhap);
  else if (x.dd) { S.dd = x.dd === '*' ? '' : x.dd; render(); }
  else if (x.omai) { S.omAi = x.omai; S.all = false; render(); }
  else if (x.mocai) { S.mocAi = x.mocai; S.mocT = null; render(); }
  else if (x.moct) { S.mocT = Number(x.moct); render(); }
  else if (x.muc) { S.mocT = null; S.omAi = ''; S.all = false; S.mucY = scrollY; S.muc = x.muc; render(); scrollTo(0, 0); }
  else if (x.bai) { if (!S.bai) S.baiY = scrollY; S.bai = x.bai; render(); scrollTo(0, 0); }
  else if (x.nam) { S.nam = x.nam; render(); }
  else if (x.gc) form('gc', null, { bai: x.gc, ten: (baiTim(x.gc) || {}).ten });
  else if (x.who) { S.mo = !(S.mo && S.who === x.who); S.ca = false; S.who = x.who; S.all = false; render(); }   // bấm lại thì thu về
  else if (x.tvn) form('tv', D.tv.find(function (p) { return p.id === x.tvn; }), null, 'sinh');
  else if (x.ss) { S.ss = x.ss; render(); }
  else if (x.go) { f = x.go.lastIndexOf(':'); S.who = x.go.slice(0, f); S.sub = x.go.slice(f + 1); S.mo = true; S.ca = false; S.bai = ''; S.muc = ''; S.all = false; S.gdp = ''; S.gd = ''; S.tab = 'health'; render(); scrollTo(0, 0); }
  else if (x.vx) { S.vx = x.vx === 'dot' ? '' : x.vx; render(); }
  else if (x.dot) { if (x.ai) S.who = x.ai; dotForm(x.dot); }
  else if (x.ngay) ngayForm(x.ngay.split(':')[0], x.ngay.split(':')[1]);
  else if (x.sub) { S.sub = x.sub; S.all = false; render(); }
  else if (x.lob) {   // bỏ một dòng bị giữ lại, bấm hai lần
    if (!x.sure) { x.sure = 1; b.textContent = 'Bấm lần nữa'; return; }
    Q = Q.filter(function (it) { return !(giuCho(it) && it.t + ':' + it.id === x.lob); }); ls.set('queue', JSON.stringify(Q)); rebuild(); render(); loiMo();
  }
  else if (x.xdc) xdChon(x.xdc);
  else if (x.tbk) { tbBo[x.tbk] = !tbBo[x.tbk]; tbVe(); }
  else if (x.noiten) { f = JSON.parse(x.noiten); noiTen(f[0], f[1]); }
  else if (x.boten) { ls.set('boten', JSON.stringify(ls.json('boten', []).concat(x.boten))); rebuild(); bar(); tenMo(); }
  else if (x.hoan === 'rubik') { hoanTat(); RB.hoan(); }
  else if (x.hoan) hoanLai(x.hoan);
  else if (x.tx) txXem(x.tx); else if (x.txl) txLay(x.txl, x.cach); else if (x.txb) txBo(b, x.txb);
  else if (x.kqm) { f = x.kqm.indexOf(':'); moDong(x.kqm.slice(0, f), x.kqm.slice(f + 1)); }
  else if (x.kqt) {
    sang('ich'); S.ich = x.kqt; if (x.kqt === 'bt') { S.btM = ''; BTB.xem(x.kqv); return; } if (x.kqt === 'tr') { S.tr = x.kqv; S.trL = ''; S.docY = 0; } else if (x.kqt === 'choi') { S.cAi = x.kqa; S.cTen = x.kqv; S.cCho = ''; } else { S.lg = x.kqv; S.rb = ''; S.lgk = ''; S.lgt = 'choi'; S.lgb = ''; S.lgq = 0; S.lgY = 0; } render(); scrollTo(0, 0);
  }
  else if (x.kqb) { sang('health'); S.bai = x.kqb; render(); scrollTo(0, 0); }
  else if (x.toi) { ls.set('toi', x.toi); settings(); }
  else if (x.lois || x.open) { if (x.lois) dlg.close(); f = find(x.lois || x.open); if (f[1] && f[0] === 'gp' && !(S.tab === 'gp' && S.gpp === f[1].id)) { S.tab = 'gp'; S.gps = []; S.gpn = ''; S.gpm = ''; S.gpp = f[1].id; render(); scrollTo(0, 0); } else if (f[1] && f[0] === 'gn' && phMa(f[1].phan) === 'thu') thuXem(f[1]); else if (f[1]) form(f[0], f[1]); }
  else if (x.tick) { f = find(x.tick); if (f[1]) doTick(f[0], f[1], x.cho); }
  else if (x.new) start(x.new, x.ai);
  else if (x.hinh !== undefined) { ed.v.hinh = x.hinh; cat = null; hinhUI(); }
  else if (x.v !== undefined) { var g = b.parentNode, k = g.dataset.k; if (g.dataset.multi) { f = names(ed.v[k]); var i = f.indexOf(x.v); if (i < 0) f.push(x.v); else f.splice(i, 1); ed.v[k] = f.join(', '); } else ed.v[k] = ed.v[k] === x.v ? '' : x.v; chipsUI(); if (ed.t === 'tv') hinhUI(); }
  else if (ICHA[x.act]) ICHA[x.act]();
  else if (x.act) ({
    close: function () { dlg.close(); }, nhapBo: function () { var m = ed.mo, c = ed.con; nhapXoa(); form(m[0], m[1], m[2], m[3]); if (c) ed.con = c; }, add: addMenu, settings: settings, all: function () { S.all = !S.all; render(); },
    sync: function () { if (b.id === 'sync' && barLam) { if (barLam === 'loi') loiMo(); else if (barLam === 'trong') trongMo(); else if (barLam === 'ten') tenMo(); else { nhapLuu(); location.reload(); } return; } err = ''; if (dlg.open) dlg.close(); sync(); }, loi: loiMo, del: function () { del(b); }, rekey: function () { setup(); }, lich: function () { lichMo(); }, lichGui: function () { if (choGui().length) sync(); else lichGui(true); }, lichTat: lichTat, nenMo: nenMo, baiLui: function () { var b = S.bai && baiTim(S.bai); S.bai = ''; if (!b) S.muc = ''; render(); scrollTo(0, (b ? S.baiY : S.mucY) || 0); }, allL: function () { S.allL = !S.allL; render(); }, khHet: function () { S.khHet = !S.khHet; render(); }, nhTc: nhTc, nhKhac: function () { form('xn', null, { ai: nh.k.ai, dot: nh.k.id, ngay: nh.k.ngay }); }, thuLai: function () { S.mo = false; S.ca = false; S.all = false; render(); scrollTo(0, 0); }, nap: function () { $('napF').click(); }, anh: function () { $('anhF').click(); }, napOk: function () { if (push(napL)) { napL = []; dlg.close(); } else $('er').textContent = 'Máy hết chỗ lưu tạm, chưa nạp được.'; },
    gpLui: function () { var a = (S.gps || []).pop() || ['', '', 0]; S.gpp = a[0]; S.gpn = a[1]; S.gpm = a[3] || ''; render(); scrollTo(0, a[2]); }, gpHoi: function () { S.gph = !S.gph; render(); },
    anhSD: function () { anhBox(true); }, anhLuu: anhLuu, mauTiem: function () { mau(genT); }, mauMoc: function () { mau(genM); },
    drop: function () { if (!x.sure) { x.sure = 1; $('er').textContent = choGui().length + ' thay đổi chưa gửi sẽ mất. Bấm lần nữa để bỏ.'; return; } Q = dongLoi(); ls.set('queue', JSON.stringify(Q)); nghi = 0; tuChoi = 0; err = ''; rebuild(); render(); dlg.close(); sync(); },
    out: function () { if (Q.length && !x.sure) { x.sure = 1; $('er').textContent = 'Còn ' + Q.length + ' thay đổi chưa gửi sẽ mất. Bấm lần nữa để gỡ.'; return; } huyLuot(); trongDs = []; trongNhan = false; mkKhoaLai(); ['data', 'queue', 'key', 'lichma', 'lichdau', 'lichtt', 'nhap', 'boten', 'toi', 'saoluu', 'slhoan'].forEach(ls.del); ed = null; base = null; Q = []; rebuild(); render(); setup(); }
  }[x.act])();
  nhapLuu();   // bấm chọn trong form cũng là đang sửa
});
function mau(gen) { var p = mem1(S.who); if (!p.sinh) { form('tv', p); $('er').textContent = 'Cần ngày sinh để tạo danh sách.'; return; } push(gen(p)); }
dlg.addEventListener('submit', function (e) { e.preventDefault(); if (e.target.id === 'setupF') doSetup(); else if (e.target.id === 'lichF') lichBat(); else if (e.target.id === 'dotF') dotSave(); else if (e.target.id === 'ngayF') ngaySave(); else if (e.target.id === 'nhapF') nhapSave(); else if (/^mk(Doi|QF|Ma)$/.test(e.target.id)) mkFormLuu(e.target.id); else save(); });

/* ---------- Khởi động. Mở lại app từ nền thì cập nhật ngày và số liệu, không đụng form đang gõ ---------- */
var banMoi = false, lanCham = Date.now(), hoiBan = 0;
function kiemBan() {   // hỏi service worker xem trên web có bản mới không, cách nhau ít nhất 5 phút
  var w = navigator.serviceWorker && navigator.serviceWorker.controller; if (!w || banMoi || Date.now() - hoiBan < 3e5) return; hoiBan = Date.now(); w.postMessage('kiem');
}
function wake() { if (document.visibilityState !== 'visible') return; lanCham = Date.now(); if (drawn !== today()) { S.y = 0; render(); } sync(); kiemBan(); }
/* Đang mở app thì tự lấy thay đổi của máy kia: Đi chợ 20 giây, chỗ khác 2 phút. Bỏ máy đó 10 phút thì thôi */
['pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, function () { lanCham = Date.now(); if (!khoaSang) giuSang(); }, true); });
var quaCu = '';
function quaVe() {   // tới giờ của một việc trong lúc đang mở app thì vẽ lại để hiện Quá giờ
  if (!base) return; var t = today(), k = t + D.kh.filter(function (r) { return quaGio(r, t); }).map(function (r) { return r.id; }).join(), a = document.activeElement;
  if (k === quaCu || dlg.open || (a && /^(INPUT|TEXTAREA)$/.test(a.tagName))) return; var cu = quaCu; quaCu = k; if (cu && (S.tab === 'home' || S.tab === 'cal')) render();
}
function tuDoc() {
  var a = document.activeElement, t = Date.now(); if (C.demo || net || err || !base || dlg.open || document.visibilityState !== 'visible' || t - lanCham > 6e5 || (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.value)) return;
  if (t - lanDoc >= (S.tab === 'ich' && S.ich === 'cho' ? 20000 : 120000)) sync();
}
document.addEventListener('visibilitychange', function () { wake(); giuSang(); }); addEventListener('online', wake); addEventListener('pageshow', function (e) { if (e.persisted) wake(); });
if (C.demo) base = demo();
rebuild(); render();
if (!C.demo) {
  if (navigator.serviceWorker) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
    navigator.serviceWorker.addEventListener('message', function (e) { if (e.data === 'ban-moi') { banMoi = true; bar(); } });
  }
  setInterval(tuDoc, 5000); setInterval(quaVe, 5000);
  if (!ls.get('key') || !api()) setup(); else sync();
}

function demo() {
  var t = today(), n = dn(t), at = function (k) { return fromDn(n + k); }, i = 0, b = {}, add = function (k, o) { o.id = 'demo' + ++i; b[k].push(o); return o; }; TB.forEach(function (k) { b[k] = []; });
  var y = pt(t)[0], l = toLunar(at(12));
  add('tv', { ten: 'Ba Nam', hoten: 'Trần Văn Nam', vaitro: 'Ba', gioi: 'Nam', sinh: iso(y - 36, 5, 14), mau: 'O', benhnen: '', sdt: '' });
  add('tv', { ten: 'Mẹ Lan', hoten: 'Lê Thị Lan', vaitro: 'Mẹ', gioi: 'Nữ', sinh: iso(y - 34, 9, 2), mau: 'A', diung: 'Hải sản có vỏ' });
  var bin = add('tv', { ten: 'Bin', hoten: 'Trần Gia Bảo', vaitro: 'Con', gioi: 'Nam', sinh: addM(at(17), -48), mau: 'O', diung: 'Đạm sữa bò (nhẹ)' }), na = add('tv', { ten: 'Na', hoten: 'Trần An Nhiên', vaitro: 'Con', gioi: 'Nữ', sinh: addM(at(6), -4) });
  add('tv', { ten: 'Bà Nội', vaitro: 'Bà', gioi: 'Nữ', sinh: iso(y - 66, 3, 20), mau: 'B', benhnen: 'Tăng huyết áp' });
  add('sk', { ten: 'Giỗ ông nội', loai: 'Giỗ', lap: 'Hằng năm (âm lịch)', am: l.d + '/' + l.m, ai: 'Ba Nam' });
  add('sk', { ten: RAM, loai: RAM, lap: AMT, am: '1, 15', truoc: 'Mua hoa quả thắp hương' });
  add('sk', { ten: 'Kỷ niệm ngày cưới', loai: 'Kỷ niệm', lap: 'Hằng năm', ngay: iso(y - 7, pt(at(24))[1], Math.min(28, pt(at(24))[2])), ai: 'Ba Nam, Mẹ Lan' });
  add('sk', { ten: 'Tái khám tim mạch', loai: 'Lịch khám', lap: 'Không', ngay: at(4), ai: 'Bà Nội', ghichu: 'Mang theo sổ đo huyết áp' });
  add('sk', { ten: 'Họp phụ huynh', loai: 'Trường học', lap: 'Không', ngay: at(9), ai: 'Bin' });
  [[0, 3.4, 50.5], [2, 5.8, 59], [6, 8.1, 68], [12, 9.8, 76], [18, 11.1, 82.5], [24, 12.3, 87.5], [36, 14.6, 96.5], [44, 15.9, 101]].forEach(function (r) { add('cs', { ai: 'Bin', ngay: addM(bin.sinh, r[0]), can: r[1], cao: r[2] }); });
  [[0, 3.1, 49], [1, 4.1, 53.5], [2, 5, 57], [3, 5.7, 60]].forEach(function (r) { add('cs', { ai: 'Na', ngay: addM(na.sinh, r[0]), can: r[1], cao: r[2] }); });
  [[-60, 142, 88], [-30, 138, 86], [-7, 134, 82]].forEach(function (r) { add('cs', { ai: 'Bà Nội', ngay: at(r[0]), tthu: r[1], ttruong: r[2], can: 56 }); });
  [bin, na].forEach(function (p) { genT(p).forEach(function (q) { var d = q.d; if (d.hen && d.hen < at(-20)) { d.trangthai = 'Đã tiêm'; d.ngay = fromDn(dn(d.hen) + 3 > n ? n : dn(d.hen) + 3); } else if (d.hen && d.hen < t) d.trangthai = 'Chưa tiêm'; add('ti', d); }); genM(p).forEach(function (q) { if (months(p.sinh, t) >= q.d.thang + 1) q.d.ngay = addM(p.sinh, q.d.thang); add('kn', q.d); }); });
  Object.assign(na, { dusinh: fromDn(dn(na.sinh) + 6), giosinh: '09:15', noisinh: 'Bệnh viện phụ sản', cachsinh: 'Sinh thường', tomtat: 'Đơn thai. Siêu âm hình thái chưa ghi nhận bất thường.\nCân nặng ước tính trong khoảng bách phân vị 30–45%.', thaime: 'Mẹ thiếu máu nhẹ quý 3, đã uống sắt.', sausinh: 'Sàng lọc sơ sinh: các chỉ số trên phiếu đều bình thường.' });
  [[8, 0], [12, 0], [16, 150, '40%'], [22, 480, '42%'], [28, 1120, '38%'], [32, 1790, '35%'], [36, 2590, '33%'], [38, 2960, '31%']].forEach(function (r, k) { add('tk', { ai: 'Na', lan: k + 1, ngay: fromDn(dn(na.dusinh) - 280 + r[0] * 7 + 2), tuan: r[0] + 't2n', tim: String(150 - k), can: r[1] || '', bpv: r[2] || '', ketluan: r[0] === 22 ? 'Siêu âm hình thái, chưa ghi nhận bất thường' : 'Thai đang phát triển' }); });
  add('be', { ai: 'Bin', ten: 'Ho, sổ mũi', tu: at(-2), den: '', sot: 38.4, thuoc: 'Hạ sốt, nước muối sinh lý' });
  add('be', { ai: 'Bin', ten: 'Đau tai', tu: at(-95), den: at(-88), sot: 39, chandoan: 'Viêm tai giữa', noi: 'Phòng khám nhi' });
  add('be', { ai: 'Mẹ Lan', ten: 'Khám sức khỏe định kỳ', tu: at(-120), den: at(-120), chandoan: 'Bình thường' });
  add('kh', { ten: 'Đặt vé về quê dịp Tết', loai: 'Du lịch', ai: 'Ba Nam', han: at(5), gio: '15:30', trangthai: 'Đang làm' });
  add('kh', { ten: 'Đăng ký lớp bơi cho Bin', loai: 'Học tập', ai: 'Mẹ Lan', han: at(20), trangthai: 'Chưa làm' });
  add('hb', { ai: 'Na', ten: 'Bé hay trớ sau khi bú có cần khám không?', hen: at(6), bs: 'BS. Hoa, Phòng khám Nhi' });
  add('hb', { ai: 'Bin', ten: 'Khi nào nên khám răng lần đầu?', ngay: at(-40), bs: 'BS. Hoa', traloi: 'Khám mỗi 6 tháng, chải răng 2 lần một ngày.' });
  [[-2, '20:10', 38.2, 'Paracetamol, theo liều trên nhãn'], [-1, '07:30', 37.6], [-1, '14:00', 38.4, 'Paracetamol, theo liều trên nhãn'], [-1, '21:15', 37.9], [0, '00:05', 37.4, '', 'Ngủ yên, uống được nước']].forEach(function (x) { add('td', { ai: 'Bin', ngay: at(x[0]), gio: x[1], nhiet: x[2], thuoc: x[3] || '', ghichu: x[4] || '' }); });
  add('dk', { ai: 'Bin', loai: 'Răng', gan: at(-165), cach: 6, noi: 'Nha khoa Mẫu' }); add('dk', { ai: 'Ba Nam', loai: 'Tổng quát', gan: at(-200), cach: 12 });
  add('ts', { ben: 'Bên ba', nguoi: 'Bà nội', ten: 'Tăng huyết áp', tuoi: '58', chac: 'Bác sĩ chẩn đoán' }); add('ts', { ben: 'Bên mẹ', nguoi: 'Ông ngoại', ten: 'Đái tháo đường týp 2', chac: 'Nghe kể lại' });
  add('mn', { ai: 'Bin', ten: 'Tôm', ngay: at(-700), pu: 'Nghi dị ứng', ghichu: 'Nổi mẩn quanh miệng' }); add('mn', { ai: 'Bin', ten: 'Cá hồi', ngay: at(-720), pu: 'Thích' }); add('mn', { ai: 'Bin', ten: 'Bông cải', ngay: at(-730), pu: 'Bình thường' });
  add('cs', { ai: 'Ba Nam', ngay: at(-35), can: 71, cao: 171, tthu: 124, ttruong: 79 });
  [['Phòng khám Mẫu', -1130, [88, 5.3, 176, 128, 47, 104, 6.1, .92, 22, 24, 31, 1.9, 6.1, 14.6, 251]], ['Phòng khám Mẫu', -765, [91, 5.4, 188, 149, 44, 117, 6.6, .95, 24, 29, 36, 2.1, 6.4, 14.9, 262]], ['Bệnh viện Mẫu', -400, [90, 5.4, 207, 176, 41, 131, 7.3, .97, 26, 35, 41, 1.8, 5.9, 15.1, 247]], ['Bệnh viện Mẫu', -35, [93, 5.5, 214, 163, 45, 136, 6.8, .94, 25, 31, 38, 2, 6.8, 15, 258]]].forEach(function (x, j) {
    var k = add('kk', { ai: 'Ba Nam', ngay: at(x[1]), loai: 'Hằng năm', noi: x[0], xeploai: 'Loại II', tin: j === 3 ? 'Chưa đối chiếu' : 'Theo phiếu gốc', nguon: j === 3 ? 'Nhập từ ảnh chụp' : '', vande: j > 1 ? 'Mỡ máu tăng nhẹ' : 'Chưa ghi nhận bất thường', denghi: j > 1 ? 'Giảm đồ chiên, tập đều, kiểm tra lại mỡ máu sau 3 tháng' : 'Khám định kỳ hằng năm', hinhanh: 'Siêu âm bụng: chưa ghi nhận bất thường\nX-quang phổi: bình thường' });
    ['glu 70-100', 'hba 4-5.7', 'chol <200', 'tg <150', 'hdl 40-140', 'ldl <130', 'uric 3.7-7', 'cre 0.62-1.18', 'ast <35', 'alt <35', 'ggt <54', 'tsh 0.35-4.94', 'wbc 4-10', 'hgb 13-17.4', 'plt 150-400'].forEach(function (m, i) { var a = m.split(' '), r = { ai: 'Ba Nam', dot: k.id, ngay: k.ngay, ma: a[0], ten: XN[a[0]].ten, kq: String(x[2][i]), dv: XN[a[0]].dv, tc: a[1] }; r.co = xnCo(r); add('xn', r); });
    [['hbs', 'Âm tính'], ['pro', 'Âm tính']].forEach(function (a) { add('xn', { ai: 'Ba Nam', dot: k.id, ngay: k.ngay, ma: a[0], ten: XN[a[0]].ten, kq: a[1], dv: '', tc: 'Âm tính', co: '' }); });
  });
  add('db', { ten: 'BS. Hoa', loai: 'Bác sĩ', khoa: 'Nhi', ai: 'Bin, Na', sdt: '0900 000 001', diachi: '12 đường Mẫu', gio: '17:00 đến 20:00, thứ hai đến thứ sáu' });
  add('db', { ten: 'Bệnh viện Mẫu', loai: 'Bệnh viện', khoa: 'Cấp cứu 24 giờ', diachi: '34 đường Ví Dụ' });
  add('gc', { bai: 'sot', ten: 'Chăm trẻ bị sốt', noidung: 'Ví dụ ghi chú: bác sĩ dặn đo nhiệt độ ở nách, 4 giờ một lần.' });
  add('gc', { ten: 'Đồ mang theo khi đi viện', loai: 'Kiến thức', noidung: 'Sổ tiêm, thẻ bảo hiểm\nTã, sữa, bình nước\nSạc điện thoại', nguon: 'Nhà mình' });
  add('kh', { ten: 'Thay lõi lọc nước', loai: 'Việc nhà', ai: 'Ba Nam', han: at(-3), trangthai: 'Chưa làm' });
  add('kh', { ten: 'Mua ghế ô tô cho Na', loai: 'Mua sắm', ai: 'Ba Nam', han: at(-15), trangthai: 'Xong' });
  [['Trứng', '10 quả', ''], ['Sữa tươi', '', ''], ['Rau muống', '1 bó', ''], ['Gạo', '5 kg', at(0)], ['Dầu ăn', '', at(-9)], ['Bột giặt', '', at(-12)], ['Chuối', '', at(-5)]].forEach(function (x) { add('dc', { ten: x[0], sl: x[1], xong: x[2] }); });
  M.monan.slice(0, 14).forEach(function (x) { add('ma', { ten: x[0], loai: x[1], nl: x[2] }); }); Object.assign(b.ma[0], { luong: '500 g thịt ba chỉ\n6 quả trứng\n400 ml nước dừa\n2 muỗng canh nước mắm', cach: 'Cắt thịt miếng vuông, ướp nước mắm, đường, hành tím 30 phút.\nLuộc trứng, bóc vỏ.\nThắng đường tới màu cánh gián, cho thịt vào đảo săn.\nĐổ nước dừa, kho lửa nhỏ 45 phút, vớt bọt.\nCho trứng vào, kho thêm 20 phút.', cua: 'Bà Nội', ghichu: 'Bà dặn: đừng đậy nắp thì nước mới trong.' });
  Object.assign(b.ma[8], { cach: 'Phi tỏi, xào cà chua cho ra màu.\nĐổ nước, nêm me, thả cá vào khi nước sôi.\nCá chín thì cho thơm, bạc hà, tắt bếp rồi rắc rau thơm.', cua: 'Mẹ Lan' });
  add('gn', { phan: 'Trò chơi của con', ai: 'Bin', ten: 'Tìm màu', nhom: 'Thích' }); add('gn', { phan: 'Trò chơi của con', ai: 'Bin', ten: 'Xếp gối làm tàu', nhom: 'Thích', noidung: 'Xếp gối thành hàng, con làm lái tàu, ba mẹ làm khách.' });
  add('gn', { phan: 'Truyện, bài hát ru', ten: 'Bài bà nội hay ru', nhom: 'Hát ru', gia: 'Bà Nội', noidung: 'Dòng này là ví dụ.\nGhi lời bà hay hát vào đây,\nsau này các con còn nghe lại.' });
  { var bl = [['sosanh.2.0.d', 'nguoc.1.0.g', 'sudo.1.0.d'], ['cong.2.0.d', 'quy.1.0.d', 'doan.1.0.c'], ['duong.1.0.d', 'sudo.1.0.d', 'tach.2.0.g'], ['chuyen.2.0.d', 'khac.1.0.d', 'dem.2.0.d'], ['loai.2.0.d', 'sudo.1.0.d', 'quy.1.0.d']]; bl.forEach(function (x, j) { var L = btDoc(x.join(' ')); add('gn', { phan: PH.bt.luu, ai: 'Bin', ngay: at(j * 2 - 11), ten: 'Buổi ' + dmy(at(j * 2 - 11)), gia: btViet(L), noidung: btChuKq(L), dip: j === 4 ? 'Con thích bài sudoku, đòi làm thêm.' : '' }); }); }
  add('tu', { ngay: t, mon: M.monan[0][0] + ', ' + M.monan[8][0] }); add('tu', { ngay: at(1), mon: M.monan[1][0] + ', ' + M.monan[8][0] });
  add('vn', { ten: 'Vệ sinh máy lạnh', so: 4, dv: 'Tháng', gan: addM(at(5), -4), ai: 'Ba Nam' }); add('vn', { ten: 'Đổi bình gas', so: 2, dv: 'Tháng', gan: at(-20) }); add('vn', { ten: 'Vệ sinh máy giặt', so: 3, dv: 'Tháng', gan: at(-93) });
  add('gt', { ten: 'Bảo hiểm xe máy', loai: 'Bảo hiểm', het: at(18), bao: 30, ai: 'Mẹ Lan' }); add('gt', { ten: 'Đăng kiểm ô tô', loai: 'Xe', het: at(140), bao: 30 }); add('gt', { ten: 'Tủ lạnh', loai: 'Bảo hành', het: at(400), bao: 30 });
  add('gn', { phan: 'Ghi chú', ten: 'Chuyển nhà trẻ cho Bin', noidung: 'Hỏi giờ đón, học phí\nXem bếp ăn' });
  M.mang['Về quê'].slice(0, 8).forEach(function (x, j) { add('gn', { phan: 'Đồ cần mang', nhom: 'Về quê', ten: x, xong: j < 3 ? t : '' }); });
  add('gn', { phan: 'Đồ để ở đâu', ten: 'Máy khoan', gia: 'Kệ dưới cầu thang, thùng xanh' }); add('gn', { phan: 'Đồ để ở đâu', ten: 'Đồ trang trí Tết', gia: 'Nóc tủ phòng ngủ' });
  add('gn', { phan: 'Sổ quà, tiền mừng', nhom: 'Nhà mình nhận', ten: 'Cô Hoa', dip: 'Đầy tháng Na', gia: '500.000 đ', ngay: at(-90) }); add('gn', { phan: 'Sổ quà, tiền mừng', nhom: 'Nhà mình tặng', ten: 'Anh Minh', dip: 'Đám cưới', gia: '1.000.000 đ', ngay: at(-40) });
  Object.assign(bin, { sothich: 'Xếp hình, xe tải, nghe kể chuyện', monthich: 'Mì, chuối, sữa chua', monky: 'Cà tím' });
  add('gn', { phan: 'Dòng thời gian nhà mình', ten: 'Dọn về nhà mới', gia: '6/' + (y - 3), nhom: 'Nhà cửa', noidung: 'Bin mới biết đi, chạy khắp nhà.' }); add('gn', { phan: 'Dòng thời gian nhà mình', ten: 'Đi Đà Lạt lần đầu', gia: '14/2/' + y, nhom: 'Chuyến đi' }); add('gn', { phan: 'Dòng thời gian nhà mình', ten: 'Ba mẹ quen nhau', gia: String(y - 9), nhom: 'Cưới hỏi' });
  add('gn', { phan: 'Thư gửi con', ai: 'Bin', ten: 'Ngày con vào lớp một', noidung: 'Ví dụ nội dung thư.', nhom: 'Mẹ', ngay: at(-30), mo: addM(bin.sinh, 72) }); add('gn', { phan: 'Thư gửi con', ai: 'Na', ten: 'Tuần đầu tiên của con', noidung: 'Con ngủ rất ngoan, chỉ thức hai lần mỗi đêm.\nCả nhà ai cũng muốn bế con.', nhom: 'Ba', ngay: addM(na.sinh, 1) });
  add('gn', { phan: 'Nếp nhà', ten: 'Con đi ngủ lúc 21 giờ', nhom: 'Giờ giấc', noidung: 'Tắt tivi từ 20 giờ 30, đọc truyện rồi ngủ.' }); add('gn', { phan: 'Nếp nhà', ten: 'Không la con trước mặt người khác', nhom: 'Dạy con' });
  add('gn', { phan: 'Album ảnh', ten: 'Đà Lạt', gia: 'https://photos.google.com/', ngay: y + '-02-14' });
  [['Địa chỉ', 'Địa chỉ nhà', '12 đường Mẫu, phường Ví Dụ', '', 'Gửi cho người giao hàng, thợ sửa'], ['Điện, nước, internet', 'Điện', 'PA00000000000', 'Mã khách hàng', ''], ['Điện, nước, internet', 'Internet', 'HD-000000', 'Nhà mạng Mẫu', 'Hỏng thì báo tổng đài kèm mã này'], ['Thợ sửa chữa', 'Thợ điện lạnh', '0900 000 002', 'Anh Tư', '']].forEach(function (x) { add('gn', { phan: 'Thông tin nhà', nhom: x[0], ten: x[1], gia: x[2], dip: x[3], noidung: x[4] }); });
  add('gn', { phan: 'Kỷ niệm của con', ai: 'Bin', ngay: at(-8), noidung: 'Con hỏi: “Mặt trăng có đi ngủ không ba?”' });
  [['Bin', 'Áo', '100', 'Sắp chật'], ['Bin', 'Giày dép', '26', 'Vừa'], ['Na', 'Đồ bộ', '3-6 tháng', 'Vừa'], ['Ba Nam', 'Giày dép', '42', 'Vừa'], ['Mẹ Lan', 'Áo', 'M', '']].forEach(function (x) { add('gn', { phan: 'Size quần áo, giày dép', ai: x[0], ten: x[1], gia: x[2], nhom: x[3], ngay: at(-30) }); });
  return b;
}
window.GD = { toLunar: toLunar, fromLunar: fromLunar, addM: addM, months: months, hinh: hinh, XN: XN, xnMa: xnMa, xnCo: xnCo, xnV: xnV };
})();
