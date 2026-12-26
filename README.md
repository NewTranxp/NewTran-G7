# Máy chủ "Nộp bài nói tiếng Anh" (New Tran)
- `may-chu/Code.gs`: mã dán vào Google Apps Script của Sheet "New Tran - Nộp bài nói" (Gmail tranngoctanxpxtnd).
- `thu/`: bộ thử tự động. Chạy `bash thu/chuan-bi.sh` rồi làm theo dòng cuối.
- `thu/thu4.mjs`: thử chống nhìn bài. `node thu4.mjs` cho mức Nhẹ, Vừa và lúc camera hỏng. `CAM=<video.mjpeg> node thu4.mjs cam` cho mức Chặt, cần video 640x480 có mặt người (đã dùng ảnh astronaut của scikit-image) và thư mục `mediapipe/` là gói npm @mediapipe/tasks-vision@0.10.21.
- Trang học sinh và trang thầy cô nằm ở nhánh `main`, thư mục `nop-bai/`.

© New Tran. Giữ mọi quyền.
