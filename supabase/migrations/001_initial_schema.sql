-- FoundIt — Initial schema (Phase 2)
-- Reversible where practical. Run against a fresh Supabase project.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users not null,
  full_name text,
  email text,
  role text not null default 'user' check (role in ('user','moderator','administrator')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- communities
-- ---------------------------------------------------------------------------
create table communities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  public_identifier text unique not null,
  approximate_location text,
  visibility text not null default 'public' check (visibility in ('public','restricted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- community_memberships
-- ---------------------------------------------------------------------------
create table community_memberships (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references communities on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  role text not null default 'member' check (role in ('member','moderator')),
  created_at timestamptz not null default now(),
  unique (community_id, user_id)
);

-- ---------------------------------------------------------------------------
-- items
-- ---------------------------------------------------------------------------
create table items (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles on delete cascade,
  community_id uuid not null references communities on delete cascade,
  title text not null,
  category text not null,
  description text not null,
  colour text not null,
  brand text,
  approximate_location text not null,
  date_lost_or_found date not null,
  approximate_time text,
  type text not null check (type in ('lost','found')),
  status text not null default 'active' check (status in ('active','resolved','expired','deleted','unavailable')),
  safe_handover_location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz
);

-- ---------------------------------------------------------------------------
-- item_images
-- ---------------------------------------------------------------------------
create table item_images (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items on delete cascade,
  storage_path text not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- item_private_details
-- ---------------------------------------------------------------------------
create table item_private_details (
  id uuid primary key default gen_random_uuid(),
  item_id uuid unique not null references items on delete cascade,
  serial_number text,
  id_number text,
  owner_contact text,
  identifying_marks text,
  other_evidence text,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- claims
-- ---------------------------------------------------------------------------
create table claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items on delete cascade,
  claimant_id uuid not null references profiles on delete cascade,
  claim_type text not null default 'ownership' check (claim_type = 'ownership'),
  identifying_details text not null,
  evidence_notes text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','cancelled','completed')),
  reviewed_by uuid references profiles,
  reviewed_at timestamptz,
  decision_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- matches
-- ---------------------------------------------------------------------------
create table matches (
  id uuid primary key default gen_random_uuid(),
  lost_item_id uuid not null references items on delete cascade,
  found_item_id uuid not null references items on delete cascade,
  score integer not null check (score >= 0 and score <= 100),
  category_score integer not null default 0,
  location_score integer not null default 0,
  date_score integer not null default 0,
  description_score integer not null default 0,
  colour_brand_score integer not null default 0,
  created_at timestamptz not null default now(),
  unique (lost_item_id, found_item_id)
);

-- ---------------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------------
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  type text not null check (type in ('match','claim_new','claim_status','recovery','expiration')),
  title text not null,
  body text not null,
  read boolean not null default false,
  link text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- moderation_reports
-- ---------------------------------------------------------------------------
create table moderation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles on delete cascade,
  reported_item_id uuid references items on delete set null,
  reported_claim_id uuid references claims on delete set null,
  reported_user_id uuid references profiles on delete set null,
  reason text not null,
  status text not null default 'open' check (status in ('open','reviewed','dismissed')),
  reviewed_by uuid references profiles,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- audit_logs
-- ---------------------------------------------------------------------------
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles on delete set null,
  action text not null,
  target_type text not null,
  target_id text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create or replace function public.update_updated_at_column()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on profiles for each row execute function public.update_updated_at_column();
create trigger communities_updated_at before update on communities for each row execute function public.update_updated_at_column();
create trigger items_updated_at before update on items for each row execute function public.update_updated_at_column();
create trigger item_private_details_updated_at before update on item_private_details for each row execute function public.update_updated_at_column();
create trigger claims_updated_at before update on claims for each row execute function public.update_updated_at_column();

-- ---------------------------------------------------------------------------
-- indexes
-- ---------------------------------------------------------------------------
create index items_community_status_idx on items(community_id, status);
create index items_type_status_idx on items(type, status);
create index items_community_type_status_idx on items(community_id, type, status);
create index claims_item_idx on claims(item_id);
create index claims_status_idx on claims(status);
create index notifications_user_read_idx on notifications(user_id, read);
create index matches_lost_item_idx on matches(lost_item_id);
create index matches_found_item_idx on matches(found_item_id);
create index item_images_item_idx on item_images(item_id);

-- prevent multiple approved claims per item
create unique index claims_one_approved_per_item_idx on claims(item_id) where status = 'approved';

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table profiles enable row level security;
alter table communities enable row level security;
alter table community_memberships enable row level security;
alter table items enable row level security;
alter table item_images enable row level security;
alter table item_private_details enable row level security;
alter table claims enable row level security;
alter table matches enable row level security;
alter table notifications enable row level security;
alter table moderation_reports enable row level security;
alter table audit_logs enable row level security;

-- profiles
create policy profiles_public_read on profiles
  for select using (true);
create policy profiles_insert_own on profiles
  for insert with check (auth.uid() = id);
create policy profiles_update_own_or_admin on profiles
  for update using (
    auth.uid() = id
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );
create policy profiles_delete_admin on profiles
  for delete using (
    exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );

-- communities
create policy communities_public_read on communities
  for select using (true);
create policy communities_manage_admin on communities
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  )
  with check (
    exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );

-- community_memberships
create policy memberships_public_read on community_memberships
  for select using (true);
create policy memberships_insert_own on community_memberships
  for insert with check (auth.uid() = user_id);
create policy memberships_manage on community_memberships
  for all using (
    auth.uid() = user_id
    or exists (
      select 1 from community_memberships cm
      where cm.community_id = community_memberships.community_id
        and cm.user_id = auth.uid()
        and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  )
  with check (
    auth.uid() = user_id
    or exists (
      select 1 from community_memberships cm
      where cm.community_id = community_memberships.community_id
        and cm.user_id = auth.uid()
        and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );

-- items
create policy items_public_read_active on items
  for select using (status = 'active');
create policy items_read_owner_or_moderator on items
  for select using (
    reporter_id = auth.uid()
    or exists (
      select 1 from community_memberships cm
      where cm.community_id = items.community_id
        and cm.user_id = auth.uid()
        and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );
create policy items_insert_own on items
  for insert with check (auth.uid() = reporter_id);
create policy items_update_owner_or_moderator on items
  for update using (
    reporter_id = auth.uid()
    or exists (
      select 1 from community_memberships cm
      where cm.community_id = items.community_id
        and cm.user_id = auth.uid()
        and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );
create policy items_delete_owner_or_moderator on items
  for delete using (
    reporter_id = auth.uid()
    or exists (
      select 1 from community_memberships cm
      where cm.community_id = items.community_id
        and cm.user_id = auth.uid()
        and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );

-- item_images
create policy item_images_public_read_public on item_images
  for select using (is_public = true);
create policy item_images_read_owner_or_moderator on item_images
  for select using (
    exists (select 1 from items where items.id = item_images.item_id and items.reporter_id = auth.uid())
    or exists (
      select 1 from items i
      join community_memberships cm on cm.community_id = i.community_id
      where i.id = item_images.item_id and cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );
create policy item_images_insert_reporter on item_images
  for insert with check (
    exists (select 1 from items where items.id = item_images.item_id and items.reporter_id = auth.uid())
  );
create policy item_images_delete_owner_or_moderator on item_images
  for delete using (
    exists (select 1 from items where items.id = item_images.item_id and items.reporter_id = auth.uid())
    or exists (
      select 1 from items i
      join community_memberships cm on cm.community_id = i.community_id
      where i.id = item_images.item_id and cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );

-- item_private_details
create policy private_details_read_owner_or_moderator on item_private_details
  for select using (
    exists (select 1 from items where items.id = item_private_details.item_id and items.reporter_id = auth.uid())
    or exists (
      select 1 from items i
      join community_memberships cm on cm.community_id = i.community_id
      where i.id = item_private_details.item_id and cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );
create policy private_details_insert_owner on item_private_details
  for insert with check (
    exists (select 1 from items where items.id = item_private_details.item_id and items.reporter_id = auth.uid())
  );
create policy private_details_update_owner on item_private_details
  for update using (
    exists (select 1 from items where items.id = item_private_details.item_id and items.reporter_id = auth.uid())
  );
create policy private_details_delete_owner_or_moderator on item_private_details
  for delete using (
    exists (select 1 from items where items.id = item_private_details.item_id and items.reporter_id = auth.uid())
    or exists (
      select 1 from items i
      join community_memberships cm on cm.community_id = i.community_id
      where i.id = item_private_details.item_id and cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );

-- claims
create policy claims_read_authorized on claims
  for select using (
    claimant_id = auth.uid()
    or exists (select 1 from items where items.id = claims.item_id and items.reporter_id = auth.uid())
    or exists (
      select 1 from items i
      join community_memberships cm on cm.community_id = i.community_id
      where i.id = claims.item_id and cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );
create policy claims_insert_claimant on claims
  for insert with check (auth.uid() = claimant_id);
create policy claims_update_status_moderator_or_admin on claims
  for update using (
    exists (
      select 1 from items i
      join community_memberships cm on cm.community_id = i.community_id
      where i.id = claims.item_id and cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );

-- matches
create policy matches_read_authorized on matches
  for select using (
    exists (select 1 from items i where i.id = matches.lost_item_id and i.reporter_id = auth.uid())
    or exists (select 1 from items i where i.id = matches.found_item_id and i.reporter_id = auth.uid())
    or exists (
      select 1 from items i
      join community_memberships cm on cm.community_id = i.community_id
      where i.id = matches.lost_item_id and cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (
      select 1 from items i
      join community_memberships cm on cm.community_id = i.community_id
      where i.id = matches.found_item_id and cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );
create policy matches_insert_service on matches
  for insert with check (false);
create policy matches_update_service on matches
  for update using (false);

-- notifications
create policy notifications_read_own on notifications
  for select using (user_id = auth.uid());
create policy notifications_insert_service on notifications
  for insert with check (false);
create policy notifications_update_own on notifications
  for update using (user_id = auth.uid());

-- moderation_reports
create policy moderation_reports_read on moderation_reports
  for select using (
    reporter_id = auth.uid()
    or exists (
      select 1 from community_memberships cm
      where cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );
create policy moderation_reports_insert_auth on moderation_reports
  for insert with check (auth.uid() = reporter_id);
create policy moderation_reports_update_mod_or_admin on moderation_reports
  for update using (
    exists (
      select 1 from community_memberships cm
      where cm.user_id = auth.uid() and cm.role = 'moderator'
    )
    or exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );

-- audit_logs
create policy audit_logs_read_admin on audit_logs
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'administrator')
  );
create policy audit_logs_insert_service on audit_logs
  for insert with check (false);

-- ---------------------------------------------------------------------------
-- Transactional claim decision (database function)
-- ---------------------------------------------------------------------------
create or replace function public.claim_decide(
  p_claim_id uuid,
  p_status text,
  p_reviewed_by uuid,
  p_decision_reason text
) returns void language plpgsql security definer as $$
declare
  v_item_id uuid;
  v_claimant_id uuid;
  v_community_id uuid;
  v_old_status text;
begin
  select item_id, claimant_id into v_item_id, v_claimant_id from claims where id = p_claim_id;
  if not found then
    raise exception 'claim not found';
  end if;

  select status into v_old_status from claims where id = p_claim_id;

  -- completed is terminal; only pending/approved/rejected/cancelled transitions allowed
  if p_status not in ('approved','rejected','cancelled','completed') then
    raise exception 'invalid claim status';
  end if;

  -- a claimant may cancel their own pending claim
  if p_status = 'cancelled' then
    if p_reviewed_by <> v_claimant_id and v_old_status <> 'cancelled' then
      if not (
        exists (select 1 from profiles where id = p_reviewed_by and role = 'administrator')
        or exists (
          select 1 from items i
          join community_memberships cm on cm.community_id = i.community_id
          where i.id = v_item_id and cm.user_id = p_reviewed_by and cm.role = 'moderator'
        )
      ) then
        raise exception 'not authorized to cancel this claim';
      end if;
    end if;
  else
    -- approve/reject/completed: only community moderator or administrator
    if not (
      exists (select 1 from profiles where id = p_reviewed_by and role = 'administrator')
      or exists (
        select 1 from items i
        join community_memberships cm on cm.community_id = i.community_id
        where i.id = v_item_id and cm.user_id = p_reviewed_by and cm.role = 'moderator'
      )
    ) then
      raise exception 'not authorized to decide this claim';
    end if;

    -- prevent multiple approved claims per item
    if p_status = 'approved' then
      perform 1 from claims where item_id = v_item_id and status = 'approved' and id <> p_claim_id;
      if found then
        raise exception 'item already has an approved claim';
      end if;
    end if;
  end if;

  update claims
  set status = p_status,
      reviewed_by = p_reviewed_by,
      reviewed_at = now(),
      decision_reason = p_decision_reason,
      updated_at = now()
  where id = p_claim_id;

  if p_status = 'approved' then
    update items set status = 'resolved', updated_at = now() where id = v_item_id;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Seed: single campus community (no real personal data)
-- ---------------------------------------------------------------------------
insert into communities (name, description, public_identifier, approximate_location, visibility)
values (
  'Main Campus',
  'Default campus community for lost-and-found reports.',
  'main-campus',
  'Campus grounds',
  'public'
) on conflict (public_identifier) do nothing;

-- ---------------------------------------------------------------------------
-- Storage bucket: item-images (public read)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('item-images', 'item-images', true)
on conflict (id) do nothing;

create policy storage_item_images_public_read on storage.objects
  for select using (bucket_id = 'item-images');
create policy storage_item_images_insert_auth on storage.objects
  for insert with check (bucket_id = 'item-images' and auth.uid() is not null);
create policy storage_item_images_delete_owner on storage.objects
  for delete using (bucket_id = 'item-images' and auth.uid() is not null);
