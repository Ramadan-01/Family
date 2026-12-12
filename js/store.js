// Data layer: Firebase in production, localStorage "demo" mode (?demo) for testing.
import { firebaseConfig } from "./config.js";
const V = "10.12.2";
const G = `https://www.gstatic.com/firebasejs/${V}`;

export async function makeStore(demo) {
  return demo ? demoStore() : await fireStore();
}

/* ---------------- Firebase ---------------- */
async function fireStore() {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(`${G}/firebase-app.js`),
    import(`${G}/firebase-auth.js`),
    import(`${G}/firebase-firestore.js`),
  ]);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  let db;
  try {
    db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  } catch (e) { db = F.getFirestore(app); }
  const ref = p => F.doc(db, ...p.split("/"));
  const q = (name, o = {}) => {
    const parts = [F.collection(db, name)];
    if (o.where) parts.push(F.where(...o.where));
    if (o.order) parts.push(F.orderBy(...o.order));
    if (o.limit) parts.push(F.limitToLast ? F.limit(o.limit) : F.limit(o.limit));
    return F.query(...parts);
  };
  return {
    mode: "firebase",
    onUser: cb => A.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email } : null)),
    signIn: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
    signUp: (e, p) => A.createUserWithEmailAndPassword(auth, e, p),
    signOut: () => A.signOut(auth),
    reset: e => A.sendPasswordResetEmail(auth, e),
    watchDoc: (p, cb, err) => F.onSnapshot(ref(p), s => cb(s.exists() ? s.data() : null), err || (() => {})),
    watchCol: (name, o, cb, err) => F.onSnapshot(q(name, o), s => { const m = {}; s.forEach(d => m[d.id] = Object.assign({ id: d.id }, d.data())); cb(m); }, err || (() => {})),
    get: async p => { const s = await F.getDoc(ref(p)); return s.exists() ? s.data() : null; },
    set: (p, o, merge) => F.setDoc(ref(p), clean(o), merge ? { merge: true } : undefined),
    del: p => F.deleteDoc(ref(p)),
    inc: (p, o) => { const conv = x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "number" ? F.increment(v) : conv(v)])); return F.setDoc(ref(p), conv(o), { merge: true }); },
    batch: async ops => { const b = F.writeBatch(db); ops.forEach(([k, p, o]) => k === "del" ? b.delete(ref(p)) : b.set(ref(p), clean(o), k === "merge" ? { merge: true } : undefined)); await b.commit(); },
    join: async (inviteId, userDoc, uid) => F.runTransaction(db, async t => {
      const ir = ref("invites/" + inviteId); const s = await t.get(ir);
      if (!s.exists()) throw new Error("no-invite");
      const i = s.data();
      if ((i.linkExp && i.linkExp < Date.now()) || i.used >= i.maxUses) throw new Error("invite-closed");
      const u = Object.assign({}, userDoc, { group: i.group, eff: i.perms, custom: false, active: true, buyer: false, inviteId, exp: i.days ? Date.now() + i.days * 864e5 : 0 });
      t.update(ir, { used: i.used + 1 });
      t.set(ref("users/" + uid), clean(u));
      return u;
    }),
  };
}
const clean = o => JSON.parse(JSON.stringify(o, (k, v) => (v === undefined ? null : v)));

/* ---------------- Demo (local) ---------------- */
function demoStore() {
  const KEY = "rb-demo-db";
  let data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
  const subs = new Set();
  const fire = () => setTimeout(() => subs.forEach(s => s()), 0);
  let user = null; try { user = JSON.parse(localStorage.getItem("rb-demo-user") || "null"); } catch (e) {}
  let ucb = () => {};
  const colOf = name => Object.fromEntries(Object.entries(data).filter(([p]) => p.split("/").length === 2 && p.startsWith(name + "/")).map(([p, v]) => [p.split("/")[1], Object.assign({ id: p.split("/")[1] }, v)]));
  const setU = u => { user = u; localStorage.setItem("rb-demo-user", JSON.stringify(u)); ucb(u); };
  return {
    mode: "demo",
    onUser: cb => { ucb = cb; setTimeout(() => cb(user), 0); return () => {}; },
    signIn: async e => setU({ uid: "u_" + e.replace(/\W/g, ""), email: e }),
    signUp: async e => setU({ uid: "u_" + e.replace(/\W/g, ""), email: e }),
    signOut: async () => setU(null),
    reset: async () => {},
    watchDoc: (p, cb) => { const f = () => cb(data[p] ? JSON.parse(JSON.stringify(data[p])) : null); subs.add(f); f(); return () => subs.delete(f); },
    watchCol: (name, o, cb) => { const f = () => { let m = colOf(name); if (o && o.where) { const [k, op, v] = o.where; m = Object.fromEntries(Object.entries(m).filter(([, d]) => op === "in" ? v.includes(d[k] ?? null) : d[k] === v)); } cb(JSON.parse(JSON.stringify(m))); }; subs.add(f); f(); return () => subs.delete(f); },
    get: async p => (data[p] ? JSON.parse(JSON.stringify(data[p])) : null),
    set: async (p, o, merge) => { data[p] = merge ? Object.assign({}, data[p] || {}, clean(o)) : clean(o); save(); fire(); },
    del: async p => { delete data[p]; save(); fire(); },
    inc: async (p, o) => { const add = (t, x) => { for (const [k, v] of Object.entries(x)) { if (typeof v === "number") t[k] = (+t[k] || 0) + v; else add(t[k] = t[k] || {}, v); } }; data[p] = data[p] || {}; add(data[p], o); save(); fire(); },
    batch: async ops => { ops.forEach(([k, p, o]) => { if (k === "del") delete data[p]; else data[p] = k === "merge" ? Object.assign({}, data[p] || {}, clean(o)) : clean(o); }); save(); fire(); },
    join: async (inviteId, userDoc, uid) => {
      const i = data["invites/" + inviteId]; if (!i) throw new Error("no-invite");
      if ((i.linkExp && i.linkExp < Date.now()) || i.used >= i.maxUses) throw new Error("invite-closed");
      const u = Object.assign({}, userDoc, { group: i.group, eff: i.perms, custom: false, active: true, buyer: false, inviteId, exp: i.days ? Date.now() + i.days * 864e5 : 0 });
      i.used++; data["users/" + uid] = u; save(); fire(); return u;
    },
  };
}
