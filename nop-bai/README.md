# Nộp bài nói bằng file ghi âm

Trang: https://newtranxp.github.io/NewTran-G7/nop-bai/ (dùng chung cho lớp 6, 7, 8, 9, nằm riêng trong thư mục này, không đụng tới app lớp 7).

- Học sinh ghi họ tên, lớp, chọn chủ đề, gửi file ghi âm (hoặc ghi ngay trên trang), xem phiếu điểm, gửi ảnh phiếu vào Zalo hoặc tải về.
- Dùng lại máy chấm `newtran-cham-diem` và hộp nhận bài Google Script đang chạy. Bài gửi như "câu 6" (bài nói dài), chủ đề có thêm chữ "(nộp file)".
- Giới hạn 2 lần nộp mỗi ngày do hộp nhận bài đếm, chung với các app luyện nói.
- Phiếu và bài đang chấm dở nằm trong máy học sinh (IndexedDB `newtran-nop-bai`). Máy chủ không có chỗ xem lại phiếu từ máy khác.
- Link giao bài: `?lop=7A&cd=Chủ đề&de=Đề bài` (tạo bằng nút "Thầy cô tạo link giao bài").
- `lame.js`: thư viện nén MP3 @breezystack/lamejs 1.2.7 (LGPL-3.0). `font/`: Be Vietnam Pro, Patrick Hand (OFL).
- `sw.js` chỉ nhận file được chia sẻ từ app Ghi âm khi đã cài trang ra màn hình chính Android. Không lưu bộ nhớ đệm.
