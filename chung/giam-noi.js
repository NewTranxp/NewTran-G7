// © New Tran. Giữ mọi quyền.
// NỘI QUY TRƯỚC KHI NÓI, dùng chung cho các app nói New Tran (lớp 6, 7, 8, 9, Phòng nói và app Nộp bài nói).
// Đầu mỗi lượt luyện nói, con bấm vào câu đầu tiên thì app đọc và hiện nội quy một lần, con bấm "Con đã hiểu" mới vào câu. Lúc đang nói thì không nhắc gì nữa.
// Không dùng camera. App chỉ âm thầm đếm số lần con chuyển sang tab hay app khác lúc đang nói để ghi chú cho thầy cô.
// Bản cũ có camera và nhắc giữa chừng nằm ở nhánh ban-co-camera.
(() => {
  const GOC = new URL("../", document.currentScript.src).href; // thư mục gốc của app lớp 7
  const NOI_QUY = ["Không mở trang khác hay ứng dụng khác.", "Không nhìn bài, không đọc từ giấy hay điện thoại.", "Tự nói, không nhờ người khác nhắc.", "Ngồi gần máy, nói to và rõ."]; // đổi chữ thì thu lại chung/tieng/noi-quy.mp3
  const LAU = 1.2; // giây: chuyển trang ngắn hơn thì bỏ qua
  let khung = null, loa = null, dangMo = false;

  function taiLoa() { if (!loa) { loa = new Audio(GOC + "chung/tieng/noi-quy.mp3"); loa.preload = "auto"; } return loa; }
  function dung() {
    const css = document.createElement("style");
    css.textContent = `#ntQuy{position:fixed;inset:0;z-index:99995;display:grid;place-items:center;padding:16px;background:rgba(24,20,48,.72);overflow:auto}#ntQuy[hidden]{display:none}
#ntQuy>div{width:min(520px,100%);box-sizing:border-box;padding:24px 22px;border-radius:12px;background:#fff;color:#221d3d;font:500 18px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}
#ntQuy h2{margin:0;font-size:23px;line-height:1.3;color:#3f2a8c}#ntQuy ol{margin:14px 0 0;padding-left:1.4em}#ntQuy li{margin:8px 0;padding-left:4px}#ntQuy p{margin:14px 0 0;font-size:15px;color:#5d5879}
#ntQuy button{display:block;width:100%;min-height:54px;margin-top:18px;border:0;border-radius:8px;background:#3f2a8c;color:#fff;font:700 18px system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer}#ntQuy button:focus-visible{outline:3px solid #1b86e0;outline-offset:3px}`;
    document.head.append(css);
    khung = document.createElement("div"); khung.id = "ntQuy"; khung.hidden = true;
    khung.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="ntQuyTen"><h2 id="ntQuyTen">Nội quy trước khi nói</h2><ol>${NOI_QUY.map((c) => `<li>${c}</li>`).join("")}</ol><p>Con chuyển sang trang khác lúc đang nói thì app ghi chú cho thầy cô.</p><button type="button">Con đã hiểu</button></div>`;
    document.body.append(khung);
  }
  // tiep chạy ngay trong lúc con bấm nút, để điện thoại vẫn cho app đọc câu hỏi và mở micro
  function noiQuy(tiep) {
    if (dangMo) return;
    if (!khung) dung();
    dangMo = true; khung.hidden = false;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    const l = taiLoa(); try { l.currentTime = 0; } catch (e) {}
    const p = l.play(); if (p) p.catch((e) => console.log("Nội quy:", e)); // không phát được tiếng thì con đọc chữ
    const nut = khung.querySelector("button"); nut.focus({ preventScroll: true });
    nut.onclick = () => { l.pause(); khung.hidden = true; dangMo = false; tiep(); };
  }

  // App luyện nói: chen vào trước cú bấm đầu tiên của mỗi lượt (chọn câu, nghe câu hỏi hoặc bắt đầu nói)
  let daDoc = false;
  function gan() {
    const NUT = "#qPick button, [data-qindex], #speakQuestionBtn, #startBtn";
    document.addEventListener("click", (e) => {
      const n = e.isTrusted && !daDoc && e.target.closest && e.target.closest(NUT); // app tự bấm thì không tính
      if (!n || n.disabled) return;
      e.stopPropagation(); e.preventDefault();
      noiQuy(() => { daDoc = !!document.getElementById("topicSelect"); n.click(); }); // Phòng nói không có ô chọn chủ đề: mỗi lần vào bài là một lượt
    }, true);
    document.addEventListener("change", (e) => { if (e.target.matches && e.target.matches("#gradeSelect, #topicSelect")) daDoc = false; }); // đổi chủ đề là lượt mới
    addEventListener("pointerdown", taiLoa, { once: true });
  }

  // ---------- Đếm số lần chuyển trang lúc đang nói, chỉ để ghi chú cho thầy cô ----------
  function batDau() { // gọi đúng lúc bắt đầu ghi âm, trả về { xong() }
    const tu = Date.now(), ds = [], gio = () => (Date.now() - tu) / 1000; let an = null, kq = null;
    const het = () => { if (an !== null && gio() - an >= LAU) ds.push([an, gio() - an]); an = null; };
    const xet = () => { if (document.hidden) { if (an === null) an = gio(); } else het(); };
    document.addEventListener("visibilitychange", xet);
    return { xong() {
      if (kq) return kq;
      document.removeEventListener("visibilitychange", xet); het();
      return kq = { giay: Math.round(gio()), roi: ds.length, roiGiay: Math.round(ds.reduce((s, d) => s + d[1], 0)), moc: ds.slice(0, 20).map((d) => [Math.round(d[0]), "roi", Math.round(d[1])]) };
    } };
  }
  // ds: [[tên câu, kết quả], ...]. Trả về lời ghi chú cho thầy cô, rỗng nếu không có gì
  const tong = (ds) => ds.filter(([, g]) => g && g.roi).map(([ten, g]) => `${ten}: rời trang ${g.roi} lần, ${g.roiGiay} giây`).join("; ");

  const khong = () => {};
  window.NTGiam = { MUC: 1, gan, noiQuy, batDau, tong,
    truoc: async () => true, tat: khong, moLoa: khong, noi: khong, imNoi: khong, coTieng: () => true }; // các tên cũ, trang còn lưu trong máy học sinh có thể vẫn gọi
  if (location.pathname.includes("/NewTran-Phong-Noi")) gan();
})();
