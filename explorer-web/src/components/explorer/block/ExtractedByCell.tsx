'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChainAddressLink } from '@/components/explorer/address/ChainAddressLink';
import { MinerRankMark, StreakMark } from '@/components/explorer/block/BlockDecor';
import { standingForBlock, useVrmMinerRanks } from '@/hooks/useVrmMinerRanks';
import type { IndexedBlock } from '@/lib/api/types';
import { type ChainId } from '@/lib/chainDisplay';
import {
  VERIUM_POOL_PAYOUT_ADDRESS,
  isVeriumPoolExtracted,
  veriumPoolPillClassName,
} from '@/lib/veriumPoolExtracted';

export function ExtractedByCell({
  block,
  chainId,
  className,
  streak = 0,
}: {
  block: Pick<IndexedBlock, 'extractedBy' | 'extractedByAddress' | 'extractedByLink'>;
  chainId: ChainId;
  className?: string;
  streak?: number;
}) {
  const ranks = useVrmMinerRanks(chainId === 'vrm');
  const standing = chainId === 'vrm' ? standingForBlock(ranks, block) : null;
  const showVeriumPoolPill = chainId === 'vrm' && isVeriumPoolExtracted(block);
  const addressLinkClassName = showVeriumPoolPill
    ? veriumPoolPillClassName()
    : (className ?? 'text-sm font-medium text-accent hover:underline');

  const marks = (
    <>
      {standing ? <MinerRankMark rank={standing.rank} blockCount={standing.blockCount} /> : null}
      <StreakMark count={streak} />
    </>
  );
  const decorated = Boolean(standing) || streak >= 2;

  if (block.extractedBy && block.extractedByLink) {
    return (
      <FinderLine decorated={decorated} marks={marks}>
        <Link
          href={block.extractedByLink}
          title={block.extractedBy}
          className={
            showVeriumPoolPill
              ? veriumPoolPillClassName()
              : (className ?? 'text-sm font-medium text-accent hover:underline')
          }
          target="_blank"
          rel="noreferrer"
        >
          {block.extractedBy}
        </Link>
      </FinderLine>
    );
  }

  if (block.extractedBy) {
    if (showVeriumPoolPill) {
      return (
        <FinderLine decorated={decorated} marks={marks}>
          <ChainAddressLink
            chainId={chainId}
            address={VERIUM_POOL_PAYOUT_ADDRESS}
            maxLength={24}
            className={addressLinkClassName}
          />
        </FinderLine>
      );
    }

    return (
      <FinderLine decorated={decorated} marks={marks}>
        <span className={className ?? 'text-sm font-medium text-fg'} title={block.extractedBy}>
          {block.extractedBy}
        </span>
      </FinderLine>
    );
  }

  if (block.extractedByAddress) {
    return (
      <FinderLine decorated={decorated} marks={marks}>
        <ChainAddressLink
          chainId={chainId}
          address={block.extractedByAddress}
          maxLength={24}
          className={className}
        />
      </FinderLine>
    );
  }

  return <span className={className ?? 'text-sm text-fg-muted'}>Unknown</span>;
}

function FinderLine({
  decorated,
  marks,
  children,
}: {
  decorated: boolean;
  marks: ReactNode;
  children: ReactNode;
}) {
  if (!decorated) return children;
  return (
    <span className="finder-line">
      <span className="finder-line__name">{children}</span>
      {marks}
    </span>
  );
}
