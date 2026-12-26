// © New Tran. Giữ mọi quyền.
// Nhận khuôn mặt NGAY TRÊN MÁY học sinh để biết con có nhìn về phía máy không. Hình không được lưu, không gửi đi đâu.
// Giữ đúng bản 0.10.21: các bản mới của thư viện này gửi số liệu sử dụng về Google.
const GOC = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/";
let may = null;
export async function nap() {
  if (may) return may;
  const { FilesetResolver, FaceLandmarker } = await import(GOC + "vision_bundle.mjs");
  may = await FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(GOC + "wasm"), {
    baseOptions: { modelAssetPath: new URL("face_landmarker.task", import.meta.url).href, delegate: "CPU" },
    runningMode: "IMAGE", numFaces: 2, minFaceDetectionConfidence: 0.4, outputFacialTransformationMatrixes: true
  });
  return may;
}

export function doMat(kq, canh) { // canh: cạnh vùng đang xem (điểm ảnh)
  return (kq.faceLandmarks || []).map((m, i) => {
    const xa = (a, b) => Math.hypot(m[a].x - m[b].x, m[a].y - m[b].y) * canh, t = kq.facialTransformationMatrixes && kq.facialTransformationMatrixes[i];
    const d = t ? t.data : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], do_ = 180 / Math.PI, cao = Math.max(xa(234, 454) * 16 / 14, xa(10, 152));
    return { x: m[1].x * canh, y: m[1].y * canh, cao, ngang: Math.atan2(d[8], d[10]) * do_, doc: Math.asin(Math.max(-1, Math.min(1, d[9]))) * do_ };
  });
}

// Mặt nhỏ trong hình thì thư viện không nhận ra, nên cắt vuông quanh mặt rồi phóng lên mới nhận ra được
const ve = document.createElement("canvas"); ve.width = ve.height = 384;
const but = ve.getContext("2d", { willReadFrequently: true });
function xemVung(hinh, x, y, canh) {
  but.fillStyle = "#888"; but.fillRect(0, 0, 384, 384);
  but.drawImage(hinh, x, y, canh, canh, 0, 0, 384, 384);
  return doMat(may.detect(ve), canh).map((m) => ({ ...m, x: m.x + x, y: m.y + y }));
}
export function taoMat() {
  let cu = null, lan = 0;
  return (hinh) => {
    const w = hinh.videoWidth, h = hinh.videoHeight, n = Math.min(w, h), vung = [];
    if (cu) { const c = Math.min(n, Math.max(cu.cao * 5, n * 0.4)); vung.push([cu.x - c / 2, cu.y - c / 2, c]); } // quanh chỗ mặt lúc nãy
    const c = n * 0.62, y0 = (h - n) / 2;
    vung.push([(w - n) / 2, y0, n], [(w - c) / 2, h * 0.42 - c / 2, c], [w / 2 - n * 0.2, h * 0.4 - n * 0.2, n * 0.4]);
    if (!cu) for (const [px, py] of [[0.28, 0.35], [0.72, 0.35], [0.5, 0.7]]) vung.push([w * px - c / 2, h * py - c / 2, c]);
    let ds = [];
    for (const v of vung) { ds = xemVung(hinh, ...v); if (ds.length) break; }
    if (ds.length && ++lan % 2 === 0) { // cứ hai lần lại soi thêm một góc khác xem có ai nữa không
      const s = n * 0.7, goc = [[0, 0.4], [1, 0.4], [0.5, 0.4], [0.5, 0.75]][(lan / 2) % 4];
      for (const m of xemVung(hinh, (w - s) * goc[0], h * goc[1] - s / 2, s)) if (ds.every((d) => Math.hypot(d.x - m.x, d.y - m.y) > d.cao * 0.8)) ds.push(m);
    }
    ds.sort((a, b) => b.cao - a.cao); // mặt to nhất là học sinh
    cu = ds[0] || null;
    return { so: ds.length, ...(ds[0] || {}) };
  };
}

// Góc so với camera, đo thật trên máy tính của thầy Tân 26/12/2026:
// - nhìn màn hình tự nhiên, đọc từ trên xuống: dọc từ -9 tới +33, ngang tới 34. Vì vậy không so với tư thế lúc bấm nút: lúc đó con ngả đầu lên thì nhìn thẳng cũng thành cúi
// - cúi đọc giấy trước mặt: dọc từ -14 tới -20. Nhìn sang cửa sổ bên cạnh: ngang từ 38
// Độ "mắt nhìn xuống" của thư viện không dùng được: đọc màn hình bình thường đã lên tới 0,8
export function laQuay(ngang, doc, goc) {
  const g = goc || [0, 0], giua = Math.max(-12, Math.min(12, g[0]));
  return Math.abs(ngang - giua) > 35 || doc < Math.min(-12, Math.max(-6, g[1]) - 9);
}
export function theoDoi(hinh, moiLan) { // xem khoảng 3 hình mỗi giây cho nhẹ máy
  let dung = false, goc = null, dong = []; const gan = [], giuaBa = (i) => gan.map((g) => g[i]).sort((a, b) => a - b)[1]; // lấy số giữa của ba lần đo cho đỡ giật
  const mau = [], xem = taoMat();
  (async () => {
    while (!dung) {
      const t0 = performance.now();
      if (hinh.readyState >= 2 && hinh.videoWidth && !document.hidden) {
        try {
          const m = xem(hinh);
          if (m.so > 1) dong.push(Date.now());
          dong = dong.filter((t) => Date.now() - t < 5000);
          if (m.so) m.so = dong.length > 1 ? 2 : 1; // thấy ít nhất hai lần trong 5 giây mới tính là có thêm người
          if (m.so) { mau.push([m.ngang, m.doc]); if (mau.length > 6) mau.shift(); }
          if (m.so) { gan.push([m.ngang, m.doc]); if (gan.length > 3) gan.shift(); } else gan.length = 0;
          m.quay = m.so > 0 && gan.length === 3 && laQuay(giuaBa(0), giuaBa(1), goc);
          moiLan(m);
        } catch (e) { console.log("Giám sát:", e); }
      }
      await new Promise((r) => setTimeout(r, Math.max(120, 330 - (performance.now() - t0))));
    }
  })();
  return {
    chot() { const giua = (i) => mau.map((m) => m[i]).sort((a, b) => a - b)[mau.length >> 1] || 0; goc = [giua(0), giua(1)]; },
    dung() { dung = true; }
  };
}
