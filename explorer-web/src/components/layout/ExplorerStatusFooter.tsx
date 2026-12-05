'use client';

import Link from 'next/link';
import { useChainLiveSnapshot } from '@/lib/chainLive/useChainLiveSnapshot';
import { CHAIN_EXPLORERS, type ChainId } from '@/lib/chainDisplay';
import type { ChainLiveSnapshot } from '@/lib/chainLive/store';
import { formatNumber } from '@/lib/utils';

function FooterChain({ chainId, snap }: { chainId: ChainId; snap: ChainLiveSnapshot }) {
  const config = CHAIN_EXPLORERS[chainId];
  const status = snap.summary.health.status;
  const ready = status !== 'unknown' && status !== 'Loading…';
  const trusted = snap.summary.health.trusted;
  const height = snap.chainHeight;

  return (
    <Link
      href={config.exploreHref ?? '/'}
      className="inline-flex items-baseline gap-2 text-fg-muted"
    >
      <span
        className="text-[10px] font-bold uppercase tracking-[0.14em]"
        style={{ color: `var(--chain-${chainId})` }}
      >
        {config.ticker}
      </span>
      <span className="font-display text-sm tabular-nums text-fg">
        {height == null ? '—' : formatNumber(height)}
      </span>
      <span>{ready ? (trusted ? 'Index trusted' : 'Index syncing') : '—'}</span>
    </Link>
  );
}

export function ExplorerStatusFooter() {
  const vrm = useChainLiveSnapshot('vrm');
  const vrc = useChainLiveSnapshot('vrc');

  return (
    <footer className="desk-footer">
      <div className="mx-auto flex max-w-[1720px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 text-xs sm:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <FooterChain chainId="vrm" snap={vrm} />
          <FooterChain chainId="vrc" snap={vrc} />
        </div>
        <div className="flex items-center gap-4 text-fg-subtle">
          <Link href="/status" className="hover:text-fg">
            Status
          </Link>
          <Link href="/api/docs" className="hover:text-fg">
            API
          </Link>
          <span>Vericonomy Explorer</span>
        </div>
      </div>
    </footer>
  );
}
