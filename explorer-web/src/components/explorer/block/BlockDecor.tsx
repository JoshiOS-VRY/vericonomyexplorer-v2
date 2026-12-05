'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { DifficultyShift, TipPace } from '@/lib/blockSignals';
import type { MinerStanding } from '@/hooks/useVrmMinerRanks';
import { cn, formatNumber } from '@/lib/utils';

export function TipPill() {
  return <span className="tip-pill">Tip</span>;
}

export function MinerRankMark({ rank, blockCount }: MinerStanding) {
  const label = rank === 1 ? 'Top' : rank <= 10 ? `No. ${rank}` : `#${rank}`;
  const blocks = blockCount > 0 ? `, ${formatNumber(blockCount)} blocks` : '';
  const title = rank === 1 ? `Top miner this month${blocks}` : `Rank ${rank} this month${blocks}`;

  return (
    <span className={cn('miner-rank', rank === 1 && 'miner-rank--top')} title={title}>
      {label}
    </span>
  );
}

export function StreakMark({ count }: { count: number }) {
  if (count < 2) return null;
  return (
    <span className="finder-streak" title={`${count} blocks in a row by this finder`}>
      {count} straight
    </span>
  );
}

export function PaceNote({ pace }: { pace: TipPace }) {
  return (
    <span
      className={cn('tip-note', pace.tone === 'quick' ? 'tip-note--quick' : 'tip-note--quiet')}
      title={pace.title}
    >
      {pace.label}
    </span>
  );
}

export function DifficultyNote({ shift }: { shift: DifficultyShift }) {
  return (
    <span
      className={cn('tip-note', shift.tone === 'harder' ? 'tip-note--harder' : 'tip-note--easier')}
      title="Compared with the previous block"
    >
      {shift.label}
    </span>
  );
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = value;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function CopyHashButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className={cn('copy-hash', copied && 'copy-hash--done')}
      aria-label={copied ? 'Block hash copied' : 'Copy block hash'}
      title={copied ? 'Copied' : value}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void copyText(value).then((ok) => {
          if (!ok) return;
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1400);
        });
      }}
    >
      {copied ? (
        <Check className="h-3 w-3" aria-hidden />
      ) : (
        <Copy className="h-3 w-3" aria-hidden />
      )}
    </button>
  );
}
