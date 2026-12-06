begin;

grant usage on schema public to anon, authenticated, service_role;
grant select on public.communities, public.community_memberships, public.items,
  public.item_images, public.claims, public.matches to anon, authenticated;
grant select on public.item_private_details, public.notifications,
  public.moderation_reports, public.audit_logs to authenticated;
grant insert, update, delete on public.communities to authenticated;
grant insert, delete on public.community_memberships, public.item_images to authenticated;
grant insert on public.items to authenticated;
revoke delete on public.items from anon, authenticated;
grant insert, update, delete on public.item_private_details to authenticated;
grant insert on public.moderation_reports to authenticated;
grant insert, update, delete on public.profiles to authenticated;
grant all on public.profiles, public.communities, public.community_memberships, public.items,
  public.item_images, public.item_private_details, public.claims, public.matches,
  public.notifications, public.moderation_reports, public.audit_logs to service_role;

revoke select on public.profiles from anon, authenticated;
grant select (id, role) on public.profiles to anon;
grant select (id, full_name, role, created_at, updated_at) on public.profiles to authenticated;

create function public.create_auth_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.create_auth_profile() from public, anon, authenticated;
create trigger foundit_create_auth_profile after insert on auth.users
  for each row execute function public.create_auth_profile();

insert into public.profiles (id)
select id from auth.users on conflict (id) do nothing;

create function public.audit_profile_role()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
  values (auth.uid(), 'role_change', 'profile', new.id::text,
    jsonb_build_object('previous_role', old.role, 'role', new.role));
  return new;
end;
$$;

revoke execute on function public.audit_profile_role() from public, anon, authenticated;
create trigger profiles_audit_role after update of role on public.profiles
  for each row when (old.role is distinct from new.role) execute function public.audit_profile_role();

commit;
