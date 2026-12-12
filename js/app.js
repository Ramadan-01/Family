import { makeStore } from "./store.js";
import { HIST as H0 } from "./hist.js";
import { views } from "./views.js";
import { GUIDE } from "./guide.js";
import * as N from "./notify.js";

const DEMO = new URLSearchParams(location.search).has("demo");
export const SITE = "https://ramadan-01.github.io/Family/";

/* ================= helpers ================= */
export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const fm = n => Math.round(n || 0).toLocaleString("en-US");
export const f1 = n => (Math.round((n || 0) * 10) / 10).toLocaleString("en-US");
export const f2 = n => (Math.round((n || 0) * 100) / 100).toLocaleString("en-US");
export const pct = d => `<bdi dir="ltr">${Math.abs(d) < .5 ? "" : d > 0 ? "+" : "−"}${Math.abs(d).toFixed(0)}%</bdi>`;
const digits = s => String(s ?? "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const WN = { "واحد": 1, "اتنين": 2, "اثنين": 2, "تلاته": 3, "تلاتة": 3, "ثلاثة": 3, "اربعه": 4, "اربعة": 4, "أربعة": 4, "خمسه": 5, "خمسة": 5, "سته": 6, "ستة": 6, "سبعه": 7, "سبعة": 7, "تمانيه": 8, "ثمانية": 8, "تسعه": 9, "تسعة": 9, "عشره": 10, "عشرة": 10, "اتناشر": 12, "عشرين": 20, "تلاتين": 30, "اربعين": 40, "خمسين": 50, "ستين": 60, "سبعين": 70, "تمانين": 80, "تسعين": 90, "ميه": 100, "مية": 100, "مائة": 100, "ميتين": 200, "تلتمية": 300, "ربعمية": 400, "خمسمية": 500, "ستمية": 600, "سبعمية": 700, "تمنمية": 800, "تسعمية": 900, "الف": 1000, "ألف": 1000, "الفين": 2000, "نص": .5, "ربع": .25 };
export function toN(s) { s = digits(s).replace(/[٫،]/g, ".").replace(/,/g, ""); const m = s.match(/\d+(\.\d+)?/); if (m) return parseFloat(m[0]); let t = 0, any = false; s.split(/\s+/).forEach(w => { w = w.replace(/^و/, ""); if (w in WN) { any = true; const v = WN[w]; if (v === 1000 && t) t *= 1000; else t += v; } }); return any ? t : NaN; }
export const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const dateStr = t => t ? new Date(t).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }) : "";
export function ago(t) { if (!t) return ""; const m = (Date.now() - t) / 6e4; if (m < 1) return "دلوقتي"; if (m < 60) return `من ${Math.round(m)} دقيقة`; if (m < 1440) return `من ${Math.round(m / 60)} ساعة`; return new Date(t).toLocaleDateString("ar-EG", { day: "numeric", month: "long" }); }
export function waNum(n) { n = digits(n).replace(/\D/g, ""); if (!n) return ""; if (n.startsWith("00")) n = n.slice(2); if (n.startsWith("0") && n.length === 11) n = "2" + n; return n; }
export const waLink = (n, t) => `https://wa.me/${waNum(n)}${t ? "?text=" + encodeURIComponent(t) : ""}`;
export function toast(t, act, label) { let el = $("toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; document.body.appendChild(el); } el.innerHTML = `<span>${esc(t)}</span>${act ? `<button>${esc(label)}</button>` : ""}`; if (act) el.querySelector("button").onclick = () => { el.remove(); act(); }; clearTimeout(el._t); el._t = setTimeout(() => el.remove(), 5000); }
export function armBtn(b, fn, txt) { if (b.dataset.arm !== "1") { b.dataset.arm = "1"; const o = b.innerHTML; b.textContent = txt || "متأكد؟ دوس تاني"; setTimeout(() => { if (b.isConnected) { b.dataset.arm = ""; b.innerHTML = o; } }, 3000); return; } fn(); }
export const stp = (id, val, step, attrs) => `<div class="stp"><button type="button" data-sd="-1" data-for="${id}" aria-label="أقل" tabindex="-1">−</button><input id="${id}" value="${esc(val)}" inputmode="decimal" data-step="${step}" ${attrs || ""}><button type="button" data-sd="1" data-for="${id}" aria-label="أكتر" tabindex="-1">+</button></div>`;
document.addEventListener("click", e => { const b = e.target.closest("[data-sd]"); if (!b) return; const i = document.getElementById(b.dataset.for); if (!i || i.disabled) return; const st = +i.dataset.step || 1; const v = Math.max(0, (toN(i.value) || 0) + st * +b.dataset.sd); i.value = Math.round(v * 100) / 100; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); });
export const ICON = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4Z"/></svg>',
  ph: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
};

/* ================= constants ================= */
export const QN = { 3: "جيدة", 2: "مقبولة", 1: "ضعيفة", 0: "مش متقيّمة" };
export const UNITS = [["جم", .001, "kg"], ["كجم", 1, "kg"], ["مل", .001, "l"], ["لتر", 1, "l"], ["قطعة", 0, "pc"]];
export const uf = su => UNITS.find(u => u[0] === su) || UNITS[1];
export const PERMS = [["prices", "الأسعار والمقارنة"], ["edit", "تسجيل الأسعار وتعديل الخطة"], ["plan", "الخطة"], ["orders", "كل طلبات العيلة"], ["money", "الفلوس كلها"], ["contrib", "مساهمات الشنط (سرّي)"], ["dist", "التوزيع"], ["years", "السنين"], ["reports", "التقارير والتصدير"], ["chat", "الشات"], ["songs", "الأغاني"], ["songsEdit", "إضافة وترتيب الأغاني"], ["members", "قائمة الأعضاء والتواصل"], ["extend", "مد مدة الأعضاء"], ["invite", "إرسال دعوات"]];
export const ALLP = PERMS.map(p => p[0]);
export const DEF_GROUPS = { g: {
  admin: { name: "مدير", perms: ALLP.filter(p => p !== "contrib"), fixed: true },
  buyer: { name: "مشتري", perms: ["prices", "edit", "plan", "money", "dist", "years", "reports", "chat", "songs"], fixed: true },
  family: { name: "عيلة", perms: ["prices", "plan", "chat", "songs"], fixed: true },
  guest: { name: "زائر", perms: ["prices", "songs"], fixed: true },
} };
export const CATS = [["ارز", "أرز", 1], ["مكرونة قلم", "مكرونة قلم", 1], ["مكرونة خواتم", "مكرونة خواتم", 1], ["شعرية", "شعرية", 1], ["زيت", "زيت", 1], ["سمن", "سمن", 1], ["دقيق", "دقيق", 1], ["فول", "فول", 1], ["لوبيا", "لوبيا", 1], ["صلصه", "صلصة", 1], ["سكر", "سكر", 1], ["ملح", "ملح", 4], ["شاي", "شاي", 1], ["بلح", "بلح", 1], ["قمر الدين", "قمر الدين", 1], ["شنط", "شنط", 2]].map(([key, name, q]) => ({ key, name, q }));
export const BRANDS = { "ارز": ["حبوبه", "الساعة", "الضحى"], "مكرونة قلم": ["الملكة", "ريجينا", "إيطاليانو"], "مكرونة خواتم": ["الملكة", "ريجينا"], "شعرية": ["الملكة", "ريجينا"], "زيت": ["حلوة", "هدية", "سلايت", "حبوبه"], "سمن": ["روابي", "الهانم", "كريستال"], "دقيق": ["حبوبه"], "فول": ["حبوبه"], "لوبيا": ["حبوبه"], "صلصه": ["دهشه", "هارفست", "هاينز"], "سكر": ["الشمس"], "ملح": ["بونو"], "شاي": ["العروسة"], "بلح": ["الرحاب", "بلح سايب", "بلح علب"], "قمر الدين": ["وصايا", "الأحلام"], "شنط": [] };
export const nm = k => ({ "ارز": "أرز", "صلصه": "صلصة" })[k] || k;

/* ================= state ================= */
export const ST = { quotes: {}, money: {}, orders: {}, chat: {}, songs: {}, invites: {}, users: {}, people: {}, shares: {}, notes: {} };
export const defSet = () => ({ v: 4, mode: "money", money: 195000, mAuto: false, target: 427, fixed: 2200, qty: {}, choice: {}, split: {}, loc: {}, locs: ["بيت هاني", "بيت هيثم", "بيت الاء"], trucks: [{ n: "ربع نقل", t: 1.5 }, { n: "نص نقل", t: 3.5 }, { n: "جامبو", t: 7 }], extra: [], payer: {}, dist: {}, yMode: "auto", yMan: 2027, at: 0 });
export const A = { S: null, AUTH: null, ME: null, OWNER: undefined, SET: defSet(), HO: {}, H: H0, GROUPS: null, YEAR: 2027, P: null, BUILT: {}, view: "survey", joinCode: null, demo: DEMO, TOT: {}, DIR: null };
try { A.joinCode = sessionStorage.getItem("rbjoin"); } catch (e) {}

export const isOwner = () => !!(A.AUTH && A.OWNER && A.OWNER === A.AUTH.uid);
export const meOK = () => !!(A.ME && A.ME.active !== false && (!A.ME.exp || A.ME.exp > Date.now()));
export const can = p => p === "owner" ? isOwner() : isOwner() || (meOK() && (A.ME.eff || []).includes(p));

export function mergeHist() { const h = JSON.parse(JSON.stringify(H0)); for (const y in A.HO) { const o = A.HO[y]; h.items[y] = Object.assign({}, h.items[y] || {}); for (const k in (o.items || {})) h.items[y][k] = Object.assign({}, h.items[y][k] || {}, o.items[k]); h.summary[y] = Object.assign({}, h.summary[y] || {}, o.summary || {}); const s = h.summary[y]; if (s.bags && s.spent) s.perbag = s.spent / s.bags; let kg = 0; for (const [k, i] of Object.entries(h.items[y])) if (k !== "نقل" && k !== "شنط" && i.w && i.q) kg += i.w * i.q; if (kg) s.bagkg = kg; } A.H = h; }
export function autoYear() { const d = new Date(); const y = d.getFullYear() + (d.getMonth() >= 3 ? 1 : 0); const mx = Math.max(2026, ...Object.keys(A.HO).map(Number)); return Math.max(y, mx + 1); }
export function calcYear() { A.YEAR = A.SET.yMode === "manual" ? (+A.SET.yMan || autoYear()) : autoYear(); }
export const prevYear = () => Math.max(...Object.keys(A.H.items).map(Number).filter(y => y < A.YEAR));

/* ================= catalogue & engine ================= */
export const cats = () => [...CATS, ...(A.SET.extra || [])];
export const catOf = k => cats().find(c => c.key === k);
export const qty = c => A.SET.qty[c.key] ?? c.q;
export function builtins() { const y = prevYear(), it = A.H.items[y] || {}, o = {}; for (const [k, i] of Object.entries(it)) { if (k === "نقل" || !i.p || !i.k) continue; const id = `h${y}-${k}`; let su, size; if (k === "شنط") { su = "قطعة"; size = 1; } else if (k === "زيت") { su = "مل"; size = Math.round(i.w * 1000); } else if (i.w >= 1) { su = "كجم"; size = i.w; } else { su = "جم"; size = Math.round(i.w * 1000); } o[id] = { id, cat: k, brand: i.brand || "", vendor: `أسعار ${y}`, su, size, k: i.k, pal: null, p: i.p, qual: 0, builtin: true, yr: y, at: 0 }; } return o; }
export const wOf = q => { const u = uf(q.su); return u[2] === "pc" ? (+q.pw || .02) : (+q.size || 0) * u[1]; };
export const baseLbl = q => ({ kg: "الكيلو", l: "اللتر", pc: "القطعة" })[uf(q.su)[2]];
export const sizeLbl = q => q.su === "قطعة" ? "قطعة" : `${f2(q.size)} ${q.su}`;
export const perBase = q => { if (!q || !q.k) return 0; const u = uf(q.su); return u[2] === "pc" ? q.p / q.k : q.p / q.k / (wOf(q) || 1); };
export const unitP = q => q && q.k ? q.p / q.k : 0;
export const Q = id => ST.quotes[id] || A.BUILT[id] || null;
export const yQuotes = () => Object.values(ST.quotes).filter(q => (q.yr || 2027) === A.YEAR);
export const qOf = c => [...Object.values(A.BUILT).filter(q => q.cat === c.key), ...yQuotes().filter(q => q.cat === c.key)];
export function chosen(c) { const q = Q(A.SET.choice[c.key]); if (q && q.cat === c.key) return q; return Object.values(A.BUILT).find(q => q.cat === c.key) || qOf(c)[0] || null; }
export function lastKg(c) { const i = A.H.items[prevYear()]?.[c.key]; if (!i || !i.k) return null; return c.key === "شنط" ? i.p / i.k : i.p / i.k / (i.w || 1); }
export function shrink(q) { if (!q || q.builtin || uf(q.su)[2] === "pc") return ""; const pool = [...Object.values(A.BUILT), ...Object.values(ST.quotes)].filter(o => o !== q && o.cat === q.cat && o.brand && q.brand && o.brand.trim() === q.brand.trim() && uf(o.su)[2] === uf(q.su)[2] && wOf(o) > wOf(q) + 1e-9); if (!pool.length) return ""; const o = pool.sort((a, b) => wOf(b) - wOf(a))[0]; const d = (perBase(q) - perBase(o)) / perBase(o) * 100; return `عبوة ${q.brand} صغرت من ${sizeLbl(o)} لـ ${sizeLbl(q)}${d > 0 ? `، و${baseLbl(q)} الحقيقي زاد ${d.toFixed(0)}%` : ""}`; }

export const persons = () => { const m = {}; const D = A.DIR || {}, B = D._b || []; Object.entries(D).forEach(([id, n]) => { if (id[0] !== "_" && typeof n === "string") m[id] = { id, name: n, user: true, buyer: B.includes(id), active: true }; }); Object.values(ST.users).forEach(u => m[u.id] = Object.assign({}, m[u.id], { id: u.id, name: u.name || u.email || "عضو", phone: u.phone, wa: u.wa, user: true, buyer: !!u.buyer, active: u.active !== false })); Object.values(ST.people).forEach(p => m[p.id] = Object.assign({ active: true }, p)); if (A.AUTH && A.ME && !m[A.AUTH.uid]) m[A.AUTH.uid] = { id: A.AUTH.uid, name: A.ME.name, user: true, buyer: !!A.ME.buyer, active: true }; return m; };
// صاحب الموقع بيحدّث قايمة المشترين والأسامي لما يتغيروا
export function syncDir() { if (!isOwner() || !A.DIR || !Object.keys(ST.users).length) return; const D = A.DIR, us = Object.values(ST.users).filter(u => u.active !== false); const b = us.filter(u => u.buyer).map(u => u.id).sort(); const patch = {}; if (JSON.stringify((D._b || []).slice().sort()) !== JSON.stringify(b)) patch._b = b; us.forEach(u => { if (u.name && D[u.id] !== u.name) patch[u.id] = u.name; }); if (Object.keys(patch).length) A.S.set("meta/dir", patch, true).catch(() => {}); }
export const pname = id => persons()[id]?.name || (id === A.AUTH?.uid ? A.ME?.name : "") || "—";
export const yOrders = () => Object.values(ST.orders).filter(o => (o.yr || A.YEAR) === A.YEAR);
export function persUnits() { const u = {}; yOrders().filter(o => o.status >= 1).forEach(o => { for (const [qid, n] of Object.entries(o.items || {})) if (n > 0) u[qid] = (u[qid] || 0) + n; }); Object.values(ST.shares).filter(s => (s.yr || A.YEAR) === A.YEAR && s.status === "done").forEach(s => { const n = Object.values(s.parts || {}).reduce((a, p) => a + (+p.n || 0), 0); u[s.qid] = (u[s.qid] || 0) + n; }); return u; }
export const myShareVal = pid => Object.values(ST.shares).filter(s => (s.yr || A.YEAR) === A.YEAR && s.status === "done" && s.parts && s.parts[pid]).reduce((a, s) => a + (Q(s.qid) ? unitP(Q(s.qid)) * (+s.parts[pid].n || 0) : 0), 0);
export const orderVal = o => Object.entries(o?.items || {}).reduce((a, [qid, n]) => a + (Q(qid) ? unitP(Q(qid)) * n : 0), 0);
export function normM(m) { if (m.type) return m; const amt = +m.amt || 0; return Object.assign({}, m, { type: m.kind === "مصروف" ? "exp" : "pay", owner: m.mem, to: m.holder, from: m.kind === "مصروف" ? m.holder : null, bags: m.kind === "شنط" ? amt : 0, pers: m.kind === "شخصي" ? amt : 0, amt, cash: m.how === "تحويل" ? 0 : amt, tr: m.how === "تحويل" ? amt : 0, status: "ok" }); }
export const okM = m => m.status !== "pending" && m.status !== "bad";
export const yMoney = (all) => Object.values(ST.money).map(normM).filter(m => (m.yr || A.YEAR) === A.YEAR && (all || okM(m)));
export const canAllMoney = () => isOwner() || can("contrib");
export const totals = (yr = A.YEAR) => { if (canAllMoney() && yr === A.YEAR) { const t = { bags: 0, pers: 0 }; yMoney().forEach(m => { if (m.type === "pay") { t.bags += +m.bags || 0; t.pers += +m.pers || 0; } if (m.type === "ret") t[m.of === "bags" ? "bags" : "pers"] -= +m.amt || 0; }); return t; } return Object.assign({ bags: 0, pers: 0 }, (A.TOT || {})[yr]); };

export function rowsFor(N, pick, PU) {
  PU = PU || persUnits(); const used = new Set(); const rows = []; const S = A.SET;
  cats().forEach(c => {
    const U = N * qty(c); const spl = (S.split[c.key] || []).map(s => ({ q: Q(s.qid), ct: +s.ct || 0 })).filter(s => s.q && s.q.k && !pick); const main = (pick && pick[c.key]) || chosen(c); if (!main || !main.k) return;
    let Sx = 0; spl.forEach(s => { if (used.has(s.q.id)) return; used.add(s.q.id); const pu = PU[s.q.id] || 0; rows.push({ c, q: s.q, ct: s.ct + Math.ceil(pu / s.q.k - 1e-9), role: "split", pu }); Sx += s.ct * s.q.k; });
    if (!used.has(main.id)) { used.add(main.id); const pu = PU[main.id] || 0; rows.push({ c, q: main, ct: Math.ceil((Math.max(0, U - Sx) + pu) / main.k - 1e-9), role: "main", pu }); }
  });
  for (const [qid, pu] of Object.entries(PU)) { if (used.has(qid)) continue; const q = Q(qid); if (!q || !q.k) continue; used.add(qid); rows.push({ c: catOf(q.cat) || { key: q.cat, name: q.cat, q: 0 }, q, ct: Math.ceil(pu / q.k - 1e-9), role: "pers", pu }); }
  let all = +S.fixed || 0, pers = 0; rows.forEach(r => { r.units = r.ct * r.q.k; r.cost = r.ct * r.q.p; r.persCost = r.pu * unitP(r.q); r.bagU = r.role === "pers" ? 0 : r.units - r.pu; r.bagCost = r.cost - r.persCost; r.kg = r.units * wOf(r.q); r.pal = r.q.pal ? r.ct / r.q.pal : null; all += r.cost; pers += r.persCost; });
  return { rows, all, pers, bags: all - pers };
}
export function bagMoney() { if (A.SET.mAuto) { const s = totals().bags; if (s > 0) return s; } return +A.SET.money || 0; }
export function plan(pick) {
  const PU = persUnits(); const M = bagMoney(); let N; const S = A.SET;
  const per = cats().reduce((a, c) => { const q = (pick && pick[c.key]) || chosen(c); return a + (q ? unitP(q) * qty(c) : 0); }, 0);
  if (S.mode === "money" || pick) { N = per > 0 ? Math.max(0, Math.floor((M - (+S.fixed || 0)) / per)) : 0; let g = 0; while (N > 0 && rowsFor(N, pick, PU).bags > M && g++ < 3000) N--; g = 0; while (per > 0 && rowsFor(N + 1, pick, PU).bags <= M && g++ < 3000) N++; }
  else N = Math.max(0, Math.round(S.target) || 0);
  const r = rowsFor(N, pick, PU); const bagKg = cats().filter(c => c.key !== "شنط").reduce((a, c) => { const q = (pick && pick[c.key]) || chosen(c); return a + (q ? wOf(q) * qty(c) : 0); }, 0); const net = r.rows.reduce((a, x) => a + x.kg, 0);
  return { N, ...r, M, per: N ? r.bags / N : 0, left: M - r.bags, bagKg, net, gross: net * 1.05, next: pick ? 0 : rowsFor(N + 1, null, PU).bags - r.bags };
}
export function acct(pid, yr = A.YEAR) {
  const all = Object.values(ST.money).map(normM).filter(m => (m.yr || A.YEAR) === yr && okM(m));
  const pays = all.filter(m => m.type === "pay" && m.owner === pid), rets = all.filter(m => m.type === "ret" && m.owner === pid);
  const sum = (a, f) => a.reduce((x, m) => x + (+m[f] || 0), 0);
  const bags = sum(pays, "bags") - rets.filter(m => m.of === "bags").reduce((x, m) => x + (+m.amt || 0), 0);
  const pers = sum(pays, "pers") - rets.filter(m => m.of !== "bags").reduce((x, m) => x + (+m.amt || 0), 0);
  const cash = sum(pays, "cash") - sum(rets, "cash"), tr = sum(pays, "tr") - sum(rets, "tr");
  const totB = totals(yr).bags; const o = ST.orders[yr + "_" + pid];
  const ov = (o && o.status >= 1 ? orderVal(o) : 0) + (yr === A.YEAR ? myShareVal(pid) : 0);
  const bal = pers - ov; const cu = custody(pid, yr);
  return { bags, pers, cash, tr, share: totB ? bags / totB * 100 : 0, ov, bal, o, cu, closed: Math.abs(bal) < 1 && Math.abs(cu.others) < 1, ms: Object.values(ST.money).map(normM).filter(m => (m.yr || A.YEAR) === yr && [m.owner, m.to, m.from, m.by].includes(pid)) };
}
// الفلوس اللي مع الشخص ده دلوقتي، متقسمة حسب صاحبها
export function custody(hid, yr = A.YEAR) {
  const by = {}; const add = (o, v) => { by[o] = (by[o] || 0) + v; };
  Object.values(ST.money).map(normM).filter(m => (m.yr || A.YEAR) === yr && okM(m)).forEach(m => {
    const amt = m.type === "pay" ? (+m.bags || 0) + (+m.pers || 0) : (+m.amt || 0);
    if (m.type === "pay" && m.to === hid) add(m.owner, amt);
    if (m.type === "hand") { if (m.to === hid) add(m.owner, amt); if (m.from === hid) add(m.owner, -amt); }
    if (m.type === "ret" && m.from === hid) add(m.owner, -amt);
  });
  Object.keys(by).forEach(k => { if (Math.abs(by[k]) < .5) delete by[k]; });
  const total = Object.values(by).reduce((a, v) => a + v, 0);
  return { by, total, others: Object.entries(by).filter(([k]) => k !== hid).reduce((a, [, v]) => a + v, 0) };
}
export function holder(hid) { const c = custody(hid); const exp = yMoney().filter(m => m.type === "exp" && m.from === hid).reduce((a, m) => a + (+m.amt || 0), 0); const buy = A.P.rows.filter(r => A.SET.payer[r.q.id] === hid).reduce((a, r) => a + r.cost, 0); return { rec: c.total, exp, buy, left: c.total - exp - buy, by: c.by }; }
export const pendingForMe = () => Object.values(ST.money).map(normM).filter(m => m.status === "pending" && m.conf === A.AUTH?.uid);

/* ================= persistence ================= */
let setTm = null;
export function saveSet() { A.SET.at = Date.now(); clearTimeout(setTm); setTm = setTimeout(() => A.S.set("meta/settings", A.SET).catch(e => toast("ماتحفظش: مش عندك صلاحية")), 600); }
export function changed() { saveSet(); render(); }
export const put = (col, o) => { ST[col][o.id] = o; return A.S.set(col + "/" + o.id, o).catch(() => toast("ماتحفظش. اتأكد من النت أو الصلاحية")); };
export const del = (col, id) => { delete ST[col][id]; return A.S.del(col + "/" + id).catch(() => toast("ماتمسحش")); };

/* ================= subscriptions ================= */
let subs = [], dataKey = "";
function stopData() { subs.forEach(u => { try { u(); } catch (e) {} }); subs = []; dataKey = ""; }
function startData() {
  const key = isOwner() + "|" + (A.ME?.eff || []).join(",");
  if (key === dataKey) return; stopData(); dataKey = key; const S = A.S, me = A.AUTH.uid;
  const w = (fn) => subs.push(fn);
  const col = (name, o) => w(S.watchCol(name, o || {}, m => { ST[name] = m; schedule(); N.onData(); }, e => console.warn(name, e?.code)));
  w(S.watchDoc("meta/settings", d => { if (d && d.v === 4 && (d.at || 0) >= (A.SET.at || 0) - 1) { A.SET = Object.assign(defSet(), d); } schedule(); }, e => console.warn("settings", e?.code)));
  w(S.watchDoc("meta/history", d => { A.HO = (d && d.json) ? JSON.parse(d.json) : {}; mergeHist(); schedule(); }, e => console.warn("history", e?.code)));
  if (can("owner") || can("invite")) w(S.watchDoc("meta/groups", d => { A.GROUPS = d || DEF_GROUPS; schedule(); }, () => {}));
  if (can("prices") || can("plan") || can("reports")) col("quotes");
  if (can("owner") || can("contrib")) col("money"); else { const parts = {}; ["owner", "to", "from", "by"].forEach(f => w(S.watchCol("money", { where: [f, "==", me] }, m => { parts[f] = m; ST.money = Object.assign({}, ...Object.values(parts)); schedule(); }, e => console.warn("money", f, e?.code)))); }
  col("shares"); if (isOwner()) col("notes", { order: ["at", "desc"], limit: 120 }); else col("notes", { where: ["to", "in", [null, me]] });
  w(S.watchDoc("meta/totals", d => { A.TOT = d || {}; schedule(); }, () => {}));
  // قايمة الأسامي والمشترين: كل الأعضاء بيشوفوها (من غير تليفونات ولا إيميلات)
  w(S.watchDoc("meta/dir", d => { A.DIR = d || {}; const me = A.AUTH.uid, nm0 = A.ME?.name || ""; if (nm0 && A.DIR[me] !== nm0) S.set("meta/dir", { [me]: nm0 }, true).catch(() => {}); syncDir(); schedule(); }, () => {}));
  if (can("orders") || can("plan")) col("orders"); else col("orders", { where: ["mem", "==", me] });
  if (can("chat")) col("chat", { order: ["at", "desc"], limit: 300 });
  if (can("songs")) col("songs");
  if (can("owner") || can("invite")) col("invites");
  if (can("owner") || can("members") || can("money") || can("dist") || can("extend")) col("users");
  if (can("owner") || can("money") || can("members") || can("dist")) col("people");
}

/* ================= render scheduling ================= */
let pend = false, rq = 0;
export function schedule() { cancelAnimationFrame(rq); rq = requestAnimationFrame(() => { const a = document.activeElement; if (a && a.matches && a.matches("#main input:not([type=checkbox]):not([type=radio]),#main textarea,#main select") ) { pend = true; return; } render(); }); }
document.addEventListener("focusout", () => setTimeout(() => { if (pend) { const a = document.activeElement; if (!(a && a.matches && a.matches("#main input:not([type=checkbox]),#main textarea,#main select"))) { pend = false; render(); } } }, 50));

/* ================= tabs & routing ================= */
const T = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const TABS = [
  ["survey", "الأسعار", T('<path d="M4 7h16l-1.4 12.2a1 1 0 0 1-1 .8H6.4a1 1 0 0 1-1-.8Z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>'), () => can("prices")],
  ["compare", "المقارنة", T('<path d="M12 3v18M5 7h14M5 7l-3 7h6Zm14 0-3 7h6Z"/>'), () => can("prices")],
  ["plan", "الخطة", T('<rect x="2" y="8" width="13" height="9" rx="1"/><path d="M15 11h4l3 3v3h-7"/><circle cx="6.5" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>'), () => can("plan")],
  ["orders", "مشترياتي", T('<path d="M3 4h2l2.4 11h10.2L20 7H6.3"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>'), () => true],
  ["money", "الفلوس", T('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>'), () => true],
  ["dist", "التوزيع", T('<path d="M3 7h18M6 7v12h12V7M9 11h6"/>'), () => can("dist")],
  ["years", "السنين", T('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), () => can("years")],
  ["reports", "التقارير", T('<path d="M6 3h9l4 4v14H6Z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>'), () => can("reports")],
  ["songs", "الأغاني", T('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'), () => can("songs")],
  ["chat", "الشات", T('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>'), () => can("chat")],
  ["members", "الأعضاء", T('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.5.6 4 2.8 4 6"/>'), () => can("owner") || can("members") || can("invite") || can("extend")],
  ["guide", "الدليل", T('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z"/><path d="M4 19V5M9 7h6M9 11h6"/>'), () => true],
  ["profile", "ملفي", T('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'), () => true],
  ["settings", "الإعدادات", T('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'), () => can("owner")],
];
function readHash() { let h = location.hash.slice(1); if (h.startsWith("join-")) { A.joinCode = h.slice(5); try { sessionStorage.setItem("rbjoin", A.joinCode); } catch (e) {} history.replaceState(null, "", location.pathname + location.search); h = ""; } return h; }
function route() { const h = readHash(); const ok = TABS.filter(t => t[3]()); A.view = ok.find(t => t[0] === h) ? h : (ok[0] ? ok[0][0] : "profile"); render(); scrollTo(0, 0); }
function captureJoin() { const h = location.hash.slice(1); if (h.startsWith("join-")) { A.joinCode = h.slice(5); try { sessionStorage.setItem("rbjoin", A.joinCode); } catch (e) {} return true; } return false; }
captureJoin();
addEventListener("hashchange", () => { const j = captureJoin(); if (A.ready && !j) route(); else if (j) { if (!A.AUTH) authScreen("up"); else { A.ready = false; evaluate(); } } });

function renderTabs() { const nav = $("tabs"); const ok = TABS.filter(t => t[3]()); nav.hidden = false; const uc = N.unreadChat(); nav.innerHTML = ok.map(([v, l, ic]) => `<a href="#${v}" ${A.view === v ? 'aria-current="page"' : ""}>${ic}${v === "money" && !can("money") && !can("contrib") ? "حسابي" : l}${v === "chat" && uc && A.view !== "chat" ? `<i class="tb num">${uc}</i>` : ""}</a>`).join(""); const cur = nav.querySelector("[aria-current]"); if (cur) cur.scrollIntoView({ inline: "center", block: "nearest" }); }
function renderWho() { const w = $("who"); if (!A.ME) { w.hidden = true; return; } w.hidden = false; w.innerHTML = `${avatar(A.ME)}<span>${esc((A.ME.name || "").split(" ")[0] || "ملفي")}</span>`; }
export const avatar = (u, lg) => `<span class="av ${lg ? "lg" : ""}">${u && u.photo ? `<img src="${esc(u.photo)}" alt="">` : esc(((u && u.name) || "؟").trim().charAt(0))}</span>`;

export function render() { syncDir();
  if (!A.ready) return;
  calcYear(); $("yr").textContent = A.YEAR; A.BUILT = builtins(); A.P = plan();
  renderTabs(); renderWho(); N.renderBell(); N.renderCountdown();
  const tab = TABS.find(t => t[0] === A.view);
  if (!tab || !tab[3]()) { route(); return; }
  $("main").innerHTML = views[A.view]();
  const g = GUIDE[A.view], pg = $("main").querySelector(".pg");
  if (g && pg) { pg.classList.add("hasg"); pg.insertAdjacentHTML("afterbegin", `<button class="gbtn" data-act="gOpen" aria-label="شرح الصفحة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.6 9.2a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01"/></svg>شرح</button>`); }
  views["after_" + A.view] && views["after_" + A.view]();
}

/* ================= auth & gate screens ================= */
function gate(html) { A.ready = false; $("tabs").hidden = true; N.renderBell(); N.renderCountdown(); $("main").innerHTML = `<div class="auth">${html}</div>`; }
function authScreen(mode) {
  const joining = !!A.joinCode;
  gate(`<form class="pn" id="af"><h2 style="font-size:28px">${mode === "up" ? "حساب جديد" : "تسجيل الدخول"}</h2>
  ${joining ? `<div class="note">${mode === "up" ? "اعمل حسابك بإيميلك وكلمة سر، وبعدها هتكمّل بياناتك." : "لو ماعندكش حساب، دوس «حساب جديد»."}</div>` : ""}
  <label class="lbl">الإيميل<input class="in" id="aE" type="email" autocomplete="email" required dir="ltr"></label>
  <label class="lbl">كلمة السر<input class="in" id="aP" type="password" autocomplete="${mode === "up" ? "new-password" : "current-password"}" required minlength="6" dir="ltr"></label>
  <button class="btn g" type="submit">${mode === "up" ? "اعمل الحساب" : "ادخل"}</button>
  <div class="row"><button class="btn s sm" type="button" id="aSw">${mode === "up" ? "عندي حساب، ادخل" : "حساب جديد"}</button><span class="sp"></span>${mode === "up" ? "" : '<button class="btn s sm" type="button" id="aRs">نسيت كلمة السر</button>'}</div>
  <p class="sub" id="aMsg"></p>${A.demo ? '<p class="note">وضع تجربة: البيانات على الجهاز ده بس.</p>' : ""}</form>`);
  $("aSw").onclick = () => authScreen(mode === "up" ? "in" : "up");
  if ($("aRs")) $("aRs").onclick = async () => { const e = $("aE").value.trim(); if (!e) { $("aMsg").textContent = "اكتب إيميلك الأول"; return; } try { await A.S.reset(e); $("aMsg").textContent = "بعتنالك إيميل فيه لينك لتغيير كلمة السر."; } catch (x) { $("aMsg").textContent = "الإيميل ده مش متسجل أو فيه غلط."; } };
  $("af").onsubmit = async e => { e.preventDefault(); $("aMsg").textContent = "لحظة…"; try { mode === "up" ? await A.S.signUp($("aE").value.trim(), $("aP").value) : await A.S.signIn($("aE").value.trim(), $("aP").value); } catch (x) { const c = x.code || ""; $("aMsg").textContent = c.includes("email-already") ? "الإيميل ده عليه حساب بالفعل، ادخل بيه." : c.includes("weak-password") ? "كلمة السر لازم 6 حروف أو أرقام على الأقل." : c.includes("invalid") || c.includes("wrong") || c.includes("not-found") ? "الإيميل أو كلمة السر غلط." : "حصلت مشكلة، اتأكد من النت وجرّب تاني."; } };
}
function profileFields(u) { return `<label class="lbl">الاسم بالعربي<input class="in" id="pN" value="${esc(u.name)}" required></label><label class="lbl">الاسم بالإنجليزي<input class="in" id="pNe" value="${esc(u.nameEn)}" dir="ltr" placeholder="Name in English"></label><label class="lbl">رقم التليفون<input class="in" id="pPh" value="${esc(u.phone)}" inputmode="tel" dir="ltr"></label><label class="lbl">رقم الواتساب<input class="in" id="pWa" value="${esc(u.wa)}" inputmode="tel" dir="ltr" placeholder="لو نفس التليفون سيبه فاضي"></label><label class="lbl">تاريخ الميلاد<input class="in" id="pB" type="date" value="${esc(u.birth)}"></label>`; }
const readProfile = () => ({ name: $("pN").value.trim(), nameEn: $("pNe").value.trim(), phone: $("pPh").value.trim(), wa: $("pWa").value.trim() || $("pPh").value.trim(), birth: $("pB").value });
function ownerSetup() {
  gate(`<form class="pn" id="of"><h2 style="font-size:26px">أهلًا بيك، إنت أول واحد</h2><p class="sub">الحساب ده هيبقى <b>صاحب الموقع</b>: الوحيد اللي يحدد المجموعات والصلاحيات. ومينفعش يتغيّر بعد كده.</p>${profileFields({ name: "" })}<button class="btn g" type="submit">أنا صاحب الموقع، ابدأ</button><button class="btn s sm" type="button" id="oOut">مش أنا، اخرج</button><p class="sub" id="oMsg"></p></form>`);
  $("oOut").onclick = () => A.S.signOut();
  $("of").onsubmit = async e => { e.preventDefault(); const pr = readProfile(); if (!pr.name) return; $("oMsg").textContent = "بيجهّز…"; const u = A.AUTH;
    try { await A.S.set("meta/owner", { uid: u.uid, at: Date.now() }); A.OWNER = u.uid;
      await A.S.set("users/" + u.uid, Object.assign(pr, { email: u.email, photo: "", group: "owner", eff: ALLP.slice(), custom: true, active: true, exp: 0, buyer: true, persist: true, joinedAt: Date.now() }));
      const seeds = [["set", "meta/groups", DEF_GROUPS], ["set", "meta/settings", Object.assign(defSet(), { at: Date.now() })]];
      SONG_SEED.forEach((s, i) => seeds.push(["set", "songs/s" + i, Object.assign({ id: "s" + i, order: i, at: Date.now() }, s)]));
      await A.S.batch(seeds);
    } catch (x) { $("oMsg").textContent = "ماقدرتش أجهّز الموقع. اتأكد إن قواعد الحماية اتحطت، وجرّب تاني."; } };
}
const SONG_SEED = [
  { title: "وحوي يا وحوي", artist: "أحمد عبد القادر", era: "old" },
  { title: "رمضان جانا", artist: "محمد عبد المطلب", era: "old" },
  { title: "مرحب شهر الصوم", artist: "عبد العزيز محمود", era: "old" },
  { title: "هاتوا الفوانيس يا ولاد", artist: "محمد فوزي", era: "old" },
  { title: "أهو جه يا ولاد", artist: "الثلاثي المرح", era: "old" },
  { title: "والله لسه بدري يا شهر الصيام", artist: "شريفة فاضل", era: "old" },
  { title: "رمضان في مصر حاجة تانية", artist: "حسين الجسمي", era: "new" },
];
async function joinScreen() {
  let inv = null; try { inv = await A.S.get("invites/" + A.joinCode); } catch (e) {}
  const ok = inv && (!inv.linkExp || inv.linkExp > Date.now()) && inv.used < inv.maxUses;
  if (!ok) { gate(`<div class="pn"><h2 style="font-size:24px">اللينك ده مش شغال</h2><p class="sub">${inv ? "اللينك انتهت مدته أو اكتمل عدد المشتركين بيه." : "اللينك غلط أو اتمسح."} اطلب من المدير يبعتلك دعوة جديدة.</p><button class="btn s" id="jOut">خروج</button></div>`); $("jOut").onclick = () => { A.joinCode = null; try { sessionStorage.removeItem("rbjoin"); } catch (e) {} A.S.signOut(); }; return; }
  gate(`<form class="pn" id="jf"><h2 style="font-size:26px">أهلًا بيك معانا</h2><p class="sub">كمّل بياناتك عشان تدخل.</p>${profileFields({ name: "" })}<button class="btn g" type="submit">ادخل</button><p class="sub" id="jMsg"></p></form>`);
  $("jf").onsubmit = async e => { e.preventDefault(); const pr = readProfile(); if (!pr.name) return; $("jMsg").textContent = "لحظة…";
    try { const u = await A.S.join(A.joinCode, Object.assign(pr, { email: A.AUTH.email, photo: "", persist: true, joinedAt: Date.now() }), A.AUTH.uid); A.joinCode = null; try { sessionStorage.removeItem("rbjoin"); } catch (x) {} A.ME = u; evaluate(); }
    catch (x) { $("jMsg").textContent = "ماقدرتش أدخلك. ممكن اللينك يكون خلص، اطلب دعوة جديدة."; } };
}
function noAccess(msg) { gate(`<div class="pn"><h2 style="font-size:24px">${msg ? "انتهت مدة صلاحية دخولك" : "محتاج دعوة"}</h2><p class="sub">${msg ? "لتجديد دخولك، اطلب من المدير يبعتلك دعوة." : "الموقع ده للعيلة بس. اطلب من المدير يبعتلك لينك الدعوة وافتحه من نفس الموبايل."}</p><p class="sub" dir="ltr" style="text-align:start">${esc(A.AUTH?.email)}</p><button class="btn s" id="nOut">خروج</button></div>`); $("nOut").onclick = () => A.S.signOut(); }

/* ================= boot ================= */
let ownerU = null, meU = null, firstOwner = false, firstMe = false;
function evaluate() {
  if (!A.AUTH) return;
  if (!firstOwner || !firstMe) return;
  if (!A.OWNER) { ownerSetup(); return; }
  if (isOwner()) { if (!A.ME) return; }
  else if (A.joinCode && (!A.ME || !meOK())) { joinScreen(); return; }
  else if (!A.ME) { noAccess(false); return; }
  else if (!meOK()) { noAccess(true); return; }
  startData();
  if (!A.ready) { A.ready = true; route(); } else schedule();
}
async function boot() {
  try { A.S = await makeStore(DEMO); }
  catch (e) { gate(`<div class="pn"><h3>مش قادر أتصل</h3><p class="sub">اتأكد من النت وافتح الصفحة تاني.</p></div>`); return; }
  sky();
  A.S.onUser(u => {
    A.AUTH = u; A.ready = false; stopData(); ownerU && ownerU(); meU && meU(); A.ME = null; A.OWNER = undefined; firstOwner = firstMe = false;
    for (const k in ST) ST[k] = {};
    if (!u) { $("who").hidden = true; authScreen(A.joinCode ? "up" : "in"); return; }
    gate(`<div class="pn" style="text-align:center"><h3>بيحمّل…</h3></div>`);
    ownerU = A.S.watchDoc("meta/owner", d => { A.OWNER = d ? d.uid : null; firstOwner = true; evaluate(); }, () => { A.OWNER = null; firstOwner = true; evaluate(); });
    meU = A.S.watchDoc("users/" + u.uid, d => { A.ME = d ? Object.assign({ id: u.uid }, d) : null; firstMe = true; evaluate(); }, () => { firstMe = true; evaluate(); });
  });
}
export const signOut = () => A.S.signOut();

/* ================= sky ================= */
function sky() { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; let o = ""; for (let i = 0; i < 70; i++) o += `<circle cx="${(r() * 1200).toFixed(1)}" cy="${(r() * 140).toFixed(1)}" r="${(r() * 1.6 + .4).toFixed(1)}" fill="#fff" opacity="${(.3 + r() * .6).toFixed(2)}"/>`;
  o += `<g transform="translate(132 40)"><circle r="19" fill="#f5c451"/><circle cx="8" cy="-5" r="16" fill="#0a1530"/></g>`;
  const lan = (x, len, sc, c, d) => `<g transform="translate(${x} 0)"><line x1="0" y1="0" x2="0" y2="${len}" stroke="#f5c451" stroke-width="1.5" opacity=".7"/><g class="lan" style="animation-delay:${d}s" transform="translate(0 ${len}) scale(${sc})"><path d="M-6 0h12l4 8h-20Z" fill="#c9952c"/><path d="M-14 8h28l-4 34h-20Z" fill="${c}"/><path d="M-10 12h20l-3 26h-14Z" fill="#ffe7a3" opacity=".9"/><path d="M0 12v26M-6 12l2 26M6 12l-2 26" stroke="${c}" stroke-width="2"/><path d="M-10 42h20l-4 8h-12Z" fill="#c9952c"/><circle cy="54" r="3" fill="#c9952c"/></g></g>`;
  o += lan(22, 18, .75, "#e04a57", -1) + lan(60, 42, .9, "#1d3f8f", -2.5) + lan(96, 8, .6, "#59d3a2", -4) + lan(520, 26, 1, "#e04a57", -3) + lan(620, 46, 1.1, "#1d3f8f", -1.5) + lan(710, 16, .8, "#59d3a2", -.5);
  $("skysvg").innerHTML = o; }

boot();
