export type PriceSnapshot = {
  service: 'prime-video' | 'disney-plus';
  plan: string; // monthly / yearly / premium など
  price: number; // 数値だけ（JPY）
  currency: 'JPY';
  capturedAt: string; // YYYY-MM-DD
  source: 'html' | 'playwright';
};
