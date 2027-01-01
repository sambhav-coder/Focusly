-- ============================================================================
-- FOCUSLY SOCIAL, AVATARS, BADGES & PUBLIC PROFILE MIGRATION (Isolated `focusly` schema)
-- Non-destructive, additive only. Does NOT touch Oil (`public` schema).
-- ============================================================================

-- 1. Extend focusly.profiles with avatar & public-profile columns
ALTER TABLE focusly.profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS avatar_path TEXT,
  ADD COLUMN IF NOT EXISTS bio TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS public_slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS show_avatar_public BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS show_courses_public BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS show_badges_public BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS public_snapshot JSONB DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_focusly_profiles_public_slug
  ON focusly.profiles (public_slug)
  WHERE public_slug IS NOT NULL;

-- 2. Create focusly.badges table (idempotent per user_id + course_id + tier)
CREATE TABLE IF NOT EXISTS focusly.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  course_name TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('bronze', 'silver', 'gold', 'diamond')),
  completion_pct INTEGER NOT NULL CHECK (completion_pct >= 0 AND completion_pct <= 100),
  modules_completed INTEGER NOT NULL CHECK (modules_completed >= 0),
  total_modules INTEGER NOT NULL CHECK (total_modules > 0),
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, course_id, tier)
);

ALTER TABLE focusly.badges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "focusly_badges_select_own" ON focusly.badges;
CREATE POLICY "focusly_badges_select_own"
  ON focusly.badges FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "focusly_badges_insert_own" ON focusly.badges;
CREATE POLICY "focusly_badges_insert_own"
  ON focusly.badges FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "focusly_badges_update_own" ON focusly.badges;
CREATE POLICY "focusly_badges_update_own"
  ON focusly.badges FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Safe Public Profile RPC (returns ONLY approved public fields when is_public = true)
CREATE OR REPLACE FUNCTION focusly.get_public_profile(p_slug TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = focusly, public
AS $$
DECLARE
  prof RECORD;
  badge_list JSONB;
BEGIN
  SELECT
    full_name,
    bio,
    avatar_url,
    public_slug,
    is_public,
    show_avatar_public,
    show_courses_public,
    show_badges_public,
    public_snapshot,
    created_at
  INTO prof
  FROM focusly.profiles
  WHERE public_slug = lower(trim(p_slug))
    AND is_public = TRUE
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  IF prof.show_badges_public THEN
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'course_id', b.course_id,
      'course_name', b.course_name,
      'tier', b.tier,
      'completion_pct', b.completion_pct,
      'modules_completed', b.modules_completed,
      'total_modules', b.total_modules,
      'awarded_at', b.awarded_at
    ) ORDER BY b.awarded_at DESC), '[]'::jsonb)
    INTO badge_list
    FROM focusly.badges b
    JOIN focusly.profiles p2 ON p2.user_id = b.user_id
    WHERE p2.public_slug = prof.public_slug;
  ELSE
    badge_list := '[]'::jsonb;
  END IF;

  RETURN jsonb_build_object(
    'display_name', prof.full_name,
    'bio', COALESCE(prof.bio, ''),
    'avatar_url', CASE WHEN prof.show_avatar_public THEN prof.avatar_url ELSE NULL END,
    'public_slug', prof.public_slug,
    'member_since', prof.created_at,
    'courses', CASE WHEN prof.show_courses_public THEN COALESCE(prof.public_snapshot->'courses', '[]'::jsonb) ELSE '[]'::jsonb END,
    'badges', CASE WHEN jsonb_array_length(badge_list) > 0 THEN badge_list ELSE CASE WHEN prof.show_badges_public THEN COALESCE(prof.public_snapshot->'badges', '[]'::jsonb) ELSE '[]'::jsonb END END
  );
END;
$$;

REVOKE ALL ON FUNCTION focusly.get_public_profile(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION focusly.get_public_profile(TEXT) TO anon, authenticated;

-- 4. Dedicated Storage Bucket: focusly-avatars (isolated from Oil)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'focusly-avatars',
  'focusly-avatars',
  TRUE,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "focusly_avatars_public_read" ON storage.objects;
CREATE POLICY "focusly_avatars_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'focusly-avatars');

DROP POLICY IF EXISTS "focusly_avatars_user_insert" ON storage.objects;
CREATE POLICY "focusly_avatars_user_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'focusly-avatars'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "focusly_avatars_user_update" ON storage.objects;
CREATE POLICY "focusly_avatars_user_update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'focusly-avatars'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "focusly_avatars_user_delete" ON storage.objects;
CREATE POLICY "focusly_avatars_user_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'focusly-avatars'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 5. Ensure grants & reload PostgREST schema cache
GRANT USAGE ON SCHEMA focusly TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON focusly.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON focusly.badges TO authenticated;

NOTIFY pgrst, 'reload schema';
