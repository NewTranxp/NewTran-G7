# Máy chủ "Nộp bài nói tiếng Anh" (New Tran)
- `may-chu/Code.gs`: mã dán vào Google Apps Script của Sheet "New Tran - Nộp bài nói" (Gmail tranngoctanxpxtnd).
- `thu/`: bộ thử tự động. Chạy `bash thu/chuan-bi.sh` rồi làm theo dòng cuối.
- `thu/thu4.mjs`: nội quy trước khi ghi và ghi chú rời trang ở app nộp bài. `thu/thu5.mjs <app>`: các app luyện nói. Chạy `thu2.mjs` với `TUQUY=1`.
- Trang học sinh và trang thầy cô nằm ở nhánh `main`, thư mục `nop-bai/`.

© New Tran. Giữ mọi quyền.

## Cập nhật 26/12/2026, 18 giờ 45: xoay vòng khóa cho mọi app luyện nói

- Sáu app luyện nói đã đổi `DRIVE_BOX_URL` sang hộp mới (Gmail tranngoctanxpxtnd, đuôi `...F5tIGBiA`). Đừng đổi về hộp cũ: hộp cũ chỉ biết Cloudflare, hết lượt là bài chờ tới sáng.
- Phòng nói đã có phần chuyển khóa giống các app lớp 6 đến 9 (`byKeys` trong `index.html`).
- `thu/thu6.mjs <app>` với `HET=1` thử Cloudflare hết lượt, `HET=2` thử mọi khóa đều hết. `thu/va-xoay-khoa.py` là bản vá.
- Đã chạy thật lúc 18 giờ 39: Cloudflare hết lượt, BÀI THỬ 5 vẫn được Groq chấm bù.
