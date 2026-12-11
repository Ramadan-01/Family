// Google Drive: كل واحد يحفظ على الـ Drive بتاعه. صلاحية drive.file = الموقع يشوف بس الملفات اللي هو عملها.
export const CLIENT_ID = "743142214204-j370s8hpgja1hrciiuinfcdq8th3bmti.apps.googleusercontent.com";
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const API = "https://www.googleapis.com/drive/v3", UP = "https://www.googleapis.com/upload/drive/v3";
const LS = k => { try { return localStorage.getItem("rb-drive-" + k); } catch (e) { return null; } };
const SS = (k, v) => { try { v == null ? localStorage.removeItem("rb-drive-" + k) : localStorage.setItem("rb-drive-" + k, v); } catch (e) {} };
let tok = null, exp = 0, gisP = null;

export const linked = () => LS("on") === "1";
export const lastBackup = () => +LS("last") || 0;
export const folderUrl = () => LS("folder") ? "https://drive.google.com/drive/folders/" + LS("folder") : "";

function loadGIS() { if (gisP) return gisP; gisP = new Promise((res, rej) => { if (window.google?.accounts?.oauth2) return res(); const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.onload = () => res(); s.onerror = () => { gisP = null; rej(new Error("gis")); }; document.head.appendChild(s); }); return gisP; }
export function preload() { loadGIS().catch(() => {}); }

// لازم تتنادي من لمسة زرار (علشان نافذة جوجل تفتح)
export async function token(hint) {
  if (tok && Date.now() < exp - 60000) return tok;
  await loadGIS();
  return new Promise((res, rej) => {
    const c = google.accounts.oauth2.initTokenClient({ client_id: CLIENT_ID, scope: SCOPE, hint: hint || undefined,
      callback: r => { if (r.error) return rej(new Error(r.error)); tok = r.access_token; exp = Date.now() + (r.expires_in || 3600) * 1000; SS("on", "1"); res(tok); },
      error_callback: e => rej(new Error(e?.type || "popup")) });
    c.requestAccessToken({ prompt: linked() ? "" : "consent" });
  });
}
export function unlink() { if (tok && window.google?.accounts?.oauth2) google.accounts.oauth2.revoke(tok, () => {}); tok = null; exp = 0; ["on", "folder", "last"].forEach(k => SS(k, null)); }

async function call(url, opt = {}) { const r = await fetch(url, Object.assign({}, opt, { headers: Object.assign({ Authorization: "Bearer " + tok }, opt.headers || {}) })); if (!r.ok) { if (r.status === 401) { tok = null; } throw new Error("drive " + r.status); } return r.status === 204 ? null : r.json(); }

async function folder() {
  const cached = LS("folder");
  if (cached) { try { const f = await call(`${API}/files/${cached}?fields=id,trashed`); if (!f.trashed) return cached; } catch (e) {} }
  const q = encodeURIComponent("name='شنط رمضان' and mimeType='application/vnd.google-apps.folder' and trashed=false");
  const l = await call(`${API}/files?q=${q}&fields=files(id)&spaces=drive`);
  let id = l.files?.[0]?.id;
  if (!id) id = (await call(`${API}/files?fields=id`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "شنط رمضان", mimeType: "application/vnd.google-apps.folder" }) })).id;
  SS("folder", id); return id;
}

// رفع ملف (بيدعم الملفات الكبيرة زي الأغاني)
export async function upload(blob, name, onProgress) {
  const parent = await folder();
  const init = await fetch(`${UP}/files?uploadType=resumable&fields=id,name,webViewLink`, { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": blob.type || "application/octet-stream" }, body: JSON.stringify({ name, parents: [parent] }) });
  if (!init.ok) throw new Error("drive init " + init.status);
  const loc = init.headers.get("Location");
  return new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open("PUT", loc); x.upload.onprogress = e => onProgress && e.lengthComputable && onProgress(e.loaded / e.total); x.onload = () => x.status < 300 ? res(JSON.parse(x.responseText)) : rej(new Error("drive put " + x.status)); x.onerror = () => rej(new Error("net")); x.send(blob); });
}
export async function shareAnyone(id) { await call(`${API}/files/${id}/permissions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: "reader", type: "anyone" }) }); }
export const playUrl = id => `https://drive.google.com/uc?export=download&id=${id}`;
export function markBackup() { SS("last", String(Date.now())); }
