/**
 * MARKUP — Seed data for Singapore O-Level Social Studies & History curriculum
 *
 * fun_hook: short, fun, digestible plain-English summary
 * exam_keywords: exact syllabus terms, dates, and concepts (as specified in the SEAB/O-level syllabus)
 * chapter_id: internal key matching user_cell_mastery (subject:chapter_label)
 * skill_id: one of the skill identifiers listed in the spec
 * source_id: unique source identifier
 * source_snippet: reusable source text snippet
 */

// ── Source Bank ──────────────────────────────────────────────────────────────

export interface SourceSnippet {
  source_id: string;
  title: string;
  snippet: string;
}

// Social Studies sources
export const ssSources: Record<string, SourceSnippet> = {
  ss_src_a: {
    source_id: 'ss_src_a',
    title: 'Policy & Cost Trade-Off',
    snippet:
      'Converting part of a neighbourhood park into a new community clinic and eldercare centre cuts green space nearby, but residents say walking ten minutes instead of forty for medical care makes a huge difference.',
  },
  ss_src_b: {
    source_id: 'ss_src_b',
    title: 'Citizen vs. Government Role',
    snippet:
      'Laws and subsidies set the baseline, yet a clean river or welcoming estate only lasts when neighbours stop littering and volunteers show up every weekend.',
  },
  ss_src_c: {
    source_id: 'ss_src_c',
    title: 'Common Space & Friction',
    snippet:
      'When a popular sports court is booked out by the same group every evening, newcomers feel left out—until a shared rotation schedule lets both regulars and beginners play.',
  },
  ss_src_d: {
    source_id: 'ss_src_d',
    title: 'Socio-Economic & Cultural Perspectives',
    snippet:
      'Two applicants with similar skills can face very different starting lines if one lacks professional networks or affordable childcare—even when hiring rules look neutral on paper.',
  },
  ss_src_e: {
    source_id: 'ss_src_e',
    title: 'Economic Growth vs. Vulnerability',
    snippet:
      'Landing a regional tech hub brings high-paying jobs and global links, yet a slowdown in overseas demand can quickly freeze hiring across the whole sector.',
  },
  ss_src_f: {
    source_id: 'ss_src_f',
    title: 'Culture & Security',
    snippet:
      'Streaming apps let teens enjoy music from anywhere in seconds, while online scams originating overseas remind families that digital borders are porous.',
  },
};

// History sources
export const historySources: Record<string, SourceSnippet> = {
  hist_src_h1: {
    source_id: 'hist_src_h1',
    title: 'Reparations Cartoon (1919)',
    snippet:
      'A German cartoon from 1919 depicts a giant bill labeled \'Reparations\' crushing a small figure representing German industry, captioned: \'How are we supposed to pay before we can even earn?\'',
  },
  hist_src_h2: {
    source_id: 'hist_src_h2',
    title: 'Nazi Campaign Leaflet (1932)',
    snippet:
      'A 1932 Nazi campaign leaflet promises: \'Work and Bread for Millions—Order Restored in the Streets,\' addressed to factory workers and shopkeepers who had lost their savings.',
  },
  hist_src_h3: {
    source_id: 'hist_src_h3',
    title: 'British Diplomat Memo (1938)',
    snippet:
      'A British diplomat writing in October 1938 noted: \'We have bought time to rearm, yet every concession only seems to whet Berlin\'s appetite for the next frontier.\'',
  },
  hist_src_h4: {
    source_id: 'hist_src_h4',
    title: 'Soviet State Newspaper (1947)',
    snippet:
      'A Soviet state newspaper in mid-1947 attacked American aid plans as \'dollar diplomacy in disguise,\' claiming Washington wanted to buy influence over European governments.',
  },
  hist_src_h5: {
    source_id: 'hist_src_h5',
    title: 'American Policy Memo (1950)',
    snippet:
      'An American policy memo from 1950 warned that if aggression in Korea went unchecked, confidence in collective security across Asia would collapse.',
  },
  hist_src_h6: {
    source_id: 'hist_src_h6',
    title: 'Reformist Official (late 1980s)',
    snippet:
      'Speaking in Moscow in the late 1980s, a reformist official admitted that without open debate and economic restructuring, the country could no longer keep pace with modern technology.',
  },
  hist_src_h7: {
    source_id: 'hist_src_h7',
    title: 'Malayan Political Pamphlet (1946)',
    snippet:
      'A 1946 political pamphlet in Malaya urged citizens across communities to organise constitutionally so self-government would be earned through unity rather than delay.',
  },
};

export const allSources = { ...ssSources, ...historySources };

// ── Social Studies chapters (SEAB O-Level SS) ──────────────────────────────

export const ssChapters = {
  ss_issue1: {
    chapter_id: 'ss_issue1',
    subject: 'ss' as const,
    title: 'Issue 1: Exploring Citizenship and Governance',
    fun_hook: 'Ever wonder how laws really get made? Let\'s look at how Singapore\'s Parliament works!',
    exam_keywords: [
      'trade-offs',
      'competing priorities',
      'governance',
      'civic participation',
      'shared responsibility',
      'fiscal sustainability',
      'national interests',
    ],
    skills: ['inference', 'comparison', 'reliability_utility', 'purpose', 'assertion_evaluation'],
    sources: ['ss_src_a', 'ss_src_b'],
  },
  ss_issue2: {
    chapter_id: 'ss_issue2',
    subject: 'ss' as const,
    title: 'Issue 2: Living in a Diverse Society',
    fun_hook: 'From hawker centres to heartland: How do Singaporeans solve community problems?',
    exam_keywords: [
      'common space',
      'stereotypes',
      'prejudice',
      'discrimination',
      'integration',
      'social cohesion',
      'socio-economic status',
      'competition for resources',
    ],
    skills: ['inference', 'comparison', 'purpose_with_context', 'assertion_evaluation'],
    sources: ['ss_src_c', 'ss_src_d'],
  },
  ss_issue3: {
    chapter_id: 'ss_issue3',
    subject: 'ss' as const,
    title: 'Issue 3: Being Part of a Globalised World',
    fun_hook: 'How does Singapore stay relevant in a connected world? Trade, climate, and migration.',
    exam_keywords: [
      'globalisation',
      'multinational corporations (MNCs)',
      'economic vulnerability',
      'cultural dilution',
      'transnational terrorism',
      'cyber threats',
      'interdependence',
    ],
    skills: ['inference', 'comparison', 'reliability_utility', 'generic_bias'],
    sources: ['ss_src_e', 'ss_src_f'],
  },
} as const;

// ── History chapters (SEAB O-Level History) ─────────────────────────────────

export const historyChapters = {
  hist_topic1: {
    chapter_id: 'hist_topic1',
    subject: 'history' as const,
    title: 'Aftermath of WWI & League of Nations (1919–1930s)',
    fun_hook: 'How did the Treaty of Versailles reshape Europe and set the stage for WWII?',
    exam_keywords: [
      'Treaty of Versailles (1919)',
      'reparations',
      'War Guilt Clause',
      'collective security',
      'League of Nations',
      'disarmament',
    ],
    skills: ['inference', 'inference_with_ck', 'comparison', 'reliability_utility'],
    sources: ['hist_src_h1'],
  },
  hist_topic2: {
    chapter_id: 'hist_topic2',
    subject: 'history' as const,
    title: 'Rise of Authoritarian Regimes: Nazi Germany & Militarist Japan',
    fun_hook: 'How did economic crisis and propaganda fuel the rise of dictatorship?',
    exam_keywords: [
      'Weimar Republic',
      'hyperinflation (1923)',
      'Great Depression (1929)',
      'propaganda',
      'Enabling Act / dictatorship',
      'militarism',
    ],
    skills: ['inference', 'inference_with_ck', 'comparison', 'purpose_with_context'],
    sources: ['hist_src_h2'],
  },
  hist_topic3: {
    chapter_id: 'hist_topic3',
    subject: 'history' as const,
    title: 'Outbreak & End of WWII in Europe and Asia-Pacific',
    fun_hook: 'From appeasement to Pearl Harbor: How did WWII erupt and end?',
    exam_keywords: [
      'appeasement',
      'Nazi-Soviet Pact (1939)',
      'invasion of Poland',
      'Manchuria (1931–1932)',
      'embargo',
      'Pearl Harbor (1941)',
    ],
    skills: ['inference', 'inference_with_ck', 'comparison', 'reliability_utility'],
    sources: ['hist_src_h3'],
  },
  hist_topic4: {
    chapter_id: 'hist_topic4',
    subject: 'history' as const,
    title: 'Origins & Development of the Cold War in Europe (1945–1950s)',
    fun_hook: 'How did wartime allies become Cold War rivals?',
    exam_keywords: [
      'Yalta & Potsdam (1945)',
      'Iron Curtain',
      'containment',
      'Truman Doctrine (1947)',
      'Marshall Plan (1947)',
      'Berlin Blockade (1948–1949)',
    ],
    skills: ['inference', 'inference_with_ck', 'comparison', 'purpose_with_context'],
    sources: ['hist_src_h4'],
  },
  hist_topic5: {
    chapter_id: 'hist_topic5',
    subject: 'history' as const,
    title: 'Cold War Outside Europe: Korean War (1950–1953) & Vietnam War (1954–1975)',
    fun_hook: 'How did superpower rivalry play out in Asia?',
    exam_keywords: [
      '38th parallel',
      'UN intervention',
      'Korean Armistice (1953)',
      'Geneva Accords (1954)',
      'domino theory',
      'insurgency',
    ],
    skills: ['inference', 'inference_with_ck', 'comparison', 'reliability_utility'],
    sources: ['hist_src_h5'],
  },
  hist_topic6: {
    chapter_id: 'hist_topic6',
    subject: 'history' as const,
    title: 'End of the Cold War (1980s–1991)',
    fun_hook: 'How did glasnost and perestroika bring down the Soviet Union?',
    exam_keywords: [
      'command economy',
      'glasnost',
      'perestroika',
      'Eastern European revolutions (1989)',
      'dissolution of the USSR (1991)',
    ],
    skills: ['inference', 'inference_with_ck', 'comparison', 'seq_essay_evaluation'],
    sources: ['hist_src_h6'],
  },
  hist_topic7: {
    chapter_id: 'hist_topic7',
    subject: 'history' as const,
    title: 'Southeast Asia Topics (Pure History 2174)',
    fun_hook: 'How did colonialism give way to independence in Southeast Asia?',
    exam_keywords: [
      'colonialism',
      'nationalism',
      'decolonisation',
      'Malayan Emergency / constitutional steps to independence',
      'nation-building',
    ],
    skills: ['inference', 'inference_with_ck', 'comparison', 'reliability_utility', 'seq_essay_evaluation'],
    sources: ['hist_src_h7'],
  },
} as const;

// ── Combined export ──────────────────────────────────────────────────────────

export const allChapters = { ...ssChapters, ...historyChapters };

/** Look up a chapter by its chapter_id or title (case-insensitive). */
export function getChapterByIdOrTitle(idOrTitle: string): (typeof allChapters)[keyof typeof allChapters] | null {
  const lower = idOrTitle.toLowerCase().trim();
  for (const ch of Object.values(allChapters)) {
    if (ch.chapter_id.toLowerCase() === lower) return ch;
    if (ch.title.toLowerCase() === lower) return ch;
  }
  // Partial match on title
  for (const ch of Object.values(allChapters)) {
    if (ch.title.toLowerCase().includes(lower) || lower.includes(ch.title.toLowerCase())) return ch;
  }
  return null;
}

/** Get source snippets for a chapter. */
export function getChapterSources(chapter: (typeof allChapters)[keyof typeof allChapters]): SourceSnippet[] {
  if (!chapter || !('sources' in chapter)) return [];
  return (chapter.sources as unknown as string[])
    .map((sid) => allSources[sid as SourceId])
    .filter(Boolean);
}

/** Get the primary source snippet for a chapter (first source). */
export function getPrimarySourceSnippet(chapter: (typeof allChapters)[keyof typeof allChapters] | null): { source_id: string; source_snippet: string } {
  if (!chapter || !('sources' in chapter)) return { source_id: '', source_snippet: '' };
  const sources = chapter.sources as unknown as string[];
  if (!sources || sources.length === 0) return { source_id: '', source_snippet: '' };
  const src = allSources[sources[0] as SourceId];
  return src ? { source_id: src.source_id, source_snippet: src.snippet } : { source_id: '', source_snippet: '' };
}

export type ChapterId = keyof typeof ssChapters | keyof typeof historyChapters;
export type SourceId = keyof typeof allSources;
