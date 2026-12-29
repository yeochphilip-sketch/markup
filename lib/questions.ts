/**
 * MARKUP — Structured Practice Question Bank
 *
 * Maps each (subject, chapter_id, skill_id, level) to a typed practice question
 * with the prompt shown to the student, evaluation criteria, target error tags,
 * source links, and exam keywords.
 *
 * Subject values use the DB enum: 'ss' | 'history'.
 */

import { allChapters, allSources } from '@/lib/chapter-seed-data';
import type { ErrorTag } from '@/lib/mastery-engine';

// Re-export error tag type for convenience
export type { ErrorTag };

export interface PracticeQuestion {
  id: string;
  subject: 'ss' | 'history';
  chapter_id: string;
  skill_id: string;
  level: 1 | 2 | 3 | 4;
  source_id: string;
  secondary_source_id?: string;
  source_snippet: string;
  secondary_source_snippet?: string;
  prompt: string;
  evaluation_criteria: string[];
  target_error_tags: string[];
  exam_keywords: string[];
  fun_hook: string;
}

// ── Skill → human-readable label ─────────────────────────────────────────────
const SKILL_LABELS: Record<string, string> = {
  inference: 'Inference / Message',
  inference_with_ck: 'Inference with Contextual Knowledge',
  comparison: 'Comparison & Contrast',
  reliability_utility: 'Reliability & Utility',
  purpose: 'Purpose / Motive',
  purpose_with_context: 'Purpose with Context',
  assertion_evaluation: 'Assertion Evaluation',
  srq_explanation_judgement: 'SRQ Explanation & Judgement',
  hybrid_surprise_assertion: 'Hybrid Surprise Assertion',
  seq_essay_evaluation: 'SEQ Essay Evaluation',
  generic_bias: 'Generic Bias',
};

// ── Error-tag sets per skill (valid tags that should fire if a criterion is missed) ──
const SKILL_ERROR_TAGS: Record<string, string[]> = {
  inference: ['quote_no_inference', 'unsupported_inference', 'overreach_assumption'],
  inference_with_ck: ['missing_ck', 'anachronism_error', 'unsupported_inference'],
  comparison: ['no_shared_criterion', 'surface_comparison'],
  reliability_utility: ['generic_bias', 'missing_cross_ref'],
  purpose: ['purpose_no_action', 'purpose_no_context'],
  purpose_with_context: ['purpose_no_context', 'missing_ck'],
  assertion_evaluation: ['one_sided_assertion', 'weak_judgement'],
  srq_explanation_judgement: ['vague_example', 'weak_judgement'],
  hybrid_surprise_assertion: ['one_sided_assertion', 'factor_imbalance'],
  seq_essay_evaluation: ['narrative_no_explain', 'factor_imbalance', 'vague_example'],
  generic_bias: ['generic_bias', 'missing_tradeoff'],
};

// ── Level descriptors ────────────────────────────────────────────────────────
const LEVEL_LABEL: Record<number, string> = {
  1: 'L1 — Surface recall',
  2: 'L2 — Single-source inference',
  3: 'L3 — Multi-source analysis',
  4: 'L4 — Evaluation & judgement',
};

// ── Criteria templates per skill (concise arrays of what a strong answer must contain) ──
function criteriaFor(skill: string, level: number, primarySrc: string, secondarySrc?: string): string[] {
  const base: string[] = [];
  switch (skill) {
    case 'inference':
    case 'inference_with_ck':
      base.push('implied meaning beyond what the source literally states');
      base.push(`specific quote or reference from ${primarySrc}`);
      base.push('explanation of how the evidence leads to the inference');
      if (level >= 3) base.push('inference drawn from a second source as well');
      if (level >= 4) base.push('awareness of the author perspective or historical context');
      if (skill === 'inference_with_ck') base.push('relevant contextual knowledge (date/event)');
      break;
    case 'comparison':
      base.push('similarity identified between the two sources');
      base.push('difference identified between the two sources');
      base.push(`specific evidence from ${primarySrc} and ${secondarySrc || 'Source B'}`);
      if (level >= 3) base.push('core message matching, not just surface features');
      if (level >= 4) base.push('explanation of WHY the sources differ (perspective/context)');
      break;
    case 'reliability_utility':
      base.push('assessment of usefulness for a stated purpose');
      base.push('provenance evaluation (author, date, type)');
      base.push('content value identified');
      if (level >= 3) base.push('cross-referencing with another source');
      if (level >= 4) base.push('specific limitations (bias, omission, exaggeration)');
      break;
    case 'purpose':
    case 'purpose_with_context':
      base.push('purpose of the source identified');
      base.push('evidence from the source supporting the purpose');
      if (level >= 2) base.push('purpose of a second source identified');
      if (level >= 3) base.push('explanation of HOW or WHY the purposes differ');
      if (level >= 4) base.push('link to historical/political context');
      if (skill === 'purpose_with_context') base.push('contextual knowledge date/event');
      break;
    case 'assertion_evaluation':
    case 'hybrid_surprise_assertion':
      base.push('clear position on the assertion (agree/disagree)');
      base.push('evidence from at least one source');
      if (level >= 2) base.push('cross-reference to a second source');
      if (level >= 3) base.push('grouping of sources (supporting vs challenging)');
      if (level >= 4) base.push('evaluation of source strengths/limitations and balanced judgement');
      break;
    case 'srq_explanation_judgement':
      base.push('clear position or recommendation stated');
      base.push('supporting reason with evidence');
      if (level >= 2) base.push('second strategy or reason with evidence');
      if (level >= 3) base.push('counter-argument considered');
      if (level >= 4) base.push('substantiated final judgement weighing factors');
      break;
    case 'seq_essay_evaluation':
      base.push('clear point/factor stated');
      base.push('specific historical evidence');
      if (level >= 2) base.push('explanation (because-chain) of why the factor matters');
      if (level >= 3) base.push('second factor with evidence and explanation');
      if (level >= 4) base.push('evaluation and weighing of factors with substantiated conclusion');
      break;
    case 'generic_bias':
      base.push('identification of bias or perspective');
      base.push('evidence from the source');
      base.push('explanation of how bias affects the message');
      if (level >= 3) base.push('comparison with another source');
      if (level >= 4) base.push('balanced judgement on reliability');
      break;
    default:
      base.push('relevant point connected to the question');
      base.push('supporting evidence from the source');
      base.push('explanation linking evidence to the point');
  }
  return base;
}

// ── Prompt templates per skill ────────────────────────────────────────────────
function promptFor(skill: string, level: number, chapterTitle: string, primarySrc: string, secondarySrc?: string, keywords: string[] = []): string {
  const kw = keywords.slice(0, 4).join(', ');
  const lvl = LEVEL_LABEL[level];
  switch (skill) {
    case 'inference':
      return `(${lvl}) Read ${primarySrc}. What does this source imply about ${chapterTitle.toLowerCase()}? Support your inference with specific evidence from the source. [${level === 4 ? 7 : level === 3 ? 5 : level === 2 ? 3 : 1}]`;
    case 'inference_with_ck':
      return `(${lvl}) Read ${primarySrc}. What can be inferred from this source about ${chapterTitle.toLowerCase()}? Use relevant contextual knowledge (${kw}) to support your inference. [${level === 4 ? 8 : level === 3 ? 6 : level === 2 ? 4 : 1}]`;
    case 'comparison':
      return `(${lvl}) Compare ${primarySrc} and ${secondarySrc || 'Source B'}. Identify one similarity and one difference in their core messages about ${chapterTitle.toLowerCase()}. [${level === 4 ? 5 : level === 3 ? 4 : level === 2 ? 3 : 1}]`;
    case 'reliability_utility':
      return `(${lvl}) How useful is ${primarySrc} for a historian studying ${chapterTitle.toLowerCase()}? Evaluate its utility, considering provenance and content. [${level === 4 ? 5 : level === 3 ? 4 : level === 2 ? 3 : 1}]`;
    case 'purpose':
      return `(${lvl}) What is the purpose of ${primarySrc}? Explain how and why its purpose differs from ${secondarySrc || 'Source B'}. [${level === 4 ? 4 : level === 3 ? 4 : level === 2 ? 3 : 1}]`;
    case 'purpose_with_context':
      return `(${lvl}) What is the purpose of ${primarySrc} in the context of ${kw}? Explain your answer with evidence. [${level === 4 ? 4 : level === 3 ? 3 : level === 2 ? 2 : 1}]`;
    case 'assertion_evaluation':
      return `(${lvl}) "The sources show that ${chapterTitle.toLowerCase()} was driven mainly by ${keywords[0] || 'key factors'}." Do you agree? Use the sources to support your judgement. [${level === 4 ? 5 : level === 3 ? 4 : level === 2 ? 3 : 1}]`;
    case 'hybrid_surprise_assertion':
      return `(${lvl}) "The most surprising aspect of ${chapterTitle.toLowerCase()} is ${keywords[0] || 'its impact'}." To what extent do you agree? Support your answer with evidence from the sources. [${level === 4 ? 5 : level === 3 ? 4 : level === 2 ? 3 : 1}]`;
    case 'srq_explanation_judgement':
      return `(${lvl}) Recommend one strategy to address an issue related to ${chapterTitle.toLowerCase()} and evaluate how effective it would be. [${level === 4 ? 8 : level === 3 ? 6 : level === 2 ? 4 : 1}]`;
    case 'seq_essay_evaluation':
      return `(${lvl}) "Evaluate the most important factor in ${chapterTitle.toLowerCase()}." Discuss with reference to ${kw}. [${level === 4 ? 10 : level === 3 ? 7 : level === 2 ? 4 : 2}]`;
    case 'generic_bias':
      return `(${lvl}) Identify a bias or limitation in ${primarySrc} and explain how it affects the source's message about ${chapterTitle.toLowerCase()}. [${level === 4 ? 5 : level === 3 ? 4 : level === 2 ? 3 : 1}]`;
    default:
      return `(${lvl}) Practice question on ${chapterTitle} (${skill}). [${level}]`;
  }
}

// ── Build the question bank ──────────────────────────────────────────────────
const bank: PracticeQuestion[] = [];

const subjectMap: Record<string, 'ss' | 'history'> = {
  ss: 'ss',
  history: 'history',
};

for (const ch of Object.values(allChapters)) {
  const chapter = ch as any;
  const chapterId = chapter.chapter_id as string;
  const subject = subjectMap[chapter.subject] ?? 'ss';
  const skills: string[] = chapter.skills ?? [];
  const sources: string[] = chapter.sources ?? [];
  const primarySrcId = sources[0] ?? '';
  const secondarySrcId = sources[1] ?? sources[0] ?? '';
  const primarySrc = allSources[primarySrcId]?.title ?? primarySrcId;
  const secondarySrc = allSources[secondarySrcId]?.title ?? secondarySrcId;
  const primarySnippet = allSources[primarySrcId]?.snippet ?? '';
  const secondarySnippet = allSources[secondarySrcId]?.snippet ?? '';
  const keywords: string[] = chapter.exam_keywords ?? [];
  const funHook: string = chapter.fun_hook ?? '';

  for (const skill of skills) {
    for (const level of [1, 2, 3, 4] as const) {
      const needsSecondary = skill === 'comparison' || skill === 'purpose' || skill === 'assertion_evaluation' || skill === 'hybrid_surprise_assertion';
      const secondary = needsSecondary ? secondarySrcId : undefined;
      const id = `q_${subject}_${chapterId}_${skill}_L${level}`;
      bank.push({
        id,
        subject,
        chapter_id: chapterId,
        skill_id: skill,
        level,
        source_id: primarySrcId,
        secondary_source_id: secondary,
        source_snippet: primarySnippet,
        secondary_source_snippet: secondary ? secondarySnippet : undefined,
        prompt: promptFor(skill, level, chapter.title, primarySrc, secondarySrc, keywords),
        evaluation_criteria: criteriaFor(skill, level, primarySrc, secondarySrc),
        target_error_tags: SKILL_ERROR_TAGS[skill] ?? ['unsupported_inference'],
        exam_keywords: keywords,
        fun_hook: funHook,
      });
    }
  }
}

export const PRACTICE_QUESTIONS: PracticeQuestion[] = bank;
export const QUESTIONS: PracticeQuestion[] = bank;
export const QUESTION_BANK: PracticeQuestion[] = bank;
export const questions: PracticeQuestion[] = bank;

/** Look up a single practice question. */
export function getPracticeQuestion(
  subject: 'ss' | 'history' | string,
  chapterId: string,
  skillId: string,
  level: number,
): PracticeQuestion | undefined {
  const subj = subject.toLowerCase().includes('history') ? 'history' : subject.toLowerCase() === 'ss' ? 'ss' : subject.toLowerCase();
  return bank.find(
    (q) => q.subject === subj && q.chapter_id === chapterId && q.skill_id === skillId && q.level === level,
  );
}

export function getQuestion(
  subject: 'ss' | 'history' | string,
  chapterId: string,
  skillId: string,
  level: number,
): PracticeQuestion | undefined {
  return getPracticeQuestion(subject, chapterId, skillId, level);
}

/** Get all practice questions for a chapter. */
export function getQuestionsForChapter(chapterId: string): PracticeQuestion[] {
  return bank.filter((q) => q.chapter_id === chapterId);
}

/** Get all practice questions for a subject. */
export function getQuestionsForSubject(subject: 'ss' | 'history' | string): PracticeQuestion[] {
  const subj = subject.toLowerCase().includes('history') ? 'history' : 'ss';
  return bank.filter((q) => q.subject === subj);
}

/** Get all practice questions for a (subject, skill). */
export function getQuestionsForSkill(subject: 'ss' | 'history' | string, skillId: string): PracticeQuestion[] {
  const subj = subject.toLowerCase().includes('history') ? 'history' : 'ss';
  return bank.filter((q) => q.subject === subj && q.skill_id === skillId);
}

export default PRACTICE_QUESTIONS;
