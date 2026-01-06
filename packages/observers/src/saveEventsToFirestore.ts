//packages/observers/src/saveEventsToFirestore.ts
import admin from 'firebase-admin';
import { createHash } from 'crypto';
import { readFile } from 'fs/promises';
import { loadJsonOr } from './storage.js';
import { PriceEvent } from './diff.js';

function makeEventId(e: PriceEvent): string {
  const raw = `${e.service}|${e.plan}|${e.detectedAt}|${e.after}`;
  return createHash('sha256').update(raw).digest('hex').slice(0, 24);
}

async function main() {
  // ✅ ここ：ファイルから読む
  const serviceAccountPath = './secrets/serviceAccount.json';
  const serviceAccountJson = await readFile(serviceAccountPath, 'utf-8');
  const serviceAccount = JSON.parse(serviceAccountJson) as admin.ServiceAccount;

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }

  const db = admin.firestore();

  const events = await loadJsonOr<PriceEvent[]>('./data/events.json', []);
  if (events.length === 0) {
    console.log('No events to save. (data/events.json is empty or missing)');
    return;
  }

  const batch = db.batch();

  for (const e of events) {
    const id = makeEventId(e);
    const ref = db.collection('events').doc(id);

    batch.set(
      ref,
      {
        ...e,
        id,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  }

  await batch.commit();
  console.log(`Saved ${events.length} events to Firestore.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
