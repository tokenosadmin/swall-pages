

import { kv } from '@vercel/kv';

async function getAllKeys(match: string): Promise<string[]> {
  let cursor = 0;
  const allKeys: string[] = [];

  do {
    const [nextCursor, keys ] = await kv.scan(cursor, {
      match: match,
      //count: 100, // Adjust this value based on your needs
    });

    allKeys.push(...keys);
    cursor = parseInt(nextCursor);
  } while (cursor !== 0);

  return allKeys;
}
