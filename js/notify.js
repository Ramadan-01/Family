// الإشعارات: الجرس، الصوت، رسايل النظام في الشات، وعدّاد قفل الطلبات
import { A, ST, $, esc, uid, put, toast, can, isOwner, ago, render, saveSet } from "./app.js";

/* ---------- صوت ---------- */
let ctx = null;
const LSg = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const LSs = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
export const soundOn = () => LSg("rb-sound") !== "0";
export const setSound = v => LSs("rb-sound", v ? "1" : "0");
document.addEventListener("pointerdown", () => { try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); } catch (e) {} }, { capture: true });
export function chime() {
  if (!soundOn()) return;
  try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {}
  if (!ctx || ctx.state !== "running") return;
  const t = ctx.currentTime;
  [[784, 0], [1175, .13]].forEach(([f, d]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.28, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .45); o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + .5); });
}

/* ---------- مقروء / مش مقروء ---------- */
const K = k => "rb-seen-" + k + "-" + (A.AUTH?.uid || "");
export const seen = k => +LSg(K(k)) || 0;
export const markSeen = k => LSs(K(k), String(Date.now()));
export const myNotes = () => Object.values(ST.notes).filter(n => !n.to || n.to === A.AUTH?.uid).sort((a, b) => b.at - a.at);
export const unread = () => myNotes().filter(n => n.at > seen("notes") && n.by !== A.AUTH?.uid).length;
export const unreadChat = () => Object.values(ST.chat).filter(m => m.at > seen("chat") && m.uid !== A.AUTH?.uid).length;

let lastHeard = Date.now();
export function onData() {
  if (!A.AUTH) return;
  const fresh = [...myNotes(), ...Object.values(ST.chat)].filter(x => x.at > lastHeard && (x.by || x.uid) !== A.AUTH.uid);
  if (fresh.length) { lastHeard = Math.max(...fresh.map(x => x.at)); chime(); }
}

/* ---------- حدث نظام: إشعار + رسالة في الشات ---------- */
export async function sys(text, o = {}) {
  const at = Date.now(), id = o.id || uid("n"), me = A.AUTH.uid, name = A.ME?.name || "";
  await put("notes", { id, t: text, at, by: me, byName: name, to: o.to || null, link: o.link || "", yr: A.YEAR });
  if (!o.to && o.chat !== false) await put("chat", { id: "c" + id, t: text, at, uid: me, name, sys: true });
}

/* ---------- الجرس ---------- */
export function renderBell() {
  const b = $("bell"); if (!b) return;
  if (!A.ready) { b.hidden = true; return; }
  b.hidden = false; const n = unread();
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>${n ? `<i class="num">${n > 99 ? "99+" : n}</i>` : ""}`;
  b.setAttribute("aria-label", n ? `${n} إشعار جديد` : "الإشعارات");
}
export function openBell() {
  const since = seen("notes"); markSeen("notes"); renderBell();
  const L = myNotes().slice(0, 60);
  const el = document.createElement("div"); el.id = "gmod"; el.className = "gmod"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = `<div class="gbox"><div class="ghd"><h3>الإشعارات</h3><button class="x" data-nact="close" aria-label="قفل">×</button></div>
  <label class="tg"><input type="checkbox" data-nact="snd" ${soundOn() ? "checked" : ""}> صوت للإشعارات والرسايل الجديدة (طول ما الموقع مفتوح)</label>
  <div class="nl">${L.length ? L.map(n => `<a class="ni ${n.at > since && n.by !== A.AUTH.uid ? "new" : ""}" href="#${esc(n.link || "chat")}" data-nact="close"><span>${esc(n.t)}</span><small>${esc(n.byName || "")} · ${esc(ago(n.at))}</small></a>`).join("") : '<p class="sub">مفيش إشعارات لسه.</p>'}</div></div>`;
  el.addEventListener("click", e => { if (e.target === el) close(); });
  document.body.appendChild(el); document.body.style.overflow = "hidden";
}
function close() { const el = $("gmod"); if (el) el.remove(); document.body.style.overflow = ""; }
document.addEventListener("click", e => { const b = e.target.closest("[data-nact]"); if (!b) return; const a = b.dataset.nact; if (a === "close") close(); if (a === "bell") openBell(); });
document.addEventListener("change", e => { const b = e.target.closest("[data-nact=snd]"); if (b) { setSound(b.checked); if (b.checked) chime(); } });

/* ---------- عدّاد قفل الطلبات ---------- */
export const oc = () => A.SET.oc || {};
export const ordersOpen = () => !oc().closed && !(oc().until && oc().until <= Date.now());
export const canClose = () => isOwner() || can("edit") || can("orders");
const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(x).padStart(2, "0"); };
export function renderCountdown() {
  const el = $("cd"); if (!el) return; const o = oc();
  if (!A.ready || o.closed || !o.until || o.until <= Date.now()) { el.hidden = true; return; }
  el.hidden = false; el.innerHTML = `<span>الطلبات بتتقفل بعد</span><b class="num">${hms(o.until - Date.now())}</b><span class="sub" style="margin:0">الساعة ${esc(new Date(o.until).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" }))}</span>`;
}
let wasOpen = null;
setInterval(() => {
  if (!A.ready) return; renderCountdown();
  const open = ordersOpen();
  if (wasOpen === true && !open) { cancelOpenShares(); render(); }
  wasOpen = open;
}, 1000);
export function startCountdown(min) { A.SET.oc = { until: Date.now() + min * 60000, closed: false, by: A.AUTH.uid }; saveSet(); const h = min >= 60 ? (min / 60) + (min === 60 ? " ساعة" : " ساعات") : "نص ساعة"; sys(`الطلبات هتتقفل بعد ${h.replace("2 ساعات", "ساعتين")}، الساعة ${new Date(A.SET.oc.until).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" })}. كمّلوا طلباتكم ومشاركاتكم.`, { link: "orders" }); render(); }
export function closeNow() { A.SET.oc = { until: Date.now(), closed: true, by: A.AUTH.uid }; saveSet(); sys("الطلبات اتقفلت.", { link: "orders" }); cancelOpenShares(); render(); }
export function reopen() { A.SET.oc = {}; saveSet(); sys("الطلبات اتفتحت تاني.", { link: "orders" }); render(); }

/* ---------- المشاركة في الكراتين ---------- */
export const yShares = () => Object.values(ST.shares).filter(s => (s.yr || A.YEAR) === A.YEAR);
export const filled = s => Object.values(s.parts || {}).reduce((a, p) => a + (+p.n || 0), 0);
export function cancelOpenShares() {
  yShares().filter(s => s.status === "open").forEach(s => {
    if (!(s.by === A.AUTH?.uid || canClose())) return;
    put("shares", Object.assign({}, s, { status: "cancelled", endAt: Date.now() }));
    const names = Object.values(s.parts || {}).map(p => p.name).join(" و");
    put("notes", { id: "x-" + s.id, t: `كرتونة ${s.label} ماكملتش واتلغت. ${names}: محدش كمّل معاكم.`, at: Date.now(), by: A.AUTH.uid, byName: A.ME?.name || "", to: null, link: "orders", yr: A.YEAR });
    put("chat", { id: "cx-" + s.id, t: `كرتونة ${s.label} ماكملتش واتلغت. ${names}: محدش كمّل معاكم.`, at: Date.now(), uid: A.AUTH.uid, name: A.ME?.name || "", sys: true });
  });
}
