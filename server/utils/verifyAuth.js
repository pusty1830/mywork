import { getAdmin } from './firebaseAdmin.js';

// Express middleware that requires `Authorization: Bearer <Firebase ID token>`.
// Resolves to req.user = { uid, email, ... }.
export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Missing token' });
    const admin = getAdmin();
    if (!admin) return res.status(500).json({ error: 'Admin SDK not configured' });
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (e) {
    res.status(401).json({ error: 'Invalid token', detail: e.message });
  }
}
