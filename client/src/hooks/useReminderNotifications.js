import { useEffect, useRef } from 'react';

// Browser-side backup for the server email reminders.
// Fires at the same fixed times as the server cron and uses the
// Notification API. Triggers only once per minute per slot.

const SLOTS = [
  { h: 6,  m: 30, title: 'Wake up!',         body: 'Day starts now. Morning routine, then 1-hour DS/AI learning at 7:15.' },
  { h: 7,  m: 15, title: 'Learning time',    body: 'Sit down for your Data Science block. 1 hour, no distractions.' },
  { h: 20, m: 30, title: 'Flex block',       body: 'Freelance deadline? Do that. Free? Extra learning.' },
  { h: 22, m: 30, title: 'Wind down',        body: 'Phone on charger OUTSIDE the room. Sleep by 11.' }
];

function slotKey(d, slot) {
  return `${d.toISOString().slice(0,10)}-${slot.h}-${slot.m}`;
}

export default function useReminderNotifications(enabled = true) {
  const firedRef = useRef(new Set());

  useEffect(() => {
    if (!enabled) return;
    if (!('Notification' in window)) return;

    if (Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    const id = setInterval(() => {
      if (Notification.permission !== 'granted') return;
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      for (const slot of SLOTS) {
        if (slot.h === h && slot.m === m) {
          const key = slotKey(now, slot);
          if (!firedRef.current.has(key)) {
            firedRef.current.add(key);
            try {
              new Notification(slot.title, { body: slot.body, icon: '/favicon.svg' });
            } catch {}
          }
        }
      }
    }, 30_000);

    return () => clearInterval(id);
  }, [enabled]);
}
