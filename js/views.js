import { A, ST, $, esc, fm, f1, f2, pct, toN, uid, ago, dateStr, waLink, waNum, toast, armBtn, stp, ICON, QN, UNITS, uf, PERMS, ALLP, DEF_GROUPS, BRANDS, nm, can, isOwner, cats, catOf, qty, wOf, baseLbl, sizeLbl, perBase, unitP, Q, yQuotes, qOf, chosen, lastKg, shrink, persons, pname, yOrders, orderVal, yMoney, plan, acct, holder, normM, okM, custody, totals, canAllMoney, pendingForMe, myShareVal, saveSet, changed, put, del, render, schedule, prevYear, mergeHist, calcYear, avatar, signOut, SITE, defSet } from "./app.js";
import { exportExcel, exportPDF, buildReport } from "./reports.js";
import { GUIDE, ABOUT, TIPS } from "./guide.js";
import * as D from "./drive.js";
import * as N from "./notify.js";
import * as PUSH from "./push.js";

export const views = {};
const ACT = {}, CHG = {}, INP = {};
const main = () => $("main");
document.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b, e); });
document.addEventListener("change", e => { const b = e.target.closest("[data-chg]"); if (b && CHG[b.dataset.chg]) CHG[b.dataset.chg](b, e); });
document.addEventListener("input", e => { const b = e.target.closest("[data-inp]"); if (b && INP[b.dataset.inp]) INP[b.dataset.inp](b, e); });
const lock = t => `<div class="wrap pg"><div class="pn lock">${esc(t || "القسم ده مش متاح.")}</div></div>`;
const open = new Set();
document.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.k) d.open ? open.add(d.dataset.k) : open.delete(d.dataset.k); }, true);
const sec = (k, title, sm, body, def) => `<details class="sec" data-k="${esc(k)}" ${open.has(k) || (def && !open.has("x" + k)) ? "open" : ""}><summary><h3>${title}</h3>${sm ? `<span class="sm">${sm}</span>` : ""}</summary><div class="bd">${body}</div></details>`;
const buyers = () => Object.values(persons()).filter(p => p.buyer);

/* ======================= SURVEY ======================= */
let filt = ""; let fsel = new Set(); try { fsel = new Set(JSON.parse(localStorage.getItem("rb-fsel") || "[]")); } catch (e) {}
const saveF = () => { try { localStorage.setItem("rb-fsel", JSON.stringify([...fsel])); } catch (e) {} };
function qCard(q, c) {
  const ly = lastKg(c); const d = ly && !q.builtin ? (perBase(q) - ly) / ly * 100 : null; const sh = shrink(q); const ch = chosen(c) === q; const sp = (A.SET.split[c.key] || []).some(s => s.qid === q.id);
  return `<button class="qc ${ch ? "ch" : ""}" data-act="editQ" data-id="${esc(q.id)}" ${q.builtin || !can("edit") ? "disabled" : ""}><div class="qt"><b>${esc(q.brand || c.name)}</b><span class="num" style="font:600 18px 'Readex Pro'">${fm(q.p)} ج</span></div>
  <div class="qm"><span>${esc(q.vendor || "تاجر مش متسجل")}</span><span><span class="num">${esc(q.k)}</span> × <span class="num">${esc(sizeLbl(q))}</span></span>${q.pal ? `<span>البالتة <span class="num">${esc(q.pal)}</span></span>` : ""}<span>الوحدة <span class="num">${f2(unitP(q))}</span> ج</span><span>${baseLbl(q)} <span class="num">${f1(perBase(q))}</span> ج ${d != null ? `<span class="${d > 0 ? "up" : "dn"}">${pct(d)}</span>` : ""}</span><span class="q q${q.qual || 0}">${QN[q.qual || 0]}</span>${ch ? '<span class="q q2">مختار للشنط</span>' : ""}${sp ? '<span class="q q3">جزء من مكان تاني</span>' : ""}</div>
  ${sh ? `<div class="warn">${esc(sh)}</div>` : ""}<div class="qm" style="font-size:12px">${q.builtin ? `من ملف ${q.yr}` : esc(ago(q.at)) + (q.byName ? " · " + esc(q.byName) : "")}${q.note ? " · " + esc(q.note) : ""}</div></button>`;
}
function recs(c, qs) { const base = A.P.N, ch = chosen(c); const r = qs.map(q => ({ q, n: q === ch ? base : plan({ [c.key]: q }).N })).sort((a, b) => b.n - a.n).slice(0, 3); return `<div class="rec"><span>ترشيحات: لو اخترت…</span>${r.map(x => `<span>${esc(x.q.brand || c.name)} <span class="sub" style="font-size:13px">${esc(x.q.vendor || "")}</span>: <b class="num">${fm(x.n)}</b> شنطة ${x.q === ch ? "(المختار)" : x.n === base ? "" : `<span class="${x.n > base ? "dn" : "up"}">(${x.n > base ? "+" : "−"}${Math.abs(x.n - base)})</span>`}</span>`).join("")}</div>`; }
views.survey = () => {
  const cs = cats(), ed = can("edit");
  return `<div class="wrap pg"><div class="two"><div class="pn big"><span>بالاختيارات الحالية، الفلوس تعمل</span><div><b class="num">${fm(A.P.N)}</b> <span>شنطة</span></div><p class="sub">${fm(A.P.M)} ج للشنط · ${yQuotes().length} سعر متسجل لـ ${A.YEAR} · الشنطة بـ ${fm(A.P.per)} ج</p>${ed ? `<button class="btn g full" data-act="newQ" style="margin-top:14px;font-size:18px;min-height:58px">+ سجّل سعر جديد</button>` : ""}</div>
  <div><h2>أسعار السوق</h2><p class="sub">افتح أي صنف تشوف أنواعه وترشيحاته${ed ? "، ودوس على أي سعر تعدّله" : ""}.</p><div class="row" style="margin-top:12px;gap:8px"><button class="btn s sm" data-act="fAll">حدد الكل</button><button class="btn s sm" data-act="fNone">الغي الكل</button><span class="sub" style="margin:0;font-size:13px">${fsel.size ? `مختار ${fsel.size}` : "دوس على الأصناف اللي عايز تشوفها"}</span></div><div class="chips fs" style="margin-top:8px">${cs.map(c => { const n = yQuotes().filter(q => q.cat === c.key).length; return `<button class="chip" data-act="fTog" data-f="${esc(c.key)}" aria-pressed="${fsel.has(c.key)}">${esc(c.name)}${n ? ` <b class="num">${n}</b>` : ""}</button>`; }).join("")}</div></div></div>
  ${cs.filter(c => !fsel.size || fsel.has(c.key)).map(c => { const qs = qOf(c).sort((a, b) => (b.at || 0) - (a.at || 0)), ch = chosen(c); return sec("s-" + c.key, esc(c.name), `${qs.length} نوع${ch ? ` · المختار ${esc(ch.brand || "")} ${f1(perBase(ch))} ج/${baseLbl(ch)}` : ""}`, (qs.length > 1 ? recs(c, qs) : "") + qs.map(q => qCard(q, c)).join("") + (ed ? `<button class="btn s sm" data-act="newQ" data-cat="${esc(c.key)}">+ نوع أو سعر تاني لـ${esc(c.name)}</button>` : ""), fsel.has(c.key)); }).join("")}
  ${ed ? `<div class="pn row" id="ncBox"><input class="in sp" id="ncN" placeholder="صنف جديد مش في القائمة"><input class="in" id="ncQ" value="1" inputmode="numeric" style="width:5em" aria-label="العدد في الشنطة"><button class="btn s sm" data-act="addCat">إضافة صنف</button></div>` : ""}</div>`;
};
ACT.fTog = b => { const k = b.dataset.f; fsel.has(k) ? fsel.delete(k) : fsel.add(k); saveF(); render(); };
ACT.fAll = () => { fsel = new Set(cats().map(c => c.key)); saveF(); render(); };
ACT.fNone = () => { fsel = new Set(); saveF(); render(); };
ACT.addCat = () => { const n = $("ncN").value.trim(); if (!n) return; const key = "x-" + n; if (!catOf(key)) A.SET.extra = [...(A.SET.extra || []), { key, name: n, q: toN($("ncQ").value) || 1 }]; changed(); openForm({ cat: key }); };
ACT.newQ = b => openForm({ cat: b.dataset.cat || (fsel.size === 1 ? [...fsel][0] : "") });
ACT.editQ = b => { const q = ST.quotes[b.dataset.id]; if (q) openForm(Object.assign({}, q), true); };

/* ======================= ENTRY FORM ======================= */
let F = null;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const FIELDS = ["brand", "vendor", "size", "k", "pal", "p", "u", "note"];
function openForm(pre, edit) {
  const d = Object.assign({ cat: "", brand: "", vendor: "", su: "جم", size: "", k: "", pal: "", p: "", qual: 0, note: "" }, pre);
  if (d.cat && !edit) { const ch = chosen(catOf(d.cat) || { key: d.cat }); if (ch) { d.su = ch.su; d.size = ch.size; d.k = ch.k; d.pal = ch.pal || ""; } }
  F = { d, edit: !!edit, choose: false }; renderForm(); document.body.style.overflow = "hidden";
  setTimeout(() => { const f = d.cat ? $("f_brand") : null; f && f.focus(); }, 80);
}
function closeForm() { F = null; $("ovRoot").innerHTML = ""; document.body.style.overflow = ""; }
function fq() { const d = F.d; return { cat: d.cat, su: d.su, size: toN(d.size), k: toN(d.k), p: toN(d.p), brand: d.brand, pal: toN(d.pal) || null }; }
function preview() {
  const d = F.d, c = catOf(d.cat), q = fq(); if (!c || !(q.p > 0) || !(q.k > 0) || (uf(q.su)[2] !== "pc" && !(q.size > 0))) return `<div class="prev" id="fPrev"><span class="sub" style="margin:0">اكتب الوزن والعدد والسعر، والحساب يظهر هنا.</span></div>`;
  const kg = perBase(q), ly = lastKg(c), alt = plan({ [c.key]: q }), dN = alt.N - A.P.N;
  let s = `${baseLbl(q)} <b class="num">${f1(kg)} ج</b>`; if (ly) s += ` · السنة اللي فاتت ${f1(ly)} ج (<span class="${kg > ly ? "up" : "dn"}">${pct((kg - ly) / ly * 100)}</span>)`;
  s += `<br>للشنطة <b class="num">${f1(unitP(q) * qty(c))} ج</b> · لو اخترته: <b class="num">${fm(alt.N)}</b> شنطة ${dN === 0 ? "(نفس العدد)" : `<span class="${dN > 0 ? "dn" : "up"}">(${dN > 0 ? "+" : "−"}${Math.abs(dN)})</span>`}`;
  const sh = d.brand ? shrink(Object.assign({}, q, { builtin: false })) : ""; if (sh) s += `<div class="warn" style="margin-top:8px">${esc(sh)}</div>`;
  return `<div class="prev" id="fPrev">${s}</div>`;
}
const micB = f => SR ? `<button type="button" class="mic" data-act="mic" data-f="${f}" aria-label="قول بصوتك" tabindex="-1">${ICON.mic}</button>` : "";
function renderForm() {
  const d = F.d, c = catOf(d.cat); const k = toN(d.k) || 0;
  const brands = d.cat ? [...new Set([...(BRANDS[d.cat] || []), ...Object.values(ST.quotes).filter(q => q.cat === d.cat).map(q => q.brand)].filter(Boolean))] : [];
  const vendors = [...new Set(Object.values(ST.quotes).map(q => q.vendor).filter(v => v && !/^أسعار \d/.test(v)))].slice(0, 14);
  const small = d.su === "جم" || d.su === "مل";
  $("ovRoot").innerHTML = `<div class="ov" role="dialog" aria-modal="true" aria-label="تسجيل سعر"><div class="ovh"><b style="font:600 18px 'Readex Pro'">${F.edit ? "تعديل سعر" : "سعر جديد"}${c ? " · " + esc(c.name) : ""}</b><button class="x" data-act="fClose" aria-label="قفل">×</button></div>
  <form class="fm" id="fForm" autocomplete="off">
  <div class="f"><span>الصنف</span><div class="chips row">${cats().map(x => `<button type="button" class="chip" data-act="fCat" data-cat="${esc(x.key)}" aria-pressed="${d.cat === x.key}">${esc(x.name)}</button>`).join("")}</div></div>
  ${!d.cat ? '<p class="sub">اختار الصنف الأول.</p>' : `
  <div class="f"><span>النوع / الماركة</span><div class="row"><input class="tx sp" id="f_brand" data-fi="brand" value="${esc(d.brand)}" enterkeyhint="next" placeholder="مثلًا حبوبه">${micB("brand")}</div>${brands.length ? `<div class="chips row">${brands.map(b => `<button type="button" class="chip sm" data-act="fPick" data-f="brand" data-v="${esc(b)}" aria-pressed="${d.brand === b}">${esc(b)}</button>`).join("")}</div>` : ""}</div>
  <div class="f"><span>التاجر / المحل</span><div class="row"><input class="tx sp" id="f_vendor" data-fi="vendor" value="${esc(d.vendor)}" enterkeyhint="next" placeholder="اسم التاجر">${micB("vendor")}</div>${vendors.length ? `<div class="chips row">${vendors.map(b => `<button type="button" class="chip sm" data-act="fPick" data-f="vendor" data-v="${esc(b)}" aria-pressed="${d.vendor === b}">${esc(b)}</button>`).join("")}</div>` : ""}</div>
  <div class="f"><span>الوحدة</span><div class="chips">${UNITS.map(u => `<button type="button" class="chip" data-act="fUnit" data-v="${u[0]}" aria-pressed="${d.su === u[0]}">${u[0] === "قطعة" ? "بالعدد" : u[0]}</button>`).join("")}</div></div>
  <div class="pair">
  ${d.su === "قطعة" ? `<div class="f"><span>وزن القطعة</span><input class="tx" id="f_size" data-fi="size" value="1" disabled></div>` : `<div class="f"><span>وزن القطعة (${esc(d.su)})</span>${stp("f_size", d.size, small ? 50 : .25, 'data-fi="size" enterkeyhint="next"')}</div>`}
  <div class="f"><span>العدد في الكرتونة</span>${stp("f_k", d.k, 1, 'data-fi="k" enterkeyhint="next"')}</div>
  </div>
  <div class="f"><span>الكراتين في البالتة (اختياري)</span>${stp("f_pal", d.pal, 5, 'data-fi="pal" enterkeyhint="next" placeholder="مش عارف"')}</div>
  <div class="pair">
  <div class="f"><span>سعر الكرتونة</span>${stp("f_p", d.p, 5, 'data-fi="p" enterkeyhint="next"')}</div>
  <div class="f"><span>سعر الوحدة</span>${stp("f_u", d.p && k ? Math.round(toN(d.p) / k * 100) / 100 : "", .25, 'data-fi="u" enterkeyhint="next"')}</div>
  </div>
  ${SR ? `<button type="button" class="btn s sm" data-act="mic" data-f="p">${ICON.mic} قول السعر بصوتك</button>` : ""}
  ${preview()}
  <div class="f"><span>الجودة</span><div class="qb">${[[3, "جيدة"], [2, "مقبولة"], [1, "ضعيفة"]].map(([v, n]) => `<button type="button" data-act="fQual" data-v="${v}" aria-pressed="${d.qual === v}">${n}</button>`).join("")}</div></div>
  <div class="f"><span>ملاحظة (اختياري)</span><input class="tx" id="f_note" data-fi="note" value="${esc(d.note)}" enterkeyhint="done" style="font-size:17px" placeholder="مثلًا: الكمية محدودة"></div>
  <label class="tg" style="font-size:16px"><input type="checkbox" id="fCh" ${F.choose ? "checked" : ""}> اختاره للشنط على طول</label>
  ${F.edit ? `<button type="button" class="btn r" data-act="fDel">احذف السعر ده</button>` : ""}`}
  </form><div class="fbar"><button class="btn s" type="button" data-act="fClose">إلغاء</button><button class="btn g" type="button" data-act="fSave" ${d.cat ? "" : "disabled"}>${F.edit ? "احفظ التعديل" : "سجّل السعر"}</button></div></div>`;
  const form = $("fForm");
  form.querySelectorAll("[data-fi]").forEach(i => {
    i.addEventListener("input", () => { const f = i.dataset.fi; if (f === "u") { const kk = toN(F.d.k), u = toN(i.value); if (kk > 0 && u >= 0) { F.d.p = String(Math.round(u * kk * 100) / 100); $("f_p").value = F.d.p; } } else { F.d[f] = i.value; if (f === "p" || f === "k") { const kk = toN(F.d.k), fu = $("f_u"); if (fu && kk > 0 && toN(F.d.p) >= 0) fu.value = Math.round(toN(F.d.p) / kk * 100) / 100; } } const pv = $("fPrev"); if (pv) pv.outerHTML = preview(); });
    i.addEventListener("keydown", e => { const list = FIELDS.map(f => $("f_" + f)).filter(x => x && !x.disabled); const ix = list.indexOf(i);
      if (e.key === "Enter") { e.preventDefault(); if (ix < list.length - 1) { list[ix + 1].focus(); list[ix + 1].select && list[ix + 1].select(); } else ACT.fSave(); }
      else if (e.key === "Backspace" && i.value === "" && ix > 0) { e.preventDefault(); list[ix - 1].focus(); } });
  });
  form.onsubmit = e => e.preventDefault();
  const fc = $("fCh"); if (fc) fc.onchange = () => F.choose = fc.checked;
}
ACT.fClose = () => closeForm();
ACT.fCat = b => { const ch = chosen(catOf(b.dataset.cat)); F.d.cat = b.dataset.cat; if (!F.edit && ch) { F.d.su = ch.su; F.d.size = ch.size; F.d.k = ch.k; F.d.pal = ch.pal || ""; } renderForm(); setTimeout(() => $("f_brand")?.focus(), 50); };
ACT.fPick = b => { F.d[b.dataset.f] = b.dataset.v; renderForm(); const nx = b.dataset.f === "brand" ? "f_vendor" : "f_size"; setTimeout(() => $(nx)?.focus(), 50); };
ACT.fUnit = b => { F.d.su = b.dataset.v; if (b.dataset.v === "قطعة") F.d.size = 1; renderForm(); };
ACT.fQual = b => { F.d.qual = +b.dataset.v; renderForm(); };
ACT.fDel = b => armBtn(b, () => { delQuote(F.d.id); closeForm(); render(); });
ACT.fSave = () => {
  const d = F.d, q = fq(); const bad = !d.cat ? "f_brand" : (d.su !== "قطعة" && !(q.size > 0)) ? "f_size" : !(q.k > 0) ? "f_k" : !(q.p > 0) ? "f_p" : null;
  if (bad) { const el = $(bad); if (el) { el.style.borderColor = "var(--red)"; el.focus(); } toast("كمّل الخانة اللي باللون الأحمر"); return; }
  const id = F.edit && d.id ? d.id : uid("q");
  const o = { id, cat: d.cat, brand: (d.brand || "").trim(), vendor: (d.vendor || "").trim(), su: d.su, size: q.size || 1, k: q.k, pal: q.pal, p: q.p, qual: d.qual || 0, note: (d.note || "").trim(), at: F.edit ? (d.at || Date.now()) : Date.now(), upd: Date.now(), by: A.AUTH.uid, byName: A.ME?.name || "", yr: d.yr || A.YEAR };
  put("quotes", o); if (F.choose) { A.SET.choice[o.cat] = id; saveSet(); }
  const keep = { cat: d.cat, vendor: d.vendor }; const ed = F.edit; closeForm(); open.add("s-" + o.cat); render();
  if (!ed) toast(`اتسجل: ${catOf(o.cat)?.name || ""} ${o.brand} بـ ${fm(o.p)} ج`, () => openForm(keep), "نوع تاني");
};
function delQuote(id) { del("quotes", id); for (const k in A.SET.choice) if (A.SET.choice[k] === id) delete A.SET.choice[k]; for (const k in A.SET.split) A.SET.split[k] = A.SET.split[k].filter(s => s.qid !== id); saveSet(); }
let rec = null;
ACT.mic = b => {
  if (!SR) return; const f = b.dataset.f; const inp = $("f_" + f); if (!inp) return;
  if (rec) { try { rec.stop(); } catch (e) {} rec = null; document.querySelectorAll(".mic.live").forEach(x => x.classList.remove("live")); return; }
  rec = new SR(); rec.lang = "ar-EG"; rec.interimResults = false; rec.maxAlternatives = 1; b.classList.add("live");
  rec.onresult = e => { const t = e.results[0][0].transcript; if (["p", "k", "size", "pal", "u"].includes(f)) { const v = toN(t); if (!isNaN(v)) inp.value = v; } else inp.value = t.trim(); inp.dispatchEvent(new Event("input", { bubbles: true })); };
  rec.onend = () => { b.classList.remove("live"); rec = null; };
  rec.onerror = () => { b.classList.remove("live"); rec = null; toast("الميكروفون مش شغال. اسمح للمتصفح يستخدمه."); };
  try { rec.start(); } catch (e) { rec = null; b.classList.remove("live"); }
};

/* ======================= COMPARE ======================= */
views.compare = () => {
  const ed = can("edit");
  return `<div class="wrap pg"><div><h2>قارن الأنواع واختار</h2><p class="sub">كل صنف مترتب بسعر الكيلو أو اللتر أو القطعة. جنب كل نوع: لو اخترته هتزوّد أو هتقلّل كام شنطة.</p></div>
  <div class="pn two" style="align-items:center"><div>${ed ? `<h3>اختيار أوتوماتيك</h3><p class="sub" style="margin-bottom:10px">أرخص نوع من كل صنف، من غير ما الجودة تنزل عن اللي تحدده.</p><div class="row"><select id="oQ" style="width:auto"><option value="3">جيدة بس</option><option value="2" selected>مقبولة وأحسن</option><option value="1">أي جودة</option></select><select id="oC" style="width:auto"><option value="bag">أرخص للشنطة</option><option value="kg">أرخص كيلو</option></select><button class="btn g" data-act="opt">طبّق</button></div>` : `<h3>الاختيارات الحالية</h3>`}</div>
  <div class="big"><span>بالاختيارات الحالية</span><div><b class="num">${fm(A.P.N)}</b> <span>شنطة</span></div><p class="sub">الشنطة بـ ${fm(A.P.per)} ج ووزنها ${f1(A.P.bagKg)} كجم</p></div></div>
  ${cats().map(c => { const qs = qOf(c); if (!qs.length) return ""; const ch = chosen(c); const mx = Math.max(...qs.map(perBase)); const ranked = qs.map(q => ({ q, kg: perBase(q), alt: ch === q ? A.P : plan({ [c.key]: q }) })).sort((a, b) => a.kg - b.kg); const spl = A.SET.split[c.key] || [];
    return sec("c-" + c.key, esc(c.name), `${qs.length} نوع · المختار ${esc(ch?.brand || "")} · في الشنطة ${qty(c)}`,
      ranked.map(({ q, kg, alt }) => { const dN = alt.N - A.P.N, on = ch === q, sh = shrink(q); return `<label class="vr ${on ? "on" : ""}"><input type="radio" name="r-${esc(c.key)}" data-chg="choose" data-id="${esc(q.id)}" data-c="${esc(c.key)}" ${on ? "checked" : ""} ${ed ? "" : "disabled"}><span class="nm">${esc(q.brand || c.name)} <small>${esc(q.vendor || "")}</small> <span class="q q${q.qual || 0}">${QN[q.qual || 0]}</span></span><span class="kg"><b class="num">${f1(kg)}</b><small>ج/${baseLbl(q)}</small></span><span class="bar"><i style="width:${kg / mx * 100}%"></i></span><span class="ef"><span>${esc(q.k)} × ${esc(sizeLbl(q))} بـ <span class="num">${fm(q.p)}</span> ج</span><span>للشنطة <span class="num">${f1(unitP(q) * qty(c))}</span> ج</span><span>${on ? "مختار" : dN === 0 ? "نفس عدد الشنط" : `<b class="${dN > 0 ? "dn" : "up"}">${dN > 0 ? "+" : "−"}${Math.abs(dN)} شنطة</b>`}</span></span>${sh ? `<span class="warn">${esc(sh)}</span>` : ""}</label>`; }).join("") +
      `<div class="spl"><b style="font-size:14px">جزء من مكان تاني</b>${spl.map((s, i) => { const q = Q(s.qid); return q ? `<span class="chip sm">${esc(q.brand)} ${esc(q.vendor)}: ${fm(s.ct)} كرتونة ${ed ? `<button data-act="rmSplit" data-c="${esc(c.key)}" data-i="${i}" style="border:0;background:none;color:#ff8f99" aria-label="شيل">×</button>` : ""}</span>` : ""; }).join("") || '<span class="sub" style="font-size:13px;margin:0">لو حد لقى سعر أحسن واشترى جزء، سجّله هنا والباقي يتحسب من المختار.</span>'}
      ${ed && qs.length > 1 ? `<select id="sq-${esc(c.key)}"><option value="">اختار نوع</option>${qs.filter(q => q !== ch).map(q => `<option value="${esc(q.id)}">${esc(q.brand)} · ${esc(q.vendor)}</option>`).join("")}</select><input class="in" id="sn-${esc(c.key)}" placeholder="كراتين" inputmode="numeric" style="width:6em"><button class="btn s sm" data-act="addSplit" data-c="${esc(c.key)}">إضافة</button>` : ""}</div>
      <div class="row"><span class="sub" style="margin:0">العدد في الشنطة</span>${ed ? stp("qy-" + c.key.replace(/\s/g, "_"), qty(c), 1, `data-chg="qty" data-c="${esc(c.key)}" style="width:4em"`) : `<b>${qty(c)}</b>`}</div>`); }).join("")}</div>`;
};
CHG.choose = b => { A.SET.choice[b.dataset.c] = b.dataset.id; A.SET.split[b.dataset.c] = (A.SET.split[b.dataset.c] || []).filter(s => s.qid !== b.dataset.id); changed(); };
CHG.qty = b => { const v = toN(b.value); if (v > 0) { A.SET.qty[b.dataset.c] = v; changed(); } };
ACT.addSplit = b => { const k = b.dataset.c; const sel = $("sq-" + k), n = $("sn-" + k); const ct = toN(n.value); if (sel.value && ct > 0) { (A.SET.split[k] = A.SET.split[k] || []).push({ qid: sel.value, ct }); changed(); } };
ACT.rmSplit = (b, e) => { e.preventDefault(); A.SET.split[b.dataset.c].splice(+b.dataset.i, 1); changed(); };
ACT.opt = () => { const minQ = +$("oQ").value, crit = $("oC").value, before = A.P.N; const pick = {}; cats().forEach(c => { let qs = qOf(c).filter(q => q.builtin || (q.qual || 0) >= minQ || ((q.qual || 0) === 0 && minQ <= 2)); if (!qs.length) qs = qOf(c); qs.sort((a, b) => crit === "kg" ? perBase(a) - perBase(b) : unitP(a) * qty(c) - unitP(b) * qty(c)); if (qs[0]) pick[c.key] = qs[0].id; }); A.SET.choice = pick; changed(); const d = A.P.N - before; toast(d === 0 ? "دي نفس أحسن تركيبة" : `${d > 0 ? "زوّدت" : "قلّلت"} ${Math.abs(d)} شنطة`); };

/* ======================= PLAN ======================= */
const COL = ["#f5c451", "#e04a57", "#7fb2ff", "#59d3a2", "#c79bff", "#ff9f6b"];
views.plan = () => {
  const P = A.P, S = A.SET, m = S.mode === "money", ed = can("edit");
  const coll = totals().bags;
  const parts = P.rows.filter(r => r.role !== "pers").map(r => ({ n: r.c.name, v: r.bagCost })).sort((a, b) => b.v - a.v), top = parts.slice(0, 5), rest = parts.slice(5).reduce((a, r) => a + r.v, 0) + (+S.fixed || 0), base = Math.max(P.M, P.bags) || 1;
  const cart = P.rows.reduce((a, r) => a + r.ct, 0), pal = P.rows.reduce((a, r) => a + (r.pal || 0), 0); const nb = cats().filter(c => chosen(c)?.builtin).length;
  const bys = buyers(); const lo = l => ['<option value="">—</option>', ...S.locs.map(x => `<option ${x === l ? "selected" : ""}>${esc(x)}</option>`)].join(""); const po = p => ['<option value="">مين دفع؟</option>', ...bys.map(b => `<option value="${esc(b.id)}" ${b.id === p ? "selected" : ""}>${esc(b.name)}</option>`)].join("");
  const byCat = {}; P.rows.filter(r => r.role !== "pers").forEach(r => { (byCat[r.c.key] = byCat[r.c.key] || { c: r.c, u: 0 }); byCat[r.c.key].u += r.bagU; });
  const ords = yOrders().filter(o => o.status >= 1);
  const g = {}; P.rows.forEach(r => { const k = S.loc[r.c.key] || "لسه مش متحدد"; (g[k] = g[k] || { c: 0, kg: 0, n: new Set() }); g[k].c += r.ct; g[k].kg += r.kg; g[k].n.add(r.c.name); });
  const dis = ed ? "" : "disabled";
  return `<div class="wrap pg"><div><h2>خطة ${fm(P.N)} شنطة لرمضان ${A.YEAR}</h2><p class="sub">${nb ? `${nb} صنف لسه على أسعار ${prevYear()}.` : "كل الأصناف على أسعار السنة دي."}</p></div>
  <div class="two"><div class="pn">
  <div class="seg"><button data-act="mode" data-v="money" aria-pressed="${m}" ${dis}>معايا فلوس</button><button data-act="mode" data-v="bags" aria-pressed="${!m}" ${dis}>عايز عدد شنط</button></div>
  <div class="fld"><label for="money">فلوس الشنط</label><input id="money" data-chg="setNum" data-f="money" inputmode="numeric" value="${fm(S.mAuto && coll ? coll : S.money)}" ${!ed || (S.mAuto && coll > 0) ? "disabled" : ""}></div>
  <label class="tg" style="margin-top:6px"><input type="checkbox" data-chg="mAuto" ${S.mAuto ? "checked" : ""} ${dis}> استخدم الفلوس المتسجلة في صفحة الفلوس (${fm(coll)} ج)</label>
  ${m ? "" : `<div class="fld"><label for="target">عدد الشنط</label><input id="target" data-chg="setNum" data-f="target" inputmode="numeric" value="${S.target}" ${dis}></div>`}
  <div class="fld"><label for="fixed">نقل ومصاريف تانية</label><input id="fixed" data-chg="setNum" data-f="fixed" inputmode="numeric" value="${fm(S.fixed)}" ${dis}></div>
  <div class="big" style="margin-top:14px"><b class="num">${fm(P.N)}</b> <span>${m ? "شنطة تقدر تعملها" : "شنطة"}</span></div>
  <p class="sub">${m ? `بفلوس الشنط ${fm(P.M)} ج` : P.left >= 0 ? `محتاج ${fm(P.bags)} ج ومعاك ${fm(P.M)} ج` : `محتاج ${fm(P.bags)} ج، ناقصك ${fm(-P.left)} ج`}</p>
  <div class="gauge">${top.map((r, k) => `<i style="width:${r.v / base * 100}%;background:${COL[k]}"></i>`).join("")}<i style="width:${rest / base * 100}%;background:#53628a"></i></div>
  <p class="sub" style="font-size:14px">${top.map((r, k) => `<span style="white-space:nowrap"><span style="color:${COL[k]}">●</span> ${esc(r.n)} ${Math.round(r.v / (P.bags || 1) * 100)}%</span>`).join(" · ")} · ${P.left >= 0 ? "الباقي" : "الناقص"} <b class="num">${fm(Math.abs(P.left))}</b> ج</p>
  ${m && P.left >= 0 && P.next > 0 ? `<p class="sub gold">شنطة زيادة محتاجة ${fm(P.next)} ج، ومعاك ${fm(P.left)}.</p>` : ""}</div>
  <div class="strip" style="grid-template-columns:repeat(auto-fit,minmax(10em,1fr))">${[["تكلفة الشنط", fm(P.bags) + " ج", 1], ["مشتريات العيلة", fm(P.pers) + " ج"], ["إجمالي الطلبية", fm(P.all) + " ج"], ["تكلفة الشنطة", fm(P.per) + " ج"], ["وزن الشنطة", f1(P.bagKg) + " كجم"], ["الكراتين", fm(cart)], ["البالتات", pal ? f1(pal) : "—"], ["الحمولة", f1(P.gross / 1000) + " طن", 1]].map(([a, b, gg]) => `<div><small>${a}</small><b class="num ${gg ? "gold" : ""}">${b}</b></div>`).join("")}</div></div>
  ${sec("p-shop", "قائمة الشراء", `${fm(cart)} كرتونة · ${fm(P.all)} ج`, `<div class="scroll"><table class="stack"><thead><tr><th>الصنف</th><th>النوع · التاجر</th><th>الكمية</th><th>منها للعيلة</th><th>البالتات</th><th>السعر</th><th>الإجمالي</th><th>الوزن</th><th>التخزين</th><th>مين دفع</th></tr></thead><tbody>${P.rows.map(r => `<tr><td><b>${esc(r.c.name)}</b> <span class="sub" style="font-size:13px">${esc(r.q.brand)}${r.role === "split" ? " · جزء" : r.role === "pers" ? " · للعيلة بس" : ""}</span></td><td class="hm">${esc(r.q.brand)}${r.q.vendor ? " · " + esc(r.q.vendor) : ""}</td><td class="n num"><b>${fm(r.ct)}</b> ${r.c.key === "شنط" ? "ربطة" : "كرتونة"}</td><td class="n num hm">${r.pu ? fm(r.pu) + " وحدة" : "—"}</td><td class="n num hm">${r.pal ? f1(r.pal) : "—"}</td><td class="n num hm">${fm(r.q.p)}</td><td class="n num">${fm(r.cost)} ج</td><td class="n num hm">${fm(r.kg)} كجم</td><td><select data-chg="loc" data-c="${esc(r.c.key)}" ${dis} aria-label="تخزين">${lo(S.loc[r.c.key])}</select></td><td><select data-chg="payer" data-id="${esc(r.q.id)}" ${dis} aria-label="مين دفع">${po(S.payer[r.q.id])}</select></td></tr>`).join("")}</tbody><tfoot><tr><td>نقل ومصاريف</td><td class="hm"></td><td class="hm"></td><td class="hm"></td><td class="hm"></td><td class="hm"></td><td class="n num">${fm(S.fixed)} ج</td><td class="hm"></td><td class="hm"></td><td class="hm"></td></tr><tr><td>الإجمالي · ${fm(cart)} كرتونة</td><td class="hm"></td><td class="hm"></td><td class="hm"></td><td class="hm"></td><td class="hm"></td><td class="n num">${fm(P.all)} ج</td><td class="hm">${fm(P.net)} كجم</td><td class="hm"></td><td class="hm"></td></tr></tfoot></table></div>`, true)}
  ${sec("p-bag", "الشنطة فيها إيه", "والزيادة تتوزع على مين", P.N ? `<p class="sub" style="margin:0">لما الكراتين بتزيد عن عدد الشنط، الزيادة بتتحط عبوة زيادة في آخر الشنط.</p>` + Object.values(byCat).map(x => { const q = qty(x.c), ex = x.u - P.N * q; let t; if (ex <= 0) t = ex < 0 ? `<span class="up">ناقص ${fm(-ex)} عبوة</span>` : "مظبوطة بالظبط"; else { const per = Math.floor(ex / P.N), rem = ex % P.N; t = per ? `كل الشنط تاخد ${q + per}${rem ? `، و${fm(rem)} شنطة تاخد ${q + per + 1}` : ""}` : `${fm(ex)} شنطة تاخد ${q + 1} بدل ${q}`; } return `<div class="bc"><b>${esc(x.c.name)}</b><span>${q} في كل شنطة · اشترينا ${fm(x.u)} عبوة للشنط</span><span class="x2">${t}</span></div>`; }).join("") : '<p class="sub">مفيش شنط لسه.</p>', true)}
  ${sec("p-pers", "نصيب كل واحد من العيلة", ords.length ? `${ords.length} طلب · ${fm(P.pers)} ج` : "مفيش طلبات موافق عليها", ords.length ? `<div class="cards">${ords.map(o => `<div class="card"><b>${esc(pname(o.mem))}</b> <span class="st st${o.status}">${o.status === 2 ? "اتنفذ" : "موافق"}</span><div class="num gold" style="font:600 20px 'Readex Pro'">${fm(orderVal(o))} ج</div><p>${Object.entries(o.items || {}).filter(([, n]) => n > 0).map(([qid, n]) => { const q = Q(qid); return q ? `${esc(catOf(q.cat)?.name || "")} ${esc(q.brand)}: ${fm(n)}` : ""; }).join("، ")}</p></div>`).join("")}</div>` : '<p class="sub">لما حد من العيلة يوافق على طلبه، هيظهر هنا وهيتضاف على الطلبية.</p>')}
  ${sec("p-trk", "الحمولة والعربيات", `${f1(P.gross / 1000)} طن`, `<p class="sub" style="margin:0">صافي البضاعة ${f1(P.net / 1000)} طن، ومع الكراتين والتغليف حوالي ${f1(P.gross / 1000)} طن (شامل مشتريات العيلة).</p><div class="trk">${S.trucks.map((t, k) => { const n = t.t > 0 ? Math.ceil(P.gross / 1000 / t.t - 1e-9) : 0; return `<div class="tk"><span>${esc(t.n)}</span><b class="num">${n}</b><span class="sub" style="margin:0;font-size:13px">حمولتها <input data-chg="truck" data-i="${k}" value="${esc(t.t)}" inputmode="decimal" ${dis}> طن</span></div>`; }).join("")}</div><p class="sub" style="font-size:13px;margin:0">حمولة كل عربية تقديرية، عدّلها حسب اتفاقك مع السواق.</p>`)}
  ${sec("p-loc", "التخزين", "", `<div class="cards">${Object.entries(g).map(([k, v]) => `<div class="card"><b>${esc(k)}</b><div class="num gold" style="font:600 22px 'Readex Pro'">${fm(v.c)} كرتونة · ${f1(v.kg / 1000)} طن</div><p>${[...v.n].map(esc).join("، ")}</p></div>`).join("")}</div>${ed ? `<div class="chips">${S.locs.map((l, k) => `<button class="chip sm" data-act="rmLoc" data-i="${k}">${esc(l)} ×</button>`).join("")}<input class="in" id="newLoc" placeholder="مكان تخزين جديد" style="width:12em"><button class="btn s sm" data-act="addLoc">إضافة</button></div>` : ""}`)}
  ${sec("p-wa", "ملخص للواتساب", "", `<pre class="wa" id="wa">${esc(waText(cart))}</pre><div class="row"><button class="btn g" data-act="copyWa">انسخ الملخص</button><a class="btn w" href="${esc(waLink("", waText(cart)).replace("wa.me/?", "wa.me/?"))}" target="_blank" rel="noopener">${ICON.wa} ابعته واتساب</a></div>`)}
  </div>`;
};
function waText(cart) { const P = A.P, S = A.SET; const L = [`شنط رمضان ${A.YEAR}`, `عدد الشنط: ${fm(P.N)} · الشنطة ${fm(P.per)} ج · ${f1(P.bagKg)} كجم`, `فلوس الشنط ${fm(P.M)} ج · تكلفة الشنط ${fm(P.bags)} ج · ${P.left >= 0 ? "الباقي" : "الناقص"} ${fm(Math.abs(P.left))} ج`, P.pers ? `مشتريات العيلة: ${fm(P.pers)} ج` : "", `الحمولة: حوالي ${f1(P.gross / 1000)} طن`, "", "الطلبية:"].filter(x => x !== ""); P.rows.forEach(r => L.push(`• ${r.c.name} ${r.q.brand || ""}${r.q.vendor ? " (" + r.q.vendor + ")" : ""}: ${fm(r.ct)} ${r.c.key === "شنط" ? "ربطة" : "كرتونة"} × ${fm(r.q.p)} = ${fm(r.cost)} ج${S.loc[r.c.key] ? " ← " + S.loc[r.c.key] : ""}`)); L.push(`• نقل ومصاريف: ${fm(S.fixed)} ج`, `الإجمالي: ${fm(cart)} كرتونة بـ ${fm(P.all)} ج`); return L.join("\n"); }
ACT.mode = b => { A.SET.mode = b.dataset.v; changed(); };
CHG.setNum = b => { const v = toN(b.value); if (!isNaN(v)) { A.SET[b.dataset.f] = v; changed(); } };
CHG.mAuto = b => { A.SET.mAuto = b.checked; changed(); };
CHG.loc = b => { A.SET.loc[b.dataset.c] = b.value; changed(); };
CHG.payer = b => { A.SET.payer[b.dataset.id] = b.value; changed(); };
CHG.truck = b => { const v = toN(b.value); if (v > 0) { A.SET.trucks[+b.dataset.i].t = v; changed(); } };
ACT.rmLoc = b => { const l = A.SET.locs.splice(+b.dataset.i, 1)[0]; for (const k in A.SET.loc) if (A.SET.loc[k] === l) delete A.SET.loc[k]; changed(); };
ACT.addLoc = () => { const v = $("newLoc").value.trim(); if (v && !A.SET.locs.includes(v)) { A.SET.locs.push(v); changed(); } };
ACT.copyWa = async b => { try { await navigator.clipboard.writeText($("wa").textContent); b.textContent = "اتنسخ"; } catch (x) { b.textContent = "انسخه من فوق"; } };

/* ======================= ORDERS ======================= */
let oTab = "mine";
const qLabel = q => `${catOf(q.cat)?.name || nm(q.cat)} ${q.brand || ""}`.trim();
function closeCtl() {
  const o = N.oc(), open = N.ordersOpen();
  if (!N.canClose()) return open ? "" : `<div class="note">الطلبات مقفولة دلوقتي.</div>`;
  return `<div class="pn" style="display:grid;gap:10px"><div class="row"><h3 class="sp">قفل الطلبات</h3>${open ? (o.until ? '<span class="st st1">العدّاد شغال</span>' : '<span class="st st2">مفتوحة</span>') : '<span class="st st3">مقفولة</span>'}</div>
  ${open ? `<p class="sub" style="margin:0">اختار الوقت الباقي، والعدّاد هيظهر للكل فوق. لما يخلص الطلبات تتقفل، وأي كرتونة مشاركة ماكملتش تتلغي.</p><div class="chips">${[[30, "نص ساعة"], [60, "ساعة"], [120, "ساعتين"], [180, "3 ساعات"], [240, "4 ساعات"]].map(([m, l]) => `<button class="chip" data-act="ocStart" data-m="${m}">${l}</button>`).join("")}</div><button class="btn r" data-act="ocNow">اقفل الطلبات دلوقتي</button>` : `<button class="btn s" data-act="ocOpen">افتح الطلبات تاني</button>`}</div>`;
}
function shareCard(s) {
  const q = Q(s.qid); if (!q) return ""; const f = N.filled(s), rem = Math.max(0, s.k - f), me = A.AUTH.uid, mine = s.parts && s.parts[me];
  const parts = Object.values(s.parts || {});
  return `<div class="sh"><div class="row"><b class="sp">${esc(s.label)}</b><span class="st ${s.status === "done" ? "st2" : s.status === "cancelled" ? "st3" : "st1"}">${s.status === "done" ? "كملت" : s.status === "cancelled" ? "اتلغت" : "ناقص " + fm(rem)}</span></div>
  <div class="shbar">${parts.map(p => `<i style="width:${p.n / s.k * 100}%"></i>`).join("")}</div>
  <span class="sub" style="margin:0;font-size:14px">الكرتونة ${fm(s.k)} · ${parts.map(p => `${esc(p.name)} ${fm(p.n)}`).join("، ")} · الوحدة ${f2(unitP(q))} ج</span>
  ${s.status === "open" && N.ordersOpen() ? (mine ? `<div class="row"><span class="sub" style="margin:0">إنت داخل بـ ${fm(mine.n)}</span><span class="sp"></span><button class="chip sm" data-act="shLeave" data-id="${esc(s.id)}">اطلع منها</button></div>` : `<div class="row">${stp("sj-" + s.id, rem, 1, `data-max="${rem}" style="width:4em"`)}<button class="btn g sm" data-act="shJoin" data-id="${esc(s.id)}">أدخل معاهم</button></div>`) : ""}</div>`;
}
views.orders = () => {
  const all = can("orders"); if (!all) oTab = "mine"; const me = A.AUTH.uid, open = N.ordersOpen();
  const tabs = all ? `<div class="chips"><button class="chip" data-act="oTab" data-v="mine" aria-pressed="${oTab === "mine"}">طلبي</button><button class="chip" data-act="oTab" data-v="all" aria-pressed="${oTab === "all"}">كل الطلبات</button></div>` : "";
  const head = `<div><h2>${oTab === "all" ? "طلبات العيلة" : "مشترياتي"}</h2><p class="sub">اختار اللي عايزه، شوف قيمته، ووافق. لو طلبت أقل من كرتونة، تقدر تكمّلها أو تشارك حد فيها.</p></div>`;
  const sh = N.yShares(), openS = sh.filter(s => s.status === "open"), myS = sh.filter(s => s.parts && s.parts[me] && s.status !== "open");
  const shareSec = (openS.length ? sec("o-sh", "كراتين محتاجة حد يشارك", `${openS.length}`, openS.map(shareCard).join(""), true) : "") + (myS.length ? sec("o-mysh", "مشاركاتي", `${myS.length}`, myS.map(shareCard).join("")) : "");
  if (oTab === "all") { const os = yOrders(); return `<div class="wrap pg">${head}${tabs}${closeCtl()}${shareSec}${os.length ? os.map(o => `<div class="pn" style="display:grid;gap:6px"><div class="row"><b style="font:600 18px 'Readex Pro'">${esc(pname(o.mem))}</b><span class="sp"></span><span class="st st${o.status || 0}">${["مسودة", "موافق", "اتنفذ"][o.status || 0]}</span></div><div class="num gold" style="font:600 22px 'Readex Pro'">${fm(orderVal(o) + myShareVal(o.mem))} ج</div><p class="sub" style="margin:0">${[...Object.entries(o.items || {}).filter(([, n]) => n > 0).map(([qid, n]) => { const q = Q(qid); return q ? `${esc(qLabel(q))} ${fm(n)}` : ""; }), ...N.yShares().filter(s => s.parts && s.parts[o.mem] && s.status !== "cancelled").map(s => `${esc(s.label)} ${fm(s.parts[o.mem].n)} (مشاركة${s.status === "open" ? "، لسه ماكملتش" : ""})`)].filter(Boolean).join("، ") || "فاضي"}</p>${o.status === 1 && can("edit") ? `<button class="btn s sm" data-act="oExe" data-id="${esc(o.id)}">علّم إنه اتنفذ</button>` : ""}</div>`).join("") : '<div class="pn lock">لسه محدش عمل طلب.</div>'}</div>`; }
  const oid = A.YEAR + "_" + me; const o = ST.orders[oid] || { id: oid, mem: me, yr: A.YEAR, items: {}, status: 0 };
  const groups = cats().map(c => ({ c, qs: qOf(c).filter(q => !q.builtin || !yQuotes().some(x => x.cat === c.key)) })).filter(x => x.qs.length);
  if (!can("prices") && !can("plan") && !can("reports")) return `<div class="wrap pg">${head}<div class="pn lock">الأسعار لسه مش ظاهرة ليك. لما تتفتح هتقدر تختار مشترياتك من هنا.</div></div>`;
  const dis = open ? "" : "disabled"; const sv = myShareVal(me);
  return `<div class="wrap pg">${head}${tabs}${closeCtl()}${!open && !N.canClose() ? "" : ""}${o.status >= 1 ? `<div class="note">طلبك ${o.status === 2 ? "اتنفذ" : "متوافق عليه"}. لو عدّلت فيه هيرجع مسودة لحد ما توافق تاني.</div>` : ""}${shareSec}
  ${groups.map(({ c, qs }) => sec("o-" + c.key, esc(c.name), `${qs.length} نوع`, qs.map(q => `<div class="or"><div><b>${esc(q.brand || c.name)}</b> <span class="sub" style="font-size:13px">${esc(q.vendor || "")} · ${esc(sizeLbl(q))}</span><div class="sub" style="font-size:13px;margin:0">الوحدة <b class="num">${f2(unitP(q))}</b> ج · الكرتونة ${esc(q.k)} بـ ${fm(q.p)} ج${q.builtin ? " · سعر السنة اللي فاتت" : ""}</div></div>${stp("or-" + q.id, o.items[q.id] || "", 1, `data-inp="oq" data-id="${esc(q.id)}" placeholder="0" ${dis}`)}</div>`).join(""), qs.some(q => o.items[q.id] > 0))).join("")}
  <div class="tot"><span>طلبك: <span class="num" id="oT">${fm(orderVal(o))}</span> ج${sv ? ` + مشاركات ${fm(sv)} ج` : ""}</span><button class="btn" data-act="oOk" id="oOk" ${o.status >= 1 || orderVal(o) <= 0 || !open ? "disabled" : ""}>${!open ? "الطلبات مقفولة" : o.status >= 1 ? "متوافق عليه ✓" : "موافق، نفّذ"}</button></div></div>`;
};
ACT.oTab = b => { oTab = b.dataset.v; render(); };
ACT.ocStart = b => N.startCountdown(+b.dataset.m);
ACT.ocNow = b => armBtn(b, () => N.closeNow(), "متأكد؟ دوس تاني تقفل");
ACT.ocOpen = () => N.reopen();
let oTm = null;
INP.oq = b => { if (!N.ordersOpen()) return; const me = A.AUTH.uid, oid = A.YEAR + "_" + me; const o = Object.assign({ id: oid, mem: me, yr: A.YEAR, items: {}, status: 0 }, ST.orders[oid]); o.items = Object.assign({}, o.items, { [b.dataset.id]: Math.max(0, toN(b.value) || 0) }); o.status = 0; o.at = Date.now(); o.name = A.ME?.name || ""; ST.orders[oid] = o; $("oT").textContent = fm(orderVal(o)); const k = $("oOk"); k.disabled = orderVal(o) <= 0; k.textContent = "موافق، نفّذ"; clearTimeout(oTm); oTm = setTimeout(() => put("orders", o), 700); };
// الموافقة: لو في صنف مش مكمّل كرتونة، نسأل الأول
ACT.oOk = () => {
  if (!N.ordersOpen()) return; const me = A.AUTH.uid, oid = A.YEAR + "_" + me; clearTimeout(oTm); const o = Object.assign({}, ST.orders[oid]);
  const rems = Object.entries(o.items || {}).map(([qid, n]) => ({ q: Q(qid), n })).filter(x => x.q && x.n > 0 && x.n % x.q.k !== 0);
  if (!rems.length) { approve(o); return; }
  const openS = N.yShares().filter(s => s.status === "open");
  const el = document.createElement("div"); el.id = "gmod"; el.className = "gmod";
  el.innerHTML = `<div class="gbox"><div class="ghd"><h3>في أصناف مش مكمّلة كرتونة</h3><button class="x" data-act="gClose" aria-label="قفل">×</button></div><p class="sub" style="margin:0">بنشتري بالكرتونة، فاختار لكل صنف:</p>
  ${rems.map(({ q, n }, i) => { const k = q.k, rem = n % k, full = n - rem, need = k - rem; const js = openS.filter(s => s.qid === q.id && s.k - N.filled(s) >= rem && !(s.parts && s.parts[me]));
    return `<div class="sh"><b>${esc(qLabel(q))}</b><span class="sub" style="margin:0">طلبت ${fm(n)}، والكرتونة فيها ${fm(k)}.${full ? ` منهم ${fm(full)} كراتين كاملة.` : ""}</span>
    <label class="tg"><input type="radio" name="rm${i}" value="full" checked> كمّلها لـ ${fm(full + k)} (كرتونة كاملة)</label>
    ${js.map(s => `<label class="tg"><input type="radio" name="rm${i}" value="join:${esc(s.id)}"> ادخل مع ${esc(Object.values(s.parts).map(p => p.name).join(" و"))} (ناقصهم ${fm(s.k - N.filled(s))})</label>`).join("")}
    <label class="tg"><input type="radio" name="rm${i}" value="new"> اطلب حد يشاركني (ناقص ${fm(need)})</label>
    <label class="tg"><input type="radio" name="rm${i}" value="drop"> شيل الـ ${fm(rem)} الزيادة${full ? ` وخليها ${fm(full)}` : ""}</label></div>`; }).join("")}
  <button class="btn g" data-act="remApply">تمام، وافق على طلبي</button></div>`;
  el.addEventListener("click", e => { if (e.target === el) ACT.gClose(); }); document.body.appendChild(el); document.body.style.overflow = "hidden";
  ACT.remApply = async () => {
    for (let i = 0; i < rems.length; i++) { const { q, n } = rems[i], k = q.k, rem = n % k, full = n - rem; const v = (el.querySelector(`input[name=rm${i}]:checked`) || {}).value || "full";
      if (v === "full") o.items[q.id] = full + k;
      else if (v === "drop") { if (full) o.items[q.id] = full; else delete o.items[q.id]; }
      else { if (full) o.items[q.id] = full; else delete o.items[q.id];
        if (v === "new") await newShare(q, rem); else await joinShare(ST.shares[v.slice(5)], rem); } }
    ACT.gClose(); approve(o);
  };
};
async function approve(o) { o.status = 1; o.at = Date.now(); o.name = A.ME?.name || ""; await put("orders", o); render(); toast(Object.keys(o.items || {}).length ? "طلبك اتسجل واتضاف على الطلبية" : "مشاركاتك اتسجلت"); }
async function newShare(q, n) { const me = A.AUTH.uid, name = A.ME?.name || ""; const s = { id: uid("sh"), yr: A.YEAR, qid: q.id, k: q.k, label: qLabel(q), parts: { [me]: { n, name } }, by: me, byName: name, status: "open", at: Date.now() }; await put("shares", s); N.sys(`${name} عايز يشارك في كرتونة ${s.label}: معاه ${fm(n)} من ${fm(q.k)}، ناقص ${fm(q.k - n)}. مين يدخل معاه؟`, { link: "orders" }); }
async function joinShare(s, n) {
  if (!s || s.status !== "open") { toast("الكرتونة دي اتقفلت"); return; } const me = A.AUTH.uid, name = A.ME?.name || ""; const left = s.k - N.filled(s); n = Math.min(n, left); if (n <= 0) return;
  const parts = Object.assign({}, s.parts, { [me]: { n, name } }); const done = Object.values(parts).reduce((a, p) => a + p.n, 0) >= s.k;
  const ns = Object.assign({}, s, { parts, status: done ? "done" : "open", endAt: done ? Date.now() : null }); await put("shares", ns);
  if (done) N.sys(`كرتونة ${s.label} كملت: ${Object.values(parts).map(p => `${p.name} ${fm(p.n)}`).join("، ")}.`, { link: "orders", id: "d-" + s.id });
  else N.sys(`${name} دخل في كرتونة ${s.label} بـ ${fm(n)}، فاضل ${fm(s.k - N.filled(ns))}.`, { link: "orders" });
}
ACT.shJoin = b => { const s = ST.shares[b.dataset.id]; const i = $("sj-" + s.id); const n = Math.max(1, Math.round(toN(i.value) || 0)); joinShare(s, n).then(render); };
ACT.shLeave = b => armBtn(b, async () => { const s = ST.shares[b.dataset.id], me = A.AUTH.uid; const parts = Object.assign({}, s.parts); delete parts[me];
  if (!Object.keys(parts).length) await put("shares", Object.assign({}, s, { parts, status: "cancelled", endAt: Date.now() }));
  else await put("shares", Object.assign({}, s, { parts }));
  N.sys(`${A.ME?.name || ""} طلع من كرتونة ${s.label}.`, { link: "orders" }); render(); });
ACT.oExe = b => { put("orders", Object.assign({}, ST.orders[b.dataset.id], { status: 2 })); render(); };

/* ======================= MONEY ======================= */
const TYP = { pay: "دفع", hand: "تسليم", ret: "رجوع", exp: "مصروف" };
const amtOf = m => m.type === "pay" ? (+m.bags || 0) + (+m.pers || 0) : (+m.amt || 0);
const ctLbl = m => `${m.cash ? `كاش ${fm(m.cash)}` : ""}${m.cash && m.tr ? " + " : ""}${m.tr ? `تحويل ${fm(m.tr)}` : ""}`;
function mvText(m) {
  const P = id => esc(pname(id));
  if (m.type === "pay") return `<b>${P(m.owner)}</b> دفع ${fm(amtOf(m))} ج${m.to && m.to !== m.owner ? ` لـ <b>${P(m.to)}</b>` : ""}: ${m.bags ? `للشنط ${fm(m.bags)}` : ""}${m.bags && m.pers ? "، " : ""}${m.pers ? `لطلبه ${fm(m.pers)}` : ""}`;
  if (m.type === "hand") return `<b>${P(m.from)}</b> سلّم <b>${P(m.to)}</b> ${fm(m.amt)} ج من فلوس <b>${P(m.owner)}</b>`;
  if (m.type === "ret") return `<b>${P(m.from)}</b> رجّع ${fm(m.amt)} ج لـ <b>${P(m.owner)}</b> (${m.of === "bags" ? "من مساهمة الشنط" : "من فلوس طلبه"})`;
  return `<b>${P(m.from)}</b> صرف ${fm(m.amt)} ج${m.note ? "" : " مصاريف"}`;
}
const mvRow = (m, del) => `<div class="mv"><span>${mvText(m)}${m.note ? ` · ${esc(m.note)}` : ""}<br><small>${esc(ctLbl(m))} · ${esc(ago(m.at))}${m.status === "pending" ? ` · <span class="gold">مستني تأكيد ${esc(pname(m.conf))}</span>` : m.status === "bad" ? ' · <span class="up">اتقال عليها مش مظبوطة</span>' : ""}</small></span>${del ? `<button class="chip sm" data-act="delMoney" data-id="${esc(m.id)}">احذف</button>` : "<span></span>"}</div>`;
function yearsTable(pid) {
  const ys = [...new Set(Object.values(ST.money).map(normM).filter(m => m.type === "pay" && m.owner === pid && okM(m)).map(m => m.yr || A.YEAR))].filter(y => y >= 2027).sort();
  if (!ys.length) return '<p class="sub" style="margin:0">لسه مفيش مساهمات متسجلة.</p>';
  return `<div class="scroll"><table><thead><tr><th>السنة</th><th>ساهمت في الشنط</th><th>نسبتك</th><th>دفعت لطلبك</th></tr></thead><tbody>${ys.map(y => { const a = acct(pid, y); return `<tr><td class="num">${y}</td><td class="n num">${fm(a.bags)} ج</td><td class="n num">${a.share ? a.share.toFixed(1) + "%" : "—"}</td><td class="n num">${fm(a.pers)} ج</td></tr>`; }).join("")}</tbody></table></div>`;
}
function acctHTML(pid, self) {
  const a = acct(pid), p = persons()[pid] || {}; const n = p.wa || p.phone; const others = Object.entries(a.cu.by).filter(([o]) => o !== pid);
  return `<div class="row">${a.closed && (a.bags || a.pers || a.ov) ? '<span class="ok-badge">✓ الحساب مقفول</span>' : ""}</div>
  <div class="strip"><div><small>${self ? "ساهمت" : "ساهم"} في الشنط ${A.YEAR}</small><b class="num gold">${fm(a.bags)} ج</b><div class="sub" style="font-size:13px">${a.share ? a.share.toFixed(1) + "% من الإجمالي" : ""}</div></div><div><small>${self ? "دفعت" : "دفع"} للطلب</small><b class="num">${fm(a.pers)} ج</b></div><div><small>قيمة الطلب والمشاركات</small><b class="num">${fm(a.ov)} ج</b></div><div><small>${a.bal >= 0 ? (self ? "ليك" : "ليه") : (self ? "عليك" : "عليه")}</small><b class="num ${a.bal >= 0 ? "" : "up"}">${fm(Math.abs(a.bal))} ج</b></div><div><small>كاش</small><b class="num">${fm(a.cash)} ج</b></div><div><small>تحويل</small><b class="num">${fm(a.tr)} ج</b></div></div>
  ${others.length ? sec("am-" + pid, self ? "أمانات معاك" : "أمانات معاه", "فلوس ناس تانيين لسه ماتسلمتش", others.map(([o, v]) => `<div class="mv"><span>فلوس <b>${esc(pname(o))}</b>: <b class="num ${v > 0 ? "gold" : "up"}">${fm(v)} ج</b></span>${self && v > 0 ? `<span class="row" style="gap:6px"><button class="chip sm" data-act="mPre" data-t="hand" data-o="${esc(o)}" data-v="${v}">سلّمتها</button><button class="chip sm" data-act="mPre" data-t="ret" data-o="${esc(o)}" data-v="${v}">رجّعتها لصاحبها</button></span>` : "<span></span>"}</div>`).join(""), true) : ""}
  ${!self && can("contrib") && n ? `<a class="btn w" target="_blank" rel="noopener" href="${esc(waLink(n, a.bal < 0 ? `أهلًا ${p.name}، طلبك في شنط رمضان بـ ${fm(a.ov)} ج، ودفعت ${fm(a.pers)} ج، فاضل ${fm(-a.bal)} ج. شكرًا ليك.` : `أهلًا ${p.name}، شكرًا على مشاركتك في شنط رمضان ${A.YEAR} بـ ${fm(a.bags)} ج.`))}">${ICON.wa} ابعتله حسابه واتساب</a>` : ""}
  ${sec("ay-" + pid, "مساهماتك كل سنة", "", yearsTable(pid))}
  ${sec("mv-" + pid, "الحركات", String(a.ms.length), a.ms.sort((x, y) => y.at - x.at).map(m => mvRow(m)).join("") || '<p class="sub">مفيش حركات لسه.</p>')}`;
}
let acctFor = null, mType = "pay", mPre = {};
function moneyForm() {
  const me = A.AUTH.uid, mm = can("money"); const ps = Object.values(persons()).filter(p => p.active !== false).sort((a, b) => a.name.localeCompare(b.name, "ar"));
  const opt = (sel, list) => (list || ps).map(p => `<option value="${esc(p.id)}" ${p.id === sel ? "selected" : ""}>${esc(p.name)}</option>`).join("");
  const bys = ps.filter(p => p.buyer); const t = mType;
  const myCu = custody(me).by; const ownersHeld = Object.keys(myCu).filter(o => myCu[o] > 0).map(o => persons()[o] || { id: o, name: pname(o) });
  const ct = `<div class="split2"><label class="lbl">كاش<input class="in" id="fC" inputmode="numeric" value="${esc(mPre.cash ?? "")}" placeholder="0" data-inp="mct"></label><label class="lbl">تحويل<input class="in" id="fT" inputmode="numeric" value="${esc(mPre.tr ?? "")}" placeholder="0" data-inp="mct"></label></div><p class="sub" id="fSum" style="margin:0"></p>`;
  let f = "";
  if (t === "pay") f = `<div class="mf2"><label class="lbl">صاحب الفلوس<select id="fO">${opt(mPre.owner || me)}</select></label><label class="lbl">اتسلمت لمين<select id="fTo">${opt(mPre.to || (bys[0] || {}).id || me)}</select></label><label class="lbl">للشنط<input class="in" id="fB" inputmode="numeric" placeholder="0" data-inp="mamt"></label><label class="lbl">لطلبه الشخصي<input class="in" id="fP" inputmode="numeric" placeholder="0" data-inp="mamt"></label></div>${ct}`;
  if (t === "hand") f = `<div class="mf2"><label class="lbl">من<select id="fF">${opt(mPre.from || me, mm ? null : ps.filter(p => p.id === me))}</select></label><label class="lbl">لمين<select id="fTo">${opt(mPre.to || (bys[0] || {}).id)}</select></label><label class="lbl">فلوس مين<select id="fO">${opt(mPre.owner, mm ? null : (ownersHeld.length ? ownersHeld : ps))}</select></label><label class="lbl">المبلغ<input class="in" id="fA" inputmode="numeric" value="${esc(mPre.amt ?? "")}" placeholder="0" data-inp="mamt"></label></div>${ct}`;
  if (t === "ret") f = `<div class="mf2"><label class="lbl">من<select id="fF">${opt(mPre.from || me, mm ? null : ps.filter(p => p.id === me))}</select></label><label class="lbl">لصاحبها<select id="fO">${opt(mPre.owner, mm ? null : (ownersHeld.length ? ownersHeld : ps))}</select></label><label class="lbl">المبلغ<input class="in" id="fA" inputmode="numeric" value="${esc(mPre.amt ?? "")}" placeholder="0" data-inp="mamt"></label><label class="lbl">من فلوس<select id="fOf"><option value="pers">طلبه الشخصي</option><option value="bags">مساهمة الشنط</option></select></label></div>${ct}`;
  if (t === "exp") f = `<div class="mf2"><label class="lbl">مين دفع<select id="fF">${opt(mPre.from || me, bys.length ? bys : null)}</select></label><label class="lbl">المبلغ<input class="in" id="fA" inputmode="numeric" placeholder="0" data-inp="mamt"></label></div>${ct}`;
  const hint = { pay: "فلوس دفعها حد، سواء للشنط أو لطلبه أو الاتنين، والفلوس دي راحت لمين.", hand: "إنت معاك فلوس حد وسلّمتها لحد تاني (غالبًا المشتري). اللي استلم هيوصله يأكّد.", ret: "رجّعت لصاحب الفلوس الباقي من فلوسه. هيوصله يأكّد.", exp: "فلوس اتصرفت على حاجة مش من الطلبية (نقل، أكياس…)." }[t];
  return `<div class="chips">${Object.entries(TYP).filter(([k]) => k !== "exp" || mm).map(([k, l]) => `<button class="chip" data-act="mType" data-v="${k}" aria-pressed="${t === k}">${l}</button>`).join("")}</div><p class="sub" style="margin:0">${hint}</p>${f}<label class="lbl">ملاحظة<input class="in" id="fN" value="${esc(mPre.note ?? "")}"></label><button class="btn g" data-act="addMoney">سجّل</button>${mm ? "" : '<p class="sub" style="margin:0;font-size:13px">الحركة هتفضل «مستنية تأكيد» لحد ما الطرف التاني يأكّدها.</p>'}`;
}
views.money = () => {
  const me = A.AUTH.uid, all = canAllMoney(), mm = can("money");
  if (acctFor && all) { const id = acctFor; return `<div class="wrap pg"><div class="row"><h2 class="sp">حساب ${esc(pname(id))}</h2><button class="btn s sm" data-act="acctBack">رجوع</button></div>${acctHTML(id, false)}</div>`; }
  const pend = pendingForMe(); const T = totals(); const ms = yMoney(true);
  const ps = Object.values(persons()).filter(p => p.active !== false).sort((a, b) => a.name.localeCompare(b.name, "ar")); const bys = ps.filter(p => p.buyer);
  return `<div class="wrap pg"><div><h2>${mm || all ? "الفلوس" : "حسابي"}</h2><p class="sub">${mm || all ? "فلوس الشنط وفلوس مشتريات العيلة، ومع مين، وكل واحد ليه إيه." : `فلوسك ومشترياتك في شنط رمضان ${A.YEAR}.`}</p></div>
  ${pend.length ? sec("m-pend", "مستني تأكيدك", String(pend.length), pend.map(m => `<div class="sh"><span>${mvText(m)}</span><small class="sub" style="margin:0">${esc(ctLbl(m))} · سجّلها ${esc(pname(m.by))} · ${esc(ago(m.at))}</small><div class="row"><button class="btn g sm" data-act="mOk" data-id="${esc(m.id)}">استلمت ✓</button><button class="btn r sm" data-act="mBad" data-id="${esc(m.id)}">مش مظبوط</button></div></div>`).join(""), true) : ""}
  ${mm || all ? `<div class="strip"><div><small>فلوس الشنط ${A.YEAR}</small><b class="num gold">${fm(T.bags)} ج</b></div><div><small>تكلفة الشنط</small><b class="num">${fm(A.P.bags)} ج</b></div><div><small>باقي فلوس الشنط</small><b class="num ${T.bags - A.P.bags < 0 ? "up" : ""}">${fm(T.bags - A.P.bags)} ج</b></div>${all ? `<div><small>فلوس مشتريات شخصية</small><b class="num">${fm(T.pers)} ج</b></div>` : ""}</div>` : ""}
  ${sec("m-me", mm || all ? "حسابي" : "حسابي في " + A.YEAR, "", acctHTML(me, true), !(mm || all))}
  ${sec("m-add", "سجّل حركة فلوس", "دفع، تسليم، رجوع" + (mm ? "، مصروف" : ""), moneyForm(), !!mPre.t)}
  ${mm || all ? sec("m-hold", "عُهدة المشترين", "معاه كام واشترى بكام وباقي كام", `<div class="cards">${(all ? bys : bys.filter(b => b.id === me)).map(m => { const h = holder(m.id); return `<div class="card"><b>${esc(m.name)}</b><p>استلم ${fm(h.rec)} ج · اشترى ${fm(h.buy)} ج${h.exp ? ` · مصاريف ${fm(h.exp)} ج` : ""}</p><div class="num ${h.left < 0 ? "up" : "gold"}" style="font:600 24px 'Readex Pro'">${h.left >= 0 ? "معاه" : "دافع زيادة"} ${fm(Math.abs(h.left))} ج</div></div>`; }).join("") || '<p class="sub">علّم المشترين من صفحة الأعضاء.</p>'}</div><p class="sub" style="font-size:13px;margin:0">«اشترى» بيتحسب من خانة «مين دفع» في قائمة الشراء.</p>`, true) : ""}
  ${all ? sec("m-acc", "مساهمات الكل (سرّي)", "دوس على الاسم تشوف التفاصيل", `<div class="scroll"><table class="stack"><thead><tr><th>الاسم</th><th>للشنط</th><th>النسبة</th><th>لطلبه</th><th>قيمة طلبه</th><th>ليه / عليه</th><th>أمانات معاه</th><th>كاش</th><th>تحويل</th></tr></thead><tbody>${ps.map(p => ({ p, a: acct(p.id) })).filter(({ a }) => a.bags || a.pers || a.ov || a.cu.others).map(({ p, a }) => `<tr data-act="acct" data-id="${esc(p.id)}" style="cursor:pointer"><td><b>${esc(p.name)}</b> ${a.closed ? '<span class="dn">✓</span>' : ""}</td><td class="n num">${fm(a.bags)} <small class="sub">· ${a.share.toFixed(1)}%</small></td><td class="n num hm">${a.share.toFixed(1)}%</td><td class="n num hm">${fm(a.pers)}</td><td class="n num hm">${fm(a.ov)}</td><td class="n num ${a.bal < 0 ? "up" : ""}">${a.bal < 0 ? "عليه " : "ليه "}${fm(Math.abs(a.bal))}</td><td class="n num hm ${a.cu.others ? "gold" : ""}">${fm(a.cu.others)}</td><td class="n num hm">${fm(a.cash)}</td><td class="n num hm">${fm(a.tr)}</td></tr>`).join("")}</tbody></table></div>`, true) : ""}
  ${all ? sec("m-cus", "أمانات لسه عند الناس", "فلوس اتدفعت لوسيط ولسه ماتسلمتش", ps.filter(p => !p.buyer).map(p => ({ p, c: custody(p.id) })).filter(({ c }) => Math.abs(c.total) >= 1).map(({ p, c }) => `<div class="mv"><span><b>${esc(p.name)}</b> معاه: ${Object.entries(c.by).map(([o, v]) => `${esc(pname(o))} ${fm(v)}`).join("، ")}</span><b class="num gold">${fm(c.total)} ج</b></div>`).join("") || '<p class="sub">مفيش أمانات مفتوحة ✓</p>') : ""}
  ${mm || all ? sec("m-all", all ? "كل الحركات" : "الحركات اللي تخصك", String(ms.length), ms.sort((x, y) => y.at - x.at).map(m => mvRow(m, isOwner() || (mm && m.by === me))).join("") || '<p class="sub">مفيش لسه.</p>') : ""}
  ${mm ? sec("m-ppl", "شخص مش عنده حساب", "يتسجل باسمه بس", `<div class="row"><input class="in sp" id="npN" placeholder="الاسم"><input class="in sp" id="npP" placeholder="التليفون" inputmode="tel" dir="ltr"><button class="btn s sm" data-act="addPerson">إضافة</button></div>`) : ""}</div>`;
};
views.after_money = () => { mct(); if (canAllMoney()) { const t = totals(), s = (A.TOT || {})[A.YEAR] || {}; if (Math.abs((s.bags || 0) - t.bags) > .5 || Math.abs((s.pers || 0) - t.pers) > .5) A.S.set("meta/totals", { [A.YEAR]: t }, true).catch(() => {}); } };
function mSum() { const v = id => toN(($(id) || {}).value) || 0; return mType === "pay" ? v("fB") + v("fP") : v("fA"); }
function mct(src) { const c = $("fC"), t = $("fT"), s = $("fSum"); if (!c) return; const tot = mSum();
  if (src === "amt") { if (!t.value) c.value = tot || ""; else c.value = Math.max(0, tot - (toN(t.value) || 0)) || ""; }
  else if (src === "fC") t.value = Math.max(0, tot - (toN(c.value) || 0)) || ""; else if (src === "fT") c.value = Math.max(0, tot - (toN(t.value) || 0)) || "";
  const ok = Math.abs((toN(c.value) || 0) + (toN(t.value) || 0) - tot) < .5; s.innerHTML = tot ? `الإجمالي <b class="num">${fm(tot)}</b> ج = كاش ${fm(toN(c.value) || 0)} + تحويل ${fm(toN(t.value) || 0)}${ok ? "" : ' <span class="up">(الكاش والتحويل مش مساويين الإجمالي)</span>'}` : ""; }
INP.mamt = () => mct("amt"); INP.mct = b => mct(b.id);
ACT.mType = b => { mType = b.dataset.v; mPre = { t: 1 }; render(); };
ACT.mPre = b => { mType = b.dataset.t; mPre = { t: 1, owner: b.dataset.o, amt: b.dataset.v, cash: b.dataset.v, tr: "" }; open.add("m-add"); render(); setTimeout(() => $("fA")?.scrollIntoView({ block: "center" }), 50); };
ACT.addMoney = async () => {
  const me = A.AUTH.uid, mm = can("money"), val = id => ($(id) || {}).value || ""; const tot = mSum(); const cash = toN(val("fC")) || 0, tr = toN(val("fT")) || 0;
  if (!(tot > 0)) { toast("اكتب المبلغ"); return; } if (Math.abs(cash + tr - tot) > .5) { toast("الكاش والتحويل لازم يساووا الإجمالي"); return; }
  const m = { id: uid("m"), type: mType, at: Date.now(), yr: A.YEAR, by: me, byName: A.ME?.name || "", cash, tr, note: val("fN").trim() };
  if (mType === "pay") Object.assign(m, { owner: val("fO"), to: val("fTo"), bags: toN(val("fB")) || 0, pers: toN(val("fP")) || 0 });
  if (mType === "hand") Object.assign(m, { from: val("fF"), to: val("fTo"), owner: val("fO"), amt: tot });
  if (mType === "ret") Object.assign(m, { from: val("fF"), owner: val("fO"), amt: tot, of: val("fOf") || "pers" });
  if (mType === "exp") Object.assign(m, { from: val("fF"), amt: tot });
  if (mType === "hand" && m.from === m.to) { toast("المسلّم والمستلم نفس الشخص"); return; }
  if (mType === "pay" && !mm && m.owner === me && m.to === me) { toast("اختار الفلوس اتسلمت لمين"); return; }
  // مين يأكّد
  let conf = null;
  if (!mm) { if (mType === "pay") conf = m.owner === me && m.to === me ? null : m.owner === me ? m.to : m.to === me ? m.owner : "x"; if (mType === "hand") conf = m.from === me ? m.to : "x"; if (mType === "ret") conf = m.from === me ? m.owner : "x"; if (mType === "exp") conf = "x"; }
  if (conf === "x") { toast("تقدر تسجّل الحركات اللي إنت طرف فيها بس"); return; }
  if (conf && !(persons()[conf] || {}).user) conf = null; // الطرف التاني مالوش حساب: بتتسجل على طول
  m.status = conf ? "pending" : "ok"; m.conf = conf;
  await put("money", m); if (m.status === "ok") incTot(m, 1);
  if (conf) N.sys(`${A.ME?.name || ""} سجّل: ${mvText(m).replace(/<[^>]+>/g, "")}. أكّد لو مظبوط.`, { to: conf, link: "money" });
  mPre = {}; toast(conf ? "اتسجلت ومستنية تأكيد" : "اتسجلت"); render();
};
function incTot(m, sgn) { const yr = String(m.yr || A.YEAR); if (m.type === "pay") A.S.inc("meta/totals", { [yr]: { bags: sgn * (+m.bags || 0), pers: sgn * (+m.pers || 0) } }).catch(() => {}); if (m.type === "ret") A.S.inc("meta/totals", { [yr]: { [m.of === "bags" ? "bags" : "pers"]: -sgn * (+m.amt || 0) } }).catch(() => {}); }
ACT.mOk = async b => { const m = normM(ST.money[b.dataset.id]); await A.S.set("money/" + m.id, { status: "ok", okAt: Date.now() }, true); ST.money[m.id] = Object.assign({}, ST.money[m.id], { status: "ok" }); incTot(m, 1); N.sys(`${A.ME?.name || ""} أكّد: ${mvText(m).replace(/<[^>]+>/g, "")} ✓`, { to: m.by, link: "money" }); render(); };
ACT.mBad = b => armBtn(b, async () => { const m = normM(ST.money[b.dataset.id]); await A.S.set("money/" + m.id, { status: "bad", okAt: Date.now() }, true); ST.money[m.id] = Object.assign({}, ST.money[m.id], { status: "bad" }); N.sys(`${A.ME?.name || ""} قال إن الحركة دي مش مظبوطة: ${mvText(m).replace(/<[^>]+>/g, "")}. راجعها.`, { to: m.by, link: "money" }); render(); });
ACT.delMoney = b => armBtn(b, () => { const m = normM(ST.money[b.dataset.id]); if (okM(m)) incTot(m, -1); del("money", b.dataset.id); render(); });
ACT.addPerson = () => { const n = $("npN").value.trim(); if (!n) return; put("people", { id: uid("p"), name: n, phone: $("npP").value.trim(), at: Date.now() }); render(); };
ACT.acct = b => { acctFor = b.dataset.id; render(); scrollTo(0, 0); };
ACT.acctBack = () => { acctFor = null; render(); };

/* ======================= DIST ======================= */
views.dist = () => { const ps = Object.values(persons()).filter(p => p.active !== false); const D = (A.SET.dist || {})[A.YEAR] || {}; const sum = ps.reduce((a, p) => a + (+D[p.id] || 0), 0); const ed = can("dist") || can("edit");
  return `<div class="wrap pg"><div><h2>توزيع الشنط</h2><p class="sub">كل فرد هياخد كام شنطة يوزعها.</p></div><div class="strip"><div><small>عدد الشنط</small><b class="num gold">${fm(A.P.N)}</b></div><div><small>متوزع على الأفراد</small><b class="num">${fm(sum)}</b></div><div><small>${A.P.N - sum >= 0 ? "لسه مش متوزع" : "زيادة عن الشنط"}</small><b class="num ${A.P.N - sum < 0 ? "up" : ""}">${fm(Math.abs(A.P.N - sum))}</b></div></div>
  <div class="pn">${ps.map(p => `<div class="or"><div class="row"><b>${esc(p.name)}</b>${p.wa || p.phone ? `<a class="ic wa" target="_blank" rel="noopener" href="${esc(waLink(p.wa || p.phone, `أهلًا ${p.name}، نصيبك من توزيع شنط رمضان ${A.YEAR}: ${D[p.id] || 0} شنطة.`))}" aria-label="واتساب">${ICON.wa}</a>` : ""}</div>${stp("dB-" + p.id, D[p.id] || "", 5, `data-chg="dist" data-id="${esc(p.id)}" placeholder="0" ${ed ? "" : "disabled"}`)}</div>`).join("")}</div></div>`; };
CHG.dist = b => { A.SET.dist = A.SET.dist || {}; A.SET.dist[A.YEAR] = Object.assign({}, A.SET.dist[A.YEAR], { [b.dataset.id]: toN(b.value) || 0 }); changed(); };

/* ======================= YEARS ======================= */
let selItem = "زيت";
const KEYS = ["ارز", "زيت", "سمن", "سكر", "دقيق", "فول", "لوبيا", "مكرونة قلم", "شعرية", "صلصه", "شاي", "بلح", "قمر الدين", "ملح", "شنط"];
export const YRS = () => Object.keys(A.H.summary).map(Number).filter(y => y < A.YEAR).sort();
export function kgOf(y, k) { if (y === A.YEAR) { const c = catOf(k); return c && chosen(c) ? perBase(chosen(c)) : null; } const i = A.H.items[y]?.[k]; if (!i || !i.p || !i.k) return null; return k === "شنط" ? i.p / i.k : i.p / i.k / (i.w || 1); }
const hbars = (rows, fmt) => { const mx = Math.max(...rows.map(r => r.v), 1); return rows.map(r => `<div class="hb ${r.y === A.YEAR ? "cur" : ""}"><span class="num">${r.y}</span><span class="bb"><i style="width:${r.v / mx * 100}%"></i></span><span class="num">${fmt(r.v)}</span></div>`).join(""); };
let yA = null, yB = null, yC = null;
views.years = () => { const ys = YRS(), s = A.H.summary, a = s[ys[0]], l = s[ys[ys.length - 1]], ly = ys[ys.length - 1], fy = ys[0], ALLY = [...ys, A.YEAR], P = A.P;
  yA = yA || ys[ys.length - 2] || ly; yB = yB || ly; yC = yC || ly;
  const dd = (x, y) => `<span class="${x > y ? "up" : "dn"}">${pct((x - y) / y * 100)}</span> عن ${ly}`;
  const rows = KEYS.map(k => ({ k, a: kgOf(yA, k), b: kgOf(yB, k) })).filter(r => r.a && r.b).map(r => ({ ...r, d: (r.b - r.a) / r.a * 100 })).sort((x, y) => y.d - x.d); const mx = Math.max(...rows.flatMap(r => [r.a, r.b]), 1), sc = v => Math.sqrt(v / mx) * 100;
  let comp; if (yC === A.YEAR) comp = [...P.rows.filter(r => r.role !== "pers").map(r => ({ n: r.c.name, v: P.N ? r.bagCost / P.N : 0 })), { n: "نقل ومصاريف", v: P.N ? A.SET.fixed / P.N : 0 }]; else comp = Object.entries(A.H.items[yC] || {}).map(([k, i]) => ({ n: k === "نقل" ? "نقل ومصاريف" : nm(k), v: k === "نقل" ? i.p / (s[yC].bags || 1) : i.p / i.k * (i.q || 1) }));
  const cm2 = {}; comp.forEach(c => cm2[c.n] = (cm2[c.n] || 0) + c.v); comp = Object.entries(cm2).map(([n, v]) => ({ n, v })).sort((x, y) => y.v - x.v); const tot = comp.reduce((x, c) => x + c.v, 0) || 1, cm = comp[0]?.v || 1;
  const mx2 = Math.max(...ys.map(z => Math.max(s[z].spent || 0, s[z].collected || 0)), 1);
  const yo = v => ALLY.map(y => `<option value="${y}" ${y === v ? "selected" : ""}>${y === A.YEAR ? y + " (الخطة)" : y}</option>`).join("");
  return `<div class="wrap pg"><div><h2>الشنطة بقت ${(l.perbag / a.perbag).toFixed(1)} أضعاف تمنها من ${fy} لـ ${ly}، والكيلو جواها ${((l.perbag / l.bagkg) / (a.perbag / a.bagkg)).toFixed(1)} أضعاف</h2><p class="sub">في ${fy} الشنطة كانت بـ ${fm(a.perbag)} ج وفيها ${f1(a.bagkg)} كجم، يعني الكيلو بـ ${f1(a.perbag / a.bagkg)} ج. في ${ly} بقت بـ ${fm(l.perbag)} ج وفيها ${f1(l.bagkg)} كجم، يعني الكيلو بـ ${f1(l.perbag / l.bagkg)} ج. الشنطة غليت وكمان خفّت، فالزيادة الحقيقية في سعر البضاعة أكبر من زيادة سعر الشنطة.</p></div>
  <div class="strip">${[["شنط " + A.YEAR, fm(P.N), dd(P.N, l.bags)], ["تكلفة الشنطة", fm(P.per) + " ج", dd(P.per, l.perbag)], ["الكيلو في الشنطة", f1(P.per / (P.bagKg || 1)) + " ج", dd(P.per / (P.bagKg || 1), l.perbag / l.bagkg)], ["اتوزع من " + fy, fm(ys.reduce((x, y) => x + (s[y].bags || 0), 0)) + " شنطة", `على ${ys.length} سنين`]].map(([x, y, z]) => `<div><small>${x}</small><b class="num">${y}</b><div class="sub" style="font-size:13px">${z}</div></div>`).join("")}</div>
  ${sec("y-bags", "عدد الشنط وتكلفة الشنطة", "", `<div class="cg"><div>${hbars([...ys.map(y => ({ y, v: s[y].bags || 0 })), { y: A.YEAR, v: P.N }], fm)}</div><div class="fig" id="cPer"><svg></svg></div></div>`, true)}
  ${sec("y-trend", "سعر الكيلو لكل صنف", "المقياس الحقيقي حتى لو العبوة صغرت", `<div class="chips row">${KEYS.map(k => `<button class="chip" data-act="selItem" data-k="${k}" aria-pressed="${k === selItem}">${nm(k)}</button>`).join("")}</div><div class="fig" id="cTrend"><svg></svg></div>`, true)}
  ${sec("y-heat", "جدول الأسعار والزيادة كل سنة", "", `<div class="scroll"><table class="heat"><thead><tr><th>الصنف</th>${ALLY.map(y => `<th>${y === A.YEAR ? y + " (الخطة)" : y}</th>`).join("")}</tr></thead><tbody>${KEYS.map(k => `<tr><td><b>${nm(k)}</b></td>${ALLY.map((y, i) => { const v = kgOf(y, k), pv = i ? kgOf(ALLY[i - 1], k) : null; if (v == null) return "<td>—</td>"; const d = pv ? (v - pv) / pv * 100 : 0; const al = Math.min(Math.abs(d) / 120, 1) * .55; return `<td style="background:${pv ? (d > 0 ? `rgba(224,74,87,${al})` : `rgba(89,211,162,${al})`) : "transparent"}"><span class="num">${f1(v)}</span>${pv ? `<small>${pct(d)}</small>` : ""}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`)}
  ${sec("y-diff", "فرق الأسعار بين سنتين", "", `<div class="row"><select data-chg="yA" style="width:auto">${yo(yA)}</select><span>مقارنة بـ</span><select data-chg="yB" style="width:auto">${yo(yB)}</select></div><p class="sub" style="font-size:13px"><span style="color:var(--mute)">●</span> ${yA} &nbsp; <span style="color:#ff8f99">●</span> ${yB} · سعر الكيلو على مقياس جذري</p>${rows.map(r => { const a2 = sc(r.a), b2 = sc(r.b); return `<div class="db"><span>${nm(r.k)}</span><div class="dt"><span class="ln" style="inset-inline-start:${Math.min(a2, b2)}%;width:${Math.abs(b2 - a2)}%"></span><span class="a" style="inset-inline-start:${a2}%"></span><span class="b ${r.d < 0 ? "dn" : ""}" style="inset-inline-start:${b2}%"></span></div><span class="num ${r.d > .5 ? "up" : r.d < -.5 ? "dn" : ""}" style="text-align:end;font-weight:600">${pct(r.d)}</span></div>`; }).join("")}`)}
  ${sec("y-comp", "فلوس الشنطة بتروح فين", "", `<select data-chg="yC" style="width:auto">${yo(yC)}</select>${comp.map(c => `<div class="hb" style="grid-template-columns:7em minmax(0,1fr) auto"><span>${esc(c.n)}</span><span class="bb"><i style="width:${c.v / cm * 100}%;background:var(--red)"></i></span><span class="num">${f1(c.v)} ج · ${Math.round(c.v / tot * 100)}%</span></div>`).join("")}`)}
  ${sec("y-money", "اتجمع كام واتصرف كام", "", ys.map(y => { const x = s[y]; return `<div class="hb"><span class="num">${y}</span><span style="display:grid;gap:3px"><span class="bb" style="height:11px"><i style="width:${(x.collected || 0) / mx2 * 100}%;background:var(--mint)"></i></span><span class="bb" style="height:11px"><i style="width:${(x.spent || 0) / mx2 * 100}%;background:var(--gold)"></i></span></span><span class="num" style="font-size:14px">${x.collected ? fm(x.collected) : "—"}<br>${fm(x.spent)}</span></div>`; }).join("") + `<p class="sub" style="font-size:13px"><span style="color:var(--mint)">●</span> اتجمع &nbsp; <span style="color:var(--gold)">●</span> اتصرف</p>`)}
  ${sec("y-kg", "وزن الشنطة كل سنة", "", hbars([...ys.map(y => ({ y, v: s[y].bagkg || 0 })), { y: A.YEAR, v: P.bagKg }], v => f1(v) + " كجم"))}
  ${sec("y-notes", "ملاحظات من الأرقام", "", `<ul class="notes">${["السمن وقمر الدين والبلح والزيت بياخدوا حوالي 55% من تكلفة الشنطة. أي توفير فيهم بيفرق أكتر من باقي الأصناف كلها.", "الشاي نزل من ربع كيلو لـ 100 جرام، والصلصة من 350 لـ 270 جرام في 2026. كاشف تصغير العبوات بينبّهك لو ده حصل تاني.", "في 2025 الملف مسجّل سكر يكفي 100 شنطة ولوبيا تكفي 160 بس من 450، غالبًا لأن جزء اتشرى من تاجر تاني. صاحب الموقع يقدر يكمّل الكراتين من الإعدادات.", "2024 كانت أغلى شنطة لأنها كان فيها علبتين شاي ربع كيلو وزيت لتر، أيام قمة الأسعار."].map(x => `<li>${esc(x)}</li>`).join("")}</ul>`)}</div>`; };
views.after_years = () => { const ys = YRS(), s = A.H.summary, ALLY = [...ys, A.YEAR]; drawLine($("cPer"), ALLY, ALLY.map(y => [y, y === A.YEAR ? A.P.per : s[y].perbag]).filter(p => p[1]), v => fm(v), "ج للشنطة"); drawLine($("cTrend"), ALLY, ALLY.map(y => [y, kgOf(y, selItem)]).filter(p => p[1] != null), v => f1(v), selItem === "شنط" ? "ج للشنطة" : "ج للكيلو"); };
ACT.selItem = b => { selItem = b.dataset.k; render(); };
CHG.yA = b => { yA = +b.value; render(); }; CHG.yB = b => { yB = +b.value; render(); }; CHG.yC = b => { yC = +b.value; render(); };
function drawLine(box, ALLY, pts, fmt, unit) { if (!box) return; const s = box.querySelector("svg"); const draw = () => { const W = s.clientWidth, Hh = s.clientHeight; if (!W || !pts.length) { s.innerHTML = ""; return; } const m = { l: 18, r: 18, t: 34, b: 30 }; const mx = Math.max(...pts.map(p => p[1])) * 1.15; const X = y => m.l + 16 + (y - ALLY[0]) / ((ALLY[ALLY.length - 1] - ALLY[0]) || 1) * (W - m.l - m.r - 32), Y = v => Hh - m.b - v / mx * (Hh - m.t - m.b);
  let o = ALLY.map((y, k) => (W < 520 && k % 2 && y !== A.YEAR) ? "" : `<text x="${X(y)}" y="${Hh - 8}" text-anchor="middle">${y}</text>`).join("") + `<line x1="${m.l}" x2="${W - m.r}" y1="${Hh - m.b}" y2="${Hh - m.b}" stroke="#26386a"/>`; const P2 = pts.map(p => [X(p[0]), Y(p[1]), p]);
  o += `<path d="M${P2[0][0]},${Hh - m.b} ${P2.map(p => `L${p[0]},${p[1]}`).join(" ")} L${P2[P2.length - 1][0]},${Hh - m.b}Z" fill="#7fb2ff" opacity=".12"/><path d="${P2.map((p, k) => (k ? "L" : "M") + p[0] + "," + p[1]).join(" ")}" fill="none" stroke="#7fb2ff" stroke-width="3" stroke-linejoin="round"/>`;
  P2.forEach(([x, y, p], k) => { const cur = p[0] === A.YEAR; o += `<circle cx="${x}" cy="${y}" r="${cur ? 7 : 5}" fill="${cur ? "#f5c451" : "#7fb2ff"}" stroke="#0b1730" stroke-width="2"/>`; if (W >= 520 || k % 2 === 0 || cur || k === P2.length - 1) o += `<text x="${x}" y="${y - 12}" text-anchor="middle" style="fill:#f6f0e4;font-weight:600">${esc(fmt(p[1]))}</text>`; }); o += `<text x="${W - m.r}" y="16" text-anchor="end">${esc(unit)}</text>`; s.innerHTML = o; };
  draw(); new ResizeObserver(draw).observe(s); }

/* ======================= REPORTS ======================= */
const RSEC = [["sum", "الملخص"], ["shop", "قائمة الشراء"], ["bag", "محتوى الشنطة"], ["quotes", "كل الأسعار المتسجلة"], ["years", "ملخص السنين"], ["heat", "أسعار الكيلو على مدار السنين"], ["money", "الفلوس وحساب كل فرد"], ["orders", "طلبات العيلة"], ["dist", "التوزيع"]];
let rYear = null, rSel = null;
views.reports = () => { const ALLY = [...YRS(), A.YEAR]; rYear = rYear || A.YEAR; rSel = rSel || new Set(RSEC.map(r => r[0]));
  const avail = RSEC.filter(([k]) => (k === "money" ? can("money") : k === "orders" ? can("orders") : k === "dist" ? can("dist") : true));
  return `<div class="wrap pg"><div><h2>التقارير</h2><p class="sub">اختار السنة والأقسام، وطلّع التقرير Excel أو PDF. التقرير بيتعمل من الأرقام اللي على الموقع دلوقتي.</p></div>
  <div class="pn" style="display:grid;gap:12px"><label class="lbl">السنة<select data-chg="rYear">${ALLY.map(y => `<option value="${y}" ${y === rYear ? "selected" : ""}>${y === A.YEAR ? y + " (السنة الحالية)" : y}</option>`).join("")}</select></label>
  <div class="lbl">الأقسام<div class="chips">${avail.map(([k, n]) => `<button class="chip" data-act="rTog" data-k="${k}" aria-pressed="${rSel.has(k)}">${n}</button>`).join("")}</div></div>
  ${rYear !== A.YEAR ? '<p class="note" style="margin:0">في السنين اللي فاتت، التقرير فيه الأصناف والأسعار والملخص بس، زي ما هي متسجلة في التاريخ.</p>' : ""}
  <div class="row"><button class="btn g sp" data-act="xls">تحميل Excel</button><button class="btn s sp" data-act="pdf">PDF / طباعة</button></div><p class="sub" style="margin:0;font-size:13px">في الـ PDF: اختار «حفظ كـ PDF» من شاشة الطباعة.</p></div></div>`; };
CHG.rYear = b => { rYear = +b.value; render(); };
ACT.rTog = b => { const k = b.dataset.k; rSel.has(k) ? rSel.delete(k) : rSel.add(k); render(); };
ACT.xls = async b => { b.disabled = true; b.textContent = "بيجهّز…"; try { await exportExcel(buildReport(rYear, rSel)); } catch (e) { console.error(e); toast("ماقدرتش أعمل الملف. اتأكد من النت."); } b.disabled = false; b.textContent = "تحميل Excel"; };
ACT.pdf = () => exportPDF(buildReport(rYear, rSel));

/* ======================= SONGS ======================= */
let cur = null, shuffle = false, ytReady = null, sgEdit = null;
const ytId = u => { const m = String(u || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; };
const songList = () => { const a = Object.values(ST.songs); const by = e => a.filter(s => s.era === e).sort((x, y) => (x.order ?? 0) - (y.order ?? 0)); return [...by("old"), ...by("new")]; };
views.songs = () => { const L = songList(), ed = can("songsEdit");
  const row = s => `<div class="sg ${s.id === cur ? "on" : ""}">${ed ? `<span class="ord"><button data-act="sgUp" data-id="${esc(s.id)}" aria-label="لفوق">▲</button><button data-act="sgDn" data-id="${esc(s.id)}" aria-label="لتحت">▼</button></span>` : "<span></span>"}<div><b>${esc(s.title)}</b><div class="sub" style="font-size:13px;margin:0">${esc(s.artist || "")}${s.url ? "" : " · لسه من غير لينك"}</div></div><div class="row" style="gap:6px">${s.url ? `<button class="btn g sm" data-act="sgPlay" data-id="${esc(s.id)}">${s.id === cur ? "شغالة" : "تشغيل"}</button>` : `<a class="btn s sm" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(s.title + " " + (s.artist || ""))}">دوّر</a>`}${ed ? `<button class="chip sm" data-act="sgEdit" data-id="${esc(s.id)}">تعديل</button>` : ""}</div></div>`;
  return `<div class="wrap pg"><div><h2>أغاني رمضان</h2><p class="sub">القديمة الأول وبعدها الحديثة. شغّل القائمة كلها ورا بعض${ed ? "، ورتّبها بالأسهم" : ""}. لو أغنية مالهاش لينك، دوس «دوّر» وانسخ لينكها من يوتيوب.</p></div>
  <div class="row"><button class="btn g" data-act="sgAll">شغّل القائمة كلها</button><button class="chip" data-act="sgShuf" aria-pressed="${shuffle}">عشوائي</button></div>
  ${sec("sg-old", "القديمة", String(L.filter(s => s.era === "old").length), L.filter(s => s.era === "old").map(row).join("") || '<p class="sub">مفيش لسه.</p>', true)}
  ${sec("sg-new", "الحديثة", String(L.filter(s => s.era === "new").length), L.filter(s => s.era === "new").map(row).join("") || '<p class="sub">مفيش لسه.</p>', true)}
  ${ed ? sec("sg-add", sgEdit ? "تعديل أغنية" : "إضافة أغنية", "", `<div class="grid2"><label class="lbl">اسم الأغنية<input class="in" id="sgT" value="${esc(sgEdit?.title)}"></label><label class="lbl">المطرب<input class="in" id="sgA" value="${esc(sgEdit?.artist)}"></label><label class="lbl">اللينك (يوتيوب أو ملف صوت)<input class="in" id="sgU" dir="ltr" value="${esc(sgEdit?.url)}" placeholder="https://"></label><label class="lbl">النوع<select id="sgE"><option value="old" ${sgEdit?.era !== "new" ? "selected" : ""}>قديمة</option><option value="new" ${sgEdit?.era === "new" ? "selected" : ""}>حديثة</option></select></label></div><div class="row"><button class="btn g" data-act="sgSave">${sgEdit ? "احفظ" : "أضف"}</button>${sgEdit ? `<button class="btn s" data-act="sgCancel">إلغاء</button><button class="btn r" data-act="sgDel">احذف</button>` : ""}</div><div class="row"><input type="file" id="sgF" accept="audio/*" data-chg="sgFile" style="max-width:100%"><button class="btn s sm" data-act="sgFile">ارفع على Drive</button></div><p class="sub" id="sgMsg" style="font-size:13px;margin:0">أو ارفع ملف الأغنية: بيتحفظ على Google Drive بتاعك، واللينك بيتحط هنا لوحده.</p>`, !!sgEdit) : ""}</div>`; };
function loadYT() { if (ytReady) return ytReady; ytReady = new Promise(res => { window.onYouTubeIframeAPIReady = () => res(); const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s); }); return ytReady; }
async function playSong(id) {
  const sg = ST.songs[id]; if (!sg || !sg.url) return; cur = id; const pl = $("pl"); pl.hidden = false; const yid = ytId(sg.url);
  pl.innerHTML = `<div class="row"><b class="sp" style="font:600 15px 'Readex Pro'">♪ ${esc(sg.title)}</b><button class="chip sm" data-act="sgPrev">السابق</button><button class="chip sm" data-act="sgAll">التالي</button><button class="chip sm" data-act="sgStop" aria-label="قفل">×</button></div>${yid ? '<div class="yt"><div id="ytP"></div></div>' : `<audio id="au" controls autoplay style="width:100%" src="${esc(sg.url)}"></audio>`}`;
  if (yid) { await loadYT(); if (cur !== id) return; new YT.Player("ytP", { videoId: yid, playerVars: { autoplay: 1, playsinline: 1 }, events: { onStateChange: e => { if (e.data === 0) nextSong(1); } } }); }
  else { const au = $("au"); au.onended = () => nextSong(1); au.play().catch(() => {}); }
  if (A.view === "songs") render();
}
function nextSong(d) { const L = songList().filter(s => s.url); if (!L.length) { toast("ضيف لينكات للأغاني الأول"); return; } let i = L.findIndex(s => s.id === cur); i = shuffle ? Math.floor(Math.random() * L.length) : (i + d + L.length) % L.length; playSong(L[i].id); }
ACT.sgPlay = b => playSong(b.dataset.id);
ACT.sgAll = () => nextSong(1); ACT.sgPrev = () => nextSong(-1); ACT.sgShuf = () => { shuffle = !shuffle; render(); };
ACT.sgStop = () => { cur = null; const pl = $("pl"); pl.innerHTML = ""; pl.hidden = true; if (A.view === "songs") render(); };
ACT.sgEdit = b => { sgEdit = Object.assign({}, ST.songs[b.dataset.id]); open.add("sg-add"); render(); };
ACT.sgCancel = () => { sgEdit = null; render(); };
ACT.sgDel = b => armBtn(b, () => { del("songs", sgEdit.id); sgEdit = null; render(); });
ACT.sgSave = () => { const t = $("sgT").value.trim(); if (!t) return; const era = $("sgE").value; const same = songList().filter(s => s.era === era); const o = Object.assign({ id: uid("s"), order: same.length ? Math.max(...same.map(s => s.order || 0)) + 1 : 0, at: Date.now() }, sgEdit || {}, { title: t, artist: $("sgA").value.trim(), url: $("sgU").value.trim(), era }); put("songs", o); sgEdit = null; render(); };
function moveSong(id, d) { const s = ST.songs[id]; const L = songList().filter(x => x.era === s.era); const i = L.findIndex(x => x.id === id), j = i + d; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; A.S.batch(L.map((x, k) => ["merge", "songs/" + x.id, { order: k }])).catch(() => toast("ماتحفظش")); L.forEach((x, k) => ST.songs[x.id].order = k); render(); }
ACT.sgUp = b => moveSong(b.dataset.id, -1); ACT.sgDn = b => moveSong(b.dataset.id, 1);

/* ======================= CHAT ======================= */
views.chat = () => { const L = Object.values(ST.chat).sort((a, b) => a.at - b.at);
  return `<div class="wrap pg"><div><h2>شات العيلة</h2><p class="sub">أي حد عنده الشات بيشوف الرسايل أول بأول.</p></div><div class="msgs" id="msgs">${L.length ? L.map(m => `<div class="m ${m.sys ? "sys" : m.uid === A.AUTH.uid ? "mine" : ""}"><small>${esc(m.name || "حد من العيلة")}</small>${esc(m.t).replace(/\n/g, "<br>")}<time>${esc(ago(m.at))}</time></div>`).join("") : '<p class="sub">لسه مفيش رسايل.</p>'}</div>
  <div class="chips row">${["الأسعار اتحدّثت، بصّوا على المقارنة", "موافقين على الخطة؟", "مين فاضي ينزل السوق؟", "طلبي جاهز"].map(t => `<button class="chip sm" data-act="qk" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
  <form class="cin" id="cf" onsubmit="return false"><textarea id="ct" placeholder="اكتب رسالة…" aria-label="رسالة"></textarea><button class="btn g" type="button" data-act="send">ابعت</button></form></div>`; };
views.after_chat = () => { N.markSeen("chat"); const b = $("msgs"); b.scrollTop = b.scrollHeight; $("ct").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ACT.send(); } }; };
ACT.qk = b => { $("ct").value = b.dataset.t; $("ct").focus(); };
ACT.send = () => { const t = $("ct").value.trim(); if (!t) return; $("ct").value = ""; put("chat", { id: uid("c"), t: t.slice(0, 1000), at: Date.now(), uid: A.AUTH.uid, name: A.ME?.name || "" }); $("ct").blur(); render(); };

/* ======================= MEMBERS ======================= */
const gName = g => g === "owner" ? "صاحب الموقع" : (A.GROUPS?.g?.[g]?.name || g);
const groupsFor = () => Object.entries((A.GROUPS || DEF_GROUPS).g).filter(([k]) => isOwner() || k !== "admin");
let lastInv = null;
views.members = () => { const own = isOwner(), cI = can("invite"), cM = can("members") || own, cX = can("extend");
  const us = Object.values(ST.users).sort((a, b) => (a.name || "").localeCompare(b.name || "", "ar"));
  const inv = Object.values(ST.invites).sort((a, b) => b.at - a.at);
  const card = u => { const isO = u.group === "owner", n = u.wa || u.phone; const expd = u.exp && u.exp < Date.now(); const canX = cX && (own || !["admin", "owner"].includes(u.group));
    return `<div class="mb"><div class="hd">${avatar(u)}<div class="sp"><b style="font:600 16px 'Readex Pro'">${esc(u.name || "بدون اسم")}</b>${u.nameEn ? ` <span class="sub" style="font-size:13px" dir="ltr">${esc(u.nameEn)}</span>` : ""}<div class="sub" style="margin:0;font-size:13px" dir="ltr">${esc(u.email || "")}</div><div class="sub" style="margin:0;font-size:13px">${u.phone ? esc(u.phone) + " · " : ""}${u.active === false ? '<span class="up">خرج</span>' : isO ? "صاحب الموقع" : u.exp ? (expd ? `<span class="up">انتهت مدته ${esc(dateStr(u.exp))}</span>` : `لحد ${esc(dateStr(u.exp))}`) : "من غير مدة"}${own && !isO ? ` · ${esc(gName(u.group))}${u.custom ? " (صلاحيات خاصة)" : ""}` : ""}</div></div>${n ? `<a class="ic wa" target="_blank" rel="noopener" href="${esc(waLink(n, `أهلًا ${u.name || ""}`))}" aria-label="واتساب">${ICON.wa}</a><a class="ic ph" href="tel:${esc(waNum(n) ? "+" + waNum(n) : n)}" aria-label="اتصال">${ICON.ph}</a>` : ""}</div>
    ${canX && !isO ? `<div class="row"><span class="sub" style="margin:0">مد المدة:</span>${[30, 90, 365].map(d => `<button class="chip sm" data-act="ext" data-id="${esc(u.id)}" data-d="${d}">+${d === 365 ? "سنة" : d + " يوم"}</button>`).join("")}${own ? `<button class="chip sm" data-act="ext" data-id="${esc(u.id)}" data-d="0">من غير مدة</button><button class="chip sm" data-act="ext" data-id="${esc(u.id)}" data-d="-1">وقّفه دلوقتي</button>` : ""}</div>` : ""}
    ${own && !isO ? `<details class="sec in" data-k="u-${esc(u.id)}"><summary><h3 style="font-size:15px">المجموعة والصلاحيات</h3></summary><div class="bd"><label class="lbl">المجموعة<select data-chg="uGroup" data-id="${esc(u.id)}">${groupsFor().map(([k, g]) => `<option value="${k}" ${k === u.group ? "selected" : ""}>${esc(g.name)}</option>`).join("")}</select></label><div class="pc">${PERMS.map(([k, n]) => `<button class="chip sm" data-act="uPerm" data-id="${esc(u.id)}" data-p="${k}" aria-pressed="${(u.eff || []).includes(k)}">${n}</button>`).join("")}</div>${u.custom ? `<button class="btn s sm" data-act="uReset" data-id="${esc(u.id)}">رجّعه لصلاحيات مجموعته</button>` : ""}<div class="row"><label class="tg"><input type="checkbox" data-chg="uFlag" data-f="buyer" data-id="${esc(u.id)}" ${u.buyer ? "checked" : ""}> بينزل يشتري (عُهدة)</label><label class="tg"><input type="checkbox" data-chg="uFlag" data-f="persist" data-id="${esc(u.id)}" ${u.persist !== false ? "checked" : ""}> مستمر للسنين الجاية</label></div><div class="row">${u.active === false ? `<button class="btn s sm" data-act="uActive" data-id="${esc(u.id)}" data-v="1">رجّعه</button>` : `<button class="btn r sm" data-act="uActive" data-id="${esc(u.id)}" data-v="0">خرّجه</button>`}</div></div></details>` : ""}
    ${own && isO ? `<label class="tg"><input type="checkbox" data-chg="uFlag" data-f="buyer" data-id="${esc(u.id)}" ${u.buyer ? "checked" : ""}> بينزل يشتري (عُهدة)</label>` : ""}</div>`; };
  return `<div class="wrap pg"><div><h2>الأعضاء</h2><p class="sub">${own ? "كل اللي اشتركوا، ومدة دخولهم وصلاحياتهم. الأعضاء نفسهم مش شايفين مجموعاتهم ولا صلاحياتهم." : "أعضاء شنط رمضان."}</p></div>
  ${cI ? sec("mi-new", "ابعت دعوة", "لينك بمجموعة ومدة وعدد", `<div class="grid2"><label class="lbl">المجموعة<select id="ivG">${groupsFor().map(([k, g]) => `<option value="${k}">${esc(g.name)}</option>`).join("")}</select></label><label class="lbl">اسم اللينك (ليك إنت)<input class="in" id="ivN" placeholder="مثلًا: جروب العيلة"></label><label class="lbl">اللينك يشتغل لمدة<select id="ivL"><option value="1">يوم</option><option value="3">3 أيام</option><option value="7" selected>أسبوع</option><option value="30">شهر</option><option value="0">من غير مدة</option></select></label><label class="lbl">أقصى عدد يشترك بيه<input class="in" id="ivM" inputmode="numeric" value="40"></label><label class="lbl">مدة دخول كل واحد<select id="ivD"><option value="7">أسبوع</option><option value="30">شهر</option><option value="60" selected>شهرين</option><option value="120">4 شهور</option><option value="365">سنة</option><option value="0">من غير مدة</option></select></label></div><button class="btn g" data-act="mkInv">اعمل اللينك</button>${lastInv ? invShare(lastInv) : ""}`, true) : ""}
  ${cI ? sec("mi-list", "الدعوات", String(inv.length), inv.map(i => { const dead = (i.linkExp && i.linkExp < Date.now()) || i.used >= i.maxUses; return `<div class="mb"><div class="row"><b class="sp">${esc(i.name || "لينك")}</b><span class="st ${dead ? "st0" : "st2"}">${dead ? "مقفول" : "شغال"}</span></div><span class="sub" style="margin:0;font-size:13px">${esc(gName(i.group))} · اشترك ${fm(i.used)} من ${fm(i.maxUses)} · ${i.linkExp ? "اللينك لحد " + esc(dateStr(i.linkExp)) : "اللينك من غير مدة"} · الدخول ${i.days ? i.days + " يوم" : "من غير مدة"}</span>${dead ? "" : invShare(i)}${!dead && (own || i.group !== "admin") ? `<button class="chip sm" data-act="stopInv" data-id="${esc(i.id)}">وقّف اللينك</button>` : ""}</div>`; }).join("") || '<p class="sub">مفيش دعوات لسه.</p>') : ""}
  ${cM || cX ? sec("mi-users", "المستخدمين", String(us.filter(u => u.active !== false).length), us.map(card).join("") || '<p class="sub">مفيش لسه.</p>', true) : ""}</div>`; };
const invLink = i => SITE + "#join-" + i.id;
const invShare = i => `<div class="row"><code style="font-size:13px;overflow-wrap:anywhere;color:var(--sky);flex:1" dir="ltr">${esc(invLink(i))}</code><button class="btn s sm" data-act="cpInv" data-id="${esc(i.id)}">انسخ</button><a class="btn w sm" target="_blank" rel="noopener" href="${esc("https://wa.me/?text=" + encodeURIComponent(`دعوة لشنط رمضان ${A.YEAR}. افتح اللينك واعمل حسابك بإيميلك:\n${invLink(i)}`))}">${ICON.wa} واتساب</a></div>`;
ACT.mkInv = async () => { const g = $("ivG").value; const G = (A.GROUPS || DEF_GROUPS).g[g]; const ld = +$("ivL").value; const i = { id: Math.random().toString(36).slice(2, 12), group: g, perms: G.perms.slice(), name: $("ivN").value.trim() || G.name, linkExp: ld ? Date.now() + ld * 864e5 : 0, maxUses: Math.max(1, toN($("ivM").value) || 1), used: 0, days: +$("ivD").value, by: A.AUTH.uid, at: Date.now() }; await put("invites", i); lastInv = i; render(); };
ACT.cpInv = async b => { try { await navigator.clipboard.writeText(invLink({ id: b.dataset.id })); b.textContent = "اتنسخ"; } catch (e) { b.textContent = "انسخه يدوي"; } };
ACT.stopInv = b => armBtn(b, () => { put("invites", Object.assign({}, ST.invites[b.dataset.id], { linkExp: Date.now() - 1 })); render(); });
const updU = (id, patch) => { ST.users[id] = Object.assign({}, ST.users[id], patch); render(); return A.S.set("users/" + id, Object.assign({}, patch, { upd: Date.now() }), true).catch(() => toast("ماتحفظش")); };
ACT.ext = b => { const u = ST.users[b.dataset.id]; const d = +b.dataset.d; let exp; if (d === 0) exp = 0; else if (d === -1) exp = Date.now() - 1000; else exp = Math.max(Date.now(), u.exp || Date.now()) + d * 864e5; updU(u.id, { exp }); };
CHG.uGroup = b => { const g = b.value; const G = (A.GROUPS || DEF_GROUPS).g[g]; updU(b.dataset.id, { group: g, eff: G.perms.slice(), custom: false }); };
ACT.uPerm = b => { const u = ST.users[b.dataset.id]; const s = new Set(u.eff || []); s.has(b.dataset.p) ? s.delete(b.dataset.p) : s.add(b.dataset.p); updU(u.id, { eff: [...s], custom: true }); };
ACT.uReset = b => { const u = ST.users[b.dataset.id]; updU(u.id, { eff: ((A.GROUPS || DEF_GROUPS).g[u.group]?.perms || []).slice(), custom: false }); };
CHG.uFlag = b => updU(b.dataset.id, { [b.dataset.f]: b.checked });
ACT.uActive = b => armBtn(b, () => updU(b.dataset.id, { active: b.dataset.v === "1" }));

/* ======================= PROFILE ======================= */
views.profile = () => { const u = A.ME || {};
  return `<div class="wrap pg"><div class="row">${avatar(u, true)}<div class="sp"><h2>${esc(u.name || "ملفي")}</h2><p class="sub" dir="ltr" style="text-align:start">${esc(A.AUTH.email)}</p>${!isOwner() && u.exp ? `<p class="sub">دخولك متاح لحد ${esc(dateStr(u.exp))}</p>` : ""}</div></div>
  <div class="pn" style="display:grid;gap:12px"><label class="btn s sm" style="width:max-content">غيّر الصورة<input type="file" accept="image/*" id="phIn" hidden data-chg="photo"></label>
  <div class="grid2"><label class="lbl">الاسم بالعربي<input class="in" id="pN" value="${esc(u.name)}"></label><label class="lbl">الاسم بالإنجليزي<input class="in" id="pNe" value="${esc(u.nameEn)}" dir="ltr" placeholder="Name in English"></label><label class="lbl">الإيميل<input class="in" value="${esc(A.AUTH.email)}" disabled dir="ltr"></label><label class="lbl">رقم التليفون<input class="in" id="pPh" value="${esc(u.phone)}" inputmode="tel" dir="ltr"></label><label class="lbl">رقم الواتساب<input class="in" id="pWa" value="${esc(u.wa)}" inputmode="tel" dir="ltr"></label><label class="lbl">تاريخ الميلاد<input class="in" id="pB" type="date" value="${esc(u.birth)}"></label></div>
  <button class="btn g" data-act="saveProf">احفظ</button></div>
  <div class="pn" style="display:grid;gap:10px"><div class="row"><h3 class="sp">Google Drive</h3>${D.linked() ? '<span class="st st2">مربوط</span>' : '<span class="st st0">مش مربوط</span>'}</div>
  <p class="sub" style="margin:0">احفظ نسخة من بياناتك على Google Drive بتاعك: ملف بكل البيانات، وتقرير Excel. الموقع بيشوف بس الملفات اللي هو عملها في فولدر «شنط رمضان»، ومش بيقدر يفتح أي حاجة تانية في الـ Drive بتاعك.</p>
  ${D.linked() ? `<p class="sub" style="margin:0">${D.lastBackup() ? "آخر نسخة: " + esc(dateStr(D.lastBackup())) + " · " + esc(ago(D.lastBackup())) : "لسه ماعملتش نسخة."}</p><div class="row"><button class="btn g" data-act="dBackup">اعمل نسخة دلوقتي</button>${D.folderUrl() ? `<a class="btn s" target="_blank" rel="noopener" href="${esc(D.folderUrl())}">افتح الفولدر</a>` : ""}<button class="btn r sm" data-act="dUnlink">فك الربط</button></div>` : `<button class="btn g" data-act="dLink">اربط Google Drive</button>`}
  <p class="sub" id="dMsg" style="margin:0"></p></div>
  <div class="pn" style="display:grid;gap:10px"><h3>الإشعارات</h3>
  <label class="tg"><input type="checkbox" data-nact="snd" ${N.soundOn() ? "checked" : ""}> صوت للإشعارات والرسايل الجديدة طول ما الموقع مفتوح</label>
  <p class="sub" style="margin:0">إشعارات الموبايل بتوصلك حتى لو الموقع مقفول (بتتأخر لحد 5 أو 10 دقايق). على الآيفون لازم الأول تحط الموقع على الشاشة الرئيسية وتفتحه منها.</p>
  ${A.demo ? '<p class="sub" style="margin:0">مش متاحة في وضع التجربة.</p>' : PUSH.state() === "granted" ? `<div class="row"><span class="ok-badge">✓ متفعّلة على الجهاز ده</span><button class="btn s sm" data-act="pushOn">سجّل الجهاز تاني</button></div>` : PUSH.state() === "denied" ? '<p class="warn" style="margin:0">الإشعارات مقفولة للموقع ده من إعدادات المتصفح. افتح إعدادات الموقع في المتصفح واسمح بالإشعارات.</p>' : PUSH.state() === "unsupported" ? '<p class="sub" style="margin:0">المتصفح ده مش بيدعم الإشعارات. على الآيفون: حط الموقع على الشاشة الرئيسية وافتحه منها.</p>' : `<button class="btn g" data-act="pushOn">فعّل إشعارات الموبايل</button>`}
  <p class="sub" id="pushMsg" style="margin:0"></p></div>
  <div class="row"><button class="btn s" data-act="pwReset">غيّر كلمة السر</button><button class="btn r" data-act="out">خروج</button></div></div>`; };
ACT.saveProf = () => { const p = { name: $("pN").value.trim(), nameEn: $("pNe").value.trim(), phone: $("pPh").value.trim(), wa: $("pWa").value.trim() || $("pPh").value.trim(), birth: $("pB").value, upd: Date.now() }; if (!p.name) return; A.S.set("users/" + A.AUTH.uid, p, true).then(() => toast("اتحفظ")).catch(() => toast("ماتحفظش")); };
CHG.photo = b => { const f = b.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const c = document.createElement("canvas"); const s = 256, r = Math.max(s / img.width, s / img.height); c.width = c.height = s; const x = c.getContext("2d"); x.drawImage(img, (s - img.width * r) / 2, (s - img.height * r) / 2, img.width * r, img.height * r); const d = c.toDataURL("image/jpeg", .8); A.S.set("users/" + A.AUTH.uid, { photo: d, upd: Date.now() }, true).then(() => toast("الصورة اتحفظت")).catch(() => toast("ماتحفظتش")); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); };
ACT.pwReset = async () => { try { await A.S.reset(A.AUTH.email); toast("بعتنالك إيميل فيه لينك لتغيير كلمة السر"); } catch (e) { toast("ماقدرتش أبعت الإيميل"); } };
ACT.out = () => signOut();

/* ======================= SETTINGS (owner) ======================= */
let hYear = null;
views.settings = () => { const S = A.SET, man = S.yMode === "manual"; const G = (A.GROUPS || DEF_GROUPS).g;
  const ys = Object.keys(A.H.items).map(Number).filter(y => y < A.YEAR).sort((a, b) => b - a); if (!hYear || !ys.includes(hYear)) hYear = ys[0]; const s = A.H.summary[hYear] || {}, it = A.H.items[hYear] || {};
  return `<div class="wrap pg"><div><h2>الإعدادات</h2><p class="sub">الصفحة دي ظاهرة ليك إنت بس.</p></div>
  ${sec("st-g", "المجموعات وصلاحياتها", "اللي يتغيّر هنا يتطبّق على كل أعضاء المجموعة", Object.entries(G).map(([k, g]) => `<div class="mb"><div class="row"><input class="in sp" value="${esc(g.name)}" data-chg="gName" data-g="${k}" aria-label="اسم المجموعة" style="max-width:14em">${g.fixed ? "" : `<button class="chip sm" data-act="gDel" data-g="${k}">احذف</button>`}</div><div class="pc">${PERMS.map(([p, n]) => `<button class="chip sm" data-act="gPerm" data-g="${k}" data-p="${p}" aria-pressed="${g.perms.includes(p)}">${n}</button>`).join("")}</div><span class="sub" style="margin:0;font-size:13px">${Object.values(ST.users).filter(u => u.group === k && u.active !== false).length} عضو</span></div>`).join("") + `<div class="row"><input class="in sp" id="gNew" placeholder="مجموعة جديدة"><button class="btn s sm" data-act="gAdd">إضافة</button></div><p class="sub" style="font-size:13px;margin:0">«المدير» مايقدرش يبعت دعوة مدير، ولا يغيّر صلاحيات، ولا يخرّج حد، حتى لو اديته كل الصلاحيات.</p>`, true)}
  ${sec("st-y", "السنة", `${A.YEAR} · ${man ? "يدوي" : "تلقائي"}`, `<div class="seg" style="max-width:420px"><button data-act="yMode" data-v="auto" aria-pressed="${!man}">تلقائي</button><button data-act="yMode" data-v="manual" aria-pressed="${man}">أحددها بنفسي</button></div>${man ? `<div class="fld"><label>سنة رمضان</label><input data-chg="yMan" inputmode="numeric" value="${S.yMan || A.YEAR}"></div>` : ""}<p class="sub" style="font-size:14px;margin:0">التلقائي بيتنقل لرمضان الجاي من أول أبريل كل سنة.</p>`)}
  ${sec("st-c", "قفل الموسم", "بعد ما الشنط تتوزع", `<p class="sub" style="margin:0">بيحفظ أسعار وكميات وفلوس ${A.YEAR} في التاريخ عشان تدخل في المقارنات، ويطلّع الأعضاء اللي مش مستمرين، ويفتح الموسم الجديد.</p><button class="btn r" data-act="closeY">اقفل موسم ${A.YEAR}</button>`)}
  ${sec("st-h", "تعديل السنين اللي فاتت", "كمّل البيانات الناقصة", `<select data-chg="hY" style="width:auto">${ys.map(y => `<option ${y === hYear ? "selected" : ""}>${y}</option>`).join("")}</select><div class="ye"><label>عدد الشنط<input data-hs="bags" value="${esc(s.bags ?? "")}" inputmode="numeric"></label><label>اتجمع<input data-hs="collected" value="${esc(s.collected ?? "")}" inputmode="numeric"></label><label>اتصرف<input data-hs="spent" value="${esc(s.spent ?? "")}" inputmode="numeric"></label></div>` + Object.keys(it).concat(KEYS.filter(k => !it[k])).filter((v, i, a) => a.indexOf(v) === i).map(k => { const i = it[k] || {}; return `<details class="sec in" data-k="h-${hYear}-${esc(k)}"><summary><b>${esc(nm(k))}</b><span class="sm">${i.p ? `${fm(i.p)} ج · ${esc(i.brand || "")}` : "ناقص"}</span></summary><div class="bd"><div class="ye">${(k === "نقل" ? [["p", "المبلغ"]] : [["brand", "الماركة"], ["p", "سعر الكرتونة"], ["k", "العدد في الكرتونة"], ["w", "الوزن (كجم)"], ["q", "في الشنطة"], ["cartons", "كراتين اتشرت"]]).map(([f, l]) => `<label>${l}<input data-hk="${esc(k)}" data-hf="${f}" value="${esc(i[f] ?? "")}" ${f === "brand" ? "" : 'inputmode="decimal"'}></label>`).join("")}</div></div></details>`; }).join("") + `<button class="btn g" data-act="hSave">احفظ تعديلات ${hYear}</button>`)}</div>`; };
async function saveGroups(G, changedG) { const ops = [["set", "meta/groups", { g: G }]]; if (changedG) { Object.values(ST.users).filter(u => u.group === changedG && !u.custom).forEach(u => ops.push(["merge", "users/" + u.id, { eff: G[changedG].perms.slice(), upd: Date.now() }])); Object.values(ST.invites).filter(i => i.group === changedG).forEach(i => ops.push(["merge", "invites/" + i.id, { perms: G[changedG].perms.slice() }])); } A.GROUPS = { g: G }; try { await A.S.batch(ops); } catch (e) { toast("ماتحفظش"); } render(); }
const cloneG = () => JSON.parse(JSON.stringify((A.GROUPS || DEF_GROUPS).g));
ACT.gPerm = b => { const G = cloneG(); const s = new Set(G[b.dataset.g].perms); s.has(b.dataset.p) ? s.delete(b.dataset.p) : s.add(b.dataset.p); G[b.dataset.g].perms = PERMS.map(p => p[0]).filter(p => s.has(p)); saveGroups(G, b.dataset.g); };
CHG.gName = b => { const G = cloneG(); G[b.dataset.g].name = b.value.trim() || G[b.dataset.g].name; saveGroups(G); };
ACT.gAdd = () => { const n = $("gNew").value.trim(); if (!n) return; const G = cloneG(); G["g" + Date.now().toString(36)] = { name: n, perms: ["prices", "songs"] }; saveGroups(G); };
ACT.gDel = b => armBtn(b, () => { if (Object.values(ST.users).some(u => u.group === b.dataset.g)) { toast("انقل أعضاء المجموعة دي الأول"); return; } const G = cloneG(); delete G[b.dataset.g]; saveGroups(G); });
ACT.yMode = b => { A.SET.yMode = b.dataset.v; if (b.dataset.v === "manual") A.SET.yMan = A.YEAR; changed(); };
CHG.yMan = b => { const v = toN(b.value); if (v > 2000 && v < 2100) { A.SET.yMan = v; changed(); } };
CHG.hY = b => { hYear = +b.value; render(); };
ACT.hSave = () => { const y = hYear, o = A.HO[y] = A.HO[y] || { items: {}, summary: {} }; o.items = o.items || {}; o.summary = o.summary || {}; main().querySelectorAll("[data-hs]").forEach(i => { const v = toN(i.value); if (!isNaN(v)) o.summary[i.dataset.hs] = v; }); main().querySelectorAll("[data-hk]").forEach(i => { const k = i.dataset.hk, f = i.dataset.hf; const v = f === "brand" ? i.value.trim() : toN(i.value); if (f === "brand" ? v : !isNaN(v)) { o.items[k] = o.items[k] || {}; o.items[k][f] = v; } }); mergeHist(); A.S.set("meta/history", { json: JSON.stringify(A.HO), at: Date.now() }).then(() => toast(`اتحفظت تعديلات ${y}`)).catch(() => toast("ماتحفظش")); render(); };
ACT.closeY = b => armBtn(b, async () => { const y = A.YEAR, P = A.P; const o = { summary: { bags: P.N, spent: Math.round(P.bags), collected: totals().bags || P.M }, items: { "نقل": { p: +A.SET.fixed || 0 } } };
  cats().forEach(c => { const rs = P.rows.filter(r => r.c.key === c.key && r.role !== "pers"); if (!rs.length) return; const m = rs.find(r => r.role === "main") || rs[0]; o.items[c.key] = { brand: m.q.brand, w: c.key === "شنط" ? 1 : wOf(m.q), k: m.q.k, p: m.q.p, q: qty(c), cartons: rs.reduce((a, r) => a + r.ct, 0) }; });
  A.HO[y] = o; const ops = [["set", "meta/history", { json: JSON.stringify(A.HO), at: Date.now() }]]; Object.values(ST.users).forEach(u => { if (u.persist === false && u.active !== false && u.group !== "owner") ops.push(["merge", "users/" + u.id, { active: false, upd: Date.now() }]); });
  A.SET.choice = {}; A.SET.split = {}; A.SET.payer = {}; if (A.SET.yMode === "manual") A.SET.yMan = y + 1; mergeHist(); calcYear(); ops.push(["set", "meta/settings", Object.assign({}, A.SET, { at: Date.now() })]);
  try { await A.S.batch(ops); toast(`اتقفل موسم ${y}، وده موسم ${A.YEAR}`); } catch (e) { toast("ماتقفلش، جرّب تاني"); } render(); }, "متأكد؟ دوس تاني تقفل الموسم");

/* ======================= GUIDE ======================= */
views.guide = () => `<div class="wrap pg"><div><h2>دليل الاستخدام</h2><p class="sub">اضغط على أي عنوان يفتحلك شرحه.</p></div>
  <details class="sec gd" data-k="g-about"><summary><h3>نبذة عن الموقع</h3></summary><div class="bd">${ABOUT()}</div></details>
  <details class="sec gd" data-k="g-tips"><summary><h3>نصايح سريعة</h3></summary><div class="bd">${TIPS()}</div></details>
  ${Object.entries(GUIDE).filter(([, g]) => g.ok()).map(([k, g]) => `<details class="sec gd" data-k="g-${k}"><summary><h3>${esc(g.t)}</h3><a class="sm" href="#${k}" onclick="event.stopPropagation()">افتح الصفحة</a></summary><div class="bd">${g.b()}</div></details>`).join("")}</div>`;

ACT.gOpen = () => { const g = GUIDE[A.view]; if (!g) return; const el = document.createElement("div"); el.id = "gmod"; el.className = "gmod"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = `<div class="gbox gd"><div class="ghd"><h3>شرح: ${esc(g.t)}</h3><button class="x" data-act="gClose" aria-label="قفل">×</button></div><div class="bd">${g.b()}</div><a class="btn s sm" href="#guide" data-act="gClose">الدليل كامل</a></div>`;
  el.addEventListener("click", e => { if (e.target === el) ACT.gClose(); }); document.body.appendChild(el); document.body.style.overflow = "hidden"; el.querySelector(".x").focus(); };
ACT.gClose = () => { const el = $("gmod"); if (el) el.remove(); document.body.style.overflow = ""; };
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("gmod")) ACT.gClose(); });

/* ======================= DRIVE ======================= */
const dMsg = t => { const m = $("dMsg"); if (m) m.textContent = t; };
const dErr = e => { console.warn(e); const m = String(e && e.message || e); dMsg(m.includes("popup") ? "نافذة جوجل اتقفلت أو المتصفح منعها. اسمح بالنوافذ المنبثقة وجرّب تاني." : "حصلت مشكلة مع Google Drive. جرّب تاني."); };
ACT.dLink = async () => { try { dMsg("افتح نافذة جوجل ووافق…"); await D.token(A.AUTH.email); toast("Google Drive اتربط"); render(); } catch (e) { dErr(e); } };
ACT.dUnlink = b => armBtn(b, () => { D.unlink(); render(); toast("اتفك الربط. الملفات اللي على الـ Drive بتفضل عندك."); });
ACT.dBackup = async b => { b.disabled = true; try { dMsg("لحظة…"); await D.token(A.AUTH.email);
  const stamp = new Date().toISOString().slice(0, 16).replace("T", " ").replace(":", "-");
  const data = { app: "شنط رمضان", madeAt: new Date().toISOString(), year: A.YEAR, by: A.ME?.name || "", email: A.AUTH.email, profile: A.ME, settings: A.SET, history: A.HO, quotes: ST.quotes, money: ST.money, orders: ST.orders, songs: ST.songs, people: ST.people, users: isOwner() ? ST.users : undefined };
  dMsg("بيرفع ملف البيانات…"); await D.upload(new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }), `نسخة شنط رمضان ${stamp}.json`);
  if (can("reports") || isOwner()) { dMsg("بيعمل تقرير Excel…"); try { const blob = await exportExcel(buildReport(A.YEAR, new Set(["sum", "shop", "bag", "quotes", "years", "heat", "money", "orders", "dist"])), true); await D.upload(blob, `تقرير شنط رمضان ${A.YEAR} - ${stamp}.xlsx`); } catch (e) { console.warn(e); } }
  D.markBackup(); toast("النسخة اتحفظت على Google Drive"); render();
} catch (e) { dErr(e); b.disabled = false; } };
ACT.sgFile = async b => { const f = $("sgF").files[0]; if (!f) { $("sgF").click(); return; } if (f.size > 60 * 1048576) { toast("الملف كبير، الحد 60 ميجا"); return; }
  b.disabled = true; const m = $("sgMsg"); try { m.textContent = "افتح نافذة جوجل ووافق…"; await D.token(A.AUTH.email); const r = await D.upload(f, f.name, p => m.textContent = `بيرفع ${Math.round(p * 100)}%`); await D.shareAnyone(r.id);
    $("sgU").value = D.playUrl(r.id); if (!$("sgT").value.trim()) $("sgT").value = f.name.replace(/\.[^.]+$/, ""); m.textContent = "اترفعت على Google Drive بتاعك. دوس «أضف» تحت."; }
  catch (e) { console.warn(e); m.textContent = "الرفع ماكملش. جرّب تاني."; } b.disabled = false; };
CHG.sgFile = () => { const f = $("sgF").files[0]; const m = $("sgMsg"); if (f && m) m.textContent = `اخترت: ${f.name}. دوس «ارفع على Drive».`; };

ACT.pushOn = async b => { b.disabled = true; const m = $("pushMsg"); try { m.textContent = "وافق على الإشعارات في نافذة المتصفح…"; await PUSH.enable(A.S, A.AUTH.uid); toast("إشعارات الموبايل اتفعّلت"); render(); } catch (e) { console.warn(e); const c = String(e.message || e); m.textContent = c === "denied" ? "رفضت الإشعارات. تقدر تسمح بيها من إعدادات المتصفح." : c === "unsupported" ? "المتصفح ده مش بيدعم الإشعارات." : "ماقدرتش أفعّلها، جرّب تاني."; b.disabled = false; } };
