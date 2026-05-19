import cron from 'node-cron';
import { getDb } from '../utils/firebaseAdmin.js';
import { sendReminderEmail } from '../utils/mailer.js';
import { sendPushToUser } from '../utils/pusher.js';

// All four reminders, with the settings key used to enable/disable each one.
export const REMINDERS = [
  {
    key: 'morning',
    cron: '30 6 * * *',
    subject: 'Wake up!',
    body: 'Your day starts now. First task: morning routine, then 1-hour DS/AI learning at 7:15.'
  },
  {
    key: 'learning',
    cron: '15 7 * * *',
    subject: 'Learning time!',
    body: 'Sit down for your Data Science block. 1 hour, no distractions.'
  },
  {
    key: 'evening',
    cron: '30 20 * * *',
    subject: 'Flex block starting!',
    body: 'Freelance deadline? Do that. Free? Do extra learning.'
  },
  {
    key: 'night',
    cron: '30 22 * * *',
    subject: 'Wind down!',
    body: 'Put phone on charger OUTSIDE the room. Sleep by 11.'
  }
];

async function fanOut(key, subject, body) {
  const db = getDb();
  if (!db) return;
  const snap = await db.collection('users').get();
  await Promise.all(snap.docs.map(async (doc) => {
    const data = doc.data() || {};
    if (data.remindersActive === false) return;
    const to = data.reminderEmail || data.email;
    if (!to) return;
    const settingsSnap = await db.doc(`users/${doc.id}/settings/reminders`).get();
    const settings = settingsSnap.exists ? settingsSnap.data() : {};
    if (settings && settings[key] === false) return;
    try {
      await sendReminderEmail({ to, subject, body });
      console.log(`[reminder:${key}] email sent to ${to}`);
    } catch (e) {
      console.error(`[reminder:${key}] email failed for ${to}:`, e.message);
    }
    try {
      const push = await sendPushToUser(doc.id, { title: subject, body, data: { key } });
      if (push.sent || push.pruned) {
        console.log(`[reminder:${key}] push uid=${doc.id} sent=${push.sent} pruned=${push.pruned}`);
      }
    } catch (e) {
      console.error(`[reminder:${key}] push failed for uid=${doc.id}:`, e.message);
    }
  }));
}

export function startReminders() {
  const tz = process.env.TZ || 'Asia/Kolkata';
  REMINDERS.forEach((r) => {
    cron.schedule(r.cron, () => fanOut(r.key, r.subject, r.body), { timezone: tz });
    console.log(`[reminder:${r.key}] scheduled "${r.cron}" (${tz})`);
  });
}
