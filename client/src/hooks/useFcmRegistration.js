import { useEffect, useRef } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import toast from 'react-hot-toast';
import {
  API_URL,
  FCM_VAPID_KEY,
  firebaseConfigForSW,
  getMessagingIfSupported
} from '../firebase';
import { useAuth } from '../context/AuthContext.jsx';

function swUrlWithConfig() {
  const q = new URLSearchParams(firebaseConfigForSW).toString();
  return `/firebase-messaging-sw.js?${q}`;
}

export default function useFcmRegistration() {
  const { user } = useAuth();
  const registeredRef = useRef(false);

  useEffect(() => {
    if (!user || registeredRef.current) return;
    if (!FCM_VAPID_KEY) return;
    if (!('serviceWorker' in navigator) || !('Notification' in window)) return;

    let unsubMessage = () => {};
    let cancelled = false;

    (async () => {
      const messaging = await getMessagingIfSupported();
      if (!messaging || cancelled) return;

      const permission = Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission;
      if (permission !== 'granted') return;

      const registration = await navigator.serviceWorker.register(swUrlWithConfig());
      const token = await getToken(messaging, {
        vapidKey: FCM_VAPID_KEY,
        serviceWorkerRegistration: registration
      });
      if (!token || cancelled) return;

      const idToken = await user.getIdToken();
      await fetch(`${API_URL}/api/reminders/fcm-register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({ token })
      });
      registeredRef.current = true;

      unsubMessage = onMessage(messaging, (payload) => {
        const title = payload?.notification?.title || 'Reminder';
        const body = payload?.notification?.body || '';
        toast(`${title} — ${body}`);
      });
    })().catch((e) => console.warn('[fcm] registration failed:', e.message));

    return () => {
      cancelled = true;
      unsubMessage();
    };
  }, [user]);
}
