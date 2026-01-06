// packages/observers/src/runOnce.ts
import { fetchPrimeVideo } from './fetchers/primeVideo.js';
import { fetchDisneyPlus } from './fetchers/disneyPlus.js';
import { diffPrices, PriceEvent } from './diff.js';
import { PriceSnapshot } from './types.js';
import { loadJsonOr, saveJson } from './storage.js';

const PREV_PATH = './data/prev.json';
const NEXT_PATH = './data/next.json';
const EVENTS_PATH = './data/events.json';

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function hasTodaySnapshot(list: PriceSnapshot[], today: string): boolean {
  return list.some((s) => s.capturedAt === today);
}

async function main() {
  const today = getToday();

  const prev = await loadJsonOr<PriceSnapshot[]>(PREV_PATH, []);

  const next: PriceSnapshot[] = [...(await fetchPrimeVideo()), ...(await fetchDisneyPlus())];

  const events: PriceEvent[] = diffPrices(prev, next);

  console.log('=== Events ===');
  console.table(events);

  // next は毎回更新してOK
  await saveJson(NEXT_PATH, next);

  // prev は「今日の基準がまだ無いときだけ」更新（1日1回の基準を固定）
  if (!hasTodaySnapshot(prev, today)) {
    await saveJson(PREV_PATH, next);
  }

  if (events.length > 0) {
    const existing = await loadJsonOr<PriceEvent[]>(EVENTS_PATH, []);
    await saveJson(EVENTS_PATH, [...existing, ...events]);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
