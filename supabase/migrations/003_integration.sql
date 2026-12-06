begin;

update storage.buckets set public = false, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'item-images';

drop policy item_images_public_read_public on public.item_images;
create policy item_images_public_read_public on public.item_images
  for select using (is_public and exists (
    select 1 from public.items where id = item_id and status = 'active'
  ));

drop policy storage_item_images_public_read on storage.objects;
drop policy storage_item_images_insert_auth on storage.objects;
drop policy storage_item_images_delete_owner on storage.objects;

create policy storage_item_images_read on storage.objects
  for select using (bucket_id = 'item-images' and (
    split_part(name, '/', 1) = auth.uid()::text
    or exists (select 1 from public.item_images where storage_path = name)
  ));
create policy storage_item_images_insert on storage.objects
  for insert to authenticated with check (
    bucket_id = 'item-images' and split_part(name, '/', 1) = auth.uid()::text
  );
create policy storage_item_images_delete on storage.objects
  for delete to authenticated using (
    bucket_id = 'item-images' and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy item_images_insert_reporter on public.item_images;
create policy item_images_insert_reporter on public.item_images
  for insert to authenticated with check (
    split_part(storage_path, '/', 1) = auth.uid()::text
    and exists (select 1 from public.items where id = item_id and reporter_id = auth.uid())
  );

create function public.report_item(p_item jsonb, p_private_details text, p_images text[])
returns public.items language plpgsql security invoker set search_path = '' as $$
declare
  v_input public.items := jsonb_populate_record(null::public.items, p_item);
  v_item public.items;
begin
  if char_length(p_private_details) > 2000 or cardinality(p_images) > 5 then
    raise exception 'Invalid report details' using errcode = '22023';
  end if;
  insert into public.items (reporter_id, community_id, title, category, description, colour, brand,
    approximate_location, date_lost_or_found, approximate_time, type, safe_handover_location)
  values (auth.uid(), v_input.community_id, v_input.title, v_input.category, v_input.description,
    v_input.colour, v_input.brand, v_input.approximate_location, v_input.date_lost_or_found,
    v_input.approximate_time, v_input.type, v_input.safe_handover_location)
  returning * into v_item;

  if nullif(btrim(p_private_details), '') is not null then
    insert into public.item_private_details (item_id, other_evidence) values (v_item.id, p_private_details);
  end if;
  insert into public.item_images (item_id, storage_path)
    select v_item.id, path from unnest(p_images) as paths(path);
  return v_item;
end;
$$;

revoke execute on function public.report_item(jsonb, text, text[]) from public, anon, authenticated;
grant execute on function public.report_item(jsonb, text, text[]) to authenticated;

alter table public.items add constraint items_public_field_lengths check (
  char_length(title) between 2 and 200 and char_length(category) between 1 and 100
  and char_length(description) between 5 and 5000 and char_length(colour) between 1 and 50
  and char_length(approximate_location) between 1 and 200 and char_length(brand) <= 100
  and char_length(approximate_time) <= 50 and char_length(safe_handover_location) <= 200
) not valid;

drop policy moderation_reports_insert_auth on public.moderation_reports;
create policy moderation_reports_insert_auth on public.moderation_reports
  for insert to authenticated with check (
    auth.uid() = reporter_id and status = 'open' and reviewed_by is null
    and num_nonnulls(reported_item_id, reported_claim_id) = 1 and reported_user_id is null
    and char_length(btrim(reason)) between 5 and 2000
    and ((reported_item_id is not null and exists (
      select 1 from public.items where id = reported_item_id
    )) or (reported_claim_id is not null and exists (
      select 1 from public.claims where id = reported_claim_id
    )))
  );

create function public.can_view_claimed_item(p_item_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.claims
    where item_id = p_item_id and claimant_id = auth.uid() and status in ('approved', 'completed'));
$$;

revoke execute on function public.can_view_claimed_item(uuid) from public, anon, authenticated;
grant execute on function public.can_view_claimed_item(uuid) to authenticated;
create policy items_read_approved_claimant on public.items for select to authenticated
  using (status = 'resolved' and public.can_view_claimed_item(id));

create function public.can_moderate_report(p_item_id uuid, p_claim_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'administrator')
    or exists (
      select 1 from public.items i
      where (i.id = p_item_id or i.id = (select item_id from public.claims where id = p_claim_id))
        and public.is_community_moderator(i.community_id)
    );
$$;

revoke execute on function public.can_moderate_report(uuid, uuid) from public, anon, authenticated;
grant execute on function public.can_moderate_report(uuid, uuid) to authenticated;

drop policy moderation_reports_read on public.moderation_reports;
drop policy moderation_reports_update_mod_or_admin on public.moderation_reports;
create policy moderation_reports_read on public.moderation_reports for select to authenticated
  using (reporter_id = auth.uid() or public.can_moderate_report(reported_item_id, reported_claim_id));
create policy moderation_reports_review on public.moderation_reports for update to authenticated
  using (status = 'open' and public.can_moderate_report(reported_item_id, reported_claim_id))
  with check (status in ('reviewed', 'dismissed') and reviewed_by = auth.uid()
    and public.can_moderate_report(reported_item_id, reported_claim_id));
revoke update on public.moderation_reports from anon, authenticated;
grant update (status, reviewed_by) on public.moderation_reports to authenticated;

create function public.audit_report_review()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs(actor_id, action, target_type, target_id, metadata)
    values (auth.uid(), 'report_review', 'moderation_report', new.id::text,
      jsonb_build_object('status', new.status));
  return new;
end;
$$;

revoke execute on function public.audit_report_review() from public, anon, authenticated;
create trigger moderation_reports_audit after update of status on public.moderation_reports
  for each row when (old.status is distinct from new.status) execute function public.audit_report_review();

create index notifications_user_created_idx on public.notifications(user_id, created_at desc);
create index items_active_created_idx on public.items(created_at desc, id) where status = 'active';
create index items_reporter_created_idx on public.items(reporter_id, created_at desc);
create index claims_claimant_created_idx on public.claims(claimant_id, created_at desc);

commit;
