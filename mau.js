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
