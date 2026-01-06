import { chromium } from 'playwright';
import { PriceSnapshot } from '../types.js';

const URL = 'https://disneyplus.disney.co.jp/members/plan';

export async function fetchDisneyPlus(): Promise<PriceSnapshot[]> {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ locale: 'ja-JP' });

  await page.goto(URL, { waitUntil: 'networkidle', timeout: 60_000 });

  const text = await page.locator('body').innerText();
  await browser.close();

  const today = new Date().toISOString().slice(0, 10);
  const snapshots: PriceSnapshot[] = [];

  const lines = text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const line of lines) {
    // 月額：1,140円
    const monthly = line.match(/月額[:：]\s?([\d,]+)円/);
    if (monthly) {
      snapshots.push({
        service: 'disney-plus',
        plan: 'monthly',
        price: Number(monthly[1].replace(/,/g, '')),
        currency: 'JPY',
        capturedAt: today,
        source: 'playwright',
      });
    }

    // 年額：11,400円
    const yearly = line.match(/年額[:：]\s?([\d,]+)円/);
    if (yearly) {
      snapshots.push({
        service: 'disney-plus',
        plan: 'yearly',
        price: Number(yearly[1].replace(/,/g, '')),
        currency: 'JPY',
        capturedAt: today,
        source: 'playwright',
      });
    }
  }
  // 同じmonthly/yearlyが複数出るので、価格で安い方をstandard、高い方をpremiumにする
  const byPlan: Record<string, PriceSnapshot[]> = {};
  for (const s of snapshots) {
    (byPlan[s.plan] ??= []).push(s);
  }

  const normalized: PriceSnapshot[] = [];
  for (const plan of Object.keys(byPlan)) {
    const items = byPlan[plan].sort((a, b) => a.price - b.price);

    if (items.length === 1) {
      normalized.push(items[0]);
      continue;
    }

    // 2つ以上ある場合は安い順で standard / premium として採用（最初の2つを使う）
    const [standard, premium] = items;

    normalized.push({ ...standard, plan: `${plan}_standard` });
    normalized.push({ ...premium, plan: `${plan}_premium` });
  }

  return normalized;
}
