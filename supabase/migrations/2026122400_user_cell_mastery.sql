-- ============================================================
-- MARKUP — User Cell Mastery & SRS Engine
-- Tracks per-(user_id, subject, chapter_id, skill_id) cell state
-- ============================================================

CREATE TABLE IF NOT EXISTS public.user_cell_mastery (
    id                  UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id             UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    subject             TEXT NOT NULL CHECK (subject IN ('ss', 'history')),
    chapter_id          TEXT NOT NULL,
    skill_id            TEXT NOT NULL,
    -- Mastery state
    mastery_score       FLOAT DEFAULT 0.0 CHECK (mastery_score >= 0 AND mastery_score <= 100),
    level_unlocked      INT DEFAULT 1 CHECK (level_unlocked BETWEEN 1 AND 4),
    streak              INT DEFAULT 0,
    recent_misses       INT DEFAULT 0,
    ease_factor         FLOAT DEFAULT 2.3 CHECK (ease_factor >= 1.3 AND ease_factor <= 3.0),
    interval_days       FLOAT DEFAULT 0.0,
    last_reviewed_at    TIMESTAMPTZ,
    due_at              TIMESTAMPTZ,
    -- Error-tag state
    -- Stored as JSONB: {error_tag_name: {count_7d: int, last_seen_at: timestamptz, clean_since_tag: int}}
    error_tags          JSONB DEFAULT '{}'::jsonb,
    created_at          TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at          TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    -- Constraint: one cell per (user, subject, chapter, skill)
    UNIQUE (user_id, subject, chapter_id, skill_id)
);

ALTER TABLE public.user_cell_mastery ENABLE ROW LEVEL SECURITY;

-- Allow owners to read/write their own cells
CREATE POLY "Allow owner cell operations"
    ON public.user_cell_mastery FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Allow admins to read all cells (for analytics)
CREATE POLICY "Allow admin read cells"
    ON public.user_cell_mastery FOR SELECT
    USING (
        auth.jwt() -> 'app_metadata' ->> 'is_admin' = 'true'
    );

-- Index for due-cell lookups
CREATE INDEX user_cell_mastery_due_idx
    ON public.user_cell_mastery (due_at ASC)
    WHERE due_at IS NOT NULL;

CREATE INDEX user_cell_mastery_subject_chapter_idx
    ON public.user_cell_mastery (subject, chapter_id, due_at ASC)
    WHERE due_at IS NOT NULL;