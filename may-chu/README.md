# Máy chủ của app Nộp bài nói

© New Tran. Giữ mọi quyền.

Một Google Script gắn trong Google Sheet "New Tran - Nộp bài nói", tài khoản tranngoctanxpxtnd. Trang học sinh và trang quản trị nằm ở kho `NewTran-G7`, thư mục `nop-bai/`.

## Cài
1. Tạo Google Sheet, vào Tiện ích mở rộng > Apps Script, dán `Code.gs`, lưu.
2. Chọn hàm `caiDat`, bấm Chạy, cấp quyền. Sheet có bốn bảng và một mã chủ (CHU-...).
3. Triển khai > Tùy chọn triển khai mới > Ứng dụng web. Thực thi bằng tên: Tôi. Người có quyền truy cập: Bất kỳ ai.
4. Dán địa chỉ `/exec` vào `MAY_CHU` trong `index.html` và `quan-tri.html`.

Sửa mã thì cập nhật bản triển khai cũ (Quản lý các tùy chọn triển khai > bút chì > Phiên bản mới), không tạo bản mới, để địa chỉ không đổi.

## Có gì
- Mã kích hoạt: cùng cách với Phòng nói New Tran (một mã một máy, tự đổi 2 lần trong 30 ngày).
- Khóa AI: Cloudflare, Groq, OpenAI, Claude, hãng khác theo chuẩn OpenAI. Cất trong Thuộc tính tập lệnh. Khóa hết lượt thì tự sang khóa sau. Không nhận khóa Gemini vì điều khoản cấm dùng với người dưới 18 tuổi.
- Hướng dẫn chấm: bản soạn sẵn `HUONG_DAN_GOC`, quản trị và giáo viên tải lên bản khác theo khối, kèm tỉ lệ điểm.
- Chấm bù mỗi 5 phút: học sinh nộp xong đóng máy vẫn có điểm.
