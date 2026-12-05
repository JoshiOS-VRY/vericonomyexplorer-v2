'use client';

import { useEffect, useState } from 'react';
import { fetchMinersLeaderboardClient } from '@/lib/api/client';
import type { IndexedBlock } from '@/lib/api/types';

export type MinerStanding = {
  rank: number;
  blockCount: number;
};

const TTL_MS = 5 * 60 * 1000;

let cached: { at: number; map: Map<string, MinerStanding> } | null = null;
let pending: Promise<Map<string, MinerStanding>> | null = null;

function loadRanks(): Promise<Map<string, MinerStanding>> {
  if (cached && Date.now() - cached.at < TTL_MS) {
    return Promise.resolve(cached.map);
  }
  if (pending) return pending;

  pending = fetchMinersLeaderboardClient('vrm', { period: 'month', limit: 25 })
    .then((result) => {
      const map = new Map<string, MinerStanding>();
      for (const item of result.items ?? []) {
        const address = item.address?.trim();
        if (!address) continue;
        map.set(address, { rank: item.rank, blockCount: item.blockCount });
      }
      cached = { at: Date.now(), map };
      return map;
    })
    .catch(() => cached?.map ?? new Map<string, MinerStanding>())
    .finally(() => {
      pending = null;
    });

  return pending;
}

export function useVrmMinerRanks(enabled: boolean): Map<string, MinerStanding> {
  const [map, setMap] = useState<Map<string, MinerStanding>>(() => cached?.map ?? new Map());

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    void loadRanks().then((next) => {
      if (!cancelled) setMap(next);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return map;
}

export function standingForBlock(
  map: Map<string, MinerStanding>,
  block: Pick<IndexedBlock, 'extractedBy' | 'extractedByAddress'>
): MinerStanding | null {
  const address = block.extractedByAddress?.trim();
  if (address && map.has(address)) return map.get(address) ?? null;
  const name = block.extractedBy?.trim();
  if (name && map.has(name)) return map.get(name) ?? null;
  return null;
}
