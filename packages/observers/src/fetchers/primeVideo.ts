import * as cheerio from 'cheerio';
import { PriceSnapshot } from '../types.js';

const URL = 'https://www.amazon.co.jp/-/en/gp/help/customer/display.html?nodeId=G34EUPKVMYFW8N2U';

export async function fetchPrimeVideo(): Promise<PriceSnapshot[]> {
  const res = await fetch(URL, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
      'accept-language': 'ja,en-US;q=0.9,en;q=0.8',
    },
  });

  if (!res.ok) {
    console.warn('Prime fetch failed', res.status);
    return [];
  }

  const html = await res.text();
  const $ = cheerio.load(html);
  const text = $('body').text();

  const today = new Date().toISOString().slice(0, 10);
  const snapshots: PriceSnapshot[] = [];

  // 月額 ¥600
  const monthly = text.match(/monthly plan is ¥(\d+)/i);
  if (monthly) {
    snapshots.push({
      service: 'prime-video',
      plan: 'monthly',
      price: Number(monthly[1]),
      currency: 'JPY',
      capturedAt: today,
      source: 'html',
    });
  }

  // 年額 ¥5,900 など（念のため）
  const yearly = text.match(/annual plan.*?¥(\d+)/i);
  if (yearly) {
    snapshots.push({
      service: 'prime-video',
      plan: 'yearly',
      price: Number(yearly[1]),
      currency: 'JPY',
      capturedAt: today,
      source: 'html',
    });
  }

  return snapshots;
}
