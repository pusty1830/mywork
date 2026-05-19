// Service worker that receives FCM push events when the page is backgrounded.
// Firebase web config is non-secret — it's passed via URL params so we don't
// need a build step to inject env vars into the SW file.
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js');

const params = new URLSearchParams(location.search);

firebase.initializeApp({
  apiKey: params.get('apiKey'),
  authDomain: params.get('authDomain'),
  projectId: params.get('projectId'),
  storageBucket: params.get('storageBucket'),
  messagingSenderId: params.get('messagingSenderId'),
  appId: params.get('appId')
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || 'Reminder';
  const body = payload?.notification?.body || '';
  self.registration.showNotification(title, {
    body,
    icon: '/favicon.svg',
    data: payload?.fcmOptions?.link ? { link: payload.fcmOptions.link } : {}
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = event.notification.data?.link || '/';
  event.waitUntil(clients.openWindow(link));
});
