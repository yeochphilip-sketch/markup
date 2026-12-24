/**
 * MARKUP — Seed data for Social Studies & History textbook chapters
 * 
 * fun_hook: short, fun, digestible plain-English summary
 * exam_keywords: exact syllabus terms, dates, and concepts (as specified in the SEAB/O-level syllabus)
 * chapter_id: internal key matching user_cell_mastery (subject:chapter_label)
 * skill_id: one of the skill identifiers listed in the spec
 */

// ── Social Studies chapters (SEAB O-Level SS) ──────────────────────────────
export const ssChapters = {
  // Unit: Foundations of Social Studies
  chapter1: {
    chapter_id: 'ss:foundations',
    subject: 'ss' as const,
    title: 'Foundations of Social Studies',
    fun_hook: 'Ever wonder how laws really get made? Let\'s look at how Singapore\'s Parliament works!',
    exam_keywords: [
      'Parliament',
      'Law-making process',
      'Debate',
      'Motion',
      'Select Committee',
    ],
    skills: ['inference', 'comparison', 'reliability_utility', 'purpose'],
  },

  // Unit: Social Issues
  chapter2: {
    chapter_id: 'ss:social-issues',
    subject: 'ss' as const,
    title: 'Social Issues',
    fun_hook: 'From hawker centres to heartland: How do Singaporeans solve community problems?',
    exam_keywords: [
      'Social responsibility',
      'Community',
      'Grassroots',
      'Public sentiment',
      'Feedback mechanism',
    ],
    skills: ['inference', 'comparison', 'purpose_with_context', 'assertion_evaluation'],
  },

  // Unit: Global Concerns
  chapter3: {
    chapter_id: 'ss:global-concerns',
    subject: 'ss' as const,
    title: 'Global Concerns',
    fun_hook: 'How does Singapore stay relevant in a connected world? Trade, climate, and migration.',
    exam_keywords: [
      'Globalisation',
      'Trade dependencies',
      'Climate change',
      'Migration patterns',
      'ASEAN',
    ],
    skills: ['inference', 'comparison', 'reliability_utility', 'generic_bias'],
  },

  // Unit: Singapore in the World
  chapter4: {
    chapter_id: 'ss:singapore-world',
    subject: 'ss' as const,
    title: 'Singapore in the World',
    fun_hook: 'From port city to smart nation: Singapore\'s place in global strategies.',
    exam_keywords: [
      'Global strategy',
      'Smart Nation',
      'Port of Singapore',
      'Economic strategies',
      'International relations',
    ],
    skills: ['inference', 'comparison', 'reliability_utility', 'purpose'],
  },
} as const;

// ── History chapters (SEAB O-Level History) ────────────────────────────────
export const historyChapters = {
  // Paper 1: Source-Based Case Study (SBCS)
  chapter1: {
    chapter_id: 'history:wwii',
    subject: 'history' as const,
    title: 'World War II',
    fun_hook: 'From Pearl Harbour to the Fall of Singapore: How did WWII reshape Asia?',
    exam_keywords: [
      'Pacific War',
      'Fall of Singapore',
      '1942',
      'Japanese occupation',
      'Allied forces',
    ],
    skills: ['inference', 'inference_with_ck', 'comparison', 'reliability_utility'],
  },

  chapter2: {
    chapter_id: 'history:cold-war',
    subject: 'history' as const,
    title: 'The Cold War',
    fun_hook: 'USA vs USSR: The decades‑long standoff that shaped proxy wars and decolonisation.',
    exam_keywords: [
      'Cold War',
      'Nuclear deterrence',
      'Proxy wars',
      'Decolonisation',
      'Iron Curtain',
    ],
    skills: ['inference', 'inference_with_ck', 'comparison', 'purpose_with_context'],
  },

  // Paper 2: Essay
  chapter3: {
    chapter_id: 'history:revisionism',
    subject: 'history' as const,
    title: 'Post-War Asia: Focus on Revisionism',
    fun_hook: 'How do historians disagree? Looking at different accounts of the same events.',
    exam_keywords: [
      'Revisionism',
      'Historical interpretation',
      'Primary sources',
      'Objectivity',
      'Bias',
    ],
    skills: ['inference', 'comparison', 'reliability_utility', 'purpose_with_context'],
  },

  chapter4: {
    chapter_id: 'history:nationalism',
    subject: 'history' as const,
    title: 'Rise of Nationalism',
    fun_hook: 'How did nationalism redraw the map of Asia in the 20th century?',
    exam_keywords: [
      'Nationalism',
      'Sovereignty',
      'Independence movements',
      'Nation‑building',
      'SEATO',
      'Warsaw Pact',
    ],
    skills: ['inference', 'comparison', 'reliability_utility', 'purpose_with_context', 'seq_essay_evaluation'],
  },
} as const;