// إشعارات الموبايل: تسجيل الجهاز علشان GitHub يبعتله الإشعارات
import { firebaseConfig } from "./config.js";
const G = "https://www.gstatic.com/firebasejs/10.12.2";
export const supported = () => "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
export const state = () => !supported() ? "unsupported" : Notification.permission;
export async function enable(S, uid) {
  if (!supported()) throw new Error("unsupported");
  const perm = await Notification.requestPermission(); if (perm !== "granted") throw new Error("denied");
  const reg = await navigator.serviceWorker.register("firebase-messaging-sw.js");
  const [{ initializeApp, getApps }, M] = await Promise.all([import(`${G}/firebase-app.js`), import(`${G}/firebase-messaging.js`)]);
  const app = getApps()[0] || initializeApp(firebaseConfig);
  const token = await M.getToken(M.getMessaging(app), { serviceWorkerRegistration: reg });
  if (!token) throw new Error("notoken");
  await S.set("tokens/" + uid, { t: { [token]: Date.now() }, at: Date.now(), ua: navigator.userAgent.slice(0, 120) }, true);
  return token;
}
