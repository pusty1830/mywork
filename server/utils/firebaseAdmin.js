import admin from 'firebase-admin';
import fs from 'node:fs';
import path from 'node:path';

let initialized = false;

export function getAdmin() {
  if (initialized) return admin;

  // Prefer JSON in env (good for Railway/Render), fall back to file path
  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const filePath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

  let credential;
  if (inline) {
    credential = admin.credential.cert(JSON.parse(inline));
  } else if (filePath && fs.existsSync(path.resolve(filePath))) {
    const json = JSON.parse(fs.readFileSync(path.resolve(filePath), 'utf-8'));
    credential = admin.credential.cert(json);
  } else {
    console.warn('[firebaseAdmin] No service account configured. Firestore reads will fail.');
    return null;
  }

  admin.initializeApp({ credential });
  initialized = true;
  return admin;
}

export function getDb() {
  const a = getAdmin();
  return a ? a.firestore() : null;
}
