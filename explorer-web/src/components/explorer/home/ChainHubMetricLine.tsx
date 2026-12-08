import type { ChainMarket, VrcNetworkStats, VrmNetworkStats } from '@/lib/api/types';
import { CHAIN_EXPLORERS, type ChainId } from '@/lib/chainDisplay';
import {
  formatAvgBlockTimeMin,
  formatBtcPrice,
  formatHashrateKhPerMin,
  formatHubSupply,
  formatPercent,
  formatUsdCompact,
  formatUsdPrice,
} from '@/lib/formatMarket';
import { formatDifficulty } from '@/lib/utils';

type Metric = { label: string; value: string };

function metric(
  label: string,
  value: number | null | undefined,
  format: (value: number) => string
): Metric | null {
  if (value == null || !Number.isFinite(value)) return null;
  const text = format(value).trim();
  if (!text || text === '—' || text === 'N/A') return null;
  return { label, value: text };
}

export function chainHubMetrics(
  chainId: ChainId,
  market: ChainMarket,
  network: VrmNetworkStats | VrcNetworkStats
): Metric[] {
  const ticker = CHAIN_EXPLORERS[chainId].ticker;
  const prices = [
    metric('BTC Price', market.btc, formatBtcPrice),
    metric('USD Price', market.usd, formatUsdPrice),
    metric('Market Cap', market.marketCap, formatUsdCompact),
  ];

  if (chainId === 'vrm') {
    const vrm = network as VrmNetworkStats;
    return [
      ...prices,
      metric('Hashrate', vrm.hashrateKhPerMin, formatHashrateKhPerMin),
      metric('Difficulty', vrm.difficulty, (value) => formatDifficulty(String(value))),
      metric('Supply', vrm.supply, (value) => formatHubSupply(value, ticker)),
      metric('Avg block time', vrm.avgBlockTimeMin, formatAvgBlockTimeMin),
    ].filter((item): item is Metric => item != null);
  }

  const vrc = network as VrcNetworkStats;
  return [
    ...prices,
    metric('Interest rate', vrc.interestRatePercent, (value) => formatPercent(value)),
    metric('Supply', vrc.supply, (value) => formatHubSupply(value, ticker)),
    metric('Staked', vrc.percentStaked, (value) => formatPercent(value)),
    metric('Difficulty', vrc.difficulty, (value) => formatDifficulty(String(value))),
  ].filter((item): item is Metric => item != null);
}

export function ChainHubMetricLine({
  chainId,
  market,
  network,
}: {
  chainId: ChainId;
  market: ChainMarket;
  network: VrmNetworkStats | VrcNetworkStats;
}) {
  const items = chainHubMetrics(chainId, market, network);
  if (items.length === 0) return null;

  return (
    <ul className="chain-hub-metrics">
      {items.map((item) => (
        <li key={item.label}>
          <span className="chain-hub-metrics__label">{item.label}</span>{' '}
          <span className="chain-hub-metrics__value">{item.value}</span>
        </li>
      ))}
    </ul>
  );
}
