import admin from 'firebase-admin';
import { createHash } from 'crypto';
import { readFile } from 'fs/promises';
import { loadJsonOr } from './storage.js';
import { PriceSnapshot } from './types.js';

function makeSnapshotId(s: PriceSnapshot): string {
  // 同じ(service/plan/capturedAt)は同一スナップショットとして上書き
  const raw = `${s.service}|${s.plan}|${s.capturedAt}`;
  return createHash('sha256').update(raw).digest('hex').slice(0, 24);
}

async function main() {
  const serviceAccountPath = './secrets/serviceAccount.json';
  const serviceAccountJson = await readFile(serviceAccountPath, 'utf-8');
  const serviceAccount = JSON.parse(serviceAccountJson) as admin.ServiceAccount;

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }

  const db = admin.firestore();

  // runOnce.ts が書く next.json を読む
  const snapshots = await loadJsonOr<PriceSnapshot[]>('./data/next.json', []);

  if (snapshots.length === 0) {
    console.log('No snapshots to save. (data/next.json is empty or missing)');
    return;
  }

  const batch = db.batch();

  for (const s of snapshots) {
    const id = makeSnapshotId(s);
    const ref = db.collection('snapshots').doc(id);

    batch.set(
      ref,
      {
        ...s,
        id,
        // UIで並べ替えに使えるよう serverTimestamp も持つ
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  }

  await batch.commit();
  console.log(`Saved ${snapshots.length} snapshots to Firestore.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
