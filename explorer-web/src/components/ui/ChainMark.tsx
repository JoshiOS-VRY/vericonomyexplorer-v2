import Image from 'next/image';
import { CHAIN_EXPLORERS, type ChainId } from '@/lib/chainDisplay';
import { cn } from '@/lib/utils';

const sizes = {
  sm: { box: 'h-9 w-9', image: 22 },
  md: { box: 'h-11 w-11', image: 28 },
  lg: { box: 'h-14 w-14', image: 36 },
} as const;

export function ChainMark({
  chainId,
  size = 'md',
  className,
}: {
  chainId: ChainId;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const config = CHAIN_EXPLORERS[chainId];
  const dim = sizes[size];

  return (
    <span className={cn('chain-mark shrink-0', `chain-mark--${chainId}`, dim.box, className)}>
      <Image
        src={config.logo}
        alt=""
        width={dim.image}
        height={dim.image}
        className="object-contain"
      />
    </span>
  );
}
