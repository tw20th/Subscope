// packages/observers/src/storage.ts
import { readFile, writeFile } from 'fs/promises';

export async function loadJson<T>(path: string): Promise<T> {
  const json = await readFile(path, 'utf-8');
  return JSON.parse(json) as T;
}

export async function loadJsonOr<T>(path: string, fallback: T): Promise<T> {
  try {
    return await loadJson<T>(path);
  } catch {
    return fallback;
  }
}

export async function saveJson<T>(path: string, data: T): Promise<void> {
  await writeFile(path, JSON.stringify(data, null, 2));
}
