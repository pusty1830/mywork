import { getAdmin, getDb } from './firebaseAdmin.js';

const DEAD_TOKEN_CODES = new Set([
  'messaging/invalid-registration-token',
  'messaging/registration-token-not-registered',
  'messaging/invalid-argument'
]);

export async function getUserTokens(uid) {
  const db = getDb();
  if (!db) return [];
  const snap = await db.collection(`users/${uid}/fcmTokens`).get();
  return snap.docs.map((d) => d.id);
}

export async function sendPushToUser(uid, { title, body, data = {} }) {
  const admin = getAdmin();
  const db = getDb();
  if (!admin || !db) return { sent: 0, pruned: 0 };

  const tokens = await getUserTokens(uid);
  if (tokens.length === 0) return { sent: 0, pruned: 0 };

  const res = await admin.messaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: Object.fromEntries(
      Object.entries(data).map(([k, v]) => [k, String(v)])
    ),
    webpush: {
      fcmOptions: { link: process.env.CLIENT_URL || '/' },
      notification: { icon: '/favicon.svg' }
    }
  });

  const stale = [];
  res.responses.forEach((r, i) => {
    if (!r.success && r.error && DEAD_TOKEN_CODES.has(r.error.code)) {
      stale.push(tokens[i]);
    }
  });

  if (stale.length) {
    const batch = db.batch();
    stale.forEach((t) => batch.delete(db.doc(`users/${uid}/fcmTokens/${t}`)));
    await batch.commit();
  }

  return { sent: res.successCount, pruned: stale.length };
}
