// Đọc file Excel trong luồng riêng: file lạ có lỗi cũng không ảnh hưởng trang chính
importScripts("xlsx.core.min.js");
onmessage = (e) => {
  try {
    const wb = XLSX.read(new Uint8Array(e.data), { type: "array" });
    postMessage({ ok: true, sheets: wb.SheetNames.map((n) => ({ ten: String(n), hang: XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: "" }).slice(0, 2000).map((h) => h.slice(0, 40).map(String)) })) });
  } catch (loi) { postMessage({ ok: false, loi: String(loi && loi.message || loi) }); }
};
