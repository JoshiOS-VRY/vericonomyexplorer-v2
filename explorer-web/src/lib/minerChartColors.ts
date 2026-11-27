import { VERIUM_POOL_PAYOUT_ADDRESS } from '@/lib/veriumPoolExtracted';

/** Distinct, theme-friendly palette for miner share / distribution charts. */
export const MINER_CHART_PALETTE = [
  '#d6b25e',
  '#3ecfb2',
  '#c47a4a',
  '#8f9a78',
  '#e7d7b1',
  '#6e8b74',
  '#a68456',
  '#4f6f68',
  '#b7a48a',
  '#7d6b4f',
] as const;

export const MINER_CHART_OTHERS_COLOR = '#8a8175';

export function getMinerSeriesColor(seriesId: string, index: number): string {
  if (seriesId === '__others__') {
    return MINER_CHART_OTHERS_COLOR;
  }

  if (seriesId === VERIUM_POOL_PAYOUT_ADDRESS || seriesId === 'Verium Pool') {
    return MINER_CHART_PALETTE[0];
  }

  return MINER_CHART_PALETTE[index % MINER_CHART_PALETTE.length] ?? MINER_CHART_OTHERS_COLOR;
}
