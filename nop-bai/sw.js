// Chỉ làm một việc: nhận file ghi âm được "Chia sẻ" từ app khác của điện thoại.
// Không lưu trang vào bộ nhớ đệm, nên học sinh luôn thấy bản mới nhất.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "POST" || !new URL(e.request.url).pathname.endsWith("/nhan-file")) return;
  e.respondWith((async () => {
    try {
      const f = (await e.request.formData()).get("file");
      if (f && f.size) {
        const c = await caches.open("nhan-file");
        await c.put("file", new Response(f, { headers: { "content-type": f.type || "audio/mpeg", "x-ten": encodeURIComponent(f.name || "") } }));
      }
    } catch (loi) { console.log(loi); }
    return Response.redirect("./?nhan=1", 303);
  })());
});
