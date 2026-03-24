export type Designation = 'PM' | 'Designer' | 'Developer' | 'Researcher' | 'Founder' | 'Other';
export type PollType = string;
export type PollStatus = string;
export type MemberRole = string;

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  designation: Designation;
  created_at: string;
  updated_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  team_id: string | null;
  role: MemberRole;
  joined_at: string;
}

export interface Team {
  id: string;
  workspace_id: string;
  name: string;
  type: string;
  created_at: string;
  updated_at: string;
}

export interface Poll {
  id: string;
  workspace_id: string;
  created_by: string;
  weighting_model_id: string | null;
  title: string;
  description: string | null;
  poll_type: PollType;
  is_anonymous: boolean;
  requires_confidence: boolean;
  requires_reasoning: boolean;
  deadline_at: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface PollOption {
  id: string;
  poll_id: string;
  title: string;
  description: string | null;
  attachment_url: string | null;
  display_order: number;
  created_at: string;
}

export interface Vote {
  id: string;
  poll_id: string;
  option_id: string;
  user_id: string;
  confidence_score: number | null;
  created_at: string;
  updated_at: string;
}
