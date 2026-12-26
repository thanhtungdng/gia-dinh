// Bảng mẫu dùng chung, không chứa thông tin riêng của gia đình.
(function () {
  // tháng tuổi | vắc xin | mũi | phòng bệnh | ghi chú      (tháng để trống: không có ngày hẹn sẵn)
  var tiem = `0|Viêm gan B sơ sinh|Sơ sinh|Viêm gan B|Trong 24 giờ sau sinh
0|BCG|1|Lao|Trong 1 tháng sau sinh
2|DPT-VGB-Hib (5 trong 1)|1|Bạch hầu, ho gà, uốn ván, viêm gan B, Hib|Có thể thay bằng vắc xin 6 trong 1 dịch vụ
2|OPV (bại liệt uống)|1|Bại liệt|
2|Rota (uống)|1|Tiêu chảy do rota virus|Phải xong 2 liều trước 6 tháng tuổi
3|DPT-VGB-Hib (5 trong 1)|2|Bạch hầu, ho gà, uốn ván, viêm gan B, Hib|Cách mũi 1 ít nhất 1 tháng
3|OPV (bại liệt uống)|2|Bại liệt|
3|Rota (uống)|2|Tiêu chảy do rota virus|Cách liều 1 ít nhất 1 tháng
4|DPT-VGB-Hib (5 trong 1)|3|Bạch hầu, ho gà, uốn ván, viêm gan B, Hib|
4|OPV (bại liệt uống)|3|Bại liệt|
5|IPV (bại liệt tiêm)|1|Bại liệt|
9|IPV (bại liệt tiêm)|2|Bại liệt|
9|Sởi|1|Sởi|
12|Viêm não Nhật Bản|1|Viêm não Nhật Bản|
12.5|Viêm não Nhật Bản|2|Viêm não Nhật Bản|Sau mũi 1 từ 1–2 tuần
18|MR (sởi – rubella)|1|Sởi, rubella|
18|DPT nhắc lại|Nhắc|Bạch hầu, ho gà, uốn ván|
24|Viêm não Nhật Bản|3|Viêm não Nhật Bản|Sau mũi 2 một năm
|Phế cầu|Theo loại|Bệnh do phế cầu|Từ 6 tuần. Có trong Tiêm chủng mở rộng theo Thông tư 13/2026; hỏi trạm y tế địa phương đã triển khai chưa
|Cúm|Hằng năm|Cúm mùa|Từ 6 tháng. Lần đầu dưới 9 tuổi thường cần 2 mũi; hỏi bác sĩ
|Thủy đậu|Theo loại|Thủy đậu|Từ 12 tháng, dịch vụ
|MMR (sởi – quai bị – rubella)|Theo loại|Sởi, quai bị, rubella|Từ 12 tháng, dịch vụ
|Viêm gan A|Theo loại|Viêm gan A|Từ 12 tháng, dịch vụ
|Não mô cầu|Theo loại|Bệnh do não mô cầu|Tuổi bắt đầu tùy loại vắc xin, dịch vụ`;

  // tháng tuổi | C = cơ bản (CDC 2022), N = nâng cao (gợi ý, không phải chuẩn) | lĩnh vực | kỹ năng
  var X = 'Xã hội – cảm xúc', G = 'Ngôn ngữ', H = 'Nhận thức', V = 'Vận động', P = 'Tự phục vụ';
  var linh = { X: X, G: G, H: H, V: V, P: P };
  var moc = `2|C|X|Bình tĩnh lại khi được bế, nói chuyện
2|C|X|Nhìn mặt cha mẹ; mỉm cười khi được nói chuyện
2|C|G|Phát ra âm thanh khác ngoài tiếng khóc
2|C|G|Phản ứng với tiếng động lớn
2|C|H|Nhìn theo khi cha mẹ di chuyển; nhìn đồ chơi vài giây
2|C|V|Ngóc đầu khi nằm sấp; cử động cả hai tay hai chân; mở bàn tay
2|N|V|Ngóc đầu 45° khi nằm sấp; nhìn theo đồ vật qua đường giữa
4|C|X|Tự cười để gây chú ý; cười khúc khích
4|C|G|Ê a đáp lại khi được nói chuyện; quay đầu về phía giọng nói
4|C|H|Há miệng khi thấy bầu ngực/bình sữa; nhìn tay mình thích thú
4|C|V|Giữ đầu vững khi được bế; cầm đồ chơi đặt vào tay; đưa tay lên miệng; chống khuỷu tay khi nằm sấp
4|N|V|Lẫy (lật sấp ↔ ngửa); cười thành tiếng khi chơi
6|C|X|Nhận ra người quen; thích nhìn mình trong gương; cười thành tiếng
6|C|G|Thay phiên phát âm với cha mẹ; thổi phì phì; ré lên
6|C|H|Cho đồ vào miệng để khám phá; với lấy đồ chơi muốn có
6|C|V|Lật từ sấp sang ngửa; chống thẳng tay khi nằm sấp; chống tay khi ngồi
6|N|V|Ngồi vững không cần đỡ vài giây; chuyển đồ chơi từ tay này sang tay kia
9|C|X|Lạ người, bám cha mẹ; biểu lộ nhiều nét mặt; phản ứng khi cha mẹ đi
9|C|G|Bập bẹ “mamama”, “bababa”; giơ tay đòi bế; quay lại khi được gọi tên
9|C|H|Tìm đồ vật bị rơi khuất; đập hai đồ vật vào nhau
9|C|V|Tự ngồi dậy; ngồi không cần đỡ; chuyển đồ giữa hai tay; dùng ngón tay cào thức ăn
9|N|V|Bò bằng tay và đầu gối; đứng vịn đồ vật
12|C|X|Chơi trò vỗ tay, ú òa
12|C|G|Vẫy tay tạm biệt; gọi “ba”, “mẹ” đúng người; hiểu “không”
12|C|H|Bỏ đồ vào hộp; tìm đồ thấy cha mẹ giấu
12|C|V|Vịn đứng dậy; vịn đồ đi men; uống cốc không nắp khi được giữ; nhặt đồ bằng ngón cái và ngón trỏ
12|N|G|Nói 1–2 từ có nghĩa ngoài ba/mẹ; chỉ tay vào thứ muốn
12|N|V|Đứng một mình vài giây; đi vài bước
15|C|X|Bắt chước trẻ khác; đưa cho xem đồ mình thích; vỗ tay khi vui; ôm búp bê/thú bông
15|C|G|Cố nói 1–2 từ ngoài ba/mẹ; nhìn đúng đồ vật quen khi được gọi tên; chỉ tay để đòi
15|C|H|Dùng đồ vật đúng cách (điện thoại, cốc, sách); chồng được 2 đồ vật nhỏ
15|C|V|Tự đi vài bước; dùng ngón tay bốc ăn
15|N|V|Đi vững, cúi nhặt đồ; chồng 3 khối; tự uống bằng cốc
18|C|X|Đi xa cha mẹ nhưng ngoái lại nhìn; chỉ cho xem thứ thú vị; giơ tay để được rửa
18|C|G|Cố nói từ 3 từ trở lên ngoài ba/mẹ; làm theo yêu cầu 1 bước không cần cử chỉ
18|C|H|Bắt chước làm việc nhà; chơi đồ chơi đơn giản (đẩy xe)
18|C|V|Đi không cần vịn; vẽ nguệch ngoạc; uống cốc không nắp; cố dùng thìa; tự trèo lên xuống ghế
18|N|G|Nói 10–20 từ; chỉ được 1–2 bộ phận cơ thể
18|N|V|Chạy chậm; tự xúc ăn bằng thìa
24|C|X|Nhận ra khi người khác buồn/đau; nhìn mặt cha mẹ để biết phản ứng
24|C|G|Nói cụm 2 từ (“uống sữa”); chỉ ít nhất 2 bộ phận cơ thể; chỉ hình trong sách khi được hỏi
24|C|H|Một tay cầm, tay kia thao tác (mở nắp); thử nút bấm, công tắc trên đồ chơi
24|C|V|Đá bóng; chạy; tự đi lên vài bậc cầu thang; ăn bằng thìa
24|N|G|Nói câu 3 từ; gọi tên được 5–10 đồ vật quen
24|N|P|Tự rửa tay có hỗ trợ; báo khi muốn đi vệ sinh
24|N|V|Xếp chồng 6 khối
30|C|X|Chơi cạnh và đôi khi chơi cùng trẻ khác; khoe “Nhìn con này!”; làm theo nếp sinh hoạt đơn giản
30|C|G|Nói khoảng 50 từ; câu 2 từ có động từ (“chó chạy”); dùng “con”, “mình”, “chúng mình”
30|C|H|Chơi giả vờ (cho búp bê ăn); làm theo hướng dẫn 2 bước; biết ít nhất 1 màu
30|C|V|Vặn nắm cửa, mở nắp; tự cởi một số quần áo; nhảy bật hai chân; lật từng trang sách
30|N|P|Tự đi vệ sinh ban ngày khi được nhắc
30|N|H|Nhận biết 2–3 màu; bắt chước vẽ đường thẳng
36|C|X|Bình tĩnh lại trong 10 phút sau khi cha mẹ đi; chủ động nhập cuộc chơi với trẻ khác
36|C|G|Trò chuyện qua lại ≥2 lượt; hỏi ai/cái gì/ở đâu/tại sao; nói tên mình; người lạ hiểu phần lớn lời nói
36|C|H|Vẽ vòng tròn khi được làm mẫu; tránh đồ nóng khi được cảnh báo
36|C|V|Xâu hạt to; tự mặc một số quần áo rộng; dùng nĩa
36|N|V|Đạp xe 3 bánh
36|N|H|Đếm đến 5; chơi luân phiên với bạn
48|C|X|Đóng vai khi chơi; an ủi người khác; thích làm “người giúp việc”; thay đổi hành vi theo nơi chốn
48|C|G|Nói câu ≥4 từ; thuộc vài câu hát/thơ; kể 1 việc trong ngày; trả lời “áo khoác để làm gì?”
48|C|H|Gọi tên vài màu; kể tiếp truyện quen; vẽ người có ≥3 bộ phận
48|C|V|Bắt bóng lớn; tự lấy đồ ăn/rót nước có giám sát; cởi vài cúc áo; cầm bút bằng ngón tay
48|N|V|Nhảy lò cò 1 chân
48|N|H|Đếm đến 10; viết vài chữ cái
48|N|P|Tự đánh răng có giám sát
60|C|X|Tuân luật, chờ lượt khi chơi; hát, múa, diễn cho người khác xem; làm việc nhà đơn giản
60|C|G|Kể chuyện có ≥2 sự kiện; trả lời câu hỏi về truyện vừa nghe; trò chuyện >3 lượt; nhận ra vần
60|C|H|Đếm đến 10; gọi tên số 1–5; dùng từ chỉ thời gian (hôm qua, ngày mai); tập trung 5–10 phút; viết vài chữ trong tên
60|C|V|Cài vài cúc áo; nhảy lò cò 1 chân
60|N|H|Viết được tên mình; đếm đến 20
60|N|P|Tự tắm có giám sát; nhớ địa chỉ nhà và số điện thoại cha mẹ
60|N|V|Làm quen nước / tập bơi cơ bản
72|N|H|Đọc từ đơn giản; cộng trừ trong phạm vi 10
72|N|V|Đi xe đạp 2 bánh; tự buộc dây giày
72|N|P|Tự chuẩn bị cặp sách, quần áo hôm sau`;

  // WHO 0–5 tuổi: tháng, cân nặng (-2SD, trung vị, +2SD), chiều cao (-2SD, trung vị, +2SD)
  var who = {
    'Nam': [[0,2.5,3.3,4.4,46.1,49.9,53.7],[1,3.4,4.5,5.8,50.8,54.7,58.6],[2,4.3,5.6,7.1,54.4,58.4,62.4],[3,5,6.4,8,57.3,61.4,65.5],[4,5.6,7,8.7,59.7,63.9,68],[6,6.4,7.9,9.8,63.3,67.6,71.9],[9,7.1,8.9,11,67.5,72,76.5],[12,7.7,9.6,12,71,75.7,80.5],[18,8.8,10.9,13.7,76.9,82.3,87.7],[24,9.7,12.2,15.3,81,87.1,93.2],[36,11.3,14.3,18.3,88.7,96.1,103.5],[48,12.7,16.3,21.2,94.9,103.3,111.7],[60,14.1,18.3,24.2,100.7,110,119.2]],
    'Nữ': [[0,2.4,3.2,4.2,45.4,49.1,52.9],[1,3.2,4.2,5.5,49.8,53.7,57.6],[2,3.9,5.1,6.6,53,57.1,61.1],[3,4.5,5.8,7.5,55.6,59.8,64],[4,5,6.4,8.2,57.8,62.1,66.4],[6,5.7,7.3,9.3,61.2,65.7,70.3],[9,6.5,8.2,10.5,65.3,70.1,75],[12,7,8.9,11.5,68.9,74,79.2],[18,8.1,10.2,13.2,74.9,80.7,86.5],[24,9,11.5,14.8,79.3,85.7,92.2],[36,10.8,13.9,18.1,87.4,95.1,102.7],[48,12.3,16.1,21.5,94.1,102.7,111.3],[60,13.7,18.2,24.9,99.9,109.4,118.9]]
  };
  var cut = function (t) { return t.split('\n').map(function (l) { return l.split('|'); }); };
  window.MAU = {
    tiem: cut(tiem).map(function (r) { return { thang: r[0] === '' ? null : Number(r[0]), vacxin: r[1], mui: r[2], phong: r[3], ghichu: r[4] }; }),
    moc: cut(moc).map(function (r) { return { thang: Number(r[0]), muc: r[1] === 'C' ? 'Cơ bản' : 'Nâng cao', linhvuc: linh[r[2]], ten: r[3] }; }),
    who: who,
    // WHO 0–5 tuổi, BMI theo tuổi: tháng, -2SD, trung vị, +2SD. Tính từ bảng LMS của gói anthro (WHO)
    bmi: {'Nam': [[0,11.13,13.41,16.33],[0.5,11.28,13.72,16.45],[1,12.39,14.91,17.79],[1.5,13.2,15.79,18.79],[2,13.7,16.32,19.38],[3,14.25,16.89,20.02],[4,14.53,17.16,20.31],[5,14.67,17.29,20.45],[6,14.75,17.34,20.5],[7,14.76,17.33,20.48],[8,14.72,17.26,20.39],[9,14.66,17.17,20.27],[10,14.57,17.05,20.13],[12,14.39,16.8,19.83],[14,14.2,16.56,19.53],[16,14.03,16.33,19.26],[18,13.88,16.14,19.03],[21,13.7,15.9,18.74],[23.98,13.57,15.74,18.54],[24,13.81,16.02,18.87],[27,13.69,15.9,18.72],[30,13.57,15.8,18.58],[33,13.46,15.69,18.46],[36,13.36,15.6,18.35],[42,13.19,15.44,18.22],[48,13.07,15.33,18.17],[54,12.97,15.25,18.2],[60,12.89,15.19,18.28]], 'Nữ': [[0,11.09,13.34,16.07],[0.5,11.02,13.52,16.28],[1,11.93,14.54,17.5],[1.5,12.61,15.3,18.4],[2,13.04,15.77,18.97],[3,13.57,16.35,19.66],[4,13.88,16.67,20.03],[5,14.06,16.84,20.23],[6,14.15,16.91,20.31],[7,14.17,16.9,20.29],[8,14.13,16.84,20.21],[9,14.07,16.74,20.09],[10,13.99,16.62,19.94],[12,13.79,16.36,19.62],[14,13.61,16.11,19.32],[16,13.45,15.9,19.06],[18,13.32,15.73,18.85],[21,13.18,15.53,18.6],[23.98,13.09,15.41,18.45],[24,13.35,15.69,18.74],[27,13.28,15.6,18.64],[30,13.22,15.53,18.54],[33,13.15,15.46,18.47],[36,13.08,15.4,18.42],[42,12.94,15.31,18.44],[48,12.82,15.26,18.52],[54,12.73,15.25,18.66],[60,12.69,15.27,18.8]]}
  };
  // Món thông dụng: tên | loại | nguyên liệu
  window.MAU.monan = `Thịt kho trứng|Món mặn|thịt ba chỉ, trứng, nước dừa
Cá kho|Món mặn|cá, nước mắm, tiêu
Gà kho gừng|Món mặn|gà, gừng
Sườn ram mặn|Món mặn|sườn non, tỏi
Đậu hũ sốt cà chua|Món mặn|đậu hũ, cà chua, hành lá
Trứng chiên|Món mặn|trứng, hành lá
Tôm rim|Món mặn|tôm, tỏi
Bò xào hành tây|Món mặn|thịt bò, hành tây
Canh chua cá|Canh|cá, cà chua, thơm, me, bạc hà
Canh rau ngót thịt bằm|Canh|rau ngót, thịt bằm
Canh bí đỏ|Canh|bí đỏ, thịt bằm
Canh khổ qua nhồi thịt|Canh|khổ qua, thịt bằm, nấm mèo
Canh cải nấu tôm|Canh|cải xanh, tôm
Rau muống xào tỏi|Rau|rau muống, tỏi
Bông cải luộc|Rau|bông cải
Đậu que xào|Rau|đậu que, tỏi
Rau củ luộc|Rau|cà rốt, su su, đậu que
Bún bò|Món nước|bún, thịt bò, giò heo, sả
Phở bò|Món nước|bánh phở, thịt bò, xương bò
Mì Quảng|Món nước|mì Quảng, tôm, thịt heo, đậu phộng`.split('\n').map(function (x) { return x.split('|'); });
  window.MAU.mang = {
    'Về quê': ['Quần áo', 'Áo khoác', 'Đồ vệ sinh cá nhân', 'Sạc điện thoại', 'Giấy tờ tùy thân', 'Vé xe, vé máy bay', 'Quà biếu', 'Tã, sữa, bình nước', 'Khăn giấy ướt', 'Thuốc đang dùng'],
    'Du lịch': ['Giấy tờ tùy thân', 'Vé, đặt phòng', 'Quần áo', 'Đồ bơi', 'Nón, kính mát', 'Kem chống nắng', 'Sạc điện thoại', 'Đồ vệ sinh cá nhân', 'Tã, sữa, bình nước', 'Thuốc đang dùng'],
    'Đi viện': ['Thẻ bảo hiểm y tế', 'Giấy tờ tùy thân', 'Sổ khám, đơn thuốc cũ', 'Quần áo thay', 'Khăn, đồ vệ sinh cá nhân', 'Tã, sữa, bình nước', 'Sạc điện thoại', 'Bình giữ nhiệt', 'Thuốc đang dùng'],
    'Đi tiêm': ['Sổ tiêm chủng', 'Thẻ bảo hiểm y tế', 'Tã, khăn giấy ướt', 'Sữa, bình nước', 'Quần áo thay', 'Đồ chơi nhỏ']
  };
  window.MAU.viecnha = ['Thay lõi lọc nước', 'Vệ sinh máy lạnh', 'Vệ sinh máy giặt', 'Đổi bình gas', 'Vệ sinh tủ lạnh', 'Thay nhớt xe máy', 'Giặt rèm, ga giường', 'Kiểm tra bình chữa cháy'];
})();

/* Trò chơi theo tháng tuổi: từ tháng | đến trước tháng | chỗ chơi | tên | cách chơi | giúp con | lưu ý.
   Soạn lại từ gợi ý của CDC (Milestone checklists, bản 10/2025) và trò dân gian. Khoảng tuổi là ước lượng, không phải chuẩn. */
window.MAU.choi = `0|4|Trong nhà|Nói chuyện qua lại|Đưa mặt lại gần con khoảng một gang tay, nói một câu rồi dừng lại chờ. Con ê a thì đáp lại đúng tiếng đó.|Giao tiếp, nhìn mặt người|
0|4|Trong nhà|Nằm sấp ngắm đồ chơi|Đặt con nằm sấp lúc thức, để món đồ chơi ngang tầm mắt. Mỗi lần một hai phút, con mệt thì nghỉ.|Cổ, vai, lưng|Chỉ nằm sấp khi con thức và có người lớn ngồi cạnh.
0|4|Trong nhà|Nhìn theo đồ vật|Cầm món đồ màu nổi, đưa chậm sang trái, sang phải, rồi lên xuống trước mặt con.|Nhìn theo vật đang chuyển động|
0|6|Trong nhà|Tập tay chân theo bài hát|Con nằm ngửa, nhẹ nhàng co duỗi tay chân con theo nhịp một bài hát quen.|Vận động, nghe nhịp điệu|Làm nhẹ, con gồng hoặc khóc thì dừng.
0|6|Trong nhà|Bế đi xem nhà|Bế con đi quanh nhà, dừng ở cửa sổ, chậu cây, tấm ảnh và gọi tên từng thứ.|Nghe tiếng nói, quan sát|
3|7|Trong nhà|Với đồ chơi trên chăn|Trải chăn, đặt vài món an toàn vừa tầm để con với và đạp.|Phối hợp mắt và tay|Đồ phải to hơn miệng con, không có dây dài hay chi tiết rời.
3|8|Trong nhà|Soi gương|Bế con trước gương, chỉ mắt, mũi, miệng của con rồi của mình, làm vài nét mặt khác nhau.|Nhận ra khuôn mặt, cảm xúc|
4|9|Trong nhà|Nhại tiếng nhau|Con phát ra âm nào thì lặp lại âm đó, rồi thêm một âm mới và chờ con thử.|Tập nói, thay phiên|
5|10|Trong nhà|Đồ chơi ngoài tầm tay|Đặt món con thích cách tay con một chút để con lật, trườn hoặc bò tới lấy.|Lật, trườn, bò|Chơi dưới sàn, không chơi trên giường.
6|12|Trong nhà|Ú òa|Lấy khăn mỏng che mặt mình rồi mở ra, nói “ú òa”. Sau đó để con tự kéo khăn.|Biết đồ vật vẫn còn khi bị che|
6|12|Trong nhà|Giấu đồ dưới khăn|Cho con thấy món đồ chơi, phủ khăn lên rồi hỏi “Đâu rồi?”. Chờ con giở khăn.|Ghi nhớ, tìm kiếm|
7|14|Trong nhà|Kéo cưa lừa xẻ|Ngồi đối diện, nắm hai tay con, kéo đẩy nhẹ theo lời “Kéo cưa lừa xẻ, ông thợ nào khỏe…”.|Giữ thăng bằng khi ngồi, nghe vần|Kéo nhẹ từ khuỷu tay, không giật cổ tay con.
8|15|Trong nhà|Đổ ra, bỏ vào|Cho con một cái hộp và vài món đồ to. Đổ ra rồi cùng con bỏ lại từng món.|Khéo tay, hiểu trong và ngoài|Không dùng hạt, nút áo, pin hay đồng xu.
8|15|Trong nhà|Đến lượt con, đến lượt ba mẹ|Lăn quả bóng qua lại, mỗi lần nói “đến lượt con”, “đến lượt mẹ”.|Biết chờ lượt|
9|16|Trong nhà|Dàn trống nhà bếp|Lật úp nồi, hộp nhựa, đưa con cái thìa gỗ để gõ. Gõ nhanh, gõ chậm cho con bắt chước.|Nghe nhịp, phối hợp tay|
9|18|Trong nhà|Vỗ tay, vẫy tay|Hát một bài có động tác, làm chậm để con làm theo: vỗ tay, vẫy tay, chỉ đầu.|Bắt chước, giao tiếp bằng cử chỉ|
12|20|Trong nhà|Xây tháp rồi đẩy đổ|Xếp ba bốn khối chồng lên nhau, để con đẩy đổ, rồi mời con xếp lại.|Khéo tay, nguyên nhân và kết quả|
12|24|Trong nhà|Đồ này để làm gì|Đưa con cái mũ, cái lược, cái thìa và làm mẫu. Lần sau chờ con tự làm.|Hiểu công dụng đồ vật, từ mới|
12|24|Ngoài trời|Đi dạo gọi tên|Đi chậm, chỉ con chó, xe, lá cây, gọi tên rồi dừng lại cho con nói theo.|Từ mới, quan sát|Nắm tay con khi ở gần đường xe chạy.
15|30|Trong nhà|Cho gấu ăn|Lấy thìa và chén, giả vờ đút cho gấu bông. Hỏi “Gấu no chưa?” rồi để con đút.|Chơi giả vờ, quan tâm người khác|
15|30|Trong nhà|Phụ việc nhỏ|Nhờ con bỏ đồ bẩn vào giỏ, lấy khăn, cất đồ chơi. Mỗi lần chỉ một việc.|Nghe và làm theo, tự tin|
18|36|Ngoài trời|Đá bóng, lăn bóng|Đá qua đá lại bằng bóng mềm. Con quen rồi thì đặt hai chai nhựa làm khung thành.|Chạy, giữ thăng bằng|Chơi xa đường và hồ nước.
18|36|Trong nhà|Vẽ nguệch ngoạc|Dán tờ giấy lớn xuống sàn, đưa con bút sáp to. Hỏi con vừa vẽ gì, không cần sửa.|Cầm bút, tưởng tượng|
18|36|Ngoài trời|Chuẩn bị, sẵn sàng, chạy|Đứng ở vạch, đếm “chuẩn bị, sẵn sàng, chạy!” rồi cùng chạy tới một cái cây.|Nghe hiệu lệnh, vận động|
24|42|Trong nhà|Dung dăng dung dẻ|Nắm tay con đi vòng quanh nhà và đọc bài đồng dao, đến câu cuối thì cùng ngồi thụp xuống.|Nhịp điệu, nghe hiệu lệnh|
24|42|Trong nhà|Tìm màu|Nói “Tìm cho mẹ thứ gì màu đỏ”. Con tìm được ba món thì đổi màu.|Nhận màu, vận động|
24|48|Trong nhà|Đổ nước, múc nước|Cho con vài cái ly, phễu và thau nước nhỏ để múc, đổ, so nhiều ít.|Khéo tay, hiểu to nhỏ, đầy vơi|Luôn ngồi cạnh con. Chơi xong đổ hết nước ngay.
30|48|Trong nhà|Mặc đồ đóng vai|Lấy mũ, túi, áo cũ cho con làm bác sĩ, người bán hàng. Ba mẹ làm khách.|Ngôn ngữ, tưởng tượng|
30|54|Ngoài trời|Đi săn lá cây|Mang theo cái túi, tìm lá to, lá nhỏ, lá vàng. Về nhà xếp thành hình con vật.|So sánh, quan sát|Rửa tay sau khi chơi.
36|60|Trong nhà|Đếm bậc, đếm bước|Đếm bậc cầu thang, số bước tới cửa, số quả trong rổ. Cho con đoán trước rồi đếm lại.|Số đếm|
36|60|Trong nhà|Bếp trưởng nhí|Cho con nhặt rau, khuấy bột, xếp trứng vào khay và kể lại từng bước.|Khéo tay, trình tự|Để con xa bếp nóng và dao.
36|60|Trong nhà|Rồi sao nữa|Đọc truyện đến đoạn hay thì dừng, hỏi con chuyện gì xảy ra tiếp theo.|Ngôn ngữ, suy đoán|
36|72|Ngoài trời|Mèo đuổi chuột|Một người làm mèo, một người làm chuột, chạy vòng quanh cây hoặc quanh nhóm người đang nắm tay.|Chạy, đổi hướng, theo luật|
36|72|Trong nhà|Chi chi chành chành|Xòe bàn tay, con đặt ngón trỏ vào. Đọc bài đồng dao, hết câu cuối thì nắm lại, con rút tay thật nhanh.|Phản xạ, nghe vần|
48|84|Trong nhà|Làm theo lời tôi nói|Chỉ làm khi nghe câu “Mẹ bảo…”. Nói thiếu hai chữ đó mà con làm theo thì đổi người ra lệnh.|Lắng nghe, tự kiềm chế|
48|84|Trong nhà|Tôi nhìn thấy|Nói “Tôi nhìn thấy một thứ tròn và màu xanh”. Con đoán, rồi đổi lượt.|Quan sát, mô tả|
48|84|Trong nhà|Món nào biến mất|Bày năm món đồ, cho con nhìn, bảo nhắm mắt rồi cất một món. Con nói thiếu món gì.|Ghi nhớ, tập trung|
48|84|Trong nhà|Nối vần|Nói một từ, con tìm từ cùng vần: “mèo, leo, kẹo”. Từ ngộ nghĩnh cũng tính.|Nghe vần, chuẩn bị học chữ|
48|84|Ngoài trời|Nhảy lò cò|Vẽ ô bằng phấn, ném viên sỏi rồi nhảy một chân qua các ô.|Thăng bằng, đếm số|
60|84|Trong nhà|Ô ăn quan|Vẽ bàn ô ăn quan lên giấy, dùng hạt hoặc sỏi. Lúc đầu chơi ít quân để con quen cách rải.|Đếm, tính trước|Cất hạt, sỏi khỏi tầm tay em nhỏ.
60|84|Trong nhà|Con làm người kể chuyện|Đưa con cuốn sách tranh, để con nhìn hình và kể theo cách của mình. Ba mẹ chỉ hỏi thêm.|Kể có đầu có cuối|`.split('\n').map(function (l) { var x = l.split('|'); return { tu: Number(x[0]), den: Number(x[1]), cho: x[2], ten: x[3], cach: x[4], giup: x[5], luu: x[6] }; });

/* Truyện và bài hát ru có sẵn. Hát ru, đồng dao là lời dân gian, mỗi vùng một khác. Truyện do người làm app kể lại từ cốt truyện dân gian, ngụ ngôn. */
window.MAU.truyen = [
  ['Hát ru', 'Cái ngủ mày ngủ cho lâu', `Cái ngủ mày ngủ cho lâu
Mẹ mày đi cấy đồng sâu chưa về
Bắt được con trắm, con trê
Cầm cổ lôi về cho cái ngủ ăn`],
  ['Hát ru', 'Cầu ván đóng đinh', `Ầu ơ…
Ví dầu cầu ván đóng đinh
Cầu tre lắc lẻo gập ghềnh khó đi
Khó đi mẹ dắt con đi
Con đi trường học, mẹ đi trường đời`],
  ['Hát ru', 'Cái Bống', `Cái Bống là cái bống bang
Khéo sảy, khéo sàng cho mẹ nấu cơm
Mẹ Bống đi chợ đường trơn
Bống ra gánh đỡ chạy cơn mưa ròng`],
  ['Hát ru', 'Con cò mà đi ăn đêm', `Con cò mà đi ăn đêm
Đậu phải cành mềm, lộn cổ xuống ao
Ông ơi, ông vớt tôi nao
Tôi có lòng nào ông hãy xáo măng
Có xáo thì xáo nước trong
Đừng xáo nước đục, đau lòng cò con`],
  ['Hát ru', 'Ru con con ngủ cho lành', `Ru con, con ngủ cho lành
Để mẹ gánh nước rửa bành con voi
Muốn coi lên núi mà coi
Coi bà Triệu Ẩu cưỡi voi đánh cồng`],
  ['Hát ru', 'Công cha như núi Thái Sơn', `Công cha như núi Thái Sơn
Nghĩa mẹ như nước trong nguồn chảy ra
Một lòng thờ mẹ, kính cha
Cho tròn chữ hiếu mới là đạo con`],
  ['Đồng dao', 'Dung dăng dung dẻ', `Dung dăng dung dẻ
Dắt trẻ đi chơi
Đến cổng nhà trời
Lạy cậu, lạy mợ
Cho cháu về quê
Cho dê đi học
Cho cóc ở nhà
Cho gà bới bếp
Xì xà xì xụp
Ngồi thụp xuống đây`],
  ['Đồng dao', 'Chi chi chành chành', `Chi chi chành chành
Cái đanh thổi lửa
Con ngựa đứt cương
Ba vương ngũ đế
Cấp kế đi tìm
Ù à ù ập`],
  ['Đồng dao', 'Kéo cưa lừa xẻ', `Kéo cưa lừa xẻ
Ông thợ nào khỏe
Về ăn cơm vua
Ông thợ nào thua
Về bú tí mẹ`],
  ['Đồng dao', 'Lạy trời mưa xuống', `Lạy trời mưa xuống
Lấy nước tôi uống
Lấy ruộng tôi cày
Lấy đầy bát cơm
Lấy rơm đun bếp`],
  ['Đồng dao', 'Con mèo mà trèo cây cau', `Con mèo mà trèo cây cau
Hỏi thăm chú chuột đi đâu vắng nhà
Chú chuột đi chợ đường xa
Mua mắm, mua muối giỗ cha con mèo`],
  ['Đồng dao', 'Thằng Bờm', `Thằng Bờm có cái quạt mo
Phú ông xin đổi ba bò chín trâu
Bờm rằng Bờm chẳng lấy trâu
Phú ông xin đổi ao sâu cá mè
Bờm rằng Bờm chẳng lấy mè
Phú ông xin đổi một bè gỗ lim
Bờm rằng Bờm chẳng lấy lim
Phú ông xin đổi con chim đồi mồi
Bờm rằng Bờm chẳng lấy mồi
Phú ông xin đổi nắm xôi, Bờm cười`],
  ['Truyện', 'Rùa và Thỏ', `Trong khu rừng nọ có một chú Thỏ chạy rất nhanh và một bác Rùa đi rất chậm.

Một hôm, Thỏ cười: “Bác Rùa ơi, bác đi thế thì bao giờ mới tới bờ suối?”

Rùa đáp: “Hay là mình chạy thi nhé.”

Cuộc thi bắt đầu. Vèo một cái, Thỏ đã bỏ Rùa lại thật xa. Thỏ ngoái nhìn, chẳng thấy ai, liền nghĩ: “Còn lâu bác ấy mới tới. Mình nằm nghỉ một chút đã.” Thế là Thỏ nằm dưới gốc cây, mắt díp lại, ngủ khì.

Rùa vẫn bước. Một bước, rồi một bước nữa. Rùa đi qua bụi cỏ, qua hòn đá, qua cả chỗ Thỏ đang ngủ.

Khi Thỏ tỉnh dậy thì mặt trời đã xuống thấp. Thỏ phóng thật nhanh, nhưng bác Rùa đã đứng ở bờ suối, mỉm cười chờ.

Thỏ gãi tai: “Bác giỏi quá. Lần sau cháu không ngủ quên nữa.”

Rồi hai bạn cùng cúi xuống uống nước suối mát.`],
  ['Truyện', 'Quạ khát nước', `Trưa hè nắng gắt, có một chú Quạ bay mãi mà chưa tìm được nước uống. Cổ Quạ khô khốc.

Bỗng Quạ thấy một cái bình bên hiên nhà. Trong bình có nước, nhưng nước ít quá, cổ bình lại cao. Quạ thò mỏ vào, không tới.

Quạ thử đẩy bình. Bình nặng, không nhúc nhích.

Quạ đứng nghĩ. Dưới sân có nhiều viên sỏi nhỏ. Quạ gắp một viên, thả vào bình. Tõm! Nước nhích lên một chút.

Quạ gắp thêm viên nữa. Tõm! Rồi viên nữa. Tõm! Nước dâng lên dần, dâng lên dần, tới gần miệng bình.

Quạ thò mỏ vào, uống một hơi thật đã.

“Từ từ nghĩ thì cũng ra cách,” Quạ nói, rồi vỗ cánh bay lên cành cây có bóng mát.`],
  ['Truyện', 'Kiến và Bồ câu', `Một chú Kiến ra suối uống nước, chẳng may trượt chân rơi tõm xuống dòng nước.

Trên cành cây, Bồ câu nhìn thấy. Bồ câu vội ngắt một chiếc lá thả xuống. Kiến bám vào chiếc lá, trôi dần vào bờ.

“Cảm ơn bạn Bồ câu!” Kiến nói thật to, dù giọng Kiến bé tí.

Mấy hôm sau, một người thợ săn đi vào rừng. Ông giương cung nhắm về phía cành cây nơi Bồ câu đang đậu. Bồ câu không hay biết gì.

Kiến nhìn thấy. Kiến bò thật nhanh tới, cắn vào chân ông một cái. “Ái!” Người thợ săn giật mình, mũi tên bay chệch đi.

Bồ câu nghe tiếng động, vỗ cánh bay vút lên cao.

Từ đó, một bạn bé tí và một bạn có cánh chơi thân với nhau. Khi một bạn cần, bạn kia luôn có mặt.`],
  ['Truyện', 'Bó đũa', `Ngày xưa, có hai anh em sống cùng cha. Lúc nhỏ hai anh em rất quý nhau, lớn lên lại hay cãi vã.

Một hôm, người cha đặt lên bàn một bó đũa. Ông gọi các con lại và bảo: “Ai bẻ gãy được bó đũa này, cha thưởng.”

Người anh cầm bó đũa, gồng tay mà bẻ. Không gãy. Người em thử, mặt đỏ bừng. Cũng không gãy.

Người cha tháo bó đũa ra, đưa cho mỗi con một chiếc. Rắc! Rắc! Chiếc nào cũng gãy ngay.

Người em nói: “Thưa cha, bẻ từng chiếc thì dễ mà.”

Người cha gật đầu: “Đúng vậy. Các con mà mỗi người một nơi thì yếu như từng chiếc đũa. Các con ở bên nhau, giúp nhau, thì chắc như cả bó.”

Hai anh em nhìn nhau rồi cùng cười. Tối hôm đó, cả nhà ăn cơm thật vui.`],
  ['Truyện', 'Trí khôn của ta đây', `Ngày xưa, bên bìa rừng, có bác nông dân đang cày ruộng cùng con trâu. Cọp đứng nhìn, thấy lạ lắm.

Lúc nghỉ, Cọp hỏi Trâu: “Bạn to thế, sao lại nghe lời người bé thế kia?”

Trâu đáp: “Vì người có trí khôn.”

Cọp liền tới gặp bác nông dân: “Trí khôn của bác đâu, cho tôi xem với.”

Bác nói: “Trí khôn tôi để ở nhà. Tôi về lấy, nhưng sợ anh ăn mất trâu. Anh để tôi buộc lại đã nhé.”

Cọp háo hức quá nên gật đầu. Bác buộc Cọp thật chắc vào gốc cây, rồi chất rơm chung quanh, châm lửa và bảo: “Trí khôn của ta đây!”

Lửa cháy đứt dây, Cọp vùng chạy thẳng vào rừng. Bộ lông vàng bị cháy sém thành từng vệt đen.

Trâu đứng xem, cười nghiêng cười ngả, va miệng vào tảng đá, gãy hết răng cửa hàm trên.

Người xưa kể rằng vì thế mà cọp có vằn, còn trâu thì không có răng cửa trên.`],
  ['Truyện', 'Cây khế', `Ngày xưa có hai anh em. Cha mẹ mất, người anh giữ hết nhà cửa ruộng vườn, chỉ cho em một túp lều và một cây khế.

Vợ chồng người em chăm cây mỗi ngày. Đến mùa, cây khế sai trĩu quả vàng.

Một con chim lớn bay tới ăn khế. Người em nói: “Chim ơi, nhà tôi chỉ có cây khế này thôi.”

Chim đáp: “Ăn một quả, trả cục vàng. May túi ba gang, mang đi mà đựng.”

Người em may cái túi đúng ba gang. Chim chở người em ra một hòn đảo đầy vàng. Người em chỉ nhặt vừa cái túi rồi về, từ đó sống no đủ và hay giúp bà con.

Người anh nghe chuyện, đòi đổi cả gia tài lấy cây khế. Chim lại tới và cũng dặn may túi ba gang. Nhưng người anh may cái túi thật to, nhét vàng đầy túi, đầy cả tay áo.

Bay ngang biển, chim mỏi cánh, bảo bỏ bớt vàng. Người anh ôm chặt, không chịu. Chim nghiêng cánh, người anh rơi xuống biển cùng túi vàng.

Còn người em vẫn ở bên cây khế, mùa nào cũng để dành quả chín cho chim.`]
].map(function (x) { return { nhom: x[0], ten: x[1], loi: x[2] }; });
