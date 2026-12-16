import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, applicationDefault, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8')
);
const seedDogs = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'seed-dogs.json'), 'utf8')
);

const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: applicationDefault(),
      projectId: firebaseConfig.projectId,
    });

const adminDb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
const adminAuth = getAuth(adminApp);

let seedPromise = null;

async function ensureCatalogSeeded() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const sampleDoc = await adminDb.collection('listings').doc(seedDogs[0].id).get();
      if (sampleDoc.exists && sampleDoc.data()?.sourceUrl && sampleDoc.data()?.coatNotes) {
        return { seeded: false, synced: true };
      }

      const batch = adminDb.batch();
      const baseTime = Date.now();
      seedDogs.forEach((dog, idx) => {
        const ref = adminDb.collection('listings').doc(dog.id);
        const { id: _id, ...rest } = dog;
        batch.set(
          ref,
          {
            ...rest,
            notBreederConfirmed: true,
            isPublic: true,
            ownerId: 'system-seed',
            createdAt: new Date(baseTime - idx * 3600 * 1000 * 6).toISOString(),
          },
          { merge: true }
        );
      });
      await batch.commit();
      console.log(`Synced ${seedDogs.length} verified non-breeder American Eskimo listings with source URLs.`);
      return { seeded: true, count: seedDogs.length };
    } catch (err) {
      seedPromise = null;
      console.error('Catalog seed error:', err?.message || err);
      return { seeded: false, error: err?.message || 'seed_failed' };
    }
  })();
  return seedPromise;
}

const app = express();
app.use(express.json({ limit: '64kb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', app: 'eskiehaven' });
});

app.get('/api/catalog-status', async (_req, res) => {
  const result = await ensureCatalogSeeded();
  res.json({ ok: true, ...result });
});

app.get('/api/me', async (req, res) => {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }
  try {
    const decoded = await adminAuth.verifyIdToken(match[1]);
    return res.json({
      uid: decoded.uid,
      email: decoded.email || null,
      name: decoded.name || null,
    });
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired ID token' });
  }
});

app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`EskieHaven running at http://localhost:${port}`);
  ensureCatalogSeeded();
});
