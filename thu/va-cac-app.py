import sys
G7='/home/claude/newtran-g7/index.html'; A='/home/claude/app/'
MOI1='Hôm nay con đã nộp bài rồi. Mỗi ngày con chỉ được nộp 1 lần, mai con nộp tiếp nhé.'
SCRIPT='    <!-- ===== THÊM MỚI: chống nhìn bài khi nói, dùng chung cho mọi app. Không tải được thì app vẫn chạy như cũ ===== -->\n    <script src="https://newtranxp.github.io/NewTran-G7/chung/giam-noi.js"></script>\n'
def sua(p, cap):
    s=open(p,encoding='utf8').read()
    if 'giam-noi.js' in s: print('da va', p); return
    for a,b in cap:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s); print('va xong',p)
def noi(p):
    s=open(p,encoding='utf8').read(); i=s.index('const AI_GRADER_URL'); k=s.rindex('    <script>',0,i); dau=s[k:s.index('\n',s.index('\n',k)+1)+1]
    sua(p,[
    (dau, SCRIPT+dau),
    ('"Hôm nay con đã nộp đủ 2 lần rồi. Mai con nộp tiếp nhé."','"'+MOI1+'"'),
    ('        startBtn.addEventListener("click", async () => {\n          const turn = ++waiting;','        if (window.NTGiam) NTGiam.gan(startBtn); // mở camera, thấy mặt con rồi mới bấm giùm nút này\n        startBtn.addEventListener("click", async () => {\n          const turn = ++waiting;'),
    ('          const startedAt = Date.now();\n          const limit = maxSeconds(index);','          const startedAt = Date.now();\n          const giam = window.NTGiam ? NTGiam.batDau(ONE ? "bài nói" : "câu " + (index + 1), ONE || index === 5) : null;\n          const limit = maxSeconds(index);'),
    ('          rec.onstop = () => {\n            saving--;','          rec.onstop = () => {\n            saving--;\n            const watched = giam && giam.xong();'),
    ('question, cut: cut && Math.floor(limit / 60) });','question, cut: cut && Math.floor(limit / 60), giam: watched });'),
    ('            if (enough() && !submitId && await turnsLeft(true) === 0) return alert(ERRORS.het_lan);','            if (enough() && !submitId && await turnsLeft(true) === 0) return alert(ERRORS.het_lan);\n            if (enough() && !submitId && !confirm("Mỗi ngày con chỉ được nộp 1 lần. Nộp rồi thì hôm nay không nộp lại được nữa. Con chắc chắn nộp bài này chứ?")) return;'),
    ('        // Mỗi học sinh nộp tối đa 2 lần mỗi ngày. Hộp nhận bài mới là nơi đếm và chặn; ở đây hỏi trước để báo sớm\n        let turns = { key: "", left: null };','''        // Mỗi học sinh nộp 1 lần mỗi ngày. Hộp nhận bài đếm số lần (bản cũ cho tới 2), nên hỏi thêm hộp cho tối đa mấy lần rồi tính ra còn lần nào không
        const PER_DAY = 1;
        let boxMax = 0;
        const askTurns = async (who, signal) => {
          const r = await fetch(DRIVE_BOX_URL.trim(), {
            method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, signal,
            body: JSON.stringify({ ma: "hoi-con-lan", viec: "con_lan", khoi: khoi(), ...student(), ...who })
          });
          const data = await r.json();
          return data.ok && typeof data.con === "number" ? data.con : null;
        };
        const leftOf = (con) => Math.max(0, PER_DAY - (Math.max(boxMax, con, PER_DAY) - con));
        let turns = { key: "", left: null };'''),
    ('''            const r = await fetch(DRIVE_BOX_URL.trim(), {
              method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: ctl.signal,
              body: JSON.stringify({ ma: "hoi-con-lan", viec: "con_lan", khoi: khoi(), ...student() })
            });
            const data = await r.json();
            if (data.ok && typeof data.con === "number" && key === turnKey()) turns = { key, left: data.con };''','''            const [con, max] = await Promise.all([askTurns({}, ctl.signal), boxMax || askTurns({ ten: "App hỏi số lần nộp tối đa" }, ctl.signal).catch(() => 0)]);
            boxMax = max || boxMax;
            if (con !== null && key === turnKey()) turns = { key, left: leftOf(con) };'''),
    ('left === 1 ? "Hôm nay con còn 1 lần nộp bài." : ""','left === 1 ? "Mỗi ngày con chỉ được nộp 1 lần. Con nghe lại, ưng rồi hãy nộp." : ""'),
    ('`Đây là lần nộp cuối của con hôm nay, mà con mới nói ${clips.size}/${TOTAL_QUESTIONS} câu. Con vẫn muốn gửi chứ?`','`Mỗi ngày con chỉ được nộp 1 lần, mà con mới nói ${clips.size}/${TOTAL_QUESTIONS} câu. Con vẫn muốn gửi chứ?`'),
    ('turns = { key: turnKey(), left: got.con };\n            const left = got.con === 0 ? " Con đã nộp đủ 2 lần hôm nay." : got.con === 1 ? " Hôm nay con còn 1 lần nộp." : "";','turns = { key: turnKey(), left: leftOf(got.con) };\n            const left = typeof got.con === "number" ? " Hôm nay con đã nộp bài, mai con nộp tiếp nhé." : "";'),
    ('          sending = true; failCode = ""; refresh();\n          let saved = false;','          sending = true; failCode = ""; refresh();\n          let saved = false, warn = ""; // warn: rời trang, quay đi, cúi xuống lúc nói'),
    ('            const file = await joinAudio(list.filter(([, c]) => c.audio.bytes));','            warn = window.NTGiam ? NTGiam.tong(list.map(([i, c]) => [ONE ? "Bài nói" : "Câu " + (i + 1), c.giam])) : "";\n            if (warn) who.chuDe += " (cần xem lại)"; // hiện ngay trong tên file ở Drive\n            const file = await joinAudio(list.filter(([, c]) => c.audio.bytes));'),
    ('tongCau: TOTAL_QUESTIONS, phieu: sheet, hetLuot:','tongCau: TOTAL_QUESTIONS, phieu: sheet && warn ? { ...sheet, overview: { ...sheet.overview, content: `LƯU Ý KHI NÓI: ${warn}. ${(sheet.overview || {}).content || sheet.summary || ""}` } } : sheet, hetLuot:'),
    ])
def phong(p):
    s=open(p,encoding='utf8').read(); k=s.index('<script>\n',s.index('</style>')); 
    dau=s[k:s.index('\n',s.index('\n',k)+1)+1]
    sua(p,[
    (dau, SCRIPT.strip()+'\n    '+dau),
    ('"Hôm nay con đã nộp đủ 2 lần rồi. Mai con nộp tiếp nhé."','"'+MOI1+'"'),
    ('          "Mỗi ngày con nộp bài được 2 lần, tính chung với app luyện nói."','          "<b>Mỗi ngày con chỉ được nộp bài 1 lần</b>, tính chung với app luyện nói.",\n          window.NTGiam && NTGiam.MUC === 2 && "Khi thi, app mở camera để biết con có nhìn về phía máy không. Hình chỉ xem ngay trên máy con, không lưu, không gửi đi. Con rời trang, quay đi hay cúi xuống lâu thì app kêu bíp nhắc con và ghi chú cho thầy cô."'),
    ('          startRun();\n        } catch (e) { console.log("Micro:", e);','          if (chosen.mode === "exam" && window.NTGiam) await NTGiam.truoc();\n          if (view !== "check") return;\n          startRun();\n        } catch (e) { console.log("Micro:", e);'),
    ('        try { rec = recordClip(); } catch (e) {\n          console.log("Ghi âm:", e);','        try { rec = recordClip(); if (run.exam && window.NTGiam) rec.giam = NTGiam.batDau(run.single ? "bài nói" : "câu " + (x.no || x.n), x.part === 2); } catch (e) {\n          console.log("Ghi âm:", e);'),
    ('        if (rec) { rec.stop(false); rec = null; }\n      }\n      byId("quitBtn")','        if (rec) { if (rec.giam) rec.giam.xong(); rec.stop(false); rec = null; }\n      }\n      byId("quitBtn")'),
    ('        const my = turn;\n        byId("controls").innerHTML = "";\n        const blob = await r.stop(true);','        const my = turn, giam = r.giam ? r.giam.xong() : null;\n        byId("controls").innerHTML = "";\n        const blob = await r.stop(true);'),
    ('blob, question: x.q, url: URL.createObjectURL(blob) });\n          run.result = null;','blob, question: x.q, url: URL.createObjectURL(blob), giam });\n          run.result = null;'),
    ('      function openReview() {\n        endTurn(); go("review");','      function openReview() {\n        if (window.NTGiam) NTGiam.tat();\n        endTurn(); go("review");'),
    ('      const pupil = (r) =>','''      // Mỗi ngày nộp 1 lần. Hộp nhận bài bản cũ cho tới 2 lần, nên hỏi thêm hộp cho tối đa mấy lần rồi tính ra
      const PER_DAY = 1;
      let boxMax = 0;
      const leftOf = (con) => Math.max(0, PER_DAY - (Math.max(boxMax, con, PER_DAY) - con));
      const askTurns = (who) => fetch(boxUrl(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ma: "hoi-con-lan", viec: "con_lan", khoi: chosen.test.grade, ...student(), ...who }) }).then((x) => x.json()).then((x) => x.ok && typeof x.con === "number" ? x.con : null);
      const warnOf = (r) => window.NTGiam ? NTGiam.tong(clipsOf(r).map((c) => [r.single ? "Bài nói" : "Câu " + c.no, c.giam])) : "";
      const pupil = (r) =>'''),
    ('''            fetch(boxUrl(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ma: "hoi-con-lan", viec: "con_lan", khoi: chosen.test.grade, ...student() }) }).then((x) => x.json()),
            sleep(6000)
          ]);
          return r && r.ok && typeof r.con === "number" ? r.con : null;''','''            Promise.all([askTurns({}), boxMax || askTurns({ ten: "App hỏi số lần nộp tối đa" }).catch(() => 0)]),
            sleep(6000)
          ]);
          if (!r || r[0] === null) return null;
          boxMax = r[1] || boxMax;
          return leftOf(r[0]);'''),
    ('            if (left === 1 && list.length < r.items.length && !confirm(`Đây là lần nộp cuối của con hôm nay, mà con mới nói ${list.length}/${r.items.length} câu. Con vẫn muốn nộp chứ?`)) return say("");','            if (!confirm(`Mỗi ngày con chỉ được nộp 1 lần. ${list.length < r.items.length ? `Con mới nói ${list.length}/${r.items.length} câu. ` : ""}Con chắc chắn nộp bài này chứ?`)) return say("");'),
    ('const who = { ma: r.submitId, ...pupil(r), tongCau: askedOf(r) },','const warn = warnOf(r), who = { ma: r.submitId, ...pupil(r), ...(warn ? { chuDe: pupil(r).chuDe + " (cần xem lại)" } : {}), tongCau: askedOf(r) },'),
    ('phieu: r.result && { ...r.result, answers:','phieu: r.result && { ...r.result, ...(warn ? { overview: { ...r.result.overview, content: `LƯU Ý KHI NÓI: ${warn}. ${(r.result.overview || {}).content || r.result.summary || ""}` } } : {}), answers:'),
    ('const left = got.con === 0 ? " Con đã nộp đủ 2 lần hôm nay." : got.con === 1 ? " Hôm nay con còn 1 lần nộp." : "";','const left = " Hôm nay con đã nộp bài, mai con nộp tiếp nhé.";'),
    ])
for x in ([G7]+[A+f'NewTran-{r}/index.html' for r in ('G6','G6-experience','G8','G9')]): noi(x)
phong(A+'NewTran-Phong-Noi/index.html')
