'use client';

import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { normalizeSvgColor } from '@/lib/resolveCssColor';

export interface ChartThemeColors {
  accent: string;
  fg: string;
  fgMuted: string;
  fgSubtle: string;
  border: string;
  bgPanel: string;
  bgSubtle: string;
  success: string;
  warning: string;
  danger: string;
}

const FALLBACK: ChartThemeColors = {
  accent: 'rgb(32, 112, 192)',
  fg: 'rgb(232, 239, 246)',
  fgMuted: 'rgb(160, 176, 192)',
  fgSubtle: 'rgb(122, 140, 158)',
  border: 'rgb(62, 80, 98)',
  bgPanel: 'rgb(22, 32, 42)',
  bgSubtle: 'rgb(16, 24, 32)',
  success: 'rgb(92, 168, 122)',
  warning: 'rgb(212, 164, 84)',
  danger: 'rgb(214, 96, 104)',
};

function readChartThemeColors(): ChartThemeColors {
  if (typeof window === 'undefined') {
    return FALLBACK;
  }

  const style = getComputedStyle(document.documentElement);
  const pick = (name: string, fallback: string) => {
    const raw = style.getPropertyValue(name).trim();
    return normalizeSvgColor(raw) || fallback;
  };

  return {
    accent: pick('--accent', FALLBACK.accent),
    fg: pick('--fg', FALLBACK.fg),
    fgMuted: pick('--fg-muted', FALLBACK.fgMuted),
    fgSubtle: pick('--fg-subtle', FALLBACK.fgSubtle),
    border: pick('--border', FALLBACK.border),
    bgPanel: pick('--bg-panel', FALLBACK.bgPanel),
    bgSubtle: pick('--bg-subtle', FALLBACK.bgSubtle),
    success: pick('--success', FALLBACK.success),
    warning: pick('--warning', FALLBACK.warning),
    danger: pick('--danger', FALLBACK.danger),
  };
}

export function useChartTheme(): ChartThemeColors {
  const { resolved } = useTheme();
  const [colors, setColors] = useState<ChartThemeColors>(() => readChartThemeColors());

  const refresh = useCallback(() => {
    setColors(readChartThemeColors());
  }, []);

  useLayoutEffect(() => {
    refresh();
  }, [resolved, refresh]);

  useEffect(() => {
    refresh();
  }, [resolved, refresh]);

  return colors;
}
