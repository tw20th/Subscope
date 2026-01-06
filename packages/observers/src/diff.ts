import { PriceSnapshot } from './types.js';

export type PriceEvent = {
  service: string;
  plan: string;
  before: number;
  after: number;
  detectedAt: string;
};

export function diffPrices(prev: PriceSnapshot[], next: PriceSnapshot[]): PriceEvent[] {
  const events: PriceEvent[] = [];

  for (const n of next) {
    const p = prev.find((x) => x.service === n.service && x.plan === n.plan);

    if (!p) continue;
    if (p.price === n.price) continue;

    events.push({
      service: n.service,
      plan: n.plan,
      before: p.price,
      after: n.price,
      detectedAt: n.capturedAt,
    });
  }

  return events;
}
