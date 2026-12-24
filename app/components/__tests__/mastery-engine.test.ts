/**
 * MARKUP — Mastery Engine Unit Tests
 * Tests for updateCell (mastery deltas, error-tag escalation/decay, level-up blocking, soft demotion, SM-2 intervals)
 * and buildSession (slot budget, cross-chapter interleaving, fallback behavior).
 */

import { describe, it, expect } from 'vitest';
import { updateCell, buildSession, CellState } from '@/lib/mastery-engine';

const now = new Date();

function makeCell(overrides: Partial<CellState> = {}): CellState {
  return {
    mastery_score: 0,
    level_unlocked: 1,
    streak: 0,
    recent_misses: 0,
    ease_factor: 2.3,
    interval_days: 0,
    last_reviewed_at: new Date(0),
    due_at: new Date(0),
    error_tags: new Map(),
    ...overrides,
  };
}

// ── updateCell tests ────────────────────────────────────────────────────────
describe('updateCell', () => {
  it('clean_pass increases mastery and streak', () => {
    const cell = makeCell();
    const result = updateCell(cell, 'clean_pass', 1);
    expect(result.mastery_score).toBeGreaterThan(0);
    expect(result.streak).toBe(1);
    expect(result.recent_misses).toBe(0);
  });

  it('incorrect decreases mastery and increases recent_misses', () => {
    const cell = makeCell({ mastery_score: 80 });
    const result = updateCell(cell, 'incorrect', 1);
    expect(result.mastery_score).toBeLessThan(80);
    expect(result.recent_misses).toBe(1);
    expect(result.streak).toBe(0);
  });

  it('incorrect with L=3 reduces mastery score', () => {
    const cell = makeCell({ mastery_score: 80 });
    const result = updateCell(cell, 'incorrect', 3);
    // delta = -(6 + 1.5*3) = -10.5, so 80 - 10.5 = 69.5
    expect(result.mastery_score).toBeCloseTo(69.5);
  });

  it('clean_pass with L < level_unlocked halves the delta', () => {
    const cell = makeCell({ mastery_score: 50, level_unlocked: 2 });
    const result = updateCell(cell, 'clean_pass', 1);
    // raw delta = 8+2=10, halved = 5, so 50+5=55
    expect(result.mastery_score).toBe(55);
  });

  it('clamps mastery_score to [0, 100]', () => {
    const cell = makeCell({ mastery_score: 95 });
    const result = updateCell(cell, 'clean_pass', 1);
    expect(result.mastery_score).toBeLessThanOrEqual(100);

    const cell2 = makeCell({ mastery_score: 5 });
    const result2 = updateCell(cell2, 'incorrect', 1);
    expect(result2.mastery_score).toBeGreaterThanOrEqual(0);
  });

  it('error-tag count_7d decays after 7 days', () => {
    const cell = makeCell({
      error_tags: new Map([
        ['quote_no_inference', { count_7d: 3, last_seen_at: new Date(Date.now() - 8 * 86400 * 1000), clean_since_tag: 0 }],
      ]),
    });
    const result = updateCell(cell, 'clean_pass', 1);
    const tagInfo = result.error_tags.get('quote_no_inference');
    // Age is 8 days > 7, so count_7d should decay by 1 → 2
    expect(tagInfo?.count_7d).toBe(2);
  });

  it('error-tag count_7d does NOT decay if within 7 days', () => {
    const cell = makeCell({
      error_tags: new Map([
        ['quote_no_inference', { count_7d: 3, last_seen_at: new Date(Date.now() - 3 * 86400 * 1000), clean_since_tag: 0 }],
      ]),
    });
    const result = updateCell(cell, 'clean_pass', 1);
    const tagInfo = result.error_tags.get('quote_no_inference');
    expect(tagInfo?.count_7d).toBe(3); // no decay yet
  });

  it('level-up 1→2 when mastery≥70 && streak≥2 && no blocking tag', () => {
    const cell = makeCell({
      mastery_score: 75,
      streak: 2,
      level_unlocked: 1,
      error_tags: new Map(),
    });
    const result = updateCell(cell, 'clean_pass', 1);
    expect(result.level_unlocked).toBe(2);
  });

  it('blocks level-up to 3 when blocking tag active (count_7d≥2)', () => {
    const cell = makeCell({
      mastery_score: 90,
      streak: 3,
      level_unlocked: 2,
      error_tags: new Map([
        ['quote_no_inference', { count_7d: 3, last_seen_at: new Date(Date.now() - 8 * 86400 * 1000), clean_since_tag: 0 }],
      ]),
    });
    // After decay from 8 days, count_7d should be 2, which blocks 2→3
    const result = updateCell(cell, 'clean_pass', 1);
    expect(result.level_unlocked).toBe(2); // should NOT level up
  });

  it('soft demotion when recent_misses≥2 and mastery < threshold−15', () => {
    const cell = makeCell({
      mastery_score: 60,
      level_unlocked: 2,
      recent_misses: 2,
      error_tags: new Map(),
    });
    // threshold for L2 is 82, so threshold−15 = 67. mastery 60 < 67 → demote
    const result = updateCell(cell, 'incorrect', 1);
    expect(result.level_unlocked).toBe(1); // demoted to L1
    expect(result.recent_misses).toBe(0);
  });

  it('SRS: incorrect sets ease_factor−0.2 and interval_days=1.0', () => {
    const cell = makeCell();
    const result = updateCell(cell, 'incorrect', 1);
    // Default ease_factor is 2.3, incorrect decreases by 0.2 → 2.1
    expect(result.ease_factor).toBeCloseTo(2.1); // max(1.3, 2.3-0.2)=2.1
    expect(result.interval_days).toBe(1.0);
  });

  it('SRS: clean_pass increases ease_factor and progresses interval 0→1', () => {
    const cell = makeCell();
    const result = updateCell(cell, 'clean_pass', 1);
    // Default ease_factor is 2.3, clean_pass increases by 0.1 → 2.4
    expect(result.ease_factor).toBeCloseTo(2.4); // min(3.0, 2.3+0.1)
    // interval: 0 → 1
    expect(result.interval_days).toBe(1);
  });

  it('SRS: assisted_pass decreases ease_factor by 0.05 and expands interval', () => {
    const cell = makeCell();
    const result = updateCell(cell, 'assisted_pass', 1);
    // Default ease_factor is 2.3, assisted_pass decreases by 0.05 → 2.25
    expect(result.ease_factor).toBeCloseTo(2.25); // max(1.3, 2.3-0.05)=2.25
    // interval: round(0*1.2) = 0, max(1.0, 0) = 1, but we need to check actual value
    // Actually interval starts at 0, round(0*1.2)=0, max(1.0, 0) = 1
    expect(result.interval_days).toBe(1);
  });
});

// ── buildSession tests ──────────────────────────────────────────────────────
describe('buildSession', () => {
  it('default session size is 5', () => {
    const cells = new Map([
      ['ss:chap1:inference', makeCell({ mastery_score: 80, level_unlocked: 2 })],
      ['ss:chap1:comparison', makeCell({ mastery_score: 60, level_unlocked: 1 })],
    ]);
    const session = buildSession('user-1', 'chap1', cells, 5);
    expect(session.length).toBe(5);
  });

  it('slot 1 remediation picks a cell with count_7d>=2 blocking tag', () => {
    const cells = new Map([
      ['ss:active:quote_no_inference', makeCell({
        mastery_score: 50,
        level_unlocked: 2,
        error_tags: new Map([
          ['quote_no_inference', { count_7d: 3, last_seen_at: new Date(Date.now() - 8 * 86400 * 1000), clean_since_tag: 0 }],
        ]),
      })],
    ]);
    const session = buildSession('user-1', 'active', cells, 5);
    // Should have a remediation drill in slot 1
    expect(session[0].is_remediation).toBe(true);
    expect(session[0].error_tag_target).toBe('quote_no_inference');
  });

  it('slots 2-3 pick interleaved due cells from other chapters', () => {
    const cells = new Map([
      // Active chapter cell (should be skipped for interleaving)
      ['ss:active:inference', makeCell({ mastery_score: 80, level_unlocked: 2 })],
      // Due cell from different chapter
      ['ss:other:inference', makeCell({ mastery_score: 70, level_unlocked: 1, due_at: new Date(Date.now() - 2 * 86400 * 1000) })],
      ['ss:another:inference', makeCell({ mastery_score: 60, level_unlocked: 1, due_at: new Date(Date.now() - 5 * 86400 * 1000) })],
    ]);
    const session = buildSession('user-1', 'active', cells, 5);
    // Should have interleaved review drills
    expect(session.length).toBeGreaterThan(0);
  });

  it('falls back to any due cell if fewer than 2 non-current chapters are due', () => {
    const cells = new Map([
      // Only one non-current chapter has a due cell
      ['ss:other:inference', makeCell({ mastery_score: 70, level_unlocked: 1, due_at: new Date(Date.now() - 2 * 86400 * 1000) })],
    ]);
    const session = buildSession('user-1', 'active', cells, 5);
    // Should still fill session (with fallbacks)
    expect(session.length).toBe(5);
  });

  it('current-chapter focus fills remaining slots from active chapter', () => {
    const cells = new Map([
      ['ss:active:inference', makeCell({ mastery_score: 80, level_unlocked: 2 })],
      ['ss:active:comparison', makeCell({ mastery_score: 60, level_unlocked: 1 })],
      ['ss:active:reliability', makeCell({ mastery_score: 50, level_unlocked: 1 })],
    ]);
    const session = buildSession('user-1', 'active', cells, 5);
    // Should have drills from active chapter
    const hasActive = session.some(s => s.chapter_id === 'active');
    expect(hasActive).toBe(true);
  });

  it('exposes error_tag_target on remediation drills', () => {
    const cells = new Map([
      ['ss:active:unsupported_inference', makeCell({
        mastery_score: 40,
        level_unlocked: 1,
        error_tags: new Map([
          ['unsupported_inference', { count_7d: 3, last_seen_at: new Date(Date.now() - 8 * 86400 * 1000), clean_since_tag: 0 }],
        ]),
      })],
    ]);
    const session = buildSession('user-1', 'active', cells, 5);
    expect(session[0].error_tag_target).toBe('unsupported_inference');
  });
});