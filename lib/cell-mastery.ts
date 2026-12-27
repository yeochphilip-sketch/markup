/**
 * MARKUP — Cell Mastery Persistence Helpers
 *
 * Bridges between the in-memory CellState (lib/mastery-engine.ts) and
 * the Supabase `user_cell_mastery` table.
 */

import { CellState } from './mastery-engine';

export interface DbCellRow {
  id?: string;
  user_id: string;
  subject: 'ss' | 'history';
  chapter_id: string;
  skill_id: string;
  mastery_score: number;
  level_unlocked: number;
  streak: number;
  recent_misses: number;
  ease_factor: number;
  interval_days: number;
  last_reviewed_at: string | null;
  due_at: string | null;
  error_tags: Record<string, { count_7d: number; last_seen_at: string; clean_since_tag: number }>;
}

/** Convert a DB row to an in-memory CellState. */
export function dbRowToCellState(row: DbCellRow): CellState {
  const errorTags = new Map<string, { count_7d: number; last_seen_at: Date; clean_since_tag: number }>();
  if (row.error_tags && typeof row.error_tags === 'object') {
    for (const [tag, info] of Object.entries(row.error_tags)) {
      const i = info as { count_7d: number; last_seen_at: string; clean_since_tag: number };
      errorTags.set(tag, {
        count_7d: i.count_7d ?? 0,
        last_seen_at: i.last_seen_at ? new Date(i.last_seen_at) : new Date(0),
        clean_since_tag: i.clean_since_tag ?? 0,
      });
    }
  }
  return {
    mastery_score: row.mastery_score ?? 0,
    level_unlocked: row.level_unlocked ?? 1,
    streak: row.streak ?? 0,
    recent_misses: row.recent_misses ?? 0,
    ease_factor: row.ease_factor ?? 2.3,
    interval_days: row.interval_days ?? 0,
    last_reviewed_at: row.last_reviewed_at ? new Date(row.last_reviewed_at) : new Date(0),
    due_at: row.due_at ? new Date(row.due_at) : new Date(0),
    error_tags: errorTags,
  };
}

/** Convert an in-memory CellState to a DB row payload (excluding id/user_id/subject/chapter_id/skill_id). */
export function cellStateToDbPayload(cell: CellState): Partial<DbCellRow> {
  const errorTags: Record<string, { count_7d: number; last_seen_at: string; clean_since_tag: number }> = {};
  for (const [tag, info] of cell.error_tags) {
    errorTags[tag] = {
      count_7d: info.count_7d,
      last_seen_at: info.last_seen_at.toISOString(),
      clean_since_tag: info.clean_since_tag,
    };
  }
  return {
    mastery_score: cell.mastery_score,
    level_unlocked: cell.level_unlocked,
    streak: cell.streak,
    recent_misses: cell.recent_misses,
    ease_factor: cell.ease_factor,
    interval_days: cell.interval_days,
    last_reviewed_at: cell.last_reviewed_at.toISOString(),
    due_at: cell.due_at.toISOString(),
    error_tags: errorTags,
  };
}

/** Map app subject names to DB subject enum. */
export function normalizeSubject(subject: string): 'ss' | 'history' {
  const lower = subject.toLowerCase();
  if (lower.includes('history')) return 'history';
  return 'ss';
}

/** Build a cell key for Map lookups. */
export function cellKey(subject: string, chapterId: string, skillId: string): string {
  return `${subject}:${chapterId}:${skillId}`;
}

/** Load all cells for a user from Supabase. Returns a Map keyed by cellKey. */
export async function loadUserCells(
  supabase: any, // eslint-disable-line @typescript-eslint/no-explicit-any
  userId: string,
): Promise<Map<string, CellState>> {
  const cells = new Map<string, CellState>();
  try {
    const { data, error } = await supabase
      .from('user_cell_mastery')
      .select('*')
      .eq('user_id', userId);
    if (error) {
      console.warn('[cell-mastery] load failed:', error.message);
      return cells;
    }
    if (data) {
      for (const row of data) {
        const key = cellKey(row.subject, row.chapter_id, row.skill_id);
        cells.set(key, dbRowToCellState(row as DbCellRow));
      }
    }
  } catch (e) {
    console.warn('[cell-mastery] load exception:', e);
  }
  return cells;
}

/** Upsert a single cell state to Supabase. */
export async function saveUserCell(
  supabase: any, // eslint-disable-line @typescript-eslint/no-explicit-any
  userId: string,
  subject: 'ss' | 'history',
  chapterId: string,
  skillId: string,
  cell: CellState,
): Promise<void> {
  try {
    const payload = {
      user_id: userId,
      subject,
      chapter_id: chapterId,
      skill_id: skillId,
      ...cellStateToDbPayload(cell),
      updated_at: new Date().toISOString(),
    };
    await supabase.from('user_cell_mastery').upsert(payload, {
      onConflict: 'user_id,subject,chapter_id,skill_id',
    });
  } catch (e) {
    console.warn('[cell-mastery] save exception:', e);
  }
}

/** Classify a grading outcome as clean_pass / assisted_pass / incorrect. */
export function classifyOutcome(
  scoreLevel: string,
  errorType: string | null,
  retryUsed: boolean,
  hintUsed: boolean,
): 'clean_pass' | 'assisted_pass' | 'incorrect' {
  const levelNum = parseInt(scoreLevel.replace('L', ''), 10) || 0;
  // L0 = invalid/incorrect
  if (levelNum === 0) return 'incorrect';
  // If retry or hint was used, it's assisted
  if (retryUsed || hintUsed) return 'assisted_pass';
  // L1 with errors = incorrect-ish, but still a pass attempt
  if (levelNum >= 2) return 'clean_pass';
  // L1 with no error = assisted pass (partial)
  if (errorType) return 'assisted_pass';
  return 'clean_pass';
}

/** Detect error tags from grading feedback text. */
export function detectErrorTags(feedback: string, scoreLevel: string): string[] {
  const tags: string[] = [];
  const lower = feedback.toLowerCase();

  // Map feedback patterns to error tags
  const patterns: [RegExp, string][] = [
    [/quote.*no.*inference|no.*inference.*quote/i, 'quote_no_inference'],
    [/unsupported.*inference|inference.*not.*supported/i, 'unsupported_inference'],
    [/overreach|assumption.*beyond/i, 'overreach_assumption'],
    [/no.*shared.*criterion|missing.*criterion/i, 'no_shared_criterion'],
    [/surface.*comparison|shallow.*comparison/i, 'surface_comparison'],
    [/purpose.*no.*action|no.*action.*purpose/i, 'purpose_no_action'],
    [/purpose.*no.*context|no.*context.*purpose/i, 'purpose_no_context'],
    [/generic.*bias|vague.*bias/i, 'generic_bias'],
    [/missing.*cross.*ref|no.*cross.*reference/i, 'missing_cross_ref'],
    [/one.*sided.*assertion|single.*sided/i, 'one_sided_assertion'],
    [/weak.*judgement|poor.*judgement/i, 'weak_judgement'],
    [/vague.*example|unclear.*example/i, 'vague_example'],
    [/missing.*tradeoff|no.*tradeoff/i, 'missing_tradeoff'],
    [/wrong.*ss.*concept|incorrect.*concept/i, 'wrong_ss_concept'],
    [/missing.*ck|no.*contextual.*knowledge/i, 'missing_ck'],
    [/anachronism/i, 'anachronism_error'],
    [/narrative.*no.*explain|description.*no.*explanation/i, 'narrative_no_explain'],
    [/factor.*imbalance|unbalanced.*factor/i, 'factor_imbalance'],
  ];

  for (const [regex, tag] of patterns) {
    if (regex.test(lower)) {
      tags.push(tag);
    }
  }

  // If score is low (L0-L1), add generic tags based on level
  const levelNum = parseInt(scoreLevel.replace('L', ''), 10) || 0;
  if (levelNum <= 1 && tags.length === 0) {
    // Default tag for low scores
    if (lower.includes('inference')) tags.push('unsupported_inference');
  }

  return [...new Set(tags)];
}

/** Update error tags on a cell based on detected tags and outcome. */
export function applyErrorTags(
  cell: CellState,
  detectedTags: string[],
  outcome: 'clean_pass' | 'assisted_pass' | 'incorrect',
  now: Date = new Date(),
): CellState {
  const state = { ...cell, error_tags: new Map(cell.error_tags) };
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  // Decay existing tags
  for (const [_tag, info] of state.error_tags) {
    const age = now.getTime() - info.last_seen_at.getTime();
    if (age > sevenDaysMs) {
      info.count_7d = Math.max(0, info.count_7d - 1);
    }
  }

  // Remove tags with count_7d === 0
  for (const [tag, info] of state.error_tags) {
    if (info.count_7d === 0) {
      state.error_tags.delete(tag);
    }
  }

  if (outcome === 'clean_pass' && detectedTags.length === 0) {
    // Clean pass without tags: increment clean_since_tag and halve count_7d every 2 clean passes
    for (const [tag, info] of state.error_tags) {
      info.clean_since_tag += 1;
      if (info.clean_since_tag % 2 === 0) {
        info.count_7d = Math.floor(info.count_7d / 2);
      }
      if (info.count_7d === 0) {
        state.error_tags.delete(tag);
      }
    }
  } else {
    // Tagged: increment count_7d, reset clean_since_tag
    for (const tag of detectedTags) {
      const existing = state.error_tags.get(tag);
      if (existing) {
        existing.count_7d += 1;
        existing.last_seen_at = now;
        existing.clean_since_tag = 0;
      } else {
        state.error_tags.set(tag, {
          count_7d: 1,
          last_seen_at: now,
          clean_since_tag: 0,
        });
      }
    }
  }

  return state;
}
