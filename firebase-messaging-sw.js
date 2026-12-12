// Service worker لإشعارات الموبايل
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
firebase.initializeApp({ apiKey: "AIzaSyAlUob10lHE66r-65hZ7YNG8Q0K5YpUp3Q", authDomain: "ramadan-family01.firebaseapp.com", projectId: "ramadan-family01", storageBucket: "ramadan-family01.firebasestorage.app", messagingSenderId: "743142214204", appId: "1:743142214204:web:b18e8064448b3e75c65139" });
firebase.messaging();
self.addEventListener("notificationclick", e => { e.notification.close(); const url = (e.notification.data && (e.notification.data.FCM_MSG?.notification?.click_action || e.notification.data.link)) || "https://ramadan-01.github.io/Family/"; e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => { for (const w of ws) if (w.url.startsWith("https://ramadan-01.github.io/Family/")) return w.focus(); return clients.openWindow(url); })); });
