import type { IndexedBlock } from '@/lib/api/types';

type TimedBlock = Pick<IndexedBlock, 'time'>;
type FinderBlock = Pick<IndexedBlock, 'extractedBy' | 'extractedByAddress'>;

export function finderKey(block: FinderBlock): string | null {
  const address = block.extractedByAddress?.trim();
  if (address) return address;
  const name = block.extractedBy?.trim();
  return name || null;
}

/** How many leading blocks share the newest block's finder. */
export function consecutiveFinderStreak(blocks: FinderBlock[]): number {
  const key = blocks[0] ? finderKey(blocks[0]) : null;
  if (!key) return 0;

  let count = 0;
  for (const block of blocks) {
    if (finderKey(block) !== key) break;
    count += 1;
  }
  return count;
}

function gapSeconds(
  newer: number | null | undefined,
  older: number | null | undefined
): number | null {
  if (newer == null || older == null) return null;
  const gap = newer - older;
  if (!Number.isFinite(gap) || gap <= 0 || gap > 60 * 60 * 48) return null;
  return gap;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1]! + sorted[mid]!) / 2 : sorted[mid]!;
}

export function formatGap(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  if (total < 60) return `${total}s`;
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
}

export type TipPace = {
  gapSeconds: number;
  typicalSeconds: number;
  tone: 'quick' | 'quiet';
  label: string;
  title: string;
};

/** Compare the newest interval with the median of the blocks behind it. */
export function tipFindPace(blocks: TimedBlock[]): TipPace | null {
  if (blocks.length < 4) return null;
  const latestGap = gapSeconds(blocks[0]?.time, blocks[1]?.time);
  if (latestGap == null) return null;

  const earlier: number[] = [];
  for (let index = 1; index < blocks.length - 1; index += 1) {
    const gap = gapSeconds(blocks[index]?.time, blocks[index + 1]?.time);
    if (gap != null) earlier.push(gap);
  }
  const typical = median(earlier);
  if (typical == null || typical <= 0) return null;

  const ratio = latestGap / typical;
  const sincePrevious = `${formatGap(latestGap)} since the previous block`;
  const usual = `Recent blocks were about ${formatGap(typical)} apart`;
  if (ratio < 0.65) {
    return {
      gapSeconds: latestGap,
      typicalSeconds: typical,
      tone: 'quick',
      label: 'Faster than usual',
      title: `${sincePrevious}. ${usual}.`,
    };
  }
  if (ratio > 1.75) {
    return {
      gapSeconds: latestGap,
      typicalSeconds: typical,
      tone: 'quiet',
      label: 'Slower than usual',
      title: `${sincePrevious}. ${usual}.`,
    };
  }
  return null;
}

export type DifficultyShift = {
  tone: 'harder' | 'easier';
  label: string;
};

export function difficultyShift(
  latest: string | number | null | undefined,
  previous: string | number | null | undefined
): DifficultyShift | null {
  const next = typeof latest === 'number' ? latest : Number(latest);
  const prev = typeof previous === 'number' ? previous : Number(previous);
  if (!Number.isFinite(next) || !Number.isFinite(prev) || prev === 0) return null;

  const pct = ((next - prev) / Math.abs(prev)) * 100;
  if (!Number.isFinite(pct) || Math.abs(pct) < 0.5) return null;

  const rounded =
    Math.abs(pct) >= 10 ? String(Math.round(Math.abs(pct))) : Math.abs(pct).toFixed(1);
  if (pct > 0) return { tone: 'harder', label: `Difficulty up ${rounded}%` };
  return { tone: 'easier', label: `Difficulty down ${rounded}%` };
}

export type TipDecor = {
  pace: TipPace | null;
  streak: number;
  difficulty: DifficultyShift | null;
};

export function tipDecor(
  blocks: Array<TimedBlock & FinderBlock & Pick<IndexedBlock, 'difficulty'>>
): TipDecor {
  return {
    pace: tipFindPace(blocks),
    streak: consecutiveFinderStreak(blocks),
    difficulty: difficultyShift(blocks[0]?.difficulty, blocks[1]?.difficulty),
  };
}
