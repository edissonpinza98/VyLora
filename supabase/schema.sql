-- Vylora Supabase Database Schema DDL
-- This file defines the tables, relations, triggers, indexes, and RLS policies for Vylora.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =========================================================================
-- 1. TABLES DEFINITIONS
-- =========================================================================

-- PROFILES TABLE (extends auth.users)
create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    updated_at timestamp with time zone default timezone('utc'::text, now()),
    display_name text,
    age integer check (age >= 18),
    gender text check (gender in ('male', 'female', 'nonbinary', 'other')),
    preference text check (preference in ('male', 'female', 'everyone', 'other')),
    bio text,
    city text,
    interests text[] default '{}',
    languages text[] default '{}',
    studies text,
    job text,
    spotify_data jsonb default null,
    instagram_link text,
    status_emoji text,
    status_text text,
    has_pets boolean default false,
    smoker boolean default false,
    drinker boolean default false,
    wants_kids boolean default false,
    compatibility_traits jsonb default '{}',
    level integer default 1,
    xp integer default 0,
    points integer default 100,
    verification_status text default 'unverified' check (verification_status in ('unverified', 'pending', 'verified')),
    premium_until timestamp with time zone default null,
    is_admin boolean default false,
    last_seen_at timestamp with time zone default timezone('utc'::text, now())
);

-- PHOTOS TABLE
create table public.photos (
    id uuid primary key default gen_random_uuid(),
    profile_id uuid references public.profiles(id) on delete cascade not null,
    url text not null,
    sort_order integer default 0,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- LIKES TABLE
create table public.likes (
    id uuid primary key default gen_random_uuid(),
    from_profile_id uuid references public.profiles(id) on delete cascade not null,
    to_profile_id uuid references public.profiles(id) on delete cascade not null,
    type text not null check (type in ('like', 'dislike', 'superlike')),
    created_at timestamp with time zone default timezone('utc'::text, now()),
    constraint unique_like unique (from_profile_id, to_profile_id),
    constraint self_like_check check (from_profile_id <> to_profile_id)
);

-- MATCHES TABLE
create table public.matches (
    id uuid primary key default gen_random_uuid(),
    profile1_id uuid references public.profiles(id) on delete cascade not null,
    profile2_id uuid references public.profiles(id) on delete cascade not null,
    created_at timestamp with time zone default timezone('utc'::text, now()),
    last_message_at timestamp with time zone default timezone('utc'::text, now()),
    constraint unique_match unique (profile1_id, profile2_id),
    constraint self_match_check check (profile1_id < profile2_id)
);

-- MESSAGES TABLE
create table public.messages (
    id uuid primary key default gen_random_uuid(),
    match_id uuid references public.matches(id) on delete cascade not null,
    sender_id uuid references public.profiles(id) on delete cascade not null,
    content text,
    type text not null default 'text' check (type in ('text', 'photo', 'audio', 'video', 'gif', 'sticker')),
    status text not null default 'sent' check (status in ('sent', 'read')),
    replies_to uuid references public.messages(id) on delete set null,
    reactions jsonb default '{}', -- Format: {"like": ["uuid-1"], "heart": ["uuid-2"]}
    edited_at timestamp with time zone default null,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- NOTIFICATIONS TABLE
create table public.notifications (
    id uuid primary key default gen_random_uuid(),
    profile_id uuid references public.profiles(id) on delete cascade not null,
    type text not null check (type in ('like', 'match', 'message', 'achievement', 'system')),
    title text not null,
    content text not null,
    is_read boolean default false,
    data jsonb default '{}',
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- SUBSCRIPTIONS TABLE
create table public.subscriptions (
    id uuid primary key default gen_random_uuid(),
    profile_id uuid references public.profiles(id) on delete cascade not null,
    tier text not null default 'free' check (tier in ('free', 'premium')),
    is_active boolean default false,
    start_date timestamp with time zone default timezone('utc'::text, now()),
    end_date timestamp with time zone,
    stripe_subscription_id text
);

-- PAYMENTS TABLE
create table public.payments (
    id uuid primary key default gen_random_uuid(),
    profile_id uuid references public.profiles(id) on delete cascade not null,
    amount numeric(10,2) not null,
    status text not null,
    payment_method text,
    transaction_id text,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- BADGES TABLE
create table public.badges (
    id text primary key,
    name text not null,
    description text not null,
    icon text not null,
    xp_reward integer default 100,
    category text default 'general'
);

-- PROFILE BADGES (many-to-many)
create table public.profile_badges (
    profile_id uuid references public.profiles(id) on delete cascade not null,
    badge_id text references public.badges(id) on delete cascade not null,
    earned_at timestamp with time zone default timezone('utc'::text, now()),
    primary key (profile_id, badge_id)
);

-- MISSIONS TABLE
create table public.missions (
    id text primary key,
    title text not null,
    description text not null,
    xp_reward integer default 50,
    points_reward integer default 10,
    type text not null check (type in ('daily', 'weekly')),
    target_count integer default 1
);

-- PROFILE MISSIONS (many-to-many)
create table public.profile_missions (
    profile_id uuid references public.profiles(id) on delete cascade not null,
    badge_id text references public.badges(id) on delete cascade, -- Optional link to an unlocked badge
    mission_id text references public.missions(id) on delete cascade not null,
    progress integer default 0,
    completed boolean default false,
    last_updated timestamp with time zone default timezone('utc'::text, now()),
    primary key (profile_id, mission_id)
);

-- REPORTS TABLE
create table public.reports (
    id uuid primary key default gen_random_uuid(),
    reporter_id uuid references public.profiles(id) on delete set null,
    reported_id uuid references public.profiles(id) on delete cascade not null,
    reason text not null,
    details text,
    status text not null default 'pending' check (status in ('pending', 'resolved', 'dismissed')),
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- BLOCKS TABLE
create table public.blocks (
    id uuid primary key default gen_random_uuid(),
    blocker_id uuid references public.profiles(id) on delete cascade not null,
    blocked_id uuid references public.profiles(id) on delete cascade not null,
    created_at timestamp with time zone default timezone('utc'::text, now()),
    constraint unique_block unique (blocker_id, blocked_id),
    constraint self_block_check check (blocker_id <> blocked_id)
);

-- STORIES TABLE
create table public.stories (
    id uuid primary key default gen_random_uuid(),
    profile_id uuid references public.profiles(id) on delete cascade not null,
    media_url text not null,
    media_type text not null check (media_type in ('image', 'video')),
    expires_at timestamp with time zone not null,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- EVENTS TABLE
create table public.events (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    description text,
    cover_url text,
    location text not null,
    start_time timestamp with time zone not null,
    category text,
    max_participants integer default 100,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- EVENT PARTICIPANTS (many-to-many)
create table public.event_participants (
    event_id uuid references public.events(id) on delete cascade not null,
    profile_id uuid references public.profiles(id) on delete cascade not null,
    joined_at timestamp with time zone default timezone('utc'::text, now()),
    primary key (event_id, profile_id)
);

-- SETTINGS TABLE
create table public.settings (
    profile_id uuid primary key references public.profiles(id) on delete cascade,
    email_notifications boolean default true,
    push_notifications boolean default true,
    incognito_mode boolean default false,
    show_distance_in_km boolean default true,
    age_range_min integer default 18,
    age_range_max integer default 99,
    max_distance_km integer default 50
);


-- =========================================================================
-- 2. AUTOMATIC MATCHING & PROFILE CREATION TRIGGERS
-- =========================================================================

-- Trigger to create profile and settings when auth.users is created
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, age, gender, preference, verification_status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'age')::integer, 18),
    coalesce(new.raw_user_meta_data->>'gender', 'other'),
    'everyone',
    'unverified'
  );

  insert into public.settings (profile_id)
  values (new.id);

  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger to check if reciprocal like exists and automatically create match
create or replace function public.check_reciprocal_like()
returns trigger as $$
declare
  reciprocal_like_id uuid;
  p1_id uuid;
  p2_id uuid;
begin
  -- Search for reciprocal like (only if this is a 'like' or 'superlike')
  if new.type = 'like' or new.type = 'superlike' then
    select id into reciprocal_like_id 
    from public.likes
    where from_profile_id = new.to_profile_id 
      and to_profile_id = new.from_profile_id 
      and (type = 'like' or type = 'superlike');

    -- If found, create a match
    if reciprocal_like_id is not null then
      -- Maintain order: profile1_id < profile2_id
      if new.from_profile_id < new.to_profile_id then
        p1_id := new.from_profile_id;
        p2_id := new.to_profile_id;
      else
        p1_id := new.to_profile_id;
        p2_id := new.from_profile_id;
      end if;

      insert into public.matches (profile1_id, profile2_id)
      values (p1_id, p2_id)
      on conflict (profile1_id, profile2_id) do nothing;
      
      -- Insert notifications for both profiles
      insert into public.notifications (profile_id, type, title, content, data)
      values 
        (new.from_profile_id, 'match', '¡Tienes un nuevo Match!', 'Has conectado con alguien especial. ¡Escríbele!', json_build_object('matched_with', new.to_profile_id)),
        (new.to_profile_id, 'match', '¡Tienes un nuevo Match!', 'Has conectado con alguien especial. ¡Escríbele!', json_build_object('matched_with', new.from_profile_id));
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger check_match_on_like
  after insert on public.likes
  for each row execute procedure public.check_reciprocal_like();


-- =========================================================================
-- 3. INDEXES FOR PERFORMANCE
-- =========================================================================
create index idx_profiles_preferences on public.profiles (gender, preference);
create index idx_photos_profile_id on public.photos (profile_id);
create index idx_likes_from on public.likes (from_profile_id);
create index idx_likes_to on public.likes (to_profile_id);
create index idx_matches_p1 on public.matches (profile1_id);
create index idx_matches_p2 on public.matches (profile2_id);
create index idx_messages_match_id on public.messages (match_id);
create index idx_messages_created_at on public.messages (created_at desc);
create index idx_notifications_profile_id on public.notifications (profile_id, is_read);
create index idx_stories_profile_id on public.stories (profile_id);
create index idx_stories_expires_at on public.stories (expires_at);


-- =========================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.photos enable row level security;
alter table public.likes enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.badges enable row level security;
alter table public.profile_badges enable row level security;
alter table public.missions enable row level security;
alter table public.profile_missions enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;
alter table public.stories enable row level security;
alter table public.events enable row level security;
alter table public.event_participants enable row level security;
alter table public.settings enable row level security;

-- PROFILES POLICIES
create policy "Anyone can read profiles" on public.profiles 
    for select using (true);
create policy "Users can update their own profile" on public.profiles 
    for update using (auth.uid() = id);

-- PHOTOS POLICIES
create policy "Anyone can view photos" on public.photos 
    for select using (true);
create policy "Users can manage their own photos" on public.photos 
    for all using (auth.uid() = profile_id);

-- LIKES POLICIES
create policy "Users can view likes they made" on public.likes 
    for select using (auth.uid() = from_profile_id);
create policy "Users can make likes" on public.likes 
    for insert with check (auth.uid() = from_profile_id);

-- MATCHES POLICIES
create policy "Users can view matches they are part of" on public.matches 
    for select using (auth.uid() = profile1_id or auth.uid() = profile2_id);

-- MESSAGES POLICIES
create policy "Users can view messages in their matches" on public.messages 
    for select using (
        exists (
            select 1 from public.matches 
            where matches.id = messages.match_id 
              and (matches.profile1_id = auth.uid() or matches.profile2_id = auth.uid())
        )
    );
create policy "Users can send messages in their matches" on public.messages 
    for insert with check (
        auth.uid() = sender_id and exists (
            select 1 from public.matches 
            where matches.id = match_id 
              and (matches.profile1_id = auth.uid() or matches.profile2_id = auth.uid())
        )
    );
create policy "Users can update their own messages" on public.messages 
    for update using (auth.uid() = sender_id);

-- NOTIFICATIONS POLICIES
create policy "Users can view their own notifications" on public.notifications 
    for select using (auth.uid() = profile_id);
create policy "Users can update their own notifications" on public.notifications 
    for update using (auth.uid() = profile_id);

-- SETTINGS POLICIES
create policy "Users can view their own settings" on public.settings 
    for select using (auth.uid() = profile_id);
create policy "Users can update their own settings" on public.settings 
    for update using (auth.uid() = profile_id);

-- STORIES POLICIES
create policy "Anyone can view stories" on public.stories 
    for select using (expires_at > now());
create policy "Users can insert stories" on public.stories 
    for insert with check (auth.uid() = profile_id);
create policy "Users can delete their own stories" on public.stories 
    for delete using (auth.uid() = profile_id);

-- SEED DATA (Missions and Badges)
insert into public.badges (id, name, description, icon, xp_reward, category) values
('first_match', 'Primer Flechazo', 'Consigue tu primer match en Vylora', 'SparklesIcon', 100, 'social'),
('icebreaker_master', 'Rompehielos Experto', 'Utiliza el asistente de IA 5 veces', 'ChatBubbleBottomCenterTextIcon', 150, 'ai'),
('profile_complete', 'Libro Abierto', 'Completa el 100% de tu perfil', 'UserIcon', 200, 'profile'),
('daily_streak_5', 'Fiel Conector', 'Inicia sesión durante 5 días seguidos', 'FireIcon', 250, 'gamification'),
('verified_user', 'Auténtico', 'Verifica tu identidad con verificación facial', 'CheckBadgeIcon', 300, 'safety')
on conflict (id) do nothing;

insert into public.missions (id, title, description, xp_reward, points_reward, type, target_count) values
('daily_login', 'Conexión Diaria', 'Entra a Vylora hoy', 50, 10, 'daily', 1),
('send_3_messages', 'Conversador nato', 'Envía 3 mensajes en un chat', 100, 20, 'daily', 3),
('swipe_10', 'Explorando horizontes', 'Desliza en 10 perfiles en Descubrir', 80, 15, 'daily', 10),
('use_ai_helper', 'Asistente de Cupido', 'Usa la sugerencia de IA para romper el hielo', 120, 25, 'daily', 1)
on conflict (id) do nothing;


-- =========================================================================
-- 5. RPC FUNCTIONS (Stored Procedures)
-- =========================================================================

-- Get compatible profiles based on preferences and location
create or replace function public.get_compatible_profiles(
  user_id uuid,
  limit_count integer default 50
)
returns table (
  id uuid,
  display_name text,
  age integer,
  city text,
  bio text,
  interests text[],
  photos jsonb,
  compatibility_score numeric
)
language sql
security definer
as $$
  select
    p.id,
    p.display_name,
    p.age,
    p.city,
    p.bio,
    p.interests,
    (select jsonb_agg(jsonb_build_object('url', url, 'sort_order', sort_order)) from photos where profile_id = p.id) as photos,
    -- Calculate compatibility score based on shared interests
    (
      case
        when p.interests is null then 0
        else (select count(*) from unnest(p.interests) as i1 where i1 = any(up.interests))::numeric
      end +
      -- Age proximity bonus
      case
        when abs(p.age - up.age) <= 5 then 10
        when abs(p.age - up.age) <= 10 then 5
        else 0
      end
    ) as compatibility_score
  from public.profiles p
  join public.profiles up on up.id = user_id
  where p.id != user_id
    and p.verification_status = 'verified'
    and (
      up.preference = 'everyone'
      or (up.preference = 'male' and p.gender = 'male')
      or (up.preference = 'female' and p.gender = 'female')
    )
    and (
      p.preference = 'everyone'
      or (p.preference = 'male' and up.gender = 'male')
      or (p.preference = 'female' and up.gender = 'female')
    )
  order by compatibility_score desc, p.last_seen_at desc
  limit limit_count;
$$;

-- Add XP to user profile
create or replace function public.add_xp(user_id uuid, xp_amount integer)
returns void
language plpgsql
security definer
as $$
begin
  update public.profiles
  set xp = xp + xp_amount,
      points = points + (xp_amount / 10),
      updated_at = now()
  where id = user_id;
  
  -- Check for level up
  update public.profiles
  set level = level + 1
  where id = user_id
    and xp >= (level * 500);
end;
$$;

-- Get unread message count for a match
create or replace function public.get_unread_count(match_id uuid, user_id uuid)
returns integer
language sql
security definer
as $$
  select count(*)
  from public.messages m
  join public.matches mat on mat.id = m.match_id
  where m.match_id = match_id
    and m.sender_id != user_id
    and m.status = 'sent';
$$;

-- Search profiles by interests
create or replace function public.search_by_interests(
  search_interests text[],
  user_id uuid,
  limit_count integer default 20
)
returns table (
  id uuid,
  display_name text,
  age integer,
  city text,
  interests text[],
  photos jsonb
)
language sql
security definer
as $$
  select
    p.id,
    p.display_name,
    p.age,
    p.city,
    p.interests,
    (select jsonb_agg(jsonb_build_object('url', url, 'sort_order', sort_order)) from photos where profile_id = p.id) as photos
  from public.profiles p
  where p.id != user_id
    and p.interests && search_interests
  order by array_length(array_intersect(p.interests, search_interests), 1) desc
  limit limit_count;
$$;

-- Grant execute permissions on RPC functions
grant execute on function public.get_compatible_profiles to authenticated;
grant execute on function public.add_xp to authenticated;
grant execute on function public.get_unread_count to authenticated;
grant execute on function public.search_by_interests to authenticated;
