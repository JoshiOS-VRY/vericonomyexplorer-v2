import { describe, expect, it } from '@jest/globals';
import { consecutiveFinderStreak, difficultyShift, tipFindPace } from '@/lib/blockSignals';

describe('block signals', () => {
  it('counts a finder streak from the newest block', () => {
    const blocks = [
      { extractedByAddress: 'A' },
      { extractedByAddress: 'A' },
      { extractedByAddress: 'A' },
      { extractedByAddress: 'B' },
    ];
    expect(consecutiveFinderStreak(blocks)).toBe(3);
    expect(consecutiveFinderStreak([{ extractedBy: 'Pool' }, { extractedByAddress: 'A' }])).toBe(1);
  });

  it('flags a find that is much faster or slower than the recent median', () => {
    const steady = [1000, 820, 640, 460, 280, 100];
    const quick = tipFindPace(steady.map((time, index) => ({ time: index === 0 ? 900 : time })));
    expect(quick?.tone).toBe('quick');

    const quiet = tipFindPace([2000, 820, 640, 460, 280, 100].map((time) => ({ time })));
    expect(quiet?.label).toBe('Slower than usual');
    expect(quick?.label).toBe('Faster than usual');
    expect(tipFindPace(steady.map((time) => ({ time })))).toBeNull();
  });

  it('ignores tiny difficulty moves', () => {
    expect(difficultyShift('100', '100.2')).toBeNull();
    expect(difficultyShift('110', '100')?.tone).toBe('harder');
    expect(difficultyShift('80', '100')?.label).toBe('Difficulty down 20%');
    expect(difficultyShift('110', '100')?.label).toBe('Difficulty up 10%');
  });
});
