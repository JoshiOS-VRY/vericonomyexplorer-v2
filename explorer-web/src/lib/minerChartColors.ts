import { VERIUM_POOL_PAYOUT_ADDRESS } from '@/lib/veriumPoolExtracted';

/** Distinct, theme-friendly palette for miner share / distribution charts. */
export const MINER_CHART_PALETTE = [
  '#8eb4d0',
  '#2070c0',
  '#4090d0',
  '#405060',
  '#70b0f0',
  '#2a4a68',
  '#5a7c96',
  '#9ec4e0',
  '#1a3a58',
  '#6088a8',
] as const;

export const MINER_CHART_OTHERS_COLOR = '#7a8c9c';

export function getMinerSeriesColor(seriesId: string, index: number): string {
  if (seriesId === '__others__') {
    return MINER_CHART_OTHERS_COLOR;
  }

  if (seriesId === VERIUM_POOL_PAYOUT_ADDRESS || seriesId === 'Verium Pool') {
    return MINER_CHART_PALETTE[0];
  }

  return MINER_CHART_PALETTE[index % MINER_CHART_PALETTE.length] ?? MINER_CHART_OTHERS_COLOR;
}
