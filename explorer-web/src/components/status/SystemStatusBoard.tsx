'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CopyHashButton } from '@/components/explorer/block/BlockDecor';
import { StatusDot } from '@/components/explorer/ExplorerUi';
import { PageIntro } from '@/components/ui/PageIntro';
import { ChainMark } from '@/components/ui/ChainMark';
import { Surface } from '@/components/ui/Surface';
import {
  fetchApiHealthClient,
  fetchHomeNetwork,
  fetchIndexerHealthClient,
  fetchPeersClient,
} from '@/lib/api/client';
import type {
  ApiServiceHealth,
  ChainHealth,
  HomeNetworkPayload,
  IndexerHealth,
  PeersResult,
  VrcNetworkStats,
  VrmNetworkStats,
} from '@/lib/api/types';
import { CHAIN_EXPLORERS, type ChainId } from '@/lib/chainDisplay';
import {
  formatAvgBlockTimeMin,
  formatHashrateKhPerMin,
  formatHubSupply,
  formatPercent,
} from '@/lib/formatMarket';
import { cn, formatNumber } from '@/lib/utils';

const REFRESH_MS = 20_000;

const CHECK_LABELS: Record<string, string> = {
  hasBlocks: 'Blocks indexed',
  startsAtGenesis: 'Starts at genesis',
  noHeightGaps: 'No height gaps',
  noUnresolvedSpends: 'Spends resolved',
  hasRpcTip: 'Node tip reachable',
  nearTip: 'Near the chain tip',
  consistentTip: 'Index matches the node',
};

export type StatusSnapshot = {
  indexer: IndexerHealth | null;
  vrmPeers: PeersResult | null;
  vrcPeers: PeersResult | null;
  network: HomeNetworkPayload | null;
  api: ApiServiceHealth | null;
};

export function SystemStatusBoard({ initial }: { initial: StatusSnapshot }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [checkedAt, setCheckedAt] = useState(() => Date.now());
  const [refreshError, setRefreshError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      const [indexer, vrmPeers, vrcPeers, network, api] = await Promise.all([
        fetchIndexerHealthClient().catch(() => null),
        fetchPeersClient('vrm').catch(() => null),
        fetchPeersClient('vrc').catch(() => null),
        fetchHomeNetwork().catch(() => null),
        fetchApiHealthClient().catch(() => null),
      ]);
      if (cancelled) return;
      if (!indexer && !api) {
        setRefreshError(true);
        return;
      }
      setRefreshError(false);
      setSnapshot((current) => ({
        indexer: indexer ?? current.indexer,
        vrmPeers: vrmPeers ?? current.vrmPeers,
        vrcPeers: vrcPeers ?? current.vrcPeers,
        network: network ?? current.network,
        api: api ?? current.api,
      }));
      setCheckedAt(Date.now());
    }

    const timer = window.setInterval(() => {
      void refresh();
    }, REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const chains = snapshot.indexer?.chains ?? [];
  const verdict = describeVerdict(chains, snapshot.api);

  return (
    <div className="space-y-5">
      <PageIntro
        eyebrow="Explorer"
        title="System status"
        subtitle="Node height, index progress, peer connections, and whether balances can be trusted."
        action={
          <p className="text-xs text-fg-subtle">
            Checked {formatClock(checkedAt)}
            {refreshError ? ' · last refresh failed' : ' · refreshes every 20s'}
          </p>
        }
      />

      <Surface className="px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <StatusDot tone={verdict.tone} pulse={verdict.tone !== 'danger'} />
          <div>
            <h2 className="text-xl text-fg">{verdict.title}</h2>
            <p className="mt-1 max-w-3xl text-sm text-fg-muted">{verdict.detail}</p>
          </div>
        </div>
      </Surface>

      <div className="grid gap-4 xl:grid-cols-2">
        {chains.map((chain) => (
          <ChainStatusCard
            key={chain.id}
            chain={chain}
            peers={chain.id === 'vrc' ? snapshot.vrcPeers : snapshot.vrmPeers}
            network={
              chain.id === 'vrc' ? (snapshot.network?.vrc ?? null) : (snapshot.network?.vrm ?? null)
            }
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Surface className="px-5 py-4 sm:px-6">
          <p className="desk-kicker">API</p>
          <h3 className="mt-2 text-lg text-fg">
            {snapshot.api?.ok ? 'Fast API is answering' : 'Fast API did not answer'}
          </h3>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Stat label="Service" value={snapshot.api?.service ?? '—'} />
            <Stat label="Database" value={snapshot.api?.database ?? '—'} />
            <Stat
              label="Index sample"
              value={snapshot.indexer ? formatClock(snapshot.indexer.generatedAt) : 'Unavailable'}
            />
            <Stat
              label="Tip tolerance"
              value={
                snapshot.indexer ? `${formatNumber(snapshot.indexer.tipThreshold)} blocks` : '—'
              }
            />
          </dl>
          <p className="mt-4 text-xs text-fg-subtle">
            <Link href="/api/docs" className="text-accent hover:underline">
              API reference
            </Link>
          </p>
        </Surface>
        <Surface className="px-5 py-4 sm:px-6">
          <p className="desk-kicker">How to read this</p>
          <ul className="mt-3 space-y-2 text-sm text-fg-muted">
            <li>
              Trusted means balances, the richlist, and the leaderboard match a complete index.
            </li>
            <li>Blocks behind is the node tip minus the last indexed height.</li>
            <li>Unresolved spends keep a chain untrusted until those outputs are matched.</li>
          </ul>
        </Surface>
      </div>
    </div>
  );
}

function ChainStatusCard({
  chain,
  peers,
  network,
}: {
  chain: ChainHealth;
  peers: PeersResult | null;
  network: VrmNetworkStats | VrcNetworkStats | null;
}) {
  const chainId = chain.id === 'vrc' ? 'vrc' : 'vrm';
  const config = CHAIN_EXPLORERS[chainId];
  const behind = chain.heights.blocksBehind;
  const tone = !chain.trusted ? 'warning' : behind != null && behind > 0 ? 'warning' : 'success';

  return (
    <Surface chainId={chainId} className="px-5 py-5 sm:px-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <ChainMark chainId={chainId} />
          <div>
            <p className="desk-kicker">{config.consensus}</p>
            <h3 className="mt-1 text-2xl text-fg">{config.name}</h3>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-fg">
          <StatusDot tone={tone} pulse={tone === 'success'} />
          {chain.trusted ? 'Trusted' : 'Not trusted'}
        </span>
      </div>

      <p className="mt-4 text-sm text-fg-muted">{chain.explorerStatus?.message ?? chain.message}</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <HeightStat label="Node" value={chain.heights.bestRpcHeight} />
        <HeightStat label="Indexed" value={chain.heights.lastIndexedHeight} />
        <HeightStat label="Behind" value={behind} emphasize />
      </div>

      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {Object.entries(chain.checks).map(([key, passed]) => (
          <li key={key} className="flex items-center gap-2 text-sm">
            <StatusDot tone={passed ? 'success' : 'danger'} />
            <span className={passed ? 'text-fg' : 'text-fg-muted'}>
              {CHECK_LABELS[key] ?? humanizeCheck(key)}
            </span>
          </li>
        ))}
      </ul>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Stat label="Indexed blocks" value={formatNumber(chain.counts.indexedBlockCount)} />
        <Stat label="Gaps" value={formatNumber(chain.counts.gapCount)} />
        <Stat label="Open spends" value={formatNumber(chain.counts.unresolvedSpendCount)} />
        <Stat label="Addresses" value={formatNumber(chain.counts.addressCount)} />
      </dl>

      {network ? <NetworkLine chainId={chainId} network={network} /> : null}

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-4">
        <div className="min-w-0">
          <p className="desk-kicker">Last indexed hash</p>
          <p className="mt-1 flex items-center gap-1 font-mono text-xs text-fg-muted">
            <span className="truncate">{shortHash(chain.syncState?.lastIndexedHash)}</span>
            {chain.syncState?.lastIndexedHash ? (
              <CopyHashButton value={chain.syncState.lastIndexedHash} />
            ) : null}
          </p>
          <p className="mt-1 text-xs text-fg-subtle">
            {chain.syncState?.updatedAt ? `Updated ${formatClock(chain.syncState.updatedAt)}` : '—'}
          </p>
        </div>
        <div className="text-right text-sm">
          <p className="text-fg">
            {peers ? `${formatNumber(peers.total)} peers` : 'Peers unavailable'}
          </p>
          {peers ? (
            <p className="text-xs text-fg-subtle">
              {formatNumber(peers.inbound)} in · {formatNumber(peers.outbound)} out
            </p>
          ) : null}
          <Link href={`/${chainId}/peers`} className="text-xs text-accent hover:underline">
            Peer list
          </Link>
        </div>
      </div>
      {peers && peers.versions.length > 0 ? (
        <p className="mt-3 text-xs text-fg-subtle">
          {peers.versions
            .slice(0, 3)
            .map((version) => `${version.subversion || 'unknown'} · ${version.count}`)
            .join('   ')}
        </p>
      ) : null}
    </Surface>
  );
}

function NetworkLine({
  chainId,
  network,
}: {
  chainId: ChainId;
  network: VrmNetworkStats | VrcNetworkStats;
}) {
  if (chainId === 'vrm') {
    const vrm = network as VrmNetworkStats;
    return (
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        <Stat label="Hashrate" value={formatHashrateKhPerMin(vrm.hashrateKhPerMin)} />
        <Stat label="Block time" value={formatAvgBlockTimeMin(vrm.avgBlockTimeMin)} />
        <Stat label="Supply" value={formatHubSupply(vrm.supply, 'VRM')} />
      </dl>
    );
  }

  const vrc = network as VrcNetworkStats;
  return (
    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
      <Stat label="Staked" value={formatPercent(vrc.percentStaked)} />
      <Stat label="Interest" value={formatPercent(vrc.interestRatePercent)} />
      <Stat label="Supply" value={formatHubSupply(vrc.supply, 'VRC')} />
    </dl>
  );
}

function HeightStat({
  label,
  value,
  emphasize = false,
}: {
  label: string;
  value: number | null;
  emphasize?: boolean;
}) {
  return (
    <div>
      <p className="desk-kicker">{label}</p>
      <p
        className={cn(
          'mt-1 font-display text-2xl tabular-nums text-fg',
          emphasize && value != null && value > 0 && 'text-warning'
        )}
      >
        {value == null ? '—' : formatNumber(value)}
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-fg-subtle">{label}</dt>
      <dd className="mt-1 text-fg">{value}</dd>
    </div>
  );
}

function describeVerdict(
  chains: ChainHealth[],
  api: ApiServiceHealth | null
): {
  tone: 'success' | 'warning' | 'danger';
  title: string;
  detail: string;
} {
  if (chains.length === 0) {
    return {
      tone: 'danger',
      title: 'The index is not reporting',
      detail: api?.ok
        ? 'The API answered, but chain health did not.'
        : 'Neither the API health check nor the indexer status responded.',
    };
  }

  const notes = chains.flatMap((chain) => {
    const ticker = chain.ticker ?? chain.id.toUpperCase();
    const behind = chain.heights.blocksBehind ?? 0;
    const lines: string[] = [];
    if (!chain.trusted) lines.push(`${ticker}: ${chain.message}`);
    else if (behind > 0) {
      lines.push(
        `${ticker} is ${formatNumber(behind)} block${behind === 1 ? '' : 's'} behind the node.`
      );
    }
    return lines;
  });

  if (!api?.ok) {
    notes.push('The API health check did not succeed.');
  }

  if (notes.length === 0) {
    return {
      tone: 'success',
      title: 'Both chains are current and trusted',
      detail: 'The index matches each node tip, and there are no open spends or height gaps.',
    };
  }

  const anyUntrusted = chains.some((chain) => !chain.trusted);
  return {
    tone: 'warning',
    title: anyUntrusted ? 'One chain is not fully trusted' : 'The index is catching up',
    detail: notes.join(' '),
  };
}

function humanizeCheck(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase())
    .trim();
}

function shortHash(hash: string | null | undefined): string {
  if (!hash) return '—';
  if (hash.length <= 18) return hash;
  return `${hash.slice(0, 10)}…${hash.slice(-8)}`;
}

function formatClock(value: number): string {
  const ms = value < 1_000_000_000_000 ? value * 1000 : value;
  return new Date(ms).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });
}
