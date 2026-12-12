// بيصحى كل 5 دقايق: يبعت الإشعارات والرسايل الجديدة لموبايلات العيلة
import admin from "firebase-admin";
if (!process.env.FIREBASE_SA) { console.log("FIREBASE_SA secret مش متحط"); process.exit(0); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
const db = admin.firestore(), SITE = "https://ramadan-01.github.io/Family/";
const metaRef = db.doc("meta/push"); const meta = (await metaRef.get()).data() || {};
const since = meta.last || Date.now() - 15 * 60000;
const notes = (await db.collection("notes").where("at", ">", since).get()).docs.map(d => d.data());
const chats = (await db.collection("chat").where("at", ">", since).get()).docs.map(d => d.data()).filter(c => !c.sys);
const items = [...notes.map(n => ({ at: n.at, by: n.by, to: n.to || null, t: n.t, link: n.link || "", chat: false })), ...chats.map(c => ({ at: c.at, by: c.uid, to: null, t: `${c.name || "حد من العيلة"}: ${c.t}`, link: "chat", chat: true }))].sort((a, b) => a.at - b.at);
if (!items.length) { console.log("مفيش جديد"); process.exit(0); }
const now = Date.now();
const users = Object.fromEntries((await db.collection("users").get()).docs.map(d => [d.id, d.data()]));
const owner = (await db.doc("meta/owner").get()).data()?.uid;
const ok = (uid, chat) => { const u = users[uid]; if (!u) return false; if (uid === owner) return true; if (u.active === false || (u.exp && u.exp < now)) return false; return !chat || (u.eff || []).includes("chat"); };
let sent = 0; const dead = [];
for (const d of (await db.collection("tokens").get()).docs) {
  const uid = d.id, toks = Object.keys(d.data().t || {});
  const mine = items.filter(i => i.by !== uid && (!i.to || i.to === uid) && ok(uid, i.chat));
  if (!mine.length || !toks.length) continue;
  const last = mine[mine.length - 1];
  const body = mine.length === 1 ? last.t : `${last.t}\n(و${mine.length - 1} إشعار تاني)`;
  for (const token of toks) {
    try { await admin.messaging().send({ token, notification: { title: "شنط رمضان", body: body.slice(0, 300) }, webpush: { fcmOptions: { link: SITE + "#" + (last.link || "chat") }, notification: { icon: SITE + "icons/192.png", badge: SITE + "icons/192.png", dir: "rtl", lang: "ar", tag: "rb", renotify: true } } }); sent++; }
    catch (e) { const c = e.errorInfo?.code || e.code || ""; if (c.includes("registration-token-not-registered") || c.includes("invalid-argument")) dead.push([uid, token]); else console.log("خطأ", c); }
  }
}
for (const [uid, token] of dead) await db.doc("tokens/" + uid).update({ ["t." + token]: admin.firestore.FieldValue.delete() }).catch(() => {});
await metaRef.set({ last: Math.max(...items.map(i => i.at)), ranAt: now, sent }, { merge: true });
console.log(`اتبعت ${sent} إشعار، ${items.length} حدث`);
