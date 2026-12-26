# Phần dùng chung cho các app nói New Tran
- `giam-noi.js`: đọc và hiện nội quy trước câu đầu tiên của mỗi lượt luyện nói, và đếm số lần học sinh chuyển sang trang khác lúc đang nói. Mọi app nạp file này từ https://newtranxp.github.io/NewTran-G7/chung/giam-noi.js. Không dùng camera.
- `tieng/noi-quy.mp3`: lời đọc nội quy. Tạo bằng Piper, giọng vi_VN vais1000 (dữ liệu VAIS1000, giấy phép CC BY 4.0, https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus). Muốn dùng giọng thầy cô thì thay bằng file mp3 cùng tên. Đổi chữ nội quy thì sửa `NOI_QUY` trong `giam-noi.js` và thu lại file này.
- Bản cũ có camera nằm ở nhánh `ban-co-camera`.

© New Tran. Giữ mọi quyền.
