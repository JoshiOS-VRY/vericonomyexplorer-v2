import { StatusDot, formatHeight } from '@/components/explorer/ExplorerUi';
import { ChainMark } from '@/components/ui/ChainMark';
import { Surface } from '@/components/ui/Surface';
import type { ChainHealth, IndexedBlock } from '@/lib/api/types';
import { CHAIN_EXPLORERS, isChainLive } from '@/lib/chainDisplay';
import { cn } from '@/lib/utils';

export function ChainExplorerHero({
  chainId,
  health,
  chainHeight,
  heightPulse,
  tipBlock,
}: {
  chainId: 'vrm' | 'vrc';
  health: ChainHealth;
  chainHeight: number | null;
  heightPulse: boolean;
  tipBlock: IndexedBlock | undefined;
}) {
  const config = CHAIN_EXPLORERS[chainId];
  const live = isChainLive(health, tipBlock?.height, chainHeight);
  return (
    <Surface chainId={chainId} className="overflow-hidden">
      <div className="flex flex-col gap-6 px-5 py-6 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-4">
          <ChainMark chainId={chainId} size="lg" />
          <div>
            <p className="desk-kicker">{config.consensus}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <h1 className="text-3xl text-fg sm:text-4xl">{config.name}</h1>
              <span
                className="rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wide"
                style={{
                  background: `var(--chain-${chainId}-soft)`,
                  color: `var(--chain-${chainId})`,
                }}
              >
                {config.ticker}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span
                className={cn(
                  'inline-flex items-center gap-2 text-xs font-semibold',
                  live ? 'text-fg' : 'text-fg-muted'
                )}
              >
                <StatusDot tone={live ? 'success' : 'neutral'} pulse={live} />
                {live ? 'Live' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
        {chainHeight != null ? (
          <div className="text-left lg:text-right">
            <div className="desk-kicker">Height</div>
            <div
              className={cn(
                'chain-hub-section__height-value text-fg',
                heightPulse && 'live-height-pulse'
              )}
            >
              {formatHeight(chainHeight)}
            </div>
            {tipBlock ? (
              <p className="mt-1 text-xs text-fg-subtle">
                Latest block {formatHeight(tipBlock.height)}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </Surface>
  );
}

/** @deprecated Use ChainExplorerHero with chainId="vrm" */
export function VrmChainHero({
  health,
  chainHeight,
  heightPulse,
  tipBlock,
}: {
  health: ChainHealth;
  chainHeight: number | null;
  heightPulse: boolean;
  tipBlock: IndexedBlock | undefined;
}) {
  return (
    <ChainExplorerHero
      chainId="vrm"
      health={health}
      chainHeight={chainHeight}
      heightPulse={heightPulse}
      tipBlock={tipBlock}
    />
  );
}
