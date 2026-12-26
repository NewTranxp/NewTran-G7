import re
CU='https://script.google.com/macros/s/AKfycbzbQCaOE6C-UdxrUhjFAFjSPMj_bt3cQpHPhRai9TqHN42lq1Lyd2NvI8gJPLXNBrnO/exec'
MOI='https://script.google.com/macros/s/AKfycbx5jo6XkaPiMZdYygWpTDxLlrEXzgXpUSykLfy4Lkryh0ruJRWvtfSJNVIakQF5tIGBiA/exec'
for r in ['NewTran-G6','NewTran-G6-experience','NewTran-G7','NewTran-G8','NewTran-G9','NewTran-Phong-Noi']:
    s=open(r+'.goc.html',encoding='utf8',newline='').read()
    def t(a,b):
        global s
        assert s.count(a)==1,(r,s.count(a),a[:80]); s=s.replace(a,b)
    t('const DRIVE_BOX_URL = "'+CU+'"','const DRIVE_BOX_URL = "'+MOI+'"')
    if r=='NewTran-Phong-Noi':
        t('// hộp nhận bài dùng chung\n','// hộp nhận bài dùng chung\n      const KEY_GRADER_URL = "'+MOI+'"; // giữ các khóa AI thầy cô gắn, hãng này hết lượt thì sang hãng kế\n')
        t('''      let freshAt = 0; // hết lượt miễn phí thì tới 7 giờ sáng mới có lại, đừng chấm trước nữa
      const post = (path, body, seconds) => send(graderUrl() + path, body, seconds);
''','''      let freshAt = 0, cloudflareOut = 0, noKeysUntil = 0; // freshAt: mọi hãng đều hết lượt, đừng chấm trước nữa
      const nextQuota = () => (Math.floor(Date.now() / 86400000) + 1) * 86400000; // 7 giờ sáng mai
      // Máy chấm Cloudflare trước, hết lượt hay hỏng thì sang ngay các khóa AI thầy cô gắn, giống app lớp 6 đến 9
      const byKeys = (path, body, seconds) => send(KEY_GRADER_URL, JSON.stringify(path.startsWith("/nghe")
        ? { viec: "ai_nghe", gv: "", hetSan: true, khoi: Number((/khoi=(\\d)/.exec(path) || [])[1]), loai: /type=wav/.test(path) ? "wav" : "mp3", audio: body }
        : { viec: "ai_cham", gv: "", hetSan: true, khoi: Number(JSON.parse(body).khoi), bai: JSON.parse(body) }), seconds + 60);
      async function post(path, body, seconds) {
        const own = graderUrl() !== AI_GRADER_URL; // giáo viên có máy chấm riêng thì không dùng khóa chung
        let err = null;
        if (own || Date.now() >= cloudflareOut) {
          try { return await send(graderUrl() + path, body, seconds); }
          catch (e) { if (e.code === "mang") throw e; if (e.code === "het_luot" && !own) cloudflareOut = nextQuota(); err = e; }
        }
        err = err || Object.assign(new Error("het_luot"), { code: "het_luot" });
        if (!own && Date.now() >= noKeysUntil) {
          try { return await byKeys(path, body, seconds); }
          catch (e) { if (e.raw === "chua_cai") noKeysUntil = Date.now() + 600000; else if (e.code === "ban" || e.code === "het_luot") err = e; }
        }
        if (err.code === "het_luot") freshAt = err.wait ? Math.min(nextQuota(), Date.now() + err.wait * 1000) : nextQuota();
        throw err;
      }
''')
        t('{ code: ERRORS[data.code] ? data.code : "loi" });','{ code: ERRORS[data.code] ? data.code : "loi", raw: data.code, wait: data.cho });')
        t('''            if (code === "het_luot") freshAt = (Math.floor(Date.now() / 86400000) + 1) * 86400000;
            if (attempt >= 3 || code === "het_luot" || code === "het_lan") throw Object.assign(new Error(String(e)), { code });
''','''            if (attempt >= 3 || code === "het_luot" || code === "het_lan" || e.raw === "chua_cai") throw Object.assign(new Error(String(e)), { code, raw: e.raw, wait: e.wait });
''')
    open(r+'.html','w',encoding='utf8',newline='').write(s)
