# Nộp bài nói tiếng Anh

- Trang học sinh: https://newtranxp.github.io/NewTran-G7/nop-bai/ (chung cho lớp 6, 7, 8, 9)
- Trang thầy cô: https://newtranxp.github.io/NewTran-G7/nop-bai/quan-tri.html

Thư mục này đứng riêng, không đụng tới app lớp 7 và không dùng chung máy chấm hay hộp nhận bài với các app luyện nói khác.

## Máy chủ
- Google Apps Script gắn trong Google Sheet "New Tran - Nộp bài nói", Gmail tranngoctanxpxtnd. Mã nguồn ở nhánh `nop-bai-may-chu`, file `may-chu/Code.gs`.
- Sửa mã xong: dán vào Apps Script, lưu, rồi Triển khai > Quản lý các tùy chọn triển khai > bút chì > Phiên bản mới. Không chọn "Tùy chọn triển khai mới" vì địa chỉ `/exec` sẽ đổi.
- Thêm bảng hoặc cột mới thì chạy lại hàm `caiDat`.
- Khóa AI nằm trong Thuộc tính tập lệnh, gắn ở trang thầy cô, không ghi trong mã.
- Không dùng Gemini API: điều khoản của Google không cho dùng trong trang mà người dưới 18 tuổi có thể vào.

## Trang
- Đổi giao diện: tăng `PHIEN_BAN` trong `index.html` và số trong `phien-ban.txt` cho bằng nhau, máy học sinh sẽ được nhắc tải lại.
- Mỗi mã học sinh nộp 1 lần mỗi ngày. Chỗ khóa thật là `TOI_DA_MOI_HS` trong `Code.gs`; `MOI_NGAY` trong `index.html` chỉ để hiện chữ, đổi thì đổi cả hai.
- Chống nhìn bài: thầy cô chọn mức Nhẹ, Vừa, Chặt ở trang thầy cô (cột `Chống nhìn bài` trong bảng Giáo viên). `thu-vien/giam-sat.js` nhận khuôn mặt ngay trên máy học sinh, chỉ gửi số giây về máy chủ, không lưu và không gửi hình. Giữ đúng @mediapipe/tasks-vision 0.10.21, vì các bản mới gửi số liệu sử dụng về Google.
- Lời nhắc bằng giọng nói lấy từ `../chung/tieng/`, lúc đọc thì tạm ngừng ghi âm.
- Link giao bài: `?cd=Chủ đề&de=Đề bài`, hoặc `?bai=<mã bài mẫu>`.
- `bai-mau.json`: lời bài mẫu có sẵn của từng chủ đề, tiếng lấy từ kho New-Tran-Speaking-App (thẻ `giong-1`).
- `sw.js` chỉ nhận file được chia sẻ từ app Ghi âm khi đã cài trang ra màn hình chính Android.

## Thư viện
`lame.js`: @breezystack/lamejs 1.2.7 (LGPL-3.0). `thu-vien/`: SheetJS, write-excel-file, pdf.js, mô hình `face_landmarker.task` của Google MediaPipe (Apache-2.0). `font/`: Be Vietnam Pro, Patrick Hand (OFL).

© New Tran. Giữ mọi quyền.
