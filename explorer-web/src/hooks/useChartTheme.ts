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
  accent: 'rgb(214, 178, 94)',
  fg: 'rgb(242, 236, 224)',
  fgMuted: 'rgb(186, 176, 160)',
  fgSubtle: 'rgb(138, 129, 117)',
  border: 'rgb(72, 68, 58)',
  bgPanel: 'rgb(28, 29, 25)',
  bgSubtle: 'rgb(20, 21, 18)',
  success: 'rgb(126, 176, 104)',
  warning: 'rgb(214, 154, 74)',
  danger: 'rgb(214, 92, 92)',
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
