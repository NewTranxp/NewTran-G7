// © New Tran. Giữ mọi quyền.
// Nhận khuôn mặt NGAY TRÊN MÁY học sinh để biết con đứng xa hay gần, có quay đi không. Hình không được lưu, không gửi đi đâu.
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

// Mặt học sinh lớp 6-9 rộng khoảng 14 cm, cao khoảng 16 cm. Camera trước nhìn khoảng 70 độ theo cạnh dài, nên số đo có thể lệch chừng 20%.
export function doMat(kq, canh, dai) { // canh: cạnh vùng đang xem, dai: cạnh dài của cả hình (điểm ảnh)
  return (kq.faceLandmarks || []).map((m, i) => {
    const xa = (a, b) => Math.hypot(m[a].x - m[b].x, m[a].y - m[b].y) * canh, t = kq.facialTransformationMatrixes && kq.facialTransformationMatrixes[i];
    const d = t ? t.data : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], do_ = 180 / Math.PI, cao = Math.max(xa(234, 454) * 16 / 14, xa(10, 152));
    return { x: m[1].x * canh, y: m[1].y * canh, cao, cach: Math.round(0.714 * dai * 16 / cao), ngang: Math.atan2(d[8], d[10]) * do_, doc: Math.asin(Math.max(-1, Math.min(1, d[9]))) * do_ };
  });
}

// Đứng xa 1-2 mét thì mặt trong hình rất nhỏ, nên cắt vuông quanh mặt rồi phóng lên mới nhận ra được
const ve = document.createElement("canvas"); ve.width = ve.height = 384;
const but = ve.getContext("2d", { willReadFrequently: true });
function xemVung(hinh, x, y, canh) {
  const w = hinh.videoWidth, h = hinh.videoHeight;
  but.fillStyle = "#888"; but.fillRect(0, 0, 384, 384);
  but.drawImage(hinh, x, y, canh, canh, 0, 0, 384, 384);
  return doMat(may.detect(ve), canh, Math.max(w, h)).map((m) => ({ ...m, x: m.x + x, y: m.y + y }));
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
    ds.sort((a, b) => a.cach - b.cach);
    cu = ds[0] || null;
    return { so: ds.length, ...(ds[0] || {}) };
  };
}

export const DU_XA = 100, QUA_GAN = 80; // cm: phải đứng từ 1 mét mới bắt đầu, lúc nói lại gần dưới 80 cm mới ghi, chừa sai số
export function theoDoi(hinh, moiLan) { // xem khoảng 3 hình mỗi giây cho nhẹ máy
  let dung = false, goc = null, dong = []; const mau = [], xem = taoMat();
  (async () => {
    while (!dung) {
      const t0 = performance.now();
      if (hinh.readyState >= 2 && hinh.videoWidth && !document.hidden) {
        try {
          const m = xem(hinh);
          if (m.so > 1) dong.push(Date.now());
          dong = dong.filter((t) => Date.now() - t < 5000);
          if (m.so) m.so = dong.length > 1 ? 2 : 1; // thấy ít nhất hai lần trong 5 giây mới tính là có thêm người
          if (m.so && !goc) { mau.push([m.ngang, m.doc]); if (mau.length > 6) mau.shift(); }
          m.quay = !!(m.so && goc && (Math.abs(m.ngang - goc[0]) > 24 || goc[1] - m.doc > 15)); // so với lúc con đứng sẵn sàng. Máy đo hụt khoảng một phần ba, tức là quay hoặc cúi thật chừng 25-35 độ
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
