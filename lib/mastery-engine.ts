/**
 * MARKUP — Mastery, Error-Tagging, SRS & Interleaved Session Builder
 * 
 * Cell state is tracked per (user_id, subject, chapter_id, skill_id).
 * updateCell() handles attempt outcomes and SRS scheduling.
 * buildSession() returns an interleaved session of drills.
 */

// ── Cell state type ──────────────────────────────────────────────────────────
export interface CellState {
  mastery_score: number;   // 0.0 → 100.0, init 0.0
  level_unlocked: number;  // 1 → 4, init 1
  streak: number;          // consecutive clean passes at current level, init 0
  recent_misses: number;   // consecutive misses, init 0
  ease_factor: number;     // init 2.3, clamped 1.3 → 3.0
  interval_days: number;   // init 0.0
  last_reviewed_at: Date;  // timestamp
  due_at: Date;            // timestamp
  error_tags: Map<string, {
    count_7d: number;
    last_seen_at: Date;
    clean_since_tag: number;
  }>;
}

// ── Drill item metadata type ─────────────────────────────────────────────────
export interface DrillItem {
  id: string;
  subject: 'ss' | 'history';
  chapter_id: string;
  skill_id: string;
  level: number;          // 1 → 4
  source_id: string;      // linked source identifier
  source_snippet: string; // reusable source text snippet
  is_remediation: boolean;
  error_tag_target: string | null;
  fun_hook: string;       // short plain-English summary
  exam_keywords: string[]; // exact syllabus terms / dates
}

// ── Error‑tag names (from the spec) ──────────────────────────────────────────
export const ERROR_TAGS = [
  'quote_no_inference',
  'unsupported_inference',
  'overreach_assumption',
  'no_shared_criterion',
  'surface_comparison',
  'purpose_no_action',
  'purpose_no_context',
  'generic_bias',
  'missing_cross_ref',
  'one_sided_assertion',
  'weak_judgement',
  'vague_example',
  'missing_tradeoff',
  'wrong_ss_concept',
  'missing_ck',
  'anachronism_error',
  'narrative_no_explain',
  'factor_imbalance',
] as const;

export type ErrorTag = typeof ERROR_TAGS[number];

// ── Mastery engine API ───────────────────────────────────────────────────────
/**
 * Update a cell's state based on an attempt outcome.
 * 
 * Mastery delta (L = item_level):
 *   clean_pass:   +(8 + 2 * L); streak += 1; recent_misses = 0
 *   assisted_pass: +(3 + 1 * L); streak = 0;   recent_misses = 0
 *   incorrect:     -(6 + 1.5 * L); streak = 0; recent_misses += 1
 *   If L < level_unlocked on a positive delta, multiply delta by 0.5
 *   Clamp mastery_score to [0, 100]
 * 
 * Error‑tag decay: count_7d ← max(0, count_7d − 1) if older than 7 days
 * Level progression (blocking: any error tag with count_7d ≥ 2 blocks L3/L4):
 *   1 → 2: mastery ≥ 70 && streak ≥ 2
 *   2 → 3: mastery ≥ 82 && streak ≥ 3 && !has_blocking_tag
 *   3 → 4: mastery ≥ 92 && streak ≥ 3 && !has_blocking_tag
 *   On level‑up: streak = 0
 *   Soft demotion: if level_unlocked > 1 && recent_misses ≥ 2 && mastery_score < (threshold − 15),
 *     decrement level_unlocked by 1 and reset recent_misses = 0
 * 
 * SRS scheduling (SM‑2 inspired):
 *   incorrect:  ease_factor = max(1.3, ease_factor − 0.2), interval_days = 1.0
 *   assisted_pass: ease_factor = max(1.3, ease_factor − 0.05), interval_days = max(1.0, round(interval_days * 1.2))
 *   clean_pass:  ease_factor = min(3.0, ease_factor + 0.1)
 *                interval progression: 0 → 1, ≤1 → 3, else min(60, round(interval_days * ease_factor))
 *   Update last_reviewed_at = now and due_at = now + interval_days
 */
export function updateCell(
  cell: CellState,
  outcome: 'clean_pass' | 'assisted_pass' | 'incorrect',
  L: number = 1
): CellState {
  // Deep copy: preserve all fields, especially error_tags Map
  const state: CellState = {
    mastery_score: cell.mastery_score,
    level_unlocked: cell.level_unlocked,
    streak: cell.streak,
    recent_misses: cell.recent_misses,
    ease_factor: cell.ease_factor,
    interval_days: cell.interval_days,
    last_reviewed_at: cell.last_reviewed_at,
    due_at: cell.due_at,
    // Preserve error_tags by spreading entries into a new Map
    error_tags: cell.error_tags instanceof Map ? new Map(cell.error_tags) : new Map(),
  };

  // --- Initialise a brand‑new cell if nothing was passed --------------------
  // Only init if mastery_score is not already a number (i.e. brand‑new cell)
  if (state.mastery_score === undefined) {
    state.mastery_score = 0;
    state.level_unlocked = 1;
    state.streak = 0;
    state.recent_misses = 0;
    state.ease_factor = 2.3;
    state.interval_days = 0;
    state.last_reviewed_at = new Date(0);
    state.due_at = new Date(0);
    state.error_tags = new Map();
  }

  const now = new Date();
  const tagThreshold = 2; // count_7d >= 2 blocks level-up

  // ── 1. Apply mastery delta & streak logic -------------------------------
  const masteryDeltaMap = {
    clean_pass:   8 + 2 * L,
    assisted_pass: 3 + 1 * L,
    incorrect:    -(6 + 1.5 * L),
  };

  const rawDelta = masteryDeltaMap[outcome];
  let delta = rawDelta;

  // If L < level_unlocked on a positive delta, multiply by 0.5
  if (rawDelta > 0 && L < state.level_unlocked) {
    delta = delta * 0.5;
  }

  state.mastery_score = Math.max(0, Math.min(100, state.mastery_score + delta));

  // Streak handling
  if (outcome === 'clean_pass') {
    state.streak += 1;
    state.recent_misses = 0;
  } else {
    state.streak = 0;
    state.recent_misses += 1;
  }

  // ── 2. Error‑tag handling -----------------------------------------------
  // Decay count_7d by 1 if older than 7 days for every tag
  for (const [tag, tagInfo] of state.error_tags) {
    const lastSeen = new Date(tagInfo.last_seen_at);
    const ageMs = now.getTime() - lastSeen.getTime();
    const ageDays = ageMs / (1000 * 60 * 60 * 24);

    if (ageDays > 7) {
      // Decay by 1, but not below 0
      tagInfo.count_7d = Math.max(0, tagInfo.count_7d - 1);
    }
  }

  // ── Level progression logic ---------------------------------------------
  // Helper: check if any blocking tag is active (count_7d >= 2)
  const hasBlockingTag = Array.from(state.error_tags.values()).some(
    tagInfo => tagInfo.count_7d >= tagThreshold
  );

  // Determine current threshold for the unlocked level
  const thresholdForLevel = (lvl: number): number => {
    switch (lvl) {
      case 1: return 70; // 1→2 threshold
      case 2: return 82; // 2→3 threshold
      case 3: return 92; // 3→4 threshold
      default: return 0;
    }
  };

  // Level‑up conditions
  let levelUp = false;
  let newLevel = state.level_unlocked;

  if (!hasBlockingTag) {
    // 1 → 2: mastery ≥ 70 && streak ≥ 2
    if (state.level_unlocked === 1 && state.mastery_score >= 70 && state.streak >= 2) {
      newLevel = 2;
      levelUp = true;
    }
    // 2 → 3: mastery ≥ 82 && streak ≥ 3 && !has_blocking_tag
    if (state.level_unlocked === 2 && state.mastery_score >= 82 && state.streak >= 3) {
      newLevel = 3;
      levelUp = true;
    }
    // 3 → 4: mastery ≥ 92 && streak ≥ 3 && !has_blocking_tag
    if (state.level_unlocked === 3 && state.mastery_score >= 92 && state.streak >= 3) {
      newLevel = 4;
      levelUp = true;
    }
  }

  if (levelUp) {
    state.level_unlocked = newLevel;
    state.streak = 0; // reset on level‑up
  }

  // ── Soft demotion -------------------------------------------------------
  // If level_unlocked > 1 && recent_misses ≥ 2 && mastery_score < (threshold − 15),
  // decrement level_unlocked by 1 and reset recent_misses = 0
  const currentThreshold = thresholdForLevel(state.level_unlocked);
  if (state.level_unlocked > 1 && state.recent_misses >= 2 && state.mastery_score < (currentThreshold - 15)) {
    state.level_unlocked -= 1;
    state.recent_misses = 0;
  }

  // ── 3. SRS scheduling ---------------------------------------------------
  // Update last_reviewed_at = now
  state.last_reviewed_at = now;

  if (outcome === 'incorrect') {
    state.ease_factor = Math.max(1.3, state.ease_factor - 0.2);
    state.interval_days = 1.0; // immediate micro‑fix
  } else if (outcome === 'assisted_pass') {
    state.ease_factor = Math.max(1.3, state.ease_factor - 0.05);
    state.interval_days = Math.max(1.0, Math.round(state.interval_days * 1.2));
  } else if (outcome === 'clean_pass') {
    state.ease_factor = Math.min(3.0, state.ease_factor + 0.1);
    // interval progression: 0 → 1, ≤1 → 3, else min(60, round(interval_days * ease_factor))
    if (state.interval_days === 0) {
      state.interval_days = 1;
    } else if (state.interval_days <= 1) {
      state.interval_days = 3;
    } else {
      state.interval_days = Math.min(60, Math.round(state.interval_days * state.ease_factor));
    }
  }

  // due_at = now + interval_days
  state.due_at = new Date(now.getTime() + state.interval_days * 86400000);

  return state;
}

// ── Session builder ─────────────────────────────────────────────────────────
/**
 * Build an interleaved practice session of default size 5.
 * 
 * Slot 1 (Remediation, max 1): If any cell has an error tag with count_7d ≥ 2,
 *   pick a matching remediation drill (prefer active_chapter_id, avoid recently seen IDs).
 * 
 * Next 2 slots (Interleaved Review): Pick due cells (due_at ≤ now && mastery_score > 0),
 *   sorted most‑overdue first then lowest mastery. Prioritize cells from chapters
 *   OTHER than active_chapter_id and avoid repeating the same chapter back‑to‑back.
 *   Fallback to any due cell if fewer than 2 non‑current chapters are due.
 * 
 * Remaining slots (Current‑Chapter Focus): Fill up to session_size using drills from
 *   active_chapter_id at the user's current unlocked level (starting with easier skills
 *   like inference if unstarted).
 * 
 * @param userId The user's Supabase auth UUID
 * @param activeChapterId The chapter the student is currently working on (or null)
 * @param allCells Map of `subject:chapter_id:skill_id` → CellState, keyed by `${subject}:${chapter_id}:${skill_id}`
 * @param sessionSize Total session size (default 5)
 * @returns DrillItem[] — the session array, ordered by slot
 */
export function buildSession(
  userId: string,
  activeChapterId: string | null,
  allCells: Map<string, CellState>,
  sessionSize: number = 5
): DrillItem[] {
  const now = new Date();
  const session: DrillItem[] = [];

  // ── Helper: get current level config for a cell -------------------------
  const getLevelConfig = (cell: CellState): { level: number; threshold: number } => {
    const level = Math.min(Math.max(cell.level_unlocked, 1), 4);
    const thresholds = [70, 82, 92, 100]; // 1→2, 2→3, 3→4, max
    const threshold = thresholds[level - 1] || 70;
    return { level, threshold };
  };

  // ── Helper: detect if a cell has a blocking error tag -------------------
  const hasBlockingTag = (cell: CellState): boolean =>
    Array.from(cell.error_tags.values()).some(tagInfo => tagInfo.count_7d >= 2);

  // ── Slot 1: Remediation (max 1) ---------------------------------------
  let remediationPicked = false;
  for (const [key, cell] of allCells) {
    const [subject, chapterId, skillId] = key.split(':');
    if (chapterId !== activeChapterId) continue; // only remediate chapter-specific tags
    if (!hasBlockingTag(cell)) continue;
    // Pick the first remediation-eligible cell
    const tagEntries = Array.from(cell.error_tags.entries());
    const blockingTag = tagEntries.find(([tag]) => ERROR_TAGS.includes(tag as ErrorTag));
    if (blockingTag) {
      const [tagName] = blockingTag;
      session.push({
        id: `remed-${userId}-${key}`,
        subject: subject as 'ss' | 'history',
        chapter_id: chapterId,
        skill_id: skillId,
        level: cell.level_unlocked,
        is_remediation: true,
        error_tag_target: tagName,
        source_id: '',
        source_snippet: '',
        fun_hook: `Remediate ${tagName.replace(/_/g, ' ')}`,
        exam_keywords: [],
      });
      remediationPicked = true;
      break;
    }
  }
  // If no remediation from active chapter, try other chapters
  if (!remediationPicked) {
    for (const [key, cell] of allCells) {
      const [subject, chapterId, skillId] = key.split(':');
      if (chapterId === activeChapterId) continue;
      if (!hasBlockingTag(cell)) continue;
      const tagEntries = Array.from(cell.error_tags.entries());
      const blockingTag = tagEntries.find(([tag]) => ERROR_TAGS.includes(tag as ErrorTag));
      if (blockingTag) {
        const [tagName] = blockingTag;
        session.push({
          id: `remed-${userId}-${key}`,
          subject: subject as 'ss' | 'history',
          chapter_id: chapterId,
          skill_id: skillId,
          level: cell.level_unlocked,
          is_remediation: true,
          error_tag_target: tagName,
          source_id: '',
        source_snippet: '',
        fun_hook: `Remediate ${tagName.replace(/_/g, ' ')}`,
          exam_keywords: [],
        });
        remediationPicked = true;
        break;
      }
    }
  }

  // ── Slots 2‑3: Interleaved Review (due cells from other chapters) -----
  // Collect due cells: due_at ≤ now && mastery_score > 0
  const dueCells: Array<{key: string, cell: CellState}> = [];
  for (const [key, cell] of allCells) {
    const [subject, chapterId, skillId] = key.split(':');
    if (chapterId === activeChapterId) continue; // skip current chapter for interleaving
    if (cell.due_at && cell.due_at <= now && cell.mastery_score > 0) {
      dueCells.push({key, cell});
    }
  }

  // Sort: most overdue first, then lowest mastery
  dueCells.sort((a, b) => {
    const aOverdue = now.getTime() - a.cell.due_at.getTime();
    const bOverdue = now.getTime() - b.cell.due_at.getTime();
    if (aOverdue !== bOverdue) return aOverdue - bOverdue; // most overdue first
    return a.cell.mastery_score - b.cell.mastery_score; // then lowest mastery
  });

  // Pick up to 2, avoiding repeating the same chapter back-to-back
  const usedChapters = new Set<string>();
  if (activeChapterId) usedChapters.add(activeChapterId);

  let pickedCount = 0;
  for (const dc of dueCells) {
    if (pickedCount >= 2) break;
    const [, chapterId] = dc.key.split(':');
    // Avoid repeating the same chapter
    if (usedChapters.has(chapterId)) continue;
    session.push({
      id: `review-${userId}-${dc.key}`,
      subject: dc.cell.mastery_score > 0 ? 'ss' : 'history',
      chapter_id: chapterId,
      skill_id: dc.key.split(':')[2],
      level: dc.cell.level_unlocked,
      is_remediation: false,
      error_tag_target: null,
      source_id: '',
      source_snippet: '',
      fun_hook: `Review overdue drill from ${chapterId}`,
      exam_keywords: [],
    });
    usedChapters.add(chapterId);
    pickedCount++;
  }

  // Fallback: if fewer than 2 non-current chapters are due, fill from any due cell
  if (pickedCount < 2) {
    const fallbackPool = dueCells.filter(dc => {
      const [, chapterId] = dc.key.split(':');
      return !usedChapters.has(chapterId);
    });
    // Take from remaining pool
    const toPick = Math.min(2 - pickedCount, fallbackPool.length);
    for (let i = 0; i < toPick; i++) {
      const dc = fallbackPool[i];
      session.push({
        id: `review-${userId}-${dc.key}`,
        subject: 'ss',
        chapter_id: dc.key.split(':')[1],
        skill_id: dc.key.split(':')[2],
        level: dc.cell.level_unlocked,
        is_remediation: false,
        error_tag_target: null,
        source_id: '',
        source_snippet: '',
        fun_hook: `Review overdue drill`,
        exam_keywords: [],
      });
    }
  }

  // ── Remaining slots: Current‑chapter focus ------------------------------
  // Fill up to session_size using drills from active_chapter_id at the user's
  // current unlocked level, starting with easier skills like inference if unstarted.
  const currentChapterCells: Array<{key: string, cell: CellState}> = [];
  for (const [key, cell] of allCells) {
    const [subject, chapterId, skillId] = key.split(':');
    if (chapterId !== activeChapterId) continue;
    currentChapterCells.push({key, cell});
  }

  // Sort by level (easier first: inference < comparison < reliability < purpose)
  const skillOrder: Record<string, number> = {
    inference: 1,
    comparison: 2,
    reliability: 3,
    utility: 3,
    purpose: 4,
    synthesis: 5,
  };

  currentChapterCells.sort((a, b) => {
    const aSkill = a.key.split(':')[2];
    const bSkill = b.key.split(':')[2];
    const aOrder = skillOrder[aSkill] || 99;
    const bOrder = skillOrder[bSkill] || 99;
    return aOrder - bOrder; // easier skills first
  });

  // Fill remaining slots
  const sessionIds = new Set(session.map(s => s.id));

  for (const cc of currentChapterCells) {
    if (session.length >= sessionSize) break;
    if (sessionIds.has(cc.key)) continue; // already added

    const { level } = getLevelConfig(cc.cell);
    session.push({
      id: `current-${userId}-${cc.key}`,
      subject: 'ss',
      chapter_id: activeChapterId || 'general',
      skill_id: cc.key.split(':')[2],
      level,
      is_remediation: false,
      error_tag_target: null,
      source_id: '',
      source_snippet: '',
      fun_hook: `Practice ${cc.key}`,
      exam_keywords: [],
    });
    sessionIds.add(cc.key);
  }

  // Pad with neutral placeholder if session is still short (should not happen normally)
  while (session.length < sessionSize) {
    session.push({
      id: `placeholder-${userId}-${Date.now()}`,
      subject: 'ss',
      chapter_id: activeChapterId || 'general',
      skill_id: 'inference',
      level: 1,
      is_remediation: false,
      error_tag_target: null,
      source_id: '',
      source_snippet: '',
      fun_hook: 'Continue practice',
      exam_keywords: [],
    });
  }

  return session;
}