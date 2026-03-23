-- ─────────────────────────────────────────
-- 1. PROFILES  (one row per auth user)
-- ─────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text not null unique,
  full_name   text,
  avatar_url  text,
  bio         text,
  created_at  timestamptz not null default now()
);

-- Auto-create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────
-- 2. CATEGORIES
-- ─────────────────────────────────────────
create table public.categories (
  id    serial primary key,
  slug  text not null unique,
  name  text not null,
  icon  text
);

insert into public.categories (slug, name, icon) values
  ('health',      'Health & Wellness',  '🏥'),
  ('education',   'Education',          '📚'),
  ('parenting',   'Parenting Tips',     '👶'),
  ('events',      'Events',             '📅'),
  ('marketplace', 'Marketplace',        '🛍️'),
  ('food',        'Food & Recipes',     '🍽️'),
  ('local',       'Local Community',    '📍'),
  ('general',     'General',            '💬');

-- ─────────────────────────────────────────
-- 3. POSTS
-- ─────────────────────────────────────────
create type public.post_type as enum ('question', 'event', 'sale', 'recommendation');

create table public.posts (
  id              uuid primary key default gen_random_uuid(),
  author_id       uuid not null references public.profiles(id) on delete cascade,
  category_id     int  not null references public.categories(id),
  type            public.post_type not null,
  title           text not null,
  body            text not null,
  event_date      timestamptz,
  event_location  text,
  price           numeric(10,2),
  relevance_score numeric(5,2) not null default 3.0,
  is_resolved     boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index posts_category_id_idx  on public.posts(category_id);
create index posts_type_idx         on public.posts(type);
create index posts_relevance_idx    on public.posts(relevance_score desc);
create index posts_created_at_idx   on public.posts(created_at desc);

alter table public.posts
  add column fts tsvector
    generated always as (to_tsvector('english', title || ' ' || body)) stored;
create index posts_fts_idx on public.posts using gin(fts);

-- ─────────────────────────────────────────
-- 4. POST RATINGS
-- ─────────────────────────────────────────
create table public.post_ratings (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  score      smallint not null check (score between 1 and 5),
  created_at timestamptz not null default now(),
  unique(post_id, user_id)
);

create or replace function public.update_post_relevance()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_post_id uuid;
  v_avg     numeric;
  v_count   int;
begin
  v_post_id := coalesce(new.post_id, old.post_id);
  select avg(score), count(*) into v_avg, v_count
    from public.post_ratings where post_id = v_post_id;
  update public.posts
    set relevance_score = (coalesce(v_avg, 3) * coalesce(v_count, 0) + 3 * 5.0)
                          / (coalesce(v_count, 0) + 5.0),
        updated_at = now()
    where id = v_post_id;
  return coalesce(new, old);
end;
$$;

create trigger on_post_rating_change
  after insert or update or delete on public.post_ratings
  for each row execute procedure public.update_post_relevance();

-- ─────────────────────────────────────────
-- 5. COMMENTS
-- ─────────────────────────────────────────
create table public.comments (
  id              uuid primary key default gen_random_uuid(),
  post_id         uuid not null references public.posts(id) on delete cascade,
  author_id       uuid not null references public.profiles(id) on delete cascade,
  parent_id       uuid references public.comments(id) on delete cascade,
  body            text not null,
  relevance_score numeric(5,2) not null default 3.0,
  created_at      timestamptz not null default now()
);

create index comments_post_id_idx   on public.comments(post_id);
create index comments_parent_id_idx on public.comments(parent_id);

-- ─────────────────────────────────────────
-- 6. COMMENT RATINGS
-- ─────────────────────────────────────────
create table public.comment_ratings (
  id         uuid primary key default gen_random_uuid(),
  comment_id uuid not null references public.comments(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  score      smallint not null check (score between 1 and 5),
  created_at timestamptz not null default now(),
  unique(comment_id, user_id)
);

create or replace function public.update_comment_relevance()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_comment_id uuid;
  v_avg        numeric;
  v_count      int;
begin
  v_comment_id := coalesce(new.comment_id, old.comment_id);
  select avg(score), count(*) into v_avg, v_count
    from public.comment_ratings where comment_id = v_comment_id;
  update public.comments
    set relevance_score = (coalesce(v_avg, 3) * coalesce(v_count, 0) + 3 * 5.0)
                          / (coalesce(v_count, 0) + 5.0)
    where id = v_comment_id;
  return coalesce(new, old);
end;
$$;

create trigger on_comment_rating_change
  after insert or update or delete on public.comment_ratings
  for each row execute procedure public.update_comment_relevance();

-- ─────────────────────────────────────────
-- 7. ROW LEVEL SECURITY
-- ─────────────────────────────────────────
alter table public.profiles        enable row level security;
alter table public.categories      enable row level security;
alter table public.posts           enable row level security;
alter table public.post_ratings    enable row level security;
alter table public.comments        enable row level security;
alter table public.comment_ratings enable row level security;

-- PROFILES
create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- CATEGORIES
create policy "Categories are viewable by everyone"
  on public.categories for select using (true);

-- POSTS
create policy "Posts are viewable by everyone"
  on public.posts for select using (true);
create policy "Authenticated users can create posts"
  on public.posts for insert with check (auth.uid() = author_id);
create policy "Authors can update their own posts"
  on public.posts for update using (auth.uid() = author_id);
create policy "Authors can delete their own posts"
  on public.posts for delete using (auth.uid() = author_id);

-- POST RATINGS
create policy "Ratings are viewable by everyone"
  on public.post_ratings for select using (true);
create policy "Authenticated users can rate posts"
  on public.post_ratings for insert with check (auth.uid() = user_id);
create policy "Users can update their own ratings"
  on public.post_ratings for update using (auth.uid() = user_id);
create policy "Users can delete their own ratings"
  on public.post_ratings for delete using (auth.uid() = user_id);

-- COMMENTS
create policy "Comments are viewable by everyone"
  on public.comments for select using (true);
create policy "Authenticated users can comment"
  on public.comments for insert with check (auth.uid() = author_id);
create policy "Authors can update their own comments"
  on public.comments for update using (auth.uid() = author_id);
create policy "Authors can delete their own comments"
  on public.comments for delete using (auth.uid() = author_id);

-- COMMENT RATINGS
create policy "Comment ratings viewable by everyone"
  on public.comment_ratings for select using (true);
create policy "Authenticated users can rate comments"
  on public.comment_ratings for insert with check (auth.uid() = user_id);
create policy "Users can update their own comment ratings"
  on public.comment_ratings for update using (auth.uid() = user_id);
create policy "Users can delete their own comment ratings"
  on public.comment_ratings for delete using (auth.uid() = user_id);
