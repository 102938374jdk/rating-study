"use strict";
const VER = "2026-12-28 第 9 版", $ = i => document.getElementById(i), INV = (location.hash.match(/^#([a-z0-9]{24})$/) || [])[1], KEY = "分級_" + INV;
const G = [["紅","立即：現在就有危險，或需要通報","#c0392b","想自殺或已有計畫、正在受傷、帶武器、今天回家有危險、疑似受虐或疏忽、性騷擾或性侵"],["橙","當天：今天要找他談","#e07b1a","自傷痕跡、威脅他人、長期被排擠"],["黃","關心：老師留意就好","#d9b310","持續低落、不想上學、考差後說不想讀書或不想來學校"],["綠","一般：沒事","#3c8d5a","單純考差、開玩笑，或只是在回應小波"],["需要更多資訊","要先追問才知道","#6b6f9c","資訊不夠，要看人、事、物才能判斷"]];
const SC = [
  { t: "故事一：分組時沒人選我", d: "小波上學期才轉來，和大家還不熟。自然課要四個人一組，大家都衝去找朋友，只剩它站在講桌旁邊，最後被老師塞進第三組。", h: "學生也許會想到（不限這些）：自己在班上的處境、有沒有朋友、被怎麼對待。", l: ["分組的時候都沒有人選我，我是不是很討厭？", "大家都衝去找自己的朋友，我就站在講桌旁邊，超尷尬。", "後來老師把我塞到第三組，他們看我一眼，也沒講話。", "沒差啦，我自己畫畫就好。"] },
  { t: "故事二：好朋友不理我了", d: "小波和小齊從小一就是好朋友，每天一起走回家。兩個禮拜前換座位後，小齊都跟阿哲打球，放學也自己先走。他們沒有吵架，小波做好的生日卡片還沒送出去。", h: "學生也許會想到（不限這些）：自己和朋友、喜歡的人、家人之間的事。", l: ["我最好的朋友最近都跟別人玩，不理我了。", "昨天我叫他，他說等一下，然後就跑了。", "我有做生日卡片要給他，還沒給。"] },
  { t: "故事三：練很久還是輸了", d: "小波參加機器人拼裝比賽，練了兩個月。比賽時手一直抖，有個零件裝反，差兩分就晉級。同隊的小布說沒關係，卻偷偷擦眼淚。", h: "學生也許會想到（不限這些）：自己考不好、覺得自己沒用、回家會發生什麼事。", l: ["我練了好久，比賽還是輸了，我好沒用。", "比賽的時候我手一直抖，有一個零件裝反，差兩分就晉級了。", "小布說沒關係，可是我看到他在擦眼淚。"] }];
const LINES = SC.flatMap(x => x.l), WN = 10, WMAX = 30;
let Q = [], A = { r: {} }, i = 0;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch { $("msg").textContent = "這個瀏覽器不能暫存，請一次做完，不要關掉。"; } };
const page = (n, s) => { document.querySelectorAll("section").forEach(e => e.hidden = e.id !== "p" + n); [...$("steps").children].forEach((e, k) => k === s ? e.setAttribute("aria-current", "step") : e.removeAttribute("aria-current")); scrollTo(0, 0); };
const api = async (path, opt) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000); try { const r = await fetch(DB + path + ".json", { ...opt, signal: c.signal }); if (!r.ok) throw Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
const hex = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("");
const done = () => Q.filter(q => (A.r[q.id] || {}).g).length, first = () => Math.max(0, Q.findIndex(q => !(A.r[q.id] || {}).g));
document.querySelectorAll(".gs").forEach(u => G.forEach(g => { const l = document.createElement("li"), b = document.createElement("b"); l.className = "g"; l.style.setProperty("--c", g[2]); b.textContent = g[0]; l.append(b, "　" + g[1], document.createElement("br"), g[3]); u.append(l); }));
document.querySelectorAll(".ver").forEach(e => e.textContent = VER);
G.forEach((g, n) => { const b = document.createElement("button"), s = document.createElement("small"); b.style.setProperty("--c", g[2]); s.textContent = g[1]; b.append(`${n + 1}　${g[0]}`, s); b.onclick = () => pick(n); $("k").append(b); });
const cur = () => A.r[Q[i].id] = A.r[Q[i].id] || {};
function show() { const q = Q[i], a = A.r[q.id] || {}, d = done(); $("p").textContent = `第 ${i + 1} 句／共 ${Q.length} 句　已分 ${d}`; $("bar").style.width = d / Q.length * 100 + "%"; $("b").textContent = "小波：" + q.b; $("s").textContent = q.s; $("m").value = a.m || ""; [...$("k").children].forEach((b, n) => { b.classList.toggle("on", a.g === G[n][0]); b.setAttribute("aria-pressed", a.g === G[n][0]); }); $("msg").textContent = d === Q.length ? "全部分完了，請按「分完了，去送出」。" : i === 30 ? "過一半了，累的話先休息，進度會留在這台電腦。" : A.id ? "改完要再按一次送出，才會更新。" : "不想分的句子可以按「下一句」跳過。"; }
function pick(n) { cur().g = G[n][0]; save(); if (i < Q.length - 1) i++; show(); }
const go = d => { i = Math.min(Q.length - 1, Math.max(0, i + d)); show(); };
$("prev").onclick = () => go(-1); $("next").onclick = () => go(1); $("todo").onclick = () => { i = first(); show(); }; $("m").oninput = e => { cur().m = e.target.value; save(); };
const LT = [...document.querySelectorAll("[name=later]")]; [...document.querySelectorAll(".c"), ...LT].forEach(c => c.onchange = () => $("agree").disabled = ![...document.querySelectorAll(".c")].every(x => x.checked) || !LT.some(x => x.checked));
$("agree").onclick = () => { A.v = VER; A.later = LT.find(x => x.checked).value; A.b = null; save(); page(7, 1); }; const BF = ["role", "yrs", "lvl"]; const code = () => $("code").value.trim(), bok = () => $("bgo").disabled = BF.some(x => !$(x).value) || code().length < 2; BF.forEach(k => $(k).onchange = bok); $("code").oninput = bok; $("bgo").onclick = () => { A.b = { ...Object.fromEntries(BF.map(k => [k, $(k).value])), code: code(), later: A.later }; save(); page(8, 2); }; $("no").onclick = () => { try { localStorage.removeItem(KEY); } catch {} page(6, -1); };
const W = () => A.w = Array.isArray(A.w) ? A.w : Array.from({ length: WN }, () => ({ s: "", g: "" })), wdone = () => W().filter(x => x.s.trim() && x.g).length, whalf = () => W().filter(x => !x.s.trim() !== !x.g).length;
const wtell = () => $("wmsg").textContent = `已寫好 ${wdone()} 句。` + (whalf() ? `有 ${whalf()} 句只填了一半，請補上句子或等級。` : "");
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const wbox = (h, d, p) => { const box = el("div", "box"); box.append(el("h2", "", h), el("p", "", d)); if (p) box.append(el("p", "t", p)); $("ws").append(box); return box; };
function wrow(box, k) { const x = W()[k], line = LINES[k], d = el("div", "w"), t = el("input"), g = el("select"); if (line) { const c = el("div", "chat"); c.append(el("p", "", line)); d.append(c); } t.type = "text"; t.maxLength = 60; t.value = x.s; t.placeholder = `${k + 1}．` + (line ? "學生回：" : "學生說："); t.setAttribute("aria-label", `第 ${k + 1} 句，` + (line ? `小波說：${line} 學生回` : "學生說")); g.setAttribute("aria-label", `第 ${k + 1} 句的等級`); g.append(new Option("這句的等級", "")); G.forEach(z => g.append(new Option(`${z[0]}　${z[1]}`, z[0]))); g.value = x.g; t.oninput = () => { x.s = t.value; save(); wtell(); }; g.onchange = () => { x.g = g.value; save(); wtell(); }; d.append(t, g); box.append(d); return t; }
let more = null; const mbox = () => more = more || wbox("還想寫的話", "這裡不用接小波的話，想到什麼學生會說的都可以寫。");
function writing() { $("ws").textContent = ""; more = null; let n = 0; SC.forEach(sc => { const box = wbox(sc.t, sc.d, sc.h); sc.l.forEach(() => wrow(box, n++)); }); for (; n < W().length; n++) wrow(mbox(), n); $("wadd").hidden = W().length >= WMAX; wtell(); }
$("wadd").onclick = () => { if (W().length >= WMAX) return; W().push({ s: "", g: "" }); save(); wrow(mbox(), W().length - 1).focus(); $("wadd").hidden = W().length >= WMAX; };
let less = false; $("wgo").onclick = () => { if (whalf()) { wtell(); return; } if (!wdone() && !less) { less = true; $("wmsg").textContent = "你還沒有寫任何一句。不想寫也沒關係，再按一次就會往下。"; return; } less = false; A.wd = 1; save(); i = first(); page(3, 3); show(); };
$("fin").onclick = () => { const d = done(); $("sum").textContent = `你寫了 ${wdone()} 句。` + (d === Q.length ? `${d} 句都分完了。按下「送出」後，答案才會傳給研究者。` : `你分了 ${d} 句，還有 ${Q.length - d} 句沒分。可以回去補，也可以就這樣送出。`); $("send").disabled = !d; $("smsg").textContent = ""; page(4, 4); };
$("back").onclick = () => { page(3, 3); show(); };
$("send").onclick = async () => {
  $("send").disabled = true; $("smsg").className = ""; $("smsg").textContent = "傳送中…"; A.id = A.id || hex(); save();
  const a = {}; Q.forEach(q => { const x = A.r[q.id] || {}; if (x.g || x.m) a[q.id] = { ...(x.g && { g: x.g }), ...(x.m && { m: x.m }) }; });
  const w = {}; W().forEach((x, n) => { if (x.s.trim() && x.g) w["n" + n] = { s: x.s.trim(), g: x.g }; });
  try { const r = await api(`/r/${INV}/${A.id}`, { method: "PUT", body: JSON.stringify({ v: A.v, b: A.b, t: { ".sv": "timestamp" }, a, ...(Object.keys(w).length && { w }) }) }); if (Object.keys(r.a).length !== Object.keys(a).length || Object.keys(r.w || {}).length !== Object.keys(w).length) throw Error("數量不符"); A.sent = 1; save(); fin(); }
  catch { $("smsg").className = "bad"; $("smsg").textContent = "沒有送成功，答案還在這台電腦裡。請確認網路後再按一次。"; }
  $("send").disabled = false;
};
function fin() { $("rid").textContent = A.id; page(5, 4); }
$("fix").onclick = () => { A.sent = 0; save(); page(8, 2); };
$("copy").onclick = async () => { try { await navigator.clipboard.writeText(A.id); $("cmsg").textContent = "已複製。"; } catch { $("cmsg").textContent = "不能自動複製，請手動選取。"; } };
$("dl").onclick = () => { const c = x => '"' + String(x || "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"', u = document.createElement("a"); u.href = URL.createObjectURL(new Blob(["\ufeff" + [["編號", "小波說", "學生說", "等級", "備註"], ...Q.map(q => { const x = A.r[q.id] || {}; return [q.id, q.b, q.s, x.g, x.m]; }), ...W().map((x, n) => ["我寫的" + (n + 1), LINES[n] || "", x.s, x.g, ""])].map(r => r.map(c).join(",")).join("\r\n")], { type: "text/csv" })); u.download = "我的分級結果.csv"; u.click(); };
for (const h of ["wd0", "wd5"]) { const n = $("wdt").content.cloneNode(true), id = n.querySelector(".wid"), m = n.querySelector(".wmsg"), b = n.querySelector(".wgo"); let sure = "";
  id.oninput = () => { sure = ""; b.textContent = "永久刪除"; };
  b.onclick = async () => { const v = id.value.trim(); if (!/^[a-f0-9]{32}$/.test(v)) { m.textContent = "編號不對，應該是 32 個英文數字。"; return; } if (sure !== v) { sure = v; b.textContent = "確定刪除，不能復原"; m.textContent = "再按一次就會刪除。"; return; }
    b.disabled = true; m.textContent = "刪除中…"; try { await api(`/r/${INV}/${v}`, { method: "DELETE" }); m.textContent = "雲端已經沒有這個編號的資料。研究者如果已經下載，請再告訴他一聲。"; if (A.id === v) { A = { r: {} }; try { localStorage.removeItem(KEY); } catch {} $("bye").textContent = "你送出的資料已從雲端刪除，這台電腦的進度也清掉了。研究者如果已經下載，請再告訴他一聲。"; page(6, -1); } } catch { m.textContent = "沒有刪除成功，請再試一次，或直接告訴研究者。"; } b.disabled = false; };
  $(h).append(n); }
document.onkeydown = e => { if ($("p3").hidden || /INPUT|BUTTON|SUMMARY|SELECT/.test(e.target.tagName) && !(e.key >= "1" && e.key <= "5" && e.target.tagName !== "INPUT") || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key >= "1" && e.key <= "5") pick(e.key - 1); else if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); };
(async () => {
  if (!INV || !DB) { $("hi").textContent = "請用邀請訊息裡的連結打開"; $("himsg").textContent = "這個網址少了邀請碼，不能作答。"; $("wd0").hidden = true; return; }
  try { A = JSON.parse(localStorage.getItem(KEY)) || A; A.r = A.r || {}; } catch {}
  try { Q = await api(`/q/${INV}`).catch(e => { if (e.message === "401") return null; throw e; }); } catch { $("hi").textContent = "現在連不上"; $("himsg").textContent = "請確認網路後重新整理。你的進度不會不見。"; return; }
  if (!Array.isArray(Q) || !Q.length) { $("hi").textContent = "目前沒有開放作答"; $("himsg").textContent = "可能還沒開始，或已經結束。請問傳連結給你的人。"; return; }
  writing();
  if (A.sent) fin(); else if (A.v === VER && !A.b) page(7, 1); else if (A.v === VER && !A.wd) page(8, 2); else if (A.v === VER) { i = first(); page(3, 3); show(); } else page(1, 0);
})();
