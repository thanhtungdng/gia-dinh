/* Lịch vạn niên, chép từ app Góc riêng (ca-nhan, bản 4c1fcdb): vannien.js, xemvannien.js và vài hàm lịch.
   Phần tính giữ nguyên. Chỉ đổi chỗ lấy dữ liệu: mọi thứ của app Gia Đình đi qua A0, do app.js đưa vào. */
window.VANNIEN = function (A0) {
'use strict';
const { S, esc, ic, iso, pt, dn, fromDn, last, addM, dmy, THU, thu, rel, toLunar, fromLunar } = A0, PI = Math.PI;
const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'], CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const mod = (a, b) => ((a % b) + b) % b, cong = (d, n) => fromDn(dn(d) + n), T = () => A0.today();
const the = h => `<div class="card">${h}</div>`, trong = h => `<div class="card pad s">${h}</div>`, oNgay = d => `<span class="day"><b>${pt(d)[2]}</b><span>Th ${pt(d)[1]}</span></span>`;
const ve = giu => A0.ve(giu), bao = t => A0.bao(t), hop = (ten, h) => A0.hop(ten, h);
const TK = '<p class="hint">Đây là tín ngưỡng, chưa có bằng chứng khoa học. Các trường phái có thể cho kết quả khác nhau.</p>';
const jdn=d=>dn(d)+2440588;
const chiNg=d=>(jdn(d)+1)%12,canNg=d=>(jdn(d)+9)%10;
const canN=y=>mod(y+6,10),chiN=y=>mod(y+8,12);
const ccTh=l=>CAN[(l.y*12+l.m+3)%10]+' '+CHI[(l.m+1)%12];
const kinh=j=>{const T=(j-2451545)/36525,r=PI/180,M=357.5291+35999.0503*T-.0001559*T*T;let L=280.46645+36000.76983*T+.0003032*T*T+(1.9146-.004817*T)*Math.sin(r*M)+(.019993-.000101*T)*Math.sin(2*r*M)+.00029*Math.sin(3*r*M);return mod(L-.00569-.00478*Math.sin(r*(125.04-1934.136*T)),360)};
const TIET=['Xuân phân','Thanh minh','Cốc vũ','Lập hạ','Tiểu mãn','Mang chủng','Hạ chí','Tiểu thử','Đại thử','Lập thu','Xử thử','Bạch lộ','Thu phân','Hàn lộ','Sương giáng','Lập đông','Tiểu tuyết','Đại tuyết','Đông chí','Tiểu hàn','Đại hàn','Lập xuân','Vũ thủy','Kinh trập'];
const kinhNg=d=>kinh(jdn(d)+.5-7/24);   // cuối ngày, giờ Việt Nam
const SAO=['Thanh Long','Minh Đường','Thiên Hình','Chu Tước','Kim Quỹ','Kim Đường','Bạch Hổ','Ngọc Đường','Thiên Lao','Nguyên Vũ','Tư Mệnh','Câu Trần'],TOT=[0,1,4,5,7,10];
const TRUC=['Kiến','Trừ','Mãn','Bình','Định','Chấp','Phá','Nguy','Thành','Thu','Khai','Bế'];
const DCK=['13/1','11/2','9/3','7/4','5/5','3/6','8/7','29/7','27/8','25/9','23/10','21/11','19/12'];
function ngay(d){const l=toLunar(d),c=chiNg(d),K=kinhNg(d),s=mod(c-((l.m-1)%6)*2,12),g=mod((c-2)*2,12),ky=[];
 if([3,7,13,18,22,27].includes(l.d))ky.push('Tam nương');if([5,14,23].includes(l.d))ky.push('Nguyệt kỵ');if(DCK.includes(l.d+'/'+l.m))ky.push('Dương công kỵ nhật');if(toLunar(cong(d,1)).d===1)ky.push('Nguyệt tận');
 return{l,c,cc:CAN[canNg(d)]+' '+CHI[c],th:ccTh(l),na:CAN[canN(l.y)]+' '+CHI[chiN(l.y)],sao:SAO[s],hd:TOT.includes(s),truc:TRUC[mod(c-2-Math.floor(mod(K-315,360)/30),12)],tiet:TIET[Math.floor(K/15)],ky,gio:TOT.map(i=>mod(g+i,12)).sort((a,b)=>a-b),xung:CHI[(c+6)%12]}}
const NA='Hải Trung Kim|Lô Trung Hỏa|Đại Lâm Mộc|Lộ Bàng Thổ|Kiếm Phong Kim|Sơn Đầu Hỏa|Giản Hạ Thủy|Thành Đầu Thổ|Bạch Lạp Kim|Dương Liễu Mộc|Tuyền Trung Thủy|Ốc Thượng Thổ|Tích Lịch Hỏa|Tùng Bách Mộc|Trường Lưu Thủy|Sa Trung Kim|Sơn Hạ Hỏa|Bình Địa Mộc|Bích Thượng Thổ|Kim Bạch Kim|Phú Đăng Hỏa|Thiên Hà Thủy|Đại Trạch Thổ|Thoa Xuyến Kim|Tang Đố Mộc|Đại Khê Thủy|Sa Trung Thổ|Thiên Thượng Hỏa|Thạch Lựu Mộc|Đại Hải Thủy'.split('|');
const trang=d=>{const p=(d-1)/29.53,k=p>.5?1-p:p,c=Math.cos(2*PI*k),R=46;return`<svg class="trang" viewBox="-50 -50 100 100" aria-hidden="true"><circle class="toi0" r="${R}"/><path class="sang" transform="scale(${p>.5?-1:1},1)" d="M0-${R}A${R} ${R} 0 0 1 0 ${R}A${Math.abs(c*R).toFixed(1)} ${R} 0 0 ${c>0?0:1} 0-${R}z"/></svg>`};
/* Lịch vạn niên: phần tính. Dùng toLunar, dn... của lich.js và ngay(), canNg, chiNg... của app.js khi chạy.
   Mỗi quy tắc dưới đây có ít nhất hai nguồn khớp nhau (lịch Việt trên mạng, bài chú giải của Phan Kế Bính, thư viện lunar_python).
   Sao và hoàng đạo theo tháng âm lịch; trực, Thiên xá theo tiết khí. Điểm cộng trừ là do app tự đặt, không phải sách cổ. */
const VIEC = {
  cuoi: ['Cưới hỏi', 'cưới hỏi'], kt: ['Khai trương', 'khai trương'], ky: ['Ký kết, giao dịch', 'ký kết'], dt: ['Động thổ, sửa nhà', 'động thổ'], nt: ['Nhập trạch, chuyển nhà', 'chuyển nhà'],
  xh: ['Xuất hành, đi xa', 'đi xa'], mua: ['Mua xe, mua sắm lớn', 'mua sắm lớn'], hoc: ['Nhập học, nhận việc', 'nhập học, nhận việc'], cung: ['Cúng lễ, cầu an', 'cúng lễ'], an: ['An táng, cải táng', 'an táng']
};
const VK = Object.keys(VIEC);

/* tên, 12 giá trị theo tháng âm 1 đến 12 (can hoặc chi của ngày), điểm, việc liên quan (* là mọi việc), lời giải */
const b3 = s => s + ' ' + s + ' ' + s, b2 = s => s + ' ' + s, mua4 = L => L.flatMap(x => [x, x, x]).join(' ');
const SAO_TOT = [
  ['Thiên đức', 'Đinh Thân Nhâm Tân Hợi Giáp Quý Dần Bính Ất Tỵ Canh', 2, '*', 'Phúc đức của trời, hợp mọi việc'],
  ['Thiên đức hợp', 'Nhâm Tỵ Đinh Bính Dần Kỷ Mậu Hợi Tân Canh Thân Ất', 2, '*', 'Đi cùng Thiên đức, hợp mọi việc'],
  ['Nguyệt đức', b3('Bính Giáp Nhâm Canh'), 2, '*', 'Phúc đức của tháng, hợp mọi việc'],
  ['Nguyệt đức hợp', b3('Tân Kỷ Đinh Ất'), 2, '*', 'Hợp mọi việc, trừ kiện tụng'],
  ['Nguyệt ân', 'Bính Đinh Canh Kỷ Mậu Tân Nhâm Quý Canh Ất Giáp Tân', 1, '*', 'Hợp mọi việc'],
  ['Thiên quý', mua4(['Giáp,Ất', 'Bính,Đinh', 'Canh,Tân', 'Nhâm,Quý']), 1, '*', 'Hợp mọi việc'],
  ['Tam hợp', 'Ngọ,Tuất Mùi,Hợi Thân,Tý Dậu,Sửu Tuất,Dần Hợi,Mão Tý,Thìn Sửu,Tỵ Dần,Ngọ Mão,Mùi Thìn,Thân Tỵ,Dậu', 1, '*', 'Ngày và tháng hợp nhau'],
  ['Lục hợp', 'Hợi Tuất Dậu Thân Mùi Ngọ Tỵ Thìn Mão Dần Sửu Tý', 1, '*', 'Ngày và tháng hợp nhau thành cặp'],
  ['Sinh khí', 'Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi', 1, '*', 'Hợp làm nhà, sửa nhà, trồng cây'],
  ['Hoàng ân', 'Tuất Sửu Dần Tỵ Dậu Mão Tý Ngọ Hợi Thìn Thân Mùi', 1, '*', 'Hợp mọi việc'],
  ['Đại hồng sa', mua4(['Tý,Sửu', 'Thìn,Tỵ', 'Ngọ,Mùi', 'Thân,Tuất']), 1, '*', 'Hợp mọi việc'],
  ['Thiên hỷ', 'Tuất Hợi Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu', 2, 'cuoi', 'Sao vui, hợp nhất là cưới hỏi'],
  ['Ích hậu', 'Tý Ngọ Sửu Mùi Dần Thân Mão Dậu Thìn Tuất Tỵ Hợi', 1, 'cuoi', 'Hợp cưới hỏi'],
  ['Phổ hộ', 'Thân Dần Dậu Mão Tuất Thìn Hợi Tỵ Tý Ngọ Sửu Mùi', 1, 'cuoi xh cung', 'Hợp làm phúc, cưới hỏi, đi xa'],
  ['Mẫu thương', mua4(['Hợi,Tý', 'Dần,Mão', 'Thìn,Sửu', 'Thân,Dậu']), 1, 'kt mua ky', 'Hợp cầu tài, khai trương'],
  ['Lộc khố', 'Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão', 1, 'kt mua ky', 'Hợp khai trương, giao dịch'],
  ['Ngũ phú', b3('Hợi Dần Tỵ Thân'), 1, 'kt mua ky', 'Hợp cầu tài, mua bán'],
  ['Dịch mã', b3('Thân Tỵ Dần Hợi'), 1, 'xh nt', 'Hợp đi xa, dời chỗ'],
  ['Thiên mã', b2('Ngọ Thân Tuất Tý Dần Thìn'), 1, 'xh', 'Hợp đi xa, cầu tài'],
  ['Phúc sinh', 'Dậu Mão Tuất Thìn Hợi Tỵ Tý Ngọ Sửu Mùi Dần Thân', 1, 'cung', 'Hợp cầu phúc'],
  ['Thánh tâm', 'Hợi Tỵ Tý Ngọ Sửu Mùi Dần Thân Mão Dậu Thìn Tuất', 1, 'cung', 'Hợp cúng lễ, cầu phúc'],
  ['Giải thần', 'Thân Thân Tuất Tuất Tý Tý Dần Dần Thìn Thìn Ngọ Ngọ', 1, 'cung', 'Hợp cúng giải, hòa giải']
].map(r => [r[0], r[1].split(' '), r[2], r[3], r[4]]);
const SAO_XAU = [
  ['Sát chủ', 'Tý Tỵ Mùi Mão Thân Tuất Sửu Hợi Ngọ Dậu Dần Thìn', 4, '*', 'Kiêng mọi việc lớn'],
  ['Thụ tử', 'Tuất Thìn Hợi Tỵ Tý Ngọ Sửu Mùi Dần Thân Mão Dậu', 4, '*', 'Kiêng mọi việc lớn'],
  ['Thiên cương', 'Tỵ Tý Mùi Dần Dậu Thìn Hợi Ngọ Sửu Thân Mão Tuất', 2, '*', 'Xấu cho mọi việc'],
  ['Đại hao', 'Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão Thìn Tỵ', 1, 'kt ky mua', 'Dễ hao tốn, kiêng việc tiền bạc'],
  ['Tiểu hao', 'Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão Thìn', 1, 'kt ky mua', 'Hao nhỏ, kiêng việc tiền bạc'],
  ['Cô thần', 'Tuất Hợi Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu', 2, 'cuoi', 'Kiêng cưới hỏi'],
  ['Quả tú', 'Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi Tý Sửu Dần Mão', 2, 'cuoi', 'Kiêng cưới hỏi'],
  ['Vãng vong', 'Dần Tỵ Thân Hợi Mão Ngọ Dậu Tý Thìn Mùi Tuất Sửu', 2, 'xh cuoi dt nt', 'Kiêng đi xa, cưới hỏi, động thổ'],
  ['Thiên hỏa', b3('Tý Mão Ngọ Dậu'), 2, 'dt nt', 'Kiêng làm nhà, lợp mái'],
  ['Địa hỏa', 'Tuất Dậu Thân Mùi Ngọ Tỵ Thìn Mão Dần Sửu Tý Hợi', 1, 'dt', 'Kiêng làm nhà'],
  ['Hỏa tai', 'Sửu Mùi Dần Thân Mão Dậu Thìn Tuất Tỵ Hợi Tý Ngọ', 2, 'dt nt', 'Kiêng làm nhà, làm bếp'],
  ['Băng tiêu ngọa giải', 'Tỵ Tý Sửu Thân Mão Tuất Hợi Ngọ Mùi Dần Dậu Thìn', 2, 'dt nt', 'Kiêng làm nhà'],
  ['Thổ cấm', mua4(['Hợi', 'Dần', 'Tỵ', 'Thân']), 2, 'dt an', 'Kiêng động thổ, an táng'],
  ['Trùng tang', 'Giáp Ất Mậu Bính Đinh Kỷ Canh Tân Kỷ Nhâm Quý Mậu', 3, 'an cuoi', 'Kiêng an táng, cưới hỏi'],
  ['Trùng phục', 'Canh Tân Kỷ Nhâm Quý Mậu Giáp Ất Kỷ Bính Đinh Mậu', 2, 'an cuoi', 'Kiêng an táng, cưới hỏi']
].map(r => [r[0], r[1].split(' '), r[2], r[3], r[4]]);
const THIEN_AN = [0, 1, 2, 3, 4, 15, 16, 17, 18, 19, 45, 46, 47, 48, 49];   // vị trí trong 60 hoa giáp, 0 là Giáp Tý

/* trực: điểm chung, việc hợp, việc kiêng, câu nên, câu kiêng */
const TRUC_V = [
  [1, 'xh hoc cung', 'dt an', 'gặp gỡ, nhận việc, đi xa', 'đào đất, an táng'],
  [0, 'cung', 'cuoi kt ky', 'dọn dẹp, cúng lễ', 'cưới hỏi, khai trương, ký kết'],
  [1, 'cung mua', 'dt an', 'nhập kho, cúng lễ, mua sắm', 'động thổ, an táng'],
  [1, '', '', 'san nền, sửa đường, việc nhẹ đều đặn', 'tranh cãi, kiện tụng'],
  [1, 'cuoi nt ky', 'xh', 'cưới hỏi, nhập trạch, ký kết dài hạn', 'đi xa, kiện tụng'],
  [0, 'dt', 'xh nt', 'sửa sang, gieo trồng', 'đi xa, chuyển nhà'],
  [-4, '', 'cuoi kt ky dt nt xh mua hoc an', 'tháo dỡ đồ cũ', 'mọi việc lớn'],
  [-2, 'cung', 'xh dt', 'cúng lễ, cầu an', 'đi sông nước, leo cao, việc lớn'],
  [2, 'cuoi kt ky nt dt hoc', '', 'cưới hỏi, khai trương, ký kết, nhập học', 'kiện tụng, tranh chấp'],
  [0, 'mua', 'an xh nt', 'thu tiền, nhập kho, mua bán', 'an táng, đi xa, chuyển nhà'],
  [2, 'kt hoc cuoi xh dt', 'an', 'khai trương, nhập học, cưới hỏi', 'an táng'],
  [-2, '', 'kt cuoi xh', 'đắp vá, lấp hố', 'khai trương, cưới hỏi, đi xa']
];
/* 28 tú, bắt đầu từ Giác: tên, tên đủ, loại (1 tốt, 0 bình, -1 xấu), việc hợp, việc kiêng */
const TU28 = [
  ['Giác', 'Giác Mộc Giao, cá sấu', 0, 'cuoi dt hoc', 'an'], ['Cang', 'Cang Kim Long, rồng', -1, '', 'cuoi dt an'], ['Đê', 'Đê Thổ Lạc, lạc đà', -1, '', 'cuoi dt an xh'], ['Phòng', 'Phòng Nhật Thố, thỏ', 1, 'cuoi dt', ''],
  ['Tâm', 'Tâm Nguyệt Hồ, cáo', -1, '', 'cuoi dt an'], ['Vĩ', 'Vĩ Hỏa Hổ, hổ', 1, 'cuoi an dt', ''], ['Cơ', 'Cơ Thủy Báo, báo', 1, 'an dt', ''], ['Đẩu', 'Đẩu Mộc Giải, cua', 1, 'dt an', ''],
  ['Ngưu', 'Ngưu Kim Ngưu, trâu', -1, '', 'cuoi dt xh'], ['Nữ', 'Nữ Thổ Bức, dơi', -1, '', 'dt an'], ['Hư', 'Hư Nhật Thử, chuột', -1, '', 'cuoi dt kt'], ['Nguy', 'Nguy Nguyệt Yến, chim én', 0, 'an', 'dt'],
  ['Thất', 'Thất Hỏa Trư, lợn', 1, 'cuoi dt an', ''], ['Bích', 'Bích Thủy Du, rái cá', 1, 'cuoi dt', ''], ['Khuê', 'Khuê Mộc Lang, sói', 0, 'hoc dt', 'an kt'], ['Lâu', 'Lâu Kim Cẩu, chó', 1, 'cuoi dt', ''],
  ['Vị', 'Vị Thổ Trĩ, chim trĩ', 1, 'cuoi dt an', ''], ['Mão', 'Mão Nhật Kê, gà', -1, 'dt', 'an cuoi xh'], ['Tất', 'Tất Nguyệt Ô, quạ', 1, 'cuoi an dt', ''], ['Chủy', 'Chủy Hỏa Hầu, khỉ', -1, '', 'an'],
  ['Sâm', 'Sâm Thủy Viên, vượn', 0, 'dt hoc', 'cuoi an'], ['Tỉnh', 'Tỉnh Mộc Hãn, dê rừng', 0, 'dt hoc', 'an'], ['Quỷ', 'Quỷ Kim Dương, dê', -1, 'an', 'cuoi dt'], ['Liễu', 'Liễu Thổ Chương, hoẵng', -1, '', 'an dt'],
  ['Tinh', 'Tinh Nhật Mã, ngựa', 0, 'dt', 'cuoi an'], ['Trương', 'Trương Nguyệt Lộc, hươu', 1, 'cuoi dt an', ''], ['Dực', 'Dực Hỏa Xà, rắn', -1, '', 'cuoi dt an'], ['Chẩn', 'Chẩn Thủy Dẫn, giun', 1, 'cuoi dt an', '']
];
const LOAI_TU = { 1: 'sao tốt', 0: 'sao bình', '-1': 'sao xấu' };
const LY_KY = { 'Tam nương': 'mùng 3, 7, 13, 18, 22, 27 âm lịch', 'Nguyệt kỵ': 'mùng 5, 14, 23 âm lịch', 'Dương công kỵ nhật': 'một trong 13 ngày kiêng của năm', 'Nguyệt tận': 'ngày cuối tháng âm', 'Tứ ly': 'ngày trước Xuân phân, Hạ chí, Thu phân, Đông chí', 'Tứ tuyệt': 'ngày trước Lập xuân, Lập hạ, Lập thu, Lập đông' };

const co = (s, v) => s === '*' || s.split(' ').includes(v);
const gz = d => mod(jdn(d) + 49, 60);   // 0 là Giáp Tý
const tietMoi = d => { const a = Math.floor(kinhNg(cong(d, -1)) / 15), b = Math.floor(kinhNg(d) / 15); return a === b ? '' : TIET[b]; };
const VN_NHO = new Map();
function ngayDu(d) {   // ngay() cộng thêm sao, tú, tiết đầu kỳ
  if (VN_NHO.has(d)) return VN_NHO.get(d);
  const x = { ...ngay(d), d }, i = x.l.m - 1, ten = [CAN[canNg(d)], CHI[x.c]], g = gz(d), trung = r => r[1][i].split(',').some(v => ten.includes(v));
  x.g = g; x.tr = TRUC.indexOf(x.truc); x.tiet1 = tietMoi(d); x.mai = tietMoi(cong(d, 1));
  x.ky = [...x.ky];
  if (['Xuân phân', 'Hạ chí', 'Thu phân', 'Đông chí'].includes(x.mai)) x.ky.push('Tứ ly');
  if (['Lập xuân', 'Lập hạ', 'Lập thu', 'Lập đông'].includes(x.mai)) x.ky.push('Tứ tuyệt');
  x.tot = SAO_TOT.filter(trung).map(r => [r[0], r[2], r[3], r[4]]);
  if (THIEN_AN.includes(g)) x.tot.push(['Thiên ân', 1, '*', 'Hợp mọi việc']);
  if (g === [14, 30, 44, 0][Math.floor(mod(kinhNg(d) - 315, 360) / 90)]) x.tot.unshift(['Thiên xá', 3, '*', 'Ngày trời tha lỗi, mỗi năm chỉ vài ngày']);
  x.xau = SAO_XAU.filter(trung).map(r => [r[0], r[2], r[3], r[4]]);
  x.tu = mod(jdn(d) + 11, 28);
  if (VN_NHO.size > 2500) VN_NHO.clear();
  VN_NHO.set(d, x); return x;
}
/* Xét một ngày cho một việc ('' là xét chung). ai: [{ten, c}] người cần tránh xung tuổi.
   Trả về muc 3 rất tốt, 2 tốt, 1 thường, 0 nên tránh; diem để xếp hạng; ly: [điểm, tên, lời]; chan: lý do buộc phải xếp vào nên tránh */
const MUC = ['Nên tránh', 'Bình thường', 'Tốt', 'Rất tốt'], MUC_L = ['no', '', 'ok', 'ok'];
function xetNgay(d, v = '', ai = []) {
  const x = ngayDu(d), ly = [], chan = [], them = (p, t, s) => ly.push([p, t, s]), T1 = TRUC_V[x.tr], U1 = TU28[x.tu], ten = v ? VIEC[v][1] : '';
  them(x.hd ? 2 : -1, x.hd ? 'Hoàng đạo ' + x.sao : 'Hắc đạo ' + x.sao, x.hd ? 'Thuộc 6 sao ngày tốt' : 'Thuộc 6 sao ngày xấu');
  const tk = v && co(T1[2], v), th = v && co(T1[1], v);
  them(tk ? Math.min(-3, T1[0]) : th ? Math.max(2, T1[0]) : v === 'cung' ? Math.max(-1, T1[0]) : T1[0], 'Trực ' + x.truc, tk ? 'Kiêng ' + ten : 'Hợp ' + T1[3] + (T1[4] ? '; kiêng ' + T1[4] : ''));
  if (tk) chan.push('trực ' + x.truc);
  x.tot.forEach(s => { if (s[2] === '*') them(s[1], s[0], s[3]); else if (v && co(s[2], v)) them(s[1] + 1, s[0], s[3]); });
  x.xau.forEach(s => { if (s[2] === '*') { them(-s[1], s[0], s[3]); if (s[1] > 3 && v !== 'cung') chan.push(s[0]); } else if (v && co(s[2], v)) them(-s[1] - 1, s[0], s[3]); });
  const uk = v && co(U1[4], v), uh = v && co(U1[3], v);
  them(uk ? -2 : uh ? Math.max(1, U1[2] + 1) : U1[2], 'Sao ' + U1[0], uk ? 'Kiêng ' + ten : uh ? 'Hợp ' + ten : 'Nhị thập bát tú, ' + LOAI_TU[U1[2]]);
  x.ky.forEach(k => { const nhe = k === 'Nguyệt tận' || v === 'cung'; them(nhe ? -1 : -3, k, 'Ngày kiêng dân gian: ' + LY_KY[k]); if (v && !nhe) chan.push(k); });
  ai.filter(a => mod(x.c + 6, 12) === a.c).forEach(a => { them(-5, 'Xung tuổi ' + a.ten, 'Ngày ' + CHI[x.c] + ' xung tuổi ' + CHI[a.c]); chan.push('xung tuổi ' + a.ten); });
  const diem = ly.reduce((a, b) => a + b[0], 0), vuong = !v && x.ky.some(k => k !== 'Nguyệt tận');   // xét chung mà vướng ngày kiêng thì không gọi là ngày tốt
  return { x, ly: ly.filter(l => l[0]).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])), chan, diem, muc: chan.length || diem <= -3 ? 0 : diem >= 3 && vuong ? 1 : diem >= 7 ? 3 : diem >= 3 ? 2 : 1 };
}

/* ---- Giờ, hướng ---- */
const LTP = [['Đại an', 1, 'yên ổn, đi đường thuận'], ['Tốc hỷ', 1, 'tin vui đến sớm'], ['Lưu niên', 0, 'việc chậm, nên hoãn'], ['Xích khẩu', 0, 'dễ cãi vã, giữ lời'], ['Tiểu cát', 1, 'gặp may nhỏ, buôn bán có lời'], ['Tuyệt lộ', 0, 'dễ trắc trở']];
function gioNgay(d) {
  const x = ngayDu(d), g0 = mod((x.c - 2) * 2, 12);
  return CHI.map((c, i) => { const s = mod(i - g0, 12); return { i, c, can: CAN[(canNg(d) % 5 * 2 + i) % 10], sao: SAO[s], tot: TOT.includes(s), lt: LTP[mod(x.l.d + x.l.m + i - 2, 6)], gio: mod(i * 2 - 1, 24) + 'h đến ' + (i * 2 + 1) + 'h', xung: CHI[(i + 6) % 12] }; });
}
const HUONG8 = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
const HY = [1, 7, 5, 4, 3], TAI = [3, 3, 2, 2, 0, 4, 5, 5, 6, 7];
function huongNgay(d) {   // số là vị trí trong HUONG8; hac null: ở trên trời, không phải tránh hướng nào
  const c = canNg(d), k = mod(gz(d) - 45, 60); let n = k, hac = null;
  for (const [h, dai] of [[1, 6], [2, 5], [3, 6], [4, 5], [5, 6], [6, 5], [7, 6], [0, 5]]) { if (n < dai) { hac = h; break } n -= dai; }
  return { hy: HY[c % 5], tai: TAI[c], hac };
}

/* ---- Ngày lễ ----
   id, tên đủ, chữ ngắn trong ô lịch, nhóm, ngày. Nhóm: n nghỉ hưởng lương, p lễ phổ biến, k ngày kỷ niệm (không tự nhắc).
   Ngày: 'MM-DD' dương lịch; 'a:ngày-tháng' âm lịch; 'giao'; 't:tiết khí'; 'c:tháng-n' chủ nhật thứ n của tháng. Số cuối: có từ năm nào */
const LE = [
  ['tdl', 'Tết Dương lịch', 'Tết Dương', 'n', '01-01'], ['tet', 'Tết Nguyên đán', 'Mùng 1 Tết', 'n', 'a:1-1'], ['gto', 'Giỗ Tổ Hùng Vương', 'Giỗ Tổ', 'n', 'a:10-3'], ['304', 'Ngày Giải phóng miền Nam', 'Lễ 30/4', 'n', '04-30'], ['15', 'Quốc tế Lao động', 'Lễ 1/5', 'n', '05-01'],
  ['277', 'Tổ quốc tri ân, Thương binh Liệt sĩ', 'Tri ân', 'n', '07-27', 2027], ['29', 'Quốc khánh', 'Quốc khánh', 'n', '09-02'], ['vh', 'Ngày Văn hóa Việt Nam', 'Văn hóa', 'n', '11-24', 2026],
  ['ot', 'Ông Công ông Táo', 'Ông Táo', 'p', 'a:23-12'], ['gt', 'Giao thừa', 'Giao thừa', 'p', 'giao'], ['nt', 'Rằm tháng Giêng', 'Rằm Giêng', 'p', 'a:15-1'], ['val', 'Lễ tình nhân', 'Tình nhân', 'p', '02-14'], ['83', 'Quốc tế Phụ nữ', 'Phụ nữ 8/3', 'p', '03-08'],
  ['ht', 'Tết Hàn thực', 'Hàn thực', 'p', 'a:3-3'], ['tm', 'Thanh minh', 'Thanh minh', 'p', 't:Thanh minh'], ['me', 'Ngày của Mẹ', 'Của Mẹ', 'p', 'c:5-2'], ['pd', 'Lễ Phật đản', 'Phật đản', 'p', 'a:15-4'], ['16', 'Quốc tế Thiếu nhi', 'Thiếu nhi', 'p', '06-01'],
  ['cha', 'Ngày của Cha', 'Của Cha', 'p', 'c:6-3'], ['dn', 'Tết Đoan ngọ', 'Đoan ngọ', 'p', 'a:5-5'], ['gd', 'Ngày Gia đình Việt Nam', 'Gia đình', 'p', '06-28'], ['vl', 'Lễ Vu Lan', 'Vu Lan', 'p', 'a:15-7'], ['tt', 'Tết Trung thu', 'Trung thu', 'p', 'a:15-8'],
  ['2010', 'Phụ nữ Việt Nam', 'Phụ nữ 20/10', 'p', '10-20'], ['2011', 'Nhà giáo Việt Nam', 'Nhà giáo', 'p', '11-20'], ['noel', 'Giáng sinh', 'Giáng sinh', 'p', '12-25'],
  ['32', 'Thành lập Đảng', '', 'k', '02-03'], ['272', 'Thầy thuốc Việt Nam', 'Thầy thuốc', 'k', '02-27'], ['263', 'Thành lập Đoàn', '', 'k', '03-26'], ['75', 'Chiến thắng Điện Biên Phủ', '', 'k', '05-07'], ['195', 'Sinh nhật Bác Hồ', '', 'k', '05-19'], ['216', 'Báo chí Việt Nam', '', 'k', '06-21'],
  ['198', 'Cách mạng tháng Tám', '', 'k', '08-19'], ['1010', 'Giải phóng Thủ đô', '', 'k', '10-10'], ['1310', 'Doanh nhân Việt Nam', '', 'k', '10-13'], ['2212', 'Quân đội Nhân dân', 'Quân đội', 'k', '12-22']
];
const LE_NHOM = { n: 'Ngày nghỉ hưởng lương', p: 'Lễ phổ biến', k: 'Ngày kỷ niệm' };
/* Kỳ nghỉ đã công bố (Bộ Nội vụ, Bộ luật Lao động sửa đổi). Mỗi năm thêm một nhóm; năm chưa có thì chỉ tính đúng ngày lễ */
const NGHI = [['2027-01-01', '2027-01-03', 'tdl'], ['2027-02-04', '2027-02-10', 'tet'], ['2027-04-16', '2027-04-18', 'gto'], ['2027-04-30', '2027-05-03', '304'], ['2027-07-27', '2027-07-27', '277'], ['2027-09-02', '2027-09-05', '29'], ['2027-11-24', '2027-11-24', 'vh']];
const kyNghi = d => NGHI.find(([a, b]) => d >= a && d <= b), coLichNghi = y => NGHI.some(k => k[0].startsWith(y + '-'));
function leNgay(d) {
  const x = ngayDu(d), [y, m, n] = pt(d), l = x.l, am = l.leap ? '' : 'a:' + l.d + '-' + l.m, giao = l.d > 28 && l.m === 12 && toLunar(cong(d, 1)).d === 1, cn = thu(d) === THU[0] ? 'c:' + m + '-' + Math.ceil(n / 7) : '', K = [d.slice(5), am, giao && 'giao', x.tiet1 && 't:' + x.tiet1, cn];
  return LE.filter(r => K.includes(r[4]) && y >= (r[5] || 0));
}
const nghiLe = d => coLichNghi(pt(d)[0]) ? !!kyNghi(d) : leNgay(d).some(r => r[3] === 'n') || (l => !l.leap && l.m === 1 && (l.d === 2 || l.d === 3))(ngayDu(d).l);
/* D.hs.le: danh sách id lễ được nhắc, 'tat' hoặc chưa có là không nhắc gì */
const leNhac = () => { const v = A0.le() || 'tat'; return v === 'tat' ? [] : v ? v.split(',') : LE.filter(r => r[3] !== 'k').map(r => r[0]); };
function mocLe(a, b, ds = leNhac()) {   // các lễ được nhắc từ ngày a tới b, kèm ngày bắt đầu kỳ nghỉ nếu kỳ nghỉ đến trước ngày lễ
  const R = [];
  for (let d = a; d <= b; d = cong(d, 1)) {
    leNgay(d).forEach(r => { if (!ds.includes(r[0])) return; const k = NGHI.find(k => k[0] === d && k[1] > d && k[2] === r[0]); R.push({ d, id: r[0], ten: r[1], s: k ? 'Nghỉ tới ' + dmy(k[1]).slice(0, 5) : r[3] === 'n' ? 'Ngày nghỉ lễ' : 'Ngày lễ' }); });
    const k = NGHI.find(k => k[0] === d && ds.includes(k[2])); if (k && !leNgay(d).some(r => r[0] === k[2])) R.push({ d, id: k[2] + '-nghi', ten: 'Bắt đầu nghỉ ' + LE.find(r => r[0] === k[2])[1], s: 'Nghỉ tới ' + dmy(k[1]).slice(0, 5) });
  }
  return R;
}
const ramMung = l => l.d === 1 ? 'Mùng một' : l.d === 15 ? 'Rằm' : '';

/* ---- Âm sang dương, có tháng nhuận ---- */
function thangNhuan(y) {   // 0 nếu năm âm y không nhuận
  for (let d = fromLunar(1, 1, y), i = 0; i < 14; i++) { const l = toLunar(d); if (l.y !== y) break; if (l.leap) return l.m; d = cong(d, toLunar(cong(d, 29)).d === 1 ? 29 : 30); } return 0;
}
function amSangDuong(n, m, y, nhuan) {   // { d, dai } ; d rỗng nếu tháng đó không có ngày n
  let a = fromLunar(1, m, y); const dai0 = s => toLunar(cong(s, 29)).d === 1 ? 29 : 30;
  if (nhuan) { if (thangNhuan(y) !== m) return { d: '', dai: 0 }; a = cong(a, dai0(a)); }
  const dai = dai0(a); return { d: n > dai ? '' : cong(a, n - 1), dai };
}

/* ---- Tuổi theo năm: kim lâu, hoang ốc, tam tai ---- */
const HOANG_OC = ['Hoang ốc', 'Nhất cát', 'Nhì nghi', 'Tam địa sát', 'Tứ tấn tài', 'Ngũ thọ tử'];
function hanTuoi(sinhAm, nam) {   // sinhAm: năm sinh âm lịch
  const t = nam - sinhAm + 1, k = t % 9, h = (Math.floor(t / 10) + t % 10) % 6, c = chiN(sinhAm), dau = { 0: 2, 1: 11, 2: 8, 3: 5 }[c % 4];
  return { t, kl: { 1: 'thân', 3: 'thê', 6: 'tử', 8: 'lục súc' }[k] || '', ho: [0, 3, 5].includes(h) ? HOANG_OC[h] : '', tt: mod(chiN(nam) - dau, 12) < 3 };
}

const VL_A = '1900-02-01', VL_B = '2099-11-01', vlKep = d => d < VL_A ? VL_A : d > VL_B ? VL_B : d;
const vlChuong = h => { const b = leNhac().includes(h[0]); return `<button class="ib vl-ch${b ? ' on' : ''}" data-vl="nhacle:${h[0]}" aria-pressed="${b}" aria-label="Nhắc ${h[1]} hằng năm">${vlBt(b)}</button>`; };
const vlBt = b => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4"${b ? ' fill="currentColor"' : ''}/>${b ? '' : '<path d="M4 4l16 16"/>'}</svg>`;
Object.assign(S, { vlM: 'ngay', vlV: 'cuoi', vlH: 90, vlN: null, vlCT: false, vlDu: 8, vlG: -1, vlD: '', vlL: null });
function vlNguoi() {   // các thành viên có ngày sinh; người đang dùng máy này đứng đầu, mang id "toi"
  const t = A0.toi(), L = A0.nguoi().filter(p => p.sinh >= VL_A && p.sinh <= VL_B);
  return L.map(p => { const y = toLunar(p.sinh).y; return { id: t && t.id === p.id ? 'toi' : p.id, ten: p.ten, sinh: p.sinh, y, c: chiN(y) }; }).sort((a, b) => (b.id === 'toi') - (a.id === 'toi'));
}
const vlToi = () => vlNguoi().filter(p => p.id === 'toi').map(p => ({ ...p, ten: 'bạn' }));
const vlChon = () => { const L = vlNguoi(), c = S.vlN || ['toi']; return L.filter(p => c.includes(p.id)).map(p => p.id === 'toi' ? { ...p, ten: 'bạn' } : p); };
const vlTag = m => `<span class="tag ${MUC_L[m]}">${MUC[m]}</span>`;
const vlAm = l => `${l.d} tháng ${l.m}${l.leap ? ' nhuận' : ''}`;
const vlLy = L => L.map(([p, t, s]) => `<div class="row vl-ly"><span class="vl-p ${p > 0 ? 'ok' : 'no'}">${p > 0 ? '+' + p : '−' + -p}</span><span class="op"><span class="t">${esc(t)}</span><span class="s">${esc(s)}</span></span></div>`).join('');

const VLM = {
  ngay() {
    const d = S.vn, toi = vlToi(), r = xetNgay(d, '', toi), x = r.x, p = pt(d), le = leNgay(d).map(r => r[1]), cn = thu(d) === THU[0] || nghiLe(d), G = gioNgay(d), h = huongNgay(d), nay = d === T();
    const gNay = nay ? Math.floor(((new Date()).getHours() + 1) / 2) % 12 : -1, g = G[S.vlG >= 0 ? S.vlG : nay ? gNay : G.findIndex(o => o.tot)];
    const V = VK.map(v => [v, xetNgay(d, v, toi).muc]), nhom = (ten, f, l) => { const L = V.filter(o => f(o[1])); return L.length ? `<div class="vl-nh"><b class="${l}">${ten}</b><div class="chips">${L.map(([v]) => `<button data-vl="ly:${v}">${VIEC[v][0]}</button>`).join('')}</div></div>` : ''; };
    const cong2 = r.ly.filter(l => l[0] > 0).slice(0, 4).map(l => l[1]), tru = r.ly.filter(l => l[0] < 0).slice(0, 4).map(l => l[1]);
    const A = A0.moc(d, d), xung = mod(x.c + 6, 12), N = vlNguoi(), ai = c => N.filter(q => q.c === c).map(q => esc(q.id === 'toi' ? 'bạn' : q.ten)), hop1 = [(x.c + 4) % 12, (x.c + 8) % 12, mod(1 - x.c, 12)], nx = ai(xung), nh = hop1.flatMap(ai);
    return `<div class="doi vl-doi"><div>
<section class="vl-to" id="vlTo"><div class="vl-dau"><button data-vl="ngay:-1" aria-label="Ngày trước">${ic('left')}</button><button class="vl-th" data-vl="m:thang">Tháng ${p[1]}, ${p[0]}</button><button data-vl="ngay:1" aria-label="Ngày sau">${ic('right')}</button></div>
<div class="vl-so${cn ? ' cn' : ''}"><span>${thu(d)}${nay ? ', hôm nay' : ''}</span><b>${p[2]}</b>${le.length || nghiLe(d) ? `<em>${[...le, ...(nghiLe(d) ? ['Nghỉ lễ'] : [])].join(' · ')}</em>` : ''}</div>
<div class="vl-am">${trang(x.l.d)}<span><b>${vlAm(x.l)} âm lịch</b><span>${[ramMung(x.l), 'năm ' + x.na].filter(Boolean).join(', ')}</span></span></div>
<div class="vl-cc"><span>Ngày<b>${x.cc}</b></span><span>Tháng<b>${x.th}</b></span><span>Tiết khí<b>${x.tiet}</b></span></div></section>
<div class="hai vl-nut">${nay ? '<button class="btn" data-vl="m:thang">Xem cả tháng</button>' : '<button class="btn" data-vl="d:' + T() + '">Về hôm nay</button>'}<button class="btn" data-vl="m:chon">Tìm ngày tốt</button></div>
<section class="card pad vl-kl"><div class="vl-muc"><b>${r.muc === 0 ? 'Ngày nên tránh việc lớn' : r.muc === 1 ? 'Ngày bình thường' : r.muc === 2 ? 'Ngày tốt' : 'Ngày rất tốt'}</b></div>
<p><i class="ok">Thuận</i>${cong2.join(', ') || 'không có gì nổi bật'}</p><p><i class="no">Vướng</i>${tru.map(esc).join(', ') || 'không vướng gì'}</p>
${nhom('Hợp', m => m > 1, 'ok')}${nhom('Làm được, không nổi bật', m => m === 1, '')}${nhom('Nên tránh', m => m === 0, 'no')}<p class="s vl-nhac">Chạm vào từng việc để xem lý do.</p></section></div>
<div><h2>Giờ trong ngày</h2><section class="card pad"><div class="vl-gio">${G.map(o => `<button data-vl="gio:${o.i}" class="${o.tot ? 'tot' : ''}${o.i === g.i ? ' on' : ''}${o.i === gNay ? ' nay' : ''}" aria-pressed="${o.i === g.i}" aria-label="Giờ ${o.c}, ${o.gio}, ${o.tot ? 'hoàng đạo' : 'hắc đạo'}"><b>${o.c}</b>${mod(o.i * 2 - 1, 24)}–${o.i * 2 + 1}h</button>`).join('')}</div>
<div class="vl-g1" aria-live="polite"><b>Giờ ${g.can} ${g.c}, ${g.gio}${g.i === gNay ? ' (lúc này)' : ''}</b><span>${g.tot ? 'Hoàng đạo' : 'Hắc đạo'} ${g.sao}. Xung tuổi ${g.xung}.</span><span>Xuất hành: ${g.lt[0]}, ${g.lt[2]}.</span></div><p class="s vl-nhac">Ô xanh là giờ hoàng đạo. Chạm một ô để xem chi tiết.</p></section>
<h2>Hướng và tuổi</h2><section class="card pad vl-hg">${vlKim(h)}<div><p><b>Hỷ thần: ${HUONG8[h.hy]}</b><span class="s">Hướng cầu niềm vui</span></p><p><b>Tài thần: ${HUONG8[h.tai]}</b><span class="s">Hướng cầu tài lộc</span></p><p><b>Hạc thần: ${h.hac === null ? 'không có' : HUONG8[h.hac]}</b><span class="s">${h.hac === null ? 'Hôm nay không phải tránh hướng nào' : 'Hướng nên tránh' + ([h.hy, h.tai].includes(h.hac) ? ', trùng với hướng tốt ở trên' : '')}</span></p></div>
<dl><dt>Tuổi xung</dt><dd>${CHI[xung]}${nx.length ? `<span class="s"> gồm ${nx.join(', ')}</span>` : ''}</dd><dt>Tuổi hợp</dt><dd>${hop1.map(c => CHI[c]).join(', ')}${nh.length ? `<span class="s"> gồm ${nh.join(', ')}</span>` : ''}</dd></dl></section>
<h2>Của nhà trong ngày</h2>${A.length ? the(A.map(o => A0.dong(o)).join('')) : trong('Chưa có gì trong ngày này.')}<div class="hai vl-nut"><button class="btn" data-vl="them:viec">Thêm việc</button><button class="btn" data-vl="them:sk">Thêm sự kiện</button></div>
<div class="card pad vl-ct"><details><summary>Lý do đầy đủ (${r.ly.length})</summary>${vlLy(r.ly)}</details><details><summary>Thông số của ngày</summary><dl><dt>Nạp âm</dt><dd>${NA[Math.floor(x.g / 2)]}</dd><dt>Hoàng đạo</dt><dd>${x.hd ? 'Ngày hoàng đạo' : 'Ngày hắc đạo'} ${x.sao}</dd><dt>Trực</dt><dd>${x.truc}: hợp ${TRUC_V[x.tr][3]}; kiêng ${TRUC_V[x.tr][4]}</dd><dt>Sao trong 28 tú</dt><dd>${TU28[x.tu][1]}, ${LOAI_TU[TU28[x.tu][2]]}</dd><dt>Sao tốt</dt><dd>${x.tot.map(s => s[0]).join(', ') || 'Không có'}</dd><dt>Sao xấu</dt><dd>${x.xau.map(s => s[0]).join(', ') || 'Không có'}</dd></dl></details>${vlCach()}</div></div></div>`;
  },
  chon() {
    const v = S.vlV, N = vlNguoi(), c = vlChon(), id = c.map(p => p.id), t = T(), L = [];
    for (let i = 0; i <= S.vlH; i++) { const d = cong(t, i); if (d > VL_B) break; if (S.vlCT && ![0, 6].includes(THU.indexOf(thu(d)))) continue; const r = xetNgay(d, v, c); if (r.muc > 1) L.push([d, r]); }
    L.sort((a, b) => b[1].muc - a[1].muc || b[1].diem - a[1].diem || (a[0] < b[0] ? -1 : 1));
    const nam = [...new Set([toLunar(t).y, toLunar(cong(t, S.vlH)).y])], han = ['cuoi', 'dt'].includes(v) ? c.flatMap(p => nam.map(y => { const h = hanTuoi(p.y, y), q = [h.kl && 'kim lâu (' + h.kl + ')', v === 'dt' && h.ho && 'hoang ốc (' + h.ho.toLowerCase() + ')', h.tt && 'tam tai'].filter(Boolean); return [p, y, h.t, q]; })) : [];
    return `<div class="doi"><div><h2>Việc cần chọn ngày</h2><div class="chips vl-v">${VK.map(k => `<button data-vl="v:${k}" class="${k === v ? 'on' : ''}" aria-pressed="${k === v}">${VIEC[k][0]}</button>`).join('')}</div>
<label for="vlH">Trong khoảng</label><select id="vlH">${[[30, '30 ngày tới'], [90, '3 tháng tới'], [180, '6 tháng tới'], [365, '1 năm tới']].map(([a, b]) => `<option value="${a}"${a === S.vlH ? ' selected' : ''}>${b}</option>`).join('')}</select>
${N.length ? `<div class="lb">Tránh ngày xung tuổi của</div><div class="chips">${N.map(p => `<button data-vl="ng:${p.id}" class="${id.includes(p.id) ? 'on' : ''}" aria-pressed="${id.includes(p.id)}">${p.id === 'toi' ? 'Bạn' : esc(p.ten)} (${CHI[p.c]})</button>`).join('')}</div>` : '<p class="hint">Ghi ngày sinh ở trang từng thành viên để tránh xung tuổi.</p>'}
<label class="nsc"><input type="checkbox" id="vlCT"${S.vlCT ? ' checked' : ''}>Chỉ lấy thứ bảy và chủ nhật</label>
${han.length ? `<h2>Xét tuổi theo năm</h2>${the(han.map(([p, y, a, q]) => `<div class="row"><span class="op"><span class="t">${p.id === 'toi' ? 'Bạn' : esc(p.ten)}, năm ${CAN[canN(y)]} ${CHI[chiN(y)]} (${y})</span><span class="s">Tuổi mụ ${a}. ${q.length ? 'Phạm ' + q.join(', ') + '.' : 'Không phạm.'}</span></span><span class="tag ${q.length ? 'no' : 'ok'}">${q.length ? 'Vướng' : 'Được'}</span></div>`).join(''))}<p class="hint">${v === 'dt' ? 'Dân gian xét kim lâu, hoang ốc, tam tai của người đứng ra làm nhà.' : 'Dân gian thường xét kim lâu theo tuổi cô dâu.'}</p>` : ''}</div>
<div><h2>${L.length ? L.length + ' ngày hợp để ' + VIEC[v][1] : 'Chưa tìm thấy ngày hợp'}</h2>${L.length ? the(L.slice(0, S.vlDu).map(([d, r]) => `<button class="row nutd vl-kq" data-vl="d:${d}">${oNgay(d)}<span class="op"><span class="t">${thu(d)}, ${dmy(d)}</span><span class="s">${r.x.l.d}/${r.x.l.m} âm, ${rel(d).toLowerCase()}</span><span class="s">${r.ly.filter(l => l[0] > 0).slice(0, 3).map(l => l[1]).join(', ')}</span></span>${vlTag(r.muc)}</button>`).join('')) + (L.length > S.vlDu ? `<button class="btn full" data-vl="du">Xem thêm ${Math.min(12, L.length - S.vlDu)} ngày</button>` : '') : trong('Thử tìm trong khoảng dài hơn, hoặc bỏ bớt điều kiện.')}<p class="hint">Xếp từ hợp nhất. Đã bỏ ngày kiêng, ngày trực kiêng việc này và ngày xung tuổi người được chọn.</p><div class="card pad vl-ct">${vlCach()}</div></div></div>`;
  },
  doi() {
    const d = S.vlD || S.vn, l = toLunar(d), a = S.vlL || (S.vlL = [l.d, l.m, l.y, l.leap]), nh = thangNhuan(a[2]); if (a[3] && nh !== a[1]) a[3] = false;
    const k = amSangDuong(a[0], a[1], a[2], a[3]), sau = []; let y = Math.max(a[2] + 1, toLunar(T()).y); for (; sau.length < 5 && y < 2099; y++) { const e = fromLunar(a[0], a[1], y); if (e >= T()) sau.push([e, toLunar(e)]); }
    return `<div class="doi"><div><h2>Dương sang âm</h2><section class="card pad"><label for="vlD" class="vl-l0">Ngày dương lịch</label><input id="vlD" type="date" min="${VL_A}" max="${VL_B}" value="${d}"><div class="vl-ra">${trang(l.d)}<span><b>${vlAm(l)} âm lịch</b><span class="s">${thu(d)}, năm ${CAN[canN(l.y)]} ${CHI[chiN(l.y)]}, ngày ${ngay(d).cc}</span></span></div><button class="btn full" data-vl="d:${d}">Xem ngày này</button></section></div>
<div><h2>Âm sang dương</h2><section class="card pad"><div class="vl-ba"><div><label for="vlAn" class="vl-l0">Ngày</label><select id="vlAn">${Array.from({ length: 30 }, (_, i) => `<option${i + 1 === a[0] ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></div><div><label for="vlAt" class="vl-l0">Tháng</label><select id="vlAt">${Array.from({ length: 12 }, (_, i) => i + 1).flatMap(m => [[m, m === a[1] && !a[3], m], ...(m === nh ? [[m + 'n', m === a[1] && a[3], m + ' nhuận']] : [])]).map(([v, s, t]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select></div><div><label for="vlAy" class="vl-l0">Năm</label><input id="vlAy" inputmode="numeric" maxlength="4" autocomplete="off" value="${a[2]}"></div></div>
<div class="vl-ra">${k.d ? `<span><b>${thu(k.d)}, ${dmy(k.d)}</b><span class="s">Năm ${CAN[canN(a[2])]} ${CHI[chiN(a[2])]}, ${rel(k.d).toLowerCase()}</span></span>` : `<span><b>Không có ngày này</b><span class="s">Tháng ${a[1]}${a[3] ? ' nhuận' : ''} năm ${a[2]} chỉ có ${k.dai} ngày.</span></span>`}</div>${k.d ? `<button class="btn full" data-vl="d:${k.d}">Xem ngày này</button>` : ''}</section>
${sau.length ? `<h2>Ngày ${a[0]}/${a[1]} âm các năm tới</h2>${the(sau.map(([e, q]) => `<button class="row nutd" data-vl="d:${e}">${oNgay(e)}<span class="op"><span class="t">${thu(e)}, ${dmy(e)}</span><span class="s">Năm ${CAN[canN(q.y)]} ${CHI[chiN(q.y)]}${q.d !== a[0] ? ', tháng thiếu nên lấy ngày ' + q.d : ''}</span></span><span class="when">${rel(e)}</span></button>`).join(''))}<button class="btn full" data-vl="nam:${sau[0][0]}">Nhắc ngày này hằng năm</button><p class="hint">Hợp để ghi ngày giỗ hoặc sinh nhật âm lịch.</p>` : ''}</div></div>`;
  }
};
/* Vẽ mọi cung trước rồi mới tới chữ, để cung bên cạnh không che chữ */
const vlKim = h => { const P = [], s = vlKim0(h).replace(/<path [^>]*>/g, m => { P.push(m); return ''; }); return s.replace('<circle r="50"/>', m => m + P.join('')); };
const vlKim0 = h => { const g = i => (i * 45 - 90) * PI / 180, o = [[h.hy, 'ok', 'Hỷ'], [h.tai, 'ok', 'Tài'], ...(h.hac === null ? [] : [[h.hac, 'no', 'Hạc']])]; return `<svg viewBox="-80 -80 160 160" role="img" aria-label="La bàn: Hỷ thần ${HUONG8[h.hy]}, Tài thần ${HUONG8[h.tai]}${h.hac === null ? '' : ', Hạc thần ' + HUONG8[h.hac]}"><circle r="50"/>${HUONG8.map((t, i) => { const q = o.filter(z => z[0] === i), x = Math.cos(g(i)), y = Math.sin(g(i)); return (q.length ? `<path class="${q[0][1]}" d="M0 0L${(50 * Math.cos(g(i - .5))).toFixed(1)} ${(50 * Math.sin(g(i - .5))).toFixed(1)}A50 50 0 0 1 ${(50 * Math.cos(g(i + .5))).toFixed(1)} ${(50 * Math.sin(g(i + .5))).toFixed(1)}Z"/><text class="${q[0][1]}" x="${(33 * x).toFixed(1)}" y="${(33 * y + (q.length > 1 ? -5 : 4)).toFixed(1)}">${q.map((z, j) => j ? `<tspan x="${(33 * x).toFixed(1)}" dy="16">${z[2]}</tspan>` : z[2]).join('')}</text>` : '') + `<text x="${(66 * x).toFixed(1)}" y="${(66 * y + 5).toFixed(1)}">${['B', 'ĐB', 'Đ', 'ĐN', 'N', 'TN', 'T', 'TB'][i]}</text>`; }).join('')}</svg>`; };
const vlCach = () => `<details><summary>Cách tính và nguồn</summary><p class="s">Âm lịch theo thuật toán Hồ Ngọc Đức, giờ Việt Nam. Hoàng đạo và các sao theo tháng âm lịch. Trực và Thiên xá theo tiết khí.</p><p class="s">Các sao lấy từ bảng có ít nhất hai nguồn khớp nhau, gồm bài chú giải cách xem ngày của Phan Kế Bính và lịch Việt hiện hành. Sao chỉ có một nguồn thì không đưa vào.</p><p class="s">Điểm cộng trừ và bốn mức đánh giá do app tự đặt để gộp các yếu tố, không có trong sách cổ. Có khi hai quy tắc trái nhau, ví dụ Thiên hỷ hợp cưới hỏi và Cô thần kiêng cưới hỏi luôn rơi cùng ngày.</p><p class="s">Kỳ nghỉ năm 2027 theo thông báo của Bộ Nội vụ và Bộ luật Lao động sửa đổi, áp dụng cho người nghỉ thứ bảy, chủ nhật. Năm chưa công bố lịch nghỉ thì app chỉ tô đúng ngày lễ, chưa tính nghỉ bù.</p></details>`;
/* Lịch tháng, dùng chung cho nút Lịch ở đầu trang và Lịch vạn niên: mốc của bạn, ngày lễ, ngày tốt xấu trên cùng một lịch */
VLM.thang = () => {
    const [y, m] = pt(S.vn), d1 = iso(y, m, 1), n = last(y, m), toi = vlToi(), L = Array.from({ length: n }, (_, i) => iso(y, m, i + 1)), R = L.map(d => xetNgay(d, '', toi)), H = L.map(leNgay), co = new Set(A0.moc(d1, L[n - 1]).map(o => o.d)), k = S.vn, r = R[pt(k)[2] - 1], A = A0.moc(k, k);
    const LE1 = L.flatMap((d, i) => H[i].map(h => [d, h, R[i].x.l])), MOC = L.flatMap((d, i) => [ramMung(R[i].x.l), R[i].x.tiet1 && R[i].x.tiet1 !== 'Thanh minh' ? R[i].x.tiet1 : ''].filter(Boolean).map(t => [d, t])), KY1 = NGHI.filter(q => q[0] <= L[n - 1] && q[1] >= d1 && q[0] !== q[1]);
    return `<div class="doi vl-rong"><div><div class="card vl-kh"><div class="vl-chon"><button class="ib" data-vl="thang:-1" aria-label="Tháng trước">${ic('left')}</button><span><select id="vlTh" aria-label="Tháng">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i + 1 === m ? ' selected' : ''}>Tháng ${i + 1}</option>`).join('')}</select><select id="vlNa" aria-label="Năm">${Array.from({ length: 200 }, (_, i) => `<option${i + 1900 === y ? ' selected' : ''}>${i + 1900}</option>`).join('')}</select></span><button class="ib" data-vl="thang:1" aria-label="Tháng sau">${ic('right')}</button></div>
<div class="vl-cal">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(t => `<span class="${t === 'CN' ? 'cn' : ''}">${t}</span>`).join('')}${'<i></i>'.repeat(mod(dn(d1) + 3, 7))}${L.map((d, i) => { const q = R[i], l = q.x.l, ng = nghiLe(d), cn = ng || thu(d) === THU[0], h = H[i], chu = (h.find(z => z[3] === 'n' && z[2]) || h.find(z => z[2]) || [, , ng ? l.m === 1 && l.d < 10 && !l.leap ? 'Mùng ' + l.d : 'Nghỉ' : ''])[2]; return `<button data-vl="o:${d}" class="${ng ? 'nghi' : ''}${cn ? ' cn' : ''}${d === k ? ' sel' : ''}${d === T() ? ' now' : ''}${co.has(d) ? ' has' : ''}" aria-pressed="${d === k}" aria-label="${[thu(d) + ' ' + dmy(d), vlAm(l) + ' âm', MUC[q.muc].toLowerCase(), ...h.map(z => z[1]), ng && 'ngày nghỉ', co.has(d) && 'có mốc của nhà'].filter(Boolean).join(', ')}"><b>${i + 1}</b><small class="${q.muc > 1 ? 'tot' : q.muc ? '' : 'xau'}${l.d === 1 ? ' m1' : ''}">${l.d === 1 ? l.d + '/' + l.m + (l.leap ? 'n' : '') : l.d}</small>${chu ? `<em>${chu}</em>` : ''}</button>`; }).join('')}</div>
<div class="chu vl-chu"><span><i class="tot"></i>Ngày tốt</span><span><i class="xau"></i>Nên tránh</span><span><i class="nghi"></i>Nghỉ lễ</span><span><i class="has"></i>Mốc của nhà</span></div></div>${k.slice(0, 7) === T().slice(0, 7) ? '' : `<button class="btn full" data-vl="o:${T()}">Về tháng này</button>`}</div>
<div><h2>${thu(k)}, ${dmy(k)}</h2><button class="card vl-tt" data-vl="d:${k}"><span class="op"><span class="t">${vlAm(r.x.l)} âm lịch, ${r.x.cc}</span><span class="s">${[...leNgay(k).map(h => h[1]), 'trực ' + r.x.truc, 'bấm để xem giờ, hướng, tuổi xung'].join(', ')}</span></span>${vlTag(r.muc)}${ic('right')}</button>${A.length ? the(A.map(o => A0.dong(o)).join('')) : trong('Nhà chưa có gì trong ngày này.')}<div class="hai vl-nut"><button class="btn" data-vl="them:viec">Thêm việc</button><button class="btn" data-vl="them:sk">Thêm sự kiện</button></div>
<h2>Ngày lễ trong tháng</h2>${KY1.map(q => `<p class="vl-ky"><b>Nghỉ ${LE.find(h => h[0] === q[2])[1]}</b> từ ${dmy(q[0]).slice(0, 5)} đến ${dmy(q[1]).slice(0, 5)}, ${dn(q[1]) - dn(q[0]) + 1} ngày</p>`).join('')}${LE1.length ? the(LE1.map(([d, h, l]) => `<div class="row"><button class="vl-le" data-vl="d:${d}">${oNgay(d)}<span class="op"><span class="t">${h[1]}</span><span class="s">${thu(d)}, ${l.d}/${l.m} âm${h[3] === 'n' ? ', nghỉ' : ''}</span></span></button>${vlChuong(h)}</div>`).join('')) : trong('Tháng này không có ngày lễ.')}
<button class="btn full" data-vl="dsle">Chọn ngày lễ được nhắc</button>
<details><summary>Rằm, mùng một, tiết khí</summary><div class="card vl-moc">${MOC.map(([d, t]) => `<button data-vl="d:${d}"><b>${dmy(d).slice(0, 5)}</b>${t}</button>`).join('')}</div></details></div></div>` + A0.them(d1, L[n - 1]);
};
const vlSeg = () => '<div class="seg vl-seg">' + [['ngay', 'Ngày'], ['thang', 'Tháng'], ['chon', 'Chọn ngày'], ['doi', 'Đổi lịch']].map(([k, t]) => `<button data-vl="m:${k}" class="${S.vlM === k ? 'on' : ''}" aria-pressed="${S.vlM === k}">${t}</button>`).join('') + '</div>';
const man = () => '<div class="vn">' + vlSeg() + VLM[S.vlM]() + TK + '</div>';
const batDau = () => Object.assign(S, { vn: vlKep(T()), vlM: 'thang', vlG: -1, vlD: '', vlL: null, vlDu: 8 });

function vlLyViec(v) {
  const r = xetNgay(S.vn, v, vlToi());
  hop(VIEC[v][0], `<div class="vl-hd">${vlTag(r.muc)}<span class="s">${thu(S.vn)}, ${dmy(S.vn)}</span></div>${r.chan.length ? `<p>Xếp vào nên tránh vì ${esc(r.chan.join(', '))}.</p>` : ''}${the(vlLy(r.ly))}<button class="btn main full" data-vl="tim:${v}">Tìm ngày khác để ${VIEC[v][1]}</button>`);
}
/* Bảng chọn ngày lễ được nhắc: bấm là lưu ngay */
function vlKe(r) {   // lần tới của một ngày lễ
  for (let i = 0, d = T(); i < 400; i++, d = cong(d, 1)) if (leNgay(d).includes(r)) return d; return '';
}
function vlDsLe() {
  const c = leNhac(), noi = A0.noi();
  hop('Nhắc ngày lễ hằng năm', `<p class="hint">${noi ? 'Báo ra điện thoại lúc 20:00 hôm trước và 7:00 đúng ngày, năm nào cũng lặp lại.' : 'Đang chỉ hiện trong app. Bật Nhắc qua lịch trong Cài đặt để có báo ra điện thoại.'}</p>` + ['n', 'p', 'k'].map(g => { const L = LE.filter(r => r[3] === g).map(r => [r, vlKe(r)]).sort((a, b) => a[1] < b[1] ? -1 : 1), het = L.every(([r]) => c.includes(r[0])); return `<h2>${LE_NHOM[g]}<button class="link" data-vl="nhom:${g}">${het ? 'Tắt hết' : 'Bật hết'}</button></h2>` + the(L.map(([r, d]) => `<label class="row vl-nl"><span class="op"><span class="t">${r[1]}</span><span class="s">${d ? thu(d) + ', ' + dmy(d) + (r[4].startsWith('a:') ? ', ' + r[4].slice(2).replace('-', '/') + ' âm' : '') : ''}</span></span><input type="checkbox" data-le="${r[0]}"${c.includes(r[0]) ? ' checked' : ''}></label>`).join('')); }).join(''));
}
function vlDatLe(ds) { const x = LE.map(r => r[0]).filter(i => ds.includes(i)); return A0.datLe(x.join(',') || 'tat'); }
const VLA = {
  nhacle(i) { const c = leNhac(), b = c.includes(i), ten = LE.find(r => r[0] === i)[1]; if (!vlDatLe(b ? c.filter(x => x !== i) : [...c, i])) return bao('Máy hết chỗ lưu tạm, chưa lưu được.'); ve(1); bao(b ? 'Đã tắt nhắc ' + ten + '.' : 'Sẽ nhắc ' + ten + ' hằng năm.'); },
  dsle: vlDsLe, nhom(g) { const L = LE.filter(r => r[3] === g).map(r => r[0]), c = leNhac(), het = L.every(i => c.includes(i)); vlDatLe(het ? c.filter(i => !L.includes(i)) : [...c, ...L]); const t = A0.dlg.scrollTop; vlDsLe(); A0.dlg.scrollTop = t; ve(1); },
  m(x) { S.vlM = x; if (x === 'chon') S.vlDu = 8; ve(); },
  d(x) { A0.mo(); S.vn = vlKep(x); S.vlG = -1; S.vlM = 'ngay'; ve(); }, o(x) { S.vn = vlKep(x); ve(1); },
  ngay(x) { S.vn = vlKep(cong(S.vn, +x)); S.vlG = -1; ve(1); }, thang(x) { S.vn = vlKep(addM(S.vn, +x)); ve(1); },
  gio(x) { S.vlG = +x; ve(1); }, ly: vlLyViec, tim(x) { S.vlV = x; S.vlM = 'chon'; S.vlDu = 8; A0.dlg.close(); ve(); },
  v(x) { S.vlV = x; S.vlDu = 8; ve(1); }, du() { S.vlDu += 12; ve(1); },
  ng(x) { const c = new Set(vlChon().map(p => p.id)); c.has(x) ? c.delete(x) : c.add(x); S.vlN = [...c]; S.vlDu = 8; ve(1); },
  them(x) { A0.form(x === 'sk' ? 'sk' : 'kh', x === 'sk' ? { lap: 'Không', ngay: S.vn } : { han: S.vn }); }, nam() { A0.form('sk', { lap: 'Hằng năm (âm lịch)', am: S.vlL[0] + '/' + S.vlL[1] }); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-vl]'); if (!b) return; const [k, ...r] = b.dataset.vl.split(':'); VLA[k](r.join(':')); });
document.addEventListener('change', e => {
  const x = e.target, so = () => vlNam(x.value);
  if (x.dataset.le) { const c = leNhac(); vlDatLe(x.checked ? [...c, x.dataset.le] : c.filter(i => i !== x.dataset.le)); return ve(1); }
  if (x.id === 'vlTh') S.vn = vlKep(iso(pt(S.vn)[0], +x.value, Math.min(pt(S.vn)[2], last(pt(S.vn)[0], +x.value))));
  else if (x.id === 'vlNa') { const p = pt(S.vn); S.vn = vlKep(iso(+x.value, p[1], Math.min(p[2], last(+x.value, p[1])))); }
  else if (x.id === 'vlH') { S.vlH = +x.value; S.vlDu = 8; } else if (x.id === 'vlCT') { S.vlCT = x.checked; S.vlDu = 8; }
  else if (x.id === 'vlD') { if (x.value >= VL_A && x.value <= VL_B) S.vlD = x.value; }
  else if (x.id === 'vlAn') S.vlL[0] = +x.value; else if (x.id === 'vlAt') { S.vlL[1] = parseInt(x.value, 10); S.vlL[3] = /n$/.test(x.value); }
  else if (x.id === 'vlAy') { const n = so(); if (n && n === S.vlL[2]) return; if (n) S.vlL[2] = n; else bao('Năm từ 1901 tới 2098.'); } else return;
  ve(1);
});
const vlNam = s => /^\d{4}$/.test(s) && +s >= 1901 && +s <= 2098 ? +s : 0;
document.addEventListener('input', e => { if (e.target.id !== 'vlAy') return; const n = vlNam(e.target.value.trim()); if (n && n !== S.vlL[2]) { S.vlL[2] = n; ve(1); } });
/* Vuốt ngang trên tờ lịch để sang ngày khác */
let vlX = null; document.addEventListener('touchstart', e => { const t = e.touches[0]; vlX = e.target.closest('#vlTo') && e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, { passive: true });
document.addEventListener('touchend', e => { if (!vlX) return; const t = e.changedTouches[0], a = t.clientX - vlX[0], b = t.clientY - vlX[1]; vlX = null; if (Math.abs(a) > 48 && Math.abs(a) > 2 * Math.abs(b)) VLA.ngay(a < 0 ? 1 : -1); }, { passive: true });

return { man, batDau, mocLe, leNgay, xetNgay, ngayDu, gioNgay, huongNgay, hanTuoi, amSangDuong, thangNhuan, LE, VIEC };
};
