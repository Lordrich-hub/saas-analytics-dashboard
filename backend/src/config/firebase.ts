import admin from 'firebase-admin';

let db: admin.database.Database;

export function initFirebase(): void {
  if (admin.apps.length > 0) return;

  const projectId = process.env['FIREBASE_PROJECT_ID'];
  const clientEmail = process.env['FIREBASE_CLIENT_EMAIL'];
  const privateKey = process.env['FIREBASE_PRIVATE_KEY']?.replace(/\\n/g, '\n');
  const databaseURL = process.env['FIREBASE_DATABASE_URL'];

  if (!projectId || !clientEmail || !privateKey || !databaseURL) {
    throw new Error('Missing Firebase environment variables');
  }

  admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
    databaseURL,
  });
}

export function getDb(): admin.database.Database {
  if (!db) {
    initFirebase();
    db = admin.database();
  }
  return db;
}

export { admin };
