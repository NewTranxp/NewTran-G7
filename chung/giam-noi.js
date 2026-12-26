// © New Tran. Giữ mọi quyền.
// CHỐNG NHÌN BÀI KHI NÓI, dùng chung cho các app luyện nói New Tran (lớp 6, 7, 8, 9 và Phòng nói).
// Camera chỉ được xem ngay trên máy học sinh: hình không lưu, không gửi đi đâu. App chỉ nhắc con và ghi chú số giây để thầy cô xem lại, không kết luận con gian lận.
// Đổi mức cho mọi app ở dòng dưới: 0 tắt hẳn, 1 chỉ canh rời trang, 2 thêm camera.
(() => {
  const MUC = 2;
  const GOC = new URL("../", document.currentScript.src).href; // thư mục gốc của app lớp 7
  const LAU = { roi: 1.2, chia: 2, quay: 1.2, vang: 1.2, dong: 1 }; // ngắn hơn thì bỏ qua
  const nghi = (ms) => new Promise((r) => setTimeout(r, ms));
  let gs = null, luong = null, mat = null, hong = "", ac = null, dangNoi = null, henTat = 0, o = null;

  function dung() { // tạo khung hình, lời nhắc một lần
    if (o) return o;
    const css = document.createElement("style");
    css.textContent = `#ntCam{position:fixed;top:10px;right:10px;z-index:99990;width:104px;border:5px solid #6d62a8;border-radius:8px;overflow:hidden;background:#000;pointer-events:none}#ntCam.dung{border-color:#1fa971}#ntCam.sai{border-color:#e5a100}
#ntCam video{display:block;width:100%;height:78px;object-fit:cover;transform:scaleX(-1)}#ntCam p{margin:0;padding:3px 4px;font:600 12px/1.3 system-ui,sans-serif;color:#fff;background:#1d1740;text-align:center}
#ntNhac{position:fixed;inset:0 0 auto 0;z-index:99995;margin:0;padding:18px 16px;background:#a3121f;color:#fff;font:700 clamp(22px,6vw,38px)/1.25 system-ui,sans-serif;text-align:center}
#ntNhac.cho{background:#3f2a8c}
#ntTin{position:fixed;left:12px;right:12px;bottom:14px;z-index:99994;max-width:620px;margin:0 auto;padding:13px 16px;border-radius:8px;background:#1d1740;color:#fff;font:500 16px/1.5 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)}
#ntCam[hidden],#ntNhac[hidden],#ntTin[hidden]{display:none!important}.nt-ghi{margin:10px 0 0;font-size:14px;line-height:1.5}`;
    document.head.append(css);
    const h = document.createElement("div");
    h.innerHTML = `<div id="ntCam" hidden><video muted playsinline></video><p></p></div><p id="ntNhac" role="alert" hidden></p><p id="ntTin" role="status" hidden></p>`;
    document.body.append(h);
    const q = (s) => h.querySelector(s);
    return o = { cam: q("#ntCam"), camHinh: q("#ntCam video"), camChu: q("#ntCam p"), nhac: q("#ntNhac"), tin: q("#ntTin") };
  }
  let henTin = 0;
  function tin(chu, giay) { dung(); clearTimeout(henTin); o.tin.textContent = chu; o.tin.hidden = !chu; if (chu) henTin = setTimeout(() => { o.tin.hidden = true; }, (giay || 9) * 1000); }
  let henTo = 0;
  function baoTo(chu, ms) { clearTimeout(henTo); nhacTo(chu); o.nhac.classList.toggle("cho", !!chu); if (chu && ms) henTo = setTimeout(() => { if (o.nhac.classList.contains("cho")) baoTo(""); }, ms); } // báo tình trạng, nền tím
  function nhacTo(chu) { if (chu) { clearTimeout(henTo); o.nhac.classList.remove("cho"); } if (o.nhac.textContent !== chu) o.nhac.textContent = chu; o.nhac.hidden = !chu; }

  // ---------- Camera ----------
  async function moCamera(hinh) {
    clearTimeout(henTat);
    if (!(luong && luong.getVideoTracks().some((t) => t.readyState === "live"))) {
      hong = "";
      try { luong = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } }); }
      catch (e) { luong = null; hong = e && e.name === "NotAllowedError" ? "chưa cho phép camera" : "máy không mở được camera"; return false; }
    }
    hinh.srcObject = luong; hinh.play().catch(() => {});
    if (!gs) {
      try { gs = await Promise.race([import(GOC + "nop-bai/thu-vien/giam-sat.js").then(async (m) => { await m.nap(); return m; }), nghi(90000).then(() => { throw new Error("lau"); })]); }
      catch (e) { console.log("Giám sát:", e); hong = "máy hoặc mạng yếu, chưa tải được phần camera"; return false; }
    }
    return true;
  }
  function tatCamera() {
    clearTimeout(henTat);
    if (mat) { mat.dung(); mat = null; }
    if (luong) { luong.getTracks().forEach((t) => t.stop()); luong = null; }
    if (o) { o.camHinh.srcObject = null; o.cam.hidden = true; nhacTo(""); }
  }

  // ---------- Đếm giây và nhắc ----------
  function keu() {
    if (!ac) return;
    try { [[660, 0], [500, 0.2]].forEach(([tan, sau]) => { const s = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + sau; s.frequency.value = tan; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); s.connect(g).connect(ac.destination); s.start(t); s.stop(t + 0.2); }); } catch (e) {}
  }
  // Chia đôi màn hình để đọc cửa sổ bên cạnh: cửa sổ app nhỏ hơn hẳn màn hình
  function chiaMan() {
    const a = [outerWidth, outerHeight].sort((x, y) => x - y), b = [screen.availWidth, screen.availHeight].sort((x, y) => x - y), it = matchMedia("(pointer: coarse)").matches ? 0.68 : 0.8;
    return a[0] > 0 && b[0] > 0 && (a[0] < b[0] * it || a[1] < b[1] * it);
  }
  // ---------- Giọng nói nhắc con ----------
  // Đang đọc lời nhắc thì tạm ngừng ghi âm, đọc xong ghi tiếp, để tiếng nhắc không lọt vào bài nói làm sai điểm
  const cacMay = new Set(), tieng = {};
  if (window.MediaRecorder) {
    const cu = MediaRecorder.prototype.start;
    MediaRecorder.prototype.start = function (...a) { cacMay.add(this); this.addEventListener("stop", () => cacMay.delete(this), { once: true }); return cu.apply(this, a); };
  }
  function moLoa() { // phải gọi lúc con vừa bấm nút thì điện thoại mới cho phát tiếng
    const AC = window.AudioContext || window.webkitAudioContext;
    try { ac = ac || new AC(); if (ac.state !== "running") ac.resume(); } catch (e) { return; }
    ["roi", "ve", "quay", "vang", "dong", "chia"].forEach((k) => {
      if (k in tieng) return;
      tieng[k] = null;
      fetch(GOC + "chung/tieng/" + k + ".mp3").then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => new Promise((ok, loi) => ac.decodeAudioData(b, ok, loi))).then((b) => { tieng[k] = b; }).catch((e) => { console.log("Lời nhắc:", k, e); delete tieng[k]; });
    });
  }
  const coTieng = () => !!(ac && tieng.quay && tieng.ve);
  function noi(k) {
    if (dangNoi) return;
    if (navigator.vibrate) try { navigator.vibrate(180); } catch (e) {}
    if (!ac || !tieng[k]) return keu(); // chưa tải được giọng thì kêu bíp
    if (ac.state !== "running") try { ac.resume(); } catch (e) {}
    const dung = [...cacMay].filter((r) => r.state === "recording"), loa = ac.createBufferSource();
    dung.forEach((r) => { try { r.pause(); } catch (e) {} });
    const toi = dangNoi = { het(tiep) {
      if (dangNoi !== toi) return;
      dangNoi = null; clearTimeout(hen); try { loa.onended = null; loa.stop(); } catch (e) {}
      if (tiep) dung.forEach((r) => { if (r.state === "paused") try { r.resume(); } catch (e) {} });
    } };
    const hen = setTimeout(() => toi.het(true), tieng[k].duration * 1000 + 1200); // tab bị treo thì vẫn ghi tiếp
    loa.buffer = tieng[k]; loa.connect(ac.destination); loa.onended = () => setTimeout(() => toi.het(true), 250);
    loa.start();
  }
  const imNoi = () => { if (dangNoi) dangNoi.het(false); }; // con bấm dừng giữa chừng: app tự lo máy ghi

  function taoSo(dai) {
    const tu = Date.now(), dang = {}, ds = [], gio = () => (Date.now() - tu) / 1000;
    let lanKeu = 0, saiTu = 0, daGoi = false, henKeu = 0, ten = "", chuRoi = "", henChu = 0;
    const dong = (k, t) => { if (k in dang) { if (t - dang[k] >= LAU[k]) ds.push([dang[k], k, t - dang[k]]); delete dang[k]; } };
    const ghi = (k, co) => { const t = gio(); if (!co) dong(k, t); else if (!(k in dang)) dang[k] = t; };
    const xet = () => { // trang vẫn hiện mà con bấm sang cửa sổ khác thì chỉ nhắc một lần, vì có khi con vẫn đang nhìn đúng trang này
      const co = document.hidden || !document.hasFocus(), cu = dang.roi;
      if (co === (cu !== undefined)) return;
      ghi("roi", co); clearInterval(henKeu); if (co) daGoi = false;
      if (co) { ten = ten || document.title; document.title = "Quay lại bài nói ngay con nhé"; henKeu = setInterval(() => { if (!document.hidden && daGoi) return; if (Date.now() - lanKeu > 5500) { lanKeu = Date.now(); daGoi = true; noi("roi"); } }, 1000); return; }
      document.title = ten || document.title; ten = "";
      const giay = gio() - cu;
      if (giay < LAU.roi) return;
      chuRoi = `Con vừa rời trang ${Math.round(giay)} giây. Đang nói thì con đừng rời trang nhé`;
      dung(); if (!daGoi) { lanKeu = Date.now(); noi("ve"); } hien("", true); // lúc ở tab khác đã nghe nhắc rồi thì thôi
      clearTimeout(henChu); henChu = setTimeout(() => { chuRoi = ""; hien("", false); }, 6000);
    };
    function hien(sai, lau) { // có giọng nói rồi thì không hiện chữ nhắc, chỉ đổi màu khung. Giọng chưa tải được mới hiện chữ
      const chu = chuRoi || sai, to = (lau || !!chuRoi) && !coTieng();
      if (to || !o.nhac.classList.contains("cho")) nhacTo(to ? chu : ""); o.cam.className = chu ? "sai" : "dung"; o.camChu.textContent = "Đang nói";
    }
    const nhin = setInterval(() => ghi("chia", chiaMan()), 700);
    document.addEventListener("visibilitychange", xet); addEventListener("blur", xet); addEventListener("focus", xet);
    return {
      hinh(m) {
        ghi("quay", !!m.quay); ghi("vang", !m.so); ghi("dong", m.so > 1);
        const sai = chiaMan() ? "Con mở app hết màn hình nhé" : !m.so ? "Camera chưa thấy mặt con" : m.so > 1 ? "Trong khung có thêm mặt người khác" : m.quay ? "Con ngẩng lên, nhìn về phía máy nhé" : "";
        if (!sai) saiTu = 0; else if (!saiTu) saiTu = Date.now();
        const lau = !!sai && Date.now() - saiTu > 1600;
        if (lau && Date.now() - lanKeu > 6500) { lanKeu = Date.now(); noi(chiaMan() ? "chia" : !m.so ? "vang" : m.so > 1 ? "dong" : "quay"); }
        hien(sai, lau);
      },
      xong() {
        document.removeEventListener("visibilitychange", xet); removeEventListener("blur", xet); removeEventListener("focus", xet);
        imNoi(); clearInterval(nhin); clearInterval(henKeu); clearTimeout(henChu); if (ten) document.title = ten; if (o) nhacTo("");
        const t = gio(); Object.keys(dang).forEach((k) => dong(k, t));
        const giu = ds.filter((d) => d[1] === "roi" || d[0] < t - 2), tong = (k) => Math.round(giu.filter((d) => d[1] === k).reduce((s, d) => s + d[2], 0)); // cuối bài con nhìn xuống bấm dừng
        return { dai, giay: Math.round(t), roi: giu.filter((d) => d[1] === "roi").length, roiGiay: tong("roi"), chia: tong("chia"), quay: tong("quay"), vang: tong("vang"), dong: tong("dong") };
      }
    };
  }
  const chuMot = (g) => { // câu ngắn thì mức nhắc thấp hơn bài nói dài
    const it = g.dai ? 8 : 4;
    return [g.roi && `rời trang ${g.roi} lần, ${g.roiGiay} giây`, g.chia >= 3 && `không mở app hết màn hình ${g.chia} giây`, g.quay >= it && `quay đi hoặc cúi xuống ${g.quay} giây`, g.vang >= it && `camera không thấy mặt ${g.vang} giây`, g.dong >= 3 && `có thêm người trong khung ${g.dong} giây`].filter(Boolean).join(", ");
  };

  // ---------- Trước khi nói ----------
  let so = null, moiHinh = null;
  function theo(hinh) { if (mat) mat.dung(); mat = gs.theoDoi(hinh, (m) => { if (so) so.hinh(m); else if (moiHinh) moiHinh(m); }); }

  async function choMat() { // câu ngắn: chỉ cần camera thấy mặt con
    dung(); o.cam.hidden = false; o.cam.className = ""; o.camChu.textContent = "Đang mở camera"; baoTo("Đang mở camera, con đợi chút. Trình duyệt hỏi thì con bấm Cho phép");
    if (!(await moCamera(o.camHinh))) { baoTo(""); o.cam.hidden = true; tin(`Không dùng được camera (${hong}). Con vẫn nói được, app sẽ ghi chú cho thầy cô.`); return true; }
    if (!mat) theo(o.camHinh);
    let thay = 0; o.camChu.textContent = "Con nhìn vào máy"; baoTo("Con nhìn vào máy để bắt đầu");
    moiHinh = (m) => { thay = m.so ? thay + 1 : 0; o.cam.className = m.so ? "dung" : "sai"; };
    for (let i = 0; i < 80 && thay < 3; i++) await nghi(100);
    moiHinh = null; mat.chot(); baoTo(typeof isRecording === "undefined" ? "Con sẵn sàng nhé" : "Con bắt đầu nói nhé", 1800);
    return true;
  }
  async function truoc() {
    hong = "";
    if (MUC < 2) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { hong = "máy không mở được camera"; return true; }
    moLoa();
    try { return await choMat(); }
    catch (e) { console.log("Giám sát:", e); hong = hong || "lỗi camera"; tatCamera(); return true; }
  }

  // ---------- Lúc đang nói ----------
  function batDau(ten, dai) { // gọi đúng lúc bắt đầu ghi âm, trả về { xong() }. dai: bài nói dài
    if (!MUC) return { xong: () => null };
    dung(); clearTimeout(henTat);
    if (so) so.xong();
    const s = so = taoSo(!!dai), cam = !!mat, ly = hong;
    if (mat) mat.chot();
    let kq;
    return { xong() {
      if (kq) return kq;
      const g = s.xong();
      if (so === s) { so = null; o.cam.className = ""; o.camChu.textContent = "Đã dừng ghi"; henTat = setTimeout(tatCamera, 90000); }
      kq = { ...g, cam, lyDo: ly };
      const chu = chuMot(kq), con = typeof isRecording !== "undefined" && isRecording; // app tự ngừng ghi vì câu đã đủ giờ mà con chưa bấm Dừng
      if (con) { baoTo("Câu này đã đủ giờ ghi. Con bấm Dừng để sang câu khác", 6000); if (!chu) return kq; }
      if (chu) tin(`App ghi nhận${ten ? " " + ten : ""}: con ${chu}. Thầy cô sẽ thấy điều này. Con nên nói lại câu này.`, 14);
      return kq;
    } };
  }
  // ds: [[tên câu, kết quả], ...]. Trả về lời ghi chú cho thầy cô, rỗng nếu không có gì đáng nói
  function tong(ds) {
    const co = ds.filter(([, g]) => g), y = co.map(([ten, g]) => { const c = chuMot(g); return c && `${ten}: ${c}`; }).filter(Boolean);
    const khong = MUC === 2 ? co.filter(([, g]) => !g.cam) : [];
    if (khong.length) y.push(`Không dùng camera ở ${khong.length === ds.length ? "cả bài" : khong.map(([t]) => t.toLowerCase()).join(", ")}${khong[0][1].lyDo ? ` (${khong[0][1].lyDo})` : ""}`);
    return y.join("; ");
  }
  // Chen vào trước nút bắt đầu nói của app: camera sẵn sàng rồi mới bấm giùm nút đó
  function gan(nut) {
    if (!MUC || !nut) return;
    let qua = false, dang = false;
    document.addEventListener("click", async (e) => {
      if (!e.target.closest || !nut.contains(e.target) || nut.disabled) return;
      if (qua) return;
      e.stopPropagation(); e.preventDefault();
      if (dang) return;
      dang = true; let ok = true;
      try { ok = await truoc(); } finally { dang = false; }
      if (ok) { qua = true; try { nut.click(); } finally { qua = false; } }
    }, true);
    if (MUC === 2) {
      addEventListener("pointerdown", () => { moLoa(); import(GOC + "nop-bai/thu-vien/giam-sat.js").then((m) => m.nap()).catch(() => {}); }, { once: true }); // tải trước để lúc bấm nói khỏi chờ
      const p = document.createElement("p"); p.className = "nt-ghi";
      p.textContent = "Khi con nói, app mở camera để biết con có nhìn về phía máy không. Hình chỉ xem ngay trên máy con, không lưu, không gửi đi. Con rời trang, quay đi hay cúi xuống lâu thì app nói nhắc con và ghi chú cho thầy cô. Con ngồi gần máy, nói to và rõ.";
      (nut.parentElement || nut).insertAdjacentElement("afterend", p);
    }
  }
  addEventListener("pagehide", tatCamera);
  window.NTGiam = { MUC, moLoa, noi, imNoi, coTieng, truoc, batDau, tong, gan, tat: tatCamera };
})();
