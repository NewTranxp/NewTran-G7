// Đổi file tiếng bất kỳ của thầy cô thành MP3 gọn (24 kHz, một kênh, 64 kbps) và ghi âm bài mẫu
window.AmThanh = (() => {
  const RATE = 24000;
  let nap = null;
  const lame = () => nap = nap || new Promise((ok, no) => { const s = document.createElement("script"); s.src = "lame.js"; s.onload = ok; s.onerror = () => { nap = null; no(new Error("mang")); }; document.head.appendChild(s); });
  async function sangMp3(blob, bao) {
    const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext, ctx = new Ctx(1, 1, RATE), buf = await blob.arrayBuffer();
    const a = await new Promise((ok, no) => { const p = ctx.decodeAudioData(buf, ok, no); if (p && p.catch) p.catch(no); });
    const n = a.length, k = Math.min(2, a.numberOfChannels), kenh = Array.from({ length: k }, (_, i) => a.getChannelData(i));
    let dinh = 0.001; for (let i = 0; i < n; i++) { let v = 0; for (const c of kenh) v += c[i] / k; dinh = Math.max(dinh, Math.abs(v)); }
    const tang = Math.min(4, 0.92 / dinh), pcm = new Int16Array(n); for (let i = 0; i < n; i++) { let v = 0; for (const c of kenh) v += c[i] / k; pcm[i] = v * tang * 32767; }
    await lame();
    const enc = new lamejs.Mp3Encoder(1, RATE, 64), ra = [];
    for (let i = 0, d = 1; i < n; i += 1152, d++) { ra.push(new Uint8Array(enc.encodeBuffer(pcm.subarray(i, i + 1152)))); if (d % 60 === 0) { bao(Math.round(i / n * 100)); await new Promise((r) => setTimeout(r, 0)); } }
    ra.push(new Uint8Array(enc.flush()));
    return { bytes: new Uint8Array(await new Blob(ra).arrayBuffer()), dai: a.duration };
  }
  async function ghi() { // trả về hàm dừng, dừng xong có blob
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true }), phan = [], rec = new MediaRecorder(mic);
    rec.ondataavailable = (e) => { if (e.data.size) phan.push(e.data); };
    rec.start(1000);
    return () => new Promise((ok) => { rec.onstop = () => { mic.getTracks().forEach((t) => t.stop()); ok(new Blob(phan, { type: rec.mimeType })); }; rec.stop(); });
  }
  return { sangMp3, ghi };
})();
