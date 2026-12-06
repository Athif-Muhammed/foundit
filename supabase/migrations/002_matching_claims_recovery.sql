begin;

create function public.is_community_moderator(p_community_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.community_memberships
    where community_id = p_community_id and user_id = auth.uid() and role = 'moderator'
  );
$$;

revoke execute on function public.is_community_moderator(uuid) from public, anon, authenticated;
grant execute on function public.is_community_moderator(uuid) to authenticated;

drop policy memberships_manage on public.community_memberships;
drop policy memberships_insert_own on public.community_memberships;
create policy memberships_join_as_member on public.community_memberships
  for insert to authenticated with check (user_id = auth.uid() and role = 'member'
    and exists (select 1 from public.communities where id = community_id and visibility = 'public'));
create policy memberships_leave_own on public.community_memberships
  for delete to authenticated using (user_id = auth.uid());
create policy memberships_manage_admin on public.community_memberships
  for all to authenticated using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'administrator')
  );
create policy memberships_delete_moderator on public.community_memberships
  for delete to authenticated using (public.is_community_moderator(community_id));

drop policy profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (id = auth.uid() and role = 'user');

create function public.guard_profile_role()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.role is distinct from old.role and current_user in ('anon', 'authenticated')
    and not exists (select 1 from public.profiles where id = auth.uid() and role = 'administrator')
  then
    raise exception 'Only administrators can assign roles' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_role before update on public.profiles
  for each row execute function public.guard_profile_role();

drop policy items_public_read_active on public.items;
create policy items_public_read_active on public.items
  for select using (status = 'active' and (
    exists (select 1 from public.communities where id = community_id and visibility = 'public')
    or exists (select 1 from public.community_memberships where community_id = items.community_id and user_id = auth.uid())
  ));

drop policy claims_insert_claimant on public.claims;
drop policy claims_update_status_moderator_or_admin on public.claims;
revoke insert, update, delete on public.claims from anon, authenticated;
revoke insert, update, delete on public.notifications from anon, authenticated;
grant update (read) on public.notifications to authenticated;

alter table public.items alter column date_lost_or_found drop not null;

drop policy items_insert_own on public.items;
create policy items_insert_own on public.items
  for insert to authenticated with check (reporter_id = auth.uid() and status = 'active' and (
    exists (select 1 from public.communities where id = community_id and visibility = 'public')
    or exists (select 1 from public.community_memberships where community_id = items.community_id and user_id = auth.uid())
    or exists (select 1 from public.profiles where id = auth.uid() and role = 'administrator')
  ));

revoke update on public.items from anon, authenticated;
grant update (title, category, description, colour, brand, approximate_location,
  date_lost_or_found, approximate_time, status, safe_handover_location) on public.items to authenticated;

alter table public.claims
  add column returned_at timestamptz,
  add column returned_by uuid references public.profiles(id) on delete set null;

create function public.claim_submit(p_item_id uuid, p_identifying_details text, p_evidence_notes text)
returns public.claims language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_item public.items;
  v_claim public.claims;
begin
  if not exists (select 1 from auth.users where id = v_actor and email_confirmed_at is not null) then
    raise exception 'Verified account required' using errcode = '42501';
  end if;

  if p_identifying_details is null or char_length(btrim(p_identifying_details)) < 5
    or char_length(p_identifying_details) > 2000 or char_length(p_evidence_notes) > 2000
  then
    raise exception 'Invalid claim evidence' using errcode = '22023';
  end if;

  select * into v_item from public.items where id = p_item_id for update;
  if not found or v_item.type <> 'found' or v_item.status <> 'active' or v_item.reporter_id = v_actor
    or not (
      exists (select 1 from public.communities where id = v_item.community_id and visibility = 'public')
      or exists (select 1 from public.community_memberships where community_id = v_item.community_id and user_id = v_actor)
      or exists (select 1 from public.profiles where id = v_actor and role = 'administrator')
    )
  then
    raise exception 'Item unavailable for claims' using errcode = '42501';
  end if;

  if exists (
    select 1 from public.claims where item_id = p_item_id
      and (status in ('approved', 'completed') or (claimant_id = v_actor and status = 'pending'))
  ) then
    raise exception 'Item already has a claim in progress or a recorded return' using errcode = '23505';
  end if;

  insert into public.claims (item_id, claimant_id, identifying_details, evidence_notes)
    values (p_item_id, v_actor, p_identifying_details, p_evidence_notes) returning * into v_claim;

  insert into public.notifications (user_id, type, title, body, link)
    values (v_item.reporter_id, 'claim_new', 'New ownership claim',
      'Review the ownership claim for your found item.', '/dashboard');

  return v_claim;
end;
$$;

create or replace function public.claim_decide(
  p_claim_id uuid, p_status text, p_reviewed_by uuid, p_decision_reason text
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_item public.items;
  v_claim public.claims;
  v_can_review boolean;
  v_title text;
  v_type text := 'claim_status';
begin
  if v_actor is null or p_reviewed_by is distinct from v_actor then
    raise exception 'Claim access denied' using errcode = '42501';
  end if;

  select i.* into v_item from public.items i
    join public.claims c on c.item_id = i.id where c.id = p_claim_id for update of i;
  select * into v_claim from public.claims where id = p_claim_id for update;

  if not found then
    raise exception 'Claim access denied' using errcode = '42501';
  end if;

  v_can_review := v_actor <> v_claim.claimant_id and (
    v_actor = v_item.reporter_id or public.is_community_moderator(v_item.community_id)
    or exists (select 1 from public.profiles where id = v_actor and role = 'administrator')
  );
  if not (v_can_review or (v_actor = v_claim.claimant_id and p_status is not distinct from 'cancelled')) then
    raise exception 'Claim access denied' using errcode = '42501';
  end if;

  if char_length(p_decision_reason) > 1000 or not coalesce((
    (v_claim.status = 'pending' and p_status in ('approved', 'rejected', 'cancelled'))
    or (v_claim.status = 'rejected' and p_status = 'cancelled')
    or (v_claim.status = 'approved' and p_status = 'completed')
  ), false) then
    raise exception 'Invalid claim transition' using errcode = '22023';
  end if;

  if p_status = 'approved' then
    if v_item.type <> 'found' or v_item.status <> 'active' or exists (
      select 1 from public.claims where item_id = v_item.id and status in ('approved', 'completed')
    ) then
      raise exception 'Item unavailable for approval' using errcode = '23505';
    end if;
    update public.items set status = 'resolved' where id = v_item.id;
  end if;

  if p_status = 'completed' then
    update public.claims set status = 'completed', returned_at = now(), returned_by = v_actor
      where id = p_claim_id;
    if v_item.status = 'active' then
      update public.items set status = 'resolved' where id = v_item.id;
    end if;
    v_title := 'Item returned';
    v_type := 'recovery';
  else
    update public.claims set status = p_status, reviewed_by = v_actor, reviewed_at = now(),
      decision_reason = p_decision_reason where id = p_claim_id;
    v_title := 'Claim ' || p_status;
  end if;

  insert into public.notifications (user_id, type, title, body, link)
    select distinct recipient, v_type, v_title,
      'An ownership claim on this item has been updated.', '/dashboard'
    from unnest(array[v_item.reporter_id, v_claim.claimant_id]) as recipients(recipient);
end;
$$;

revoke execute on function public.claim_submit(uuid, text, text),
  public.claim_decide(uuid, text, uuid, text) from public, anon, authenticated;
grant execute on function public.claim_submit(uuid, text, text),
  public.claim_decide(uuid, text, uuid, text) to authenticated;

create function public.match_normalize(p_value text)
returns text language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(lower(p_value collate "C"), '[^a-z0-9]+', ' ', 'g'));
$$;

create index items_matching_candidates_idx on public.items (community_id, type,
  public.match_normalize(category), public.match_normalize(approximate_location))
  where status = 'active';

create function public.match_description_score(p_left text, p_right text)
returns integer language sql immutable set search_path = '' as $$
  select coalesce((15 * count(*) filter (where sides = 2) / nullif(count(*), 0))::integer, 0)
  from (
    select token, count(distinct side) as sides
    from (
      select unnest(string_to_array(public.match_normalize(p_left), ' ')) as token, 1 as side
      union all
      select unnest(string_to_array(public.match_normalize(p_right), ' ')), 2
    ) tokens
    where token <> ''
    group by token
  ) overlap;
$$;

create function public.match_items(p_community_id uuid, p_item_id uuid default null)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_weak integer := coalesce(nullif(current_setting('foundit.match_threshold_weak', true), '')::integer, 50);
  v_strong integer := coalesce(nullif(current_setting('foundit.match_threshold_strong', true), '')::integer, 75);
  v_count integer;
begin
  if not (v_weak between 1 and 99 and v_strong between v_weak + 1 and 100) then
    raise exception 'Invalid matching thresholds' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_community_id::text, 0));

  with factors as (
    select case when a.type = 'lost' then a.id else b.id end as lost_id,
      case when a.type = 'found' then a.id else b.id end as found_id,
      30 as category_score, 25 as location_score,
      case
        when a.date_lost_or_found = b.date_lost_or_found then 20
        when abs(a.date_lost_or_found - b.date_lost_or_found) <= 3 then 10
        else 0
      end as date_score,
      public.match_description_score(a.description, b.description) as description_score,
      case when nullif(public.match_normalize(a.colour), '') = public.match_normalize(b.colour) then 5 else 0 end
      + case when nullif(public.match_normalize(a.brand), '') = public.match_normalize(b.brand) then 5 else 0 end
        as colour_brand_score
    from public.items a join public.items b on b.community_id = a.community_id
      and b.type = case when a.type = 'lost' then 'found' else 'lost' end and b.status = 'active'
      and public.match_normalize(b.approximate_location) = nullif(public.match_normalize(a.approximate_location), '')
      and public.match_normalize(b.category) = nullif(public.match_normalize(a.category), '')
    where a.community_id = p_community_id and a.status = 'active'
      and (a.id = p_item_id or (p_item_id is null and a.type = 'lost'))
  ), scored as (
    select *, category_score + location_score + date_score + description_score + colour_brand_score as score
    from factors
  ), inserted as (
    insert into public.matches (lost_item_id, found_item_id, score, category_score,
      location_score, date_score, description_score, colour_brand_score)
    select lost_id, found_id, score, category_score, location_score, date_score, description_score, colour_brand_score
    from scored where score >= v_weak
    on conflict (lost_item_id, found_item_id) do nothing
    returning lost_item_id, found_item_id, score
  ), notified as (
    insert into public.notifications (user_id, type, title, body, link)
    select recipient.user_id, 'match', 'Potential match found',
      'A listing may match one of your reports.', '/items/' || recipient.other_item_id
    from inserted m
    join public.items l on l.id = m.lost_item_id
    join public.items f on f.id = m.found_item_id
    cross join lateral (
      select l.reporter_id as user_id, f.id as other_item_id
      union all select f.reporter_id, l.id where f.reporter_id <> l.reporter_id
    ) recipient
    where m.score >= v_strong
  )
  select count(*) into v_count from inserted;

  return v_count;
end;
$$;

create function public.match_new_item()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'active' then
    perform public.match_items(new.community_id, new.id);
  end if;
  return new;
end;
$$;

create trigger items_match_new after insert on public.items
  for each row execute function public.match_new_item();

revoke execute on function public.match_new_item(), public.match_items(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.match_items(uuid, uuid) to service_role;

commit;
