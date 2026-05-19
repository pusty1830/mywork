import { Router } from 'express';
import { getDb } from '../utils/firebaseAdmin.js';
import { requireAuth } from '../utils/verifyAuth.js';
import { sendReminderEmail } from '../utils/mailer.js';
import { sendPushToUser } from '../utils/pusher.js';
import { REMINDERS } from '../cron/emailReminder.js';

const FCM_TOKEN_MAX = 512;

const router = Router();

router.use(requireAuth);

// POST /api/reminders/setup — save email + active flag
router.post('/setup', async (req, res) => {
  const db = getDb();
  if (!db) return res.status(500).json({ error: 'Firestore not configured' });
  const { reminderEmail, remindersActive } = req.body || {};
  const ref = db.collection('users').doc(req.user.uid);
  await ref.set(
    {
      reminderEmail: reminderEmail || req.user.email,
      remindersActive: remindersActive !== false
    },
    { merge: true }
  );
  res.json({ ok: true });
});

// GET /api/reminders/status — current settings
router.get('/status', async (req, res) => {
  const db = getDb();
  if (!db) return res.status(500).json({ error: 'Firestore not configured' });
  const userSnap = await db.collection('users').doc(req.user.uid).get();
  const settingsSnap = await db.doc(`users/${req.user.uid}/settings/reminders`).get();
  res.json({
    user: userSnap.exists ? userSnap.data() : null,
    perReminder: settingsSnap.exists ? settingsSnap.data() : {}
  });
});

// PUT /api/reminders/toggle — { key: 'morning'|'learning'|'evening'|'night', enabled: bool }
router.put('/toggle', async (req, res) => {
  const db = getDb();
  if (!db) return res.status(500).json({ error: 'Firestore not configured' });
  const { key, enabled } = req.body || {};
  const validKeys = REMINDERS.map((r) => r.key);
  if (!validKeys.includes(key)) {
    return res.status(400).json({ error: `Invalid key. Use one of: ${validKeys.join(', ')}` });
  }
  await db
    .doc(`users/${req.user.uid}/settings/reminders`)
    .set({ [key]: !!enabled }, { merge: true });
  res.json({ ok: true });
});

// POST /api/reminders/test — send a test email + push immediately
router.post('/test', async (req, res) => {
  const db = getDb();
  if (!db) return res.status(500).json({ error: 'Firestore not configured' });
  const userSnap = await db.collection('users').doc(req.user.uid).get();
  const data = userSnap.exists ? userSnap.data() : null;
  const to = data?.reminderEmail || req.user.email;
  const subject = 'Test reminder from your dashboard';
  const body = 'If you got this, your reminders are wired up correctly.';
  await sendReminderEmail({ to, subject, body });
  const push = await sendPushToUser(req.user.uid, { title: subject, body, data: { key: 'test' } });
  res.json({ ok: true, sentTo: to, push });
});

// POST /api/reminders/fcm-register — { token }
router.post('/fcm-register', async (req, res) => {
  const db = getDb();
  if (!db) return res.status(500).json({ error: 'Firestore not configured' });
  const { token } = req.body || {};
  if (!token || typeof token !== 'string' || token.length > FCM_TOKEN_MAX) {
    return res.status(400).json({ error: 'Invalid token' });
  }
  await db.doc(`users/${req.user.uid}/fcmTokens/${token}`).set({
    createdAt: new Date(),
    userAgent: (req.headers['user-agent'] || '').slice(0, 256)
  });
  res.json({ ok: true });
});

// POST /api/reminders/fcm-unregister — { token }
router.post('/fcm-unregister', async (req, res) => {
  const db = getDb();
  if (!db) return res.status(500).json({ error: 'Firestore not configured' });
  const { token } = req.body || {};
  if (!token || typeof token !== 'string') {
    return res.status(400).json({ error: 'Invalid token' });
  }
  await db.doc(`users/${req.user.uid}/fcmTokens/${token}`).delete();
  res.json({ ok: true });
});

export default router;
