-- ==============================================
-- PulseGrid Database Schema
-- Synced to current live Supabase schema output
-- ==============================================

-- ==================== PROFILES ====================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY,
  full_name TEXT,
  email TEXT UNIQUE,
  designation TEXT NOT NULL DEFAULT 'Other' CHECK (designation IN ('PM', 'Designer', 'Developer', 'Researcher', 'Founder', 'Other')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT
  USING (id = auth.uid());

DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ==================== WORKSPACES ====================
CREATE TABLE IF NOT EXISTS public.workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS workspaces_select_authenticated ON public.workspaces;
CREATE POLICY workspaces_select_authenticated ON public.workspaces
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS workspaces_insert_authenticated ON public.workspaces;
CREATE POLICY workspaces_insert_authenticated ON public.workspaces
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ==================== TEAMS ====================
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT teams_workspace_id_name_key UNIQUE (workspace_id, name)
);

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS teams_select_authenticated ON public.teams;
CREATE POLICY teams_select_authenticated ON public.teams
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS teams_insert_authenticated ON public.teams;
CREATE POLICY teams_insert_authenticated ON public.teams
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS teams_update_authenticated ON public.teams;
CREATE POLICY teams_update_authenticated ON public.teams
  FOR UPDATE
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- ==================== WORKSPACE MEMBERS ====================
CREATE TABLE IF NOT EXISTS public.workspace_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  team_id UUID REFERENCES public.teams(id),
  role TEXT NOT NULL DEFAULT 'member',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT workspace_members_workspace_id_user_id_key UNIQUE (workspace_id, user_id)
);

ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS workspace_members_select_authenticated ON public.workspace_members;
CREATE POLICY workspace_members_select_authenticated ON public.workspace_members
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS workspace_members_insert_self ON public.workspace_members;
CREATE POLICY workspace_members_insert_self ON public.workspace_members
  FOR INSERT
  WITH CHECK ((auth.uid() IS NOT NULL) AND (user_id = auth.uid()));

DROP POLICY IF EXISTS workspace_members_update_self ON public.workspace_members;
CREATE POLICY workspace_members_update_self ON public.workspace_members
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ==================== WEIGHTING MODELS ====================
CREATE TABLE IF NOT EXISTS public.weighting_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  config JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.weighting_models ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS weighting_models_select_authenticated ON public.weighting_models;
CREATE POLICY weighting_models_select_authenticated ON public.weighting_models
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS weighting_models_insert_authenticated ON public.weighting_models;
CREATE POLICY weighting_models_insert_authenticated ON public.weighting_models
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ==================== POLLS ====================
CREATE TABLE IF NOT EXISTS public.polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id),
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  weighting_model_id UUID REFERENCES public.weighting_models(id),
  title TEXT NOT NULL,
  description TEXT,
  poll_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  requires_confidence BOOLEAN NOT NULL DEFAULT TRUE,
  requires_reasoning BOOLEAN NOT NULL DEFAULT FALSE,
  deadline_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==================== DATABASE HELPERS ====================
CREATE OR REPLACE FUNCTION public.is_workspace_member(workspace_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL STABLE AS $$
  SELECT EXISTS(
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = $1 AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_workspace_admin(workspace_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL STABLE AS $$
  SELECT EXISTS(
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = $1 AND user_id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_poll_creator_or_workspace_admin(poll_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL STABLE AS $$
  SELECT EXISTS(
    SELECT 1
    FROM public.polls p
    JOIN public.workspace_members m ON m.workspace_id = p.workspace_id
    WHERE p.id = $1
      AND (p.created_by = auth.uid() OR (m.user_id = auth.uid() AND m.role = 'admin'))
  );
$$;

CREATE OR REPLACE FUNCTION public.user_team_in_poll(poll_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL STABLE AS $$
  SELECT EXISTS(
    SELECT 1
    FROM public.polls p
    JOIN public.workspace_members m ON m.workspace_id = p.workspace_id
    WHERE p.id = $1
      AND m.user_id = auth.uid()
  );
$$;

ALTER TABLE public.polls ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS polls_select_member ON public.polls;
CREATE POLICY polls_select_member ON public.polls
  FOR SELECT
  USING (is_workspace_member(workspace_id));

DROP POLICY IF EXISTS polls_insert_member ON public.polls;
CREATE POLICY polls_insert_member ON public.polls
  FOR INSERT
  WITH CHECK ((created_by = auth.uid()) AND is_workspace_member(workspace_id));

DROP POLICY IF EXISTS polls_update_creator_admin ON public.polls;
CREATE POLICY polls_update_creator_admin ON public.polls
  FOR UPDATE
  USING ((created_by = auth.uid()) OR is_workspace_admin(workspace_id));

-- ==================== POLL OPTIONS ====================
CREATE TABLE IF NOT EXISTS public.poll_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES public.polls(id),
  title TEXT NOT NULL,
  description TEXT,
  attachment_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.poll_options ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS poll_options_select_member ON public.poll_options;
CREATE POLICY poll_options_select_member ON public.poll_options
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.polls p
      WHERE p.id = poll_options.poll_id
    )
  );

DROP POLICY IF EXISTS poll_options_insert_creator_admin ON public.poll_options;
CREATE POLICY poll_options_insert_creator_admin ON public.poll_options
  FOR INSERT
  WITH CHECK (is_poll_creator_or_workspace_admin(poll_id));

DROP POLICY IF EXISTS poll_options_update_creator_admin ON public.poll_options;
CREATE POLICY poll_options_update_creator_admin ON public.poll_options
  FOR UPDATE
  USING (is_poll_creator_or_workspace_admin(poll_id));

-- ==================== VOTES ====================
CREATE TABLE IF NOT EXISTS public.votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES public.polls(id),
  option_id UUID NOT NULL REFERENCES public.poll_options(id),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  confidence_score INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT votes_poll_id_user_id_key UNIQUE (poll_id, user_id)
);

ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS votes_select_member ON public.votes;
CREATE POLICY votes_select_member ON public.votes
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.polls p
      WHERE p.id = votes.poll_id
    )
  );

DROP POLICY IF EXISTS votes_insert_allowed_member ON public.votes;
CREATE POLICY votes_insert_allowed_member ON public.votes
  FOR INSERT
  WITH CHECK ((user_id = auth.uid()) AND user_team_in_poll(poll_id));

DROP POLICY IF EXISTS votes_update_own ON public.votes;
CREATE POLICY votes_update_own ON public.votes
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
