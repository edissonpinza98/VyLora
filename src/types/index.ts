// TypeScript Domain Types for Vylora

export interface Profile {
  id: string;
  updated_at?: string;
  display_name: string;
  age: number;
  gender: 'male' | 'female' | 'nonbinary' | 'other';
  preference: 'male' | 'female' | 'everyone' | 'other';
  bio: string;
  city: string;
  interests: string[];
  languages: string[];
  studies?: string;
  job?: string;
  spotify_data?: {
    trackName?: string;
    artistName?: string;
    albumArt?: string;
  } | null;
  instagram_link?: string;
  status_emoji?: string;
  status_text?: string;
  has_pets: boolean;
  smoker: boolean;
  drinker: boolean;
  wants_kids: boolean;
  compatibility_traits?: Record<string, number>;
  level: number;
  xp: number;
  points: number;
  verification_status: 'unverified' | 'pending' | 'verified';
  premium_until?: string | null;
  is_admin: boolean;
  last_seen_at?: string;
  photos?: Photo[];
}

export interface Photo {
  id: string;
  profile_id: string;
  url: string;
  sort_order: number;
  created_at?: string;
}

export interface Like {
  id: string;
  from_profile_id: string;
  to_profile_id: string;
  type: 'like' | 'dislike' | 'superlike';
  created_at?: string;
}

export interface Match {
  id: string;
  profile1_id: string;
  profile2_id: string;
  created_at: string;
  last_message_at: string;
  // Hydrated properties
  profile?: Profile;
  lastMessage?: Message;
  unreadCount?: number;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  type: 'text' | 'photo' | 'audio' | 'video' | 'gif' | 'sticker';
  status: 'sent' | 'read';
  replies_to?: string | null;
  reactions: Record<string, string[]>; // e.g. {"heart": ["user_id_1"], "like": ["user_id_2"]}
  edited_at?: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  profile_id: string;
  type: 'like' | 'match' | 'message' | 'achievement' | 'system';
  title: string;
  content: string;
  is_read: boolean;
  data: Record<string, any>;
  created_at: string;
}

export interface Subscription {
  id: string;
  profile_id: string;
  tier: 'free' | 'premium';
  is_active: boolean;
  start_date: string;
  end_date?: string;
  stripe_subscription_id?: string;
}

export interface Payment {
  id: string;
  profile_id: string;
  amount: number;
  status: string;
  payment_method?: string;
  transaction_id?: string;
  created_at: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  xp_reward: number;
  category: string;
}

export interface ProfileBadge {
  profile_id: string;
  badge_id: string;
  earned_at: string;
  badge?: Badge;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  xp_reward: number;
  points_reward: number;
  type: 'daily' | 'weekly';
  target_count: number;
}

export interface ProfileMission {
  profile_id: string;
  mission_id: string;
  progress: number;
  completed: boolean;
  last_updated: string;
  mission?: Mission;
}

export interface Report {
  id: string;
  reporter_id?: string;
  reported_id: string;
  reason: string;
  details?: string;
  status: 'pending' | 'resolved' | 'dismissed';
  created_at: string;
}

export interface Block {
  id: string;
  blocker_id: string;
  blocked_id: string;
  created_at: string;
}

export interface Story {
  id: string;
  profile_id: string;
  media_url: string;
  media_type: 'image' | 'video';
  expires_at: string;
  created_at: string;
  // Hydrated property
  profile?: Profile;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  cover_url?: string;
  location: string;
  start_time: string;
  category?: string;
  max_participants: number;
  created_at: string;
  participantsCount?: number;
}

export interface Settings {
  profile_id: string;
  email_notifications: boolean;
  push_notifications: boolean;
  incognito_mode: boolean;
  show_distance_in_km: boolean;
  age_range_min: number;
  age_range_max: number;
  max_distance_km: number;
}
