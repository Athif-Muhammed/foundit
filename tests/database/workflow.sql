begin;

create function pg_temp.assert(p_result boolean, p_message text)
returns void language plpgsql as $$
begin
  if p_result is distinct from true then raise exception '%', p_message; end if;
end;
$$;

create function pg_temp.denied(p_sql text, p_code text default '42501')
returns void language plpgsql as $$
begin
  execute p_sql;
  raise exception 'Expected SQLSTATE % for %', p_code, p_sql;
exception when others then
  if sqlstate <> p_code then raise; end if;
end;
$$;

insert into auth.users (id, email, email_confirmed_at)
select ('10000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
  'foundit-db-test-' || n || '@example.invalid', case when n <> 6 then now() end
from generate_series(1, 6) n;
insert into public.profiles (id)
select id from auth.users where email like 'foundit-db-test-%@example.invalid' on conflict do nothing;

insert into communities (id, name, public_identifier, visibility) values
  ('20000000-0000-4000-8000-000000000001', 'Workflow test campus', 'workflow-test', 'public'),
  ('20000000-0000-4000-8000-000000000002', 'Other test campus', 'workflow-other', 'public'),
  ('20000000-0000-4000-8000-000000000003', 'Restricted test campus', 'workflow-private', 'restricted');
insert into community_memberships (community_id, user_id, role) values
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', 'moderator'),
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005', 'moderator');

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select public.report_item('{
  "community_id":"20000000-0000-4000-8000-000000000001","title":"Lost wallet","category":"Accessories",
  "description":"small leather wallet","colour":"black","brand":"Sample","approximate_location":"Main Library",
  "date_lost_or_found":"2026-01-10","type":"lost"
}', 'Private lost report details', '{}');
select pg_temp.assert((select count(*) from item_private_details where other_evidence = 'Private lost report details') = 1, 'Reporter can read private details');

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
insert into items (id, reporter_id, community_id, title, category, description, colour, brand,
  approximate_location, date_lost_or_found, type, safe_handover_location)
select ('30000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid, auth.uid(),
  ('20000000-0000-4000-8000-' || case when n = 5 then '000000000002' else '000000000001' end)::uuid,
  'Found wallet ' || n, case when n = 4 then 'Books' else 'Accessories' end,
  case when n = 3 then 'Different unrelated description' else 'small leather wallet' end,
  case when n = 3 then 'blue' else 'black' end, case when n = 3 then null else 'Sample' end,
  case when n = 6 then 'Other Building' else 'main-library' end,
  case when n = 3 then null else '2026-01-10'::date end, 'found', 'Security desk'
from generate_series(1, 6) n;

insert into storage.objects (bucket_id, name) values ('item-images', auth.uid()::text || '/test-image.png');
insert into item_images (item_id, storage_path)
  values ('30000000-0000-4000-8000-000000000001', auth.uid()::text || '/test-image.png');
select pg_temp.denied($q$insert into storage.objects (bucket_id, name)
  values ('item-images', '10000000-0000-4000-8000-000000000001/test-image.png')$q$);

select pg_temp.assert((select count(*) from matches where score = 100) = 2, 'Ambiguous exact pairs must both persist');
select pg_temp.assert((select count(*) from matches where score = 55) = 1, 'Incomplete weak pair persists');
select pg_temp.assert((select count(*) from matches) = 3, 'Wrong category, location and community are excluded');
select pg_temp.assert((select count(*) from notifications where type = 'match') = 2, 'Only strong pairs notify the finder');

reset role;
select pg_temp.assert(public.match_items('20000000-0000-4000-8000-000000000001') = 0, 'Replay must insert zero pairs');
select pg_temp.assert((select count(*) from notifications where type = 'match'
  and user_id in ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002')) = 4, 'Replay must send zero duplicate notifications');
insert into items (id, reporter_id, community_id, title, category, description, colour, approximate_location, type)
values ('30000000-0000-4000-8000-000000000099', '10000000-0000-4000-8000-000000000002',
  '20000000-0000-4000-8000-000000000003', 'Private item', 'Accessories', 'Private community listing', 'black', 'Library', 'found');

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000006', true);
select pg_temp.denied($q$select public.claim_submit('30000000-0000-4000-8000-000000000001', 'Private claim evidence', null)$q$);
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select pg_temp.denied($q$select public.claim_submit('30000000-0000-4000-8000-000000000099', 'Private claim evidence', null)$q$);
select pg_temp.denied($q$select public.match_items('20000000-0000-4000-8000-000000000001')$q$);
select pg_temp.denied($q$insert into claims (item_id, claimant_id, identifying_details, status)
  values ('30000000-0000-4000-8000-000000000001', auth.uid(), 'Private claim evidence', 'completed')$q$);
select set_config('foundit.test_claim', (public.claim_submit(
  '30000000-0000-4000-8000-000000000001', 'Private claim evidence', 'Blue stitching inside')).id::text, true);
select pg_temp.denied($q$select public.claim_submit('30000000-0000-4000-8000-000000000001', 'Private claim evidence', null)$q$, '23505');
select pg_temp.denied($q$select public.claim_decide(current_setting('foundit.test_claim')::uuid, 'approved', auth.uid(), null)$q$);

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
select pg_temp.assert((select count(*) from claims where id = current_setting('foundit.test_claim')::uuid) = 0, 'Stranger must see no evidence');
select pg_temp.assert((select count(*) from storage.objects where name =
  '10000000-0000-4000-8000-000000000002/test-image.png') = 1, 'Image attached to public listing is readable');
delete from storage.objects where name = '10000000-0000-4000-8000-000000000002/test-image.png';
select pg_temp.assert((select count(*) from storage.objects where name =
  '10000000-0000-4000-8000-000000000002/test-image.png') = 1, 'Stranger cannot delete another reporter image');
select pg_temp.assert((select count(*) from item_private_details) = 0, 'Stranger must see no private report details');
select pg_temp.assert((select count(*) from matches) = 0, 'Stranger must see no suggested pairs');
select pg_temp.assert((select count(*) from items where id = '30000000-0000-4000-8000-000000000099') = 0, 'Restricted listing must be hidden');
select pg_temp.denied($q$select public.claim_decide(current_setting('foundit.test_claim')::uuid, 'approved', '10000000-0000-4000-8000-000000000002', null)$q$);
select pg_temp.denied($q$select email from profiles$q$);
select pg_temp.denied($q$update profiles set role = 'administrator' where id = auth.uid()$q$);
select pg_temp.denied($q$insert into community_memberships (community_id, user_id, role)
  values ('20000000-0000-4000-8000-000000000001', auth.uid(), 'moderator')$q$);
select pg_temp.denied($q$insert into community_memberships (community_id, user_id, role)
  values ('20000000-0000-4000-8000-000000000003', auth.uid(), 'member')$q$);
select set_config('foundit.test_rival', (public.claim_submit(
  '30000000-0000-4000-8000-000000000001', 'Other private evidence', null)).id::text, true);
insert into moderation_reports (reporter_id, reported_claim_id, reason)
  values (auth.uid(), current_setting('foundit.test_rival')::uuid, 'Review this claim');

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
select pg_temp.assert((select count(*) from claims where id = current_setting('foundit.test_claim')::uuid) = 0, 'Other-campus moderator must see no claim evidence');
select pg_temp.assert((select count(*) from moderation_reports where reported_claim_id = current_setting('foundit.test_rival')::uuid) = 0, 'Other-campus moderator must see no abuse report');
select pg_temp.denied($q$select public.claim_decide(current_setting('foundit.test_claim')::uuid, 'approved', auth.uid(), null)$q$);

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
select pg_temp.assert((select identifying_details from claims where id = current_setting('foundit.test_claim')::uuid) = 'Private claim evidence', 'Reporter needs access to evidence');
select pg_temp.denied($q$update claims set status = 'approved' where id = current_setting('foundit.test_claim')::uuid$q$);
select pg_temp.denied($q$select public.claim_decide(current_setting('foundit.test_claim')::uuid, 'completed', auth.uid(), null)$q$, '22023');
select public.claim_decide(current_setting('foundit.test_claim')::uuid, 'approved', auth.uid(), 'Ownership verified');
select pg_temp.assert((select status = 'approved' and returned_at is null from claims where id = current_setting('foundit.test_claim')::uuid), 'Approval must not count as a return');
select pg_temp.denied($q$select public.claim_decide(current_setting('foundit.test_rival')::uuid, 'approved', auth.uid(), null)$q$, '23505');

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select pg_temp.assert((select safe_handover_location from items where id = '30000000-0000-4000-8000-000000000001') = 'Security desk', 'Approved claimant can see the handover location');
select pg_temp.denied($q$select public.claim_decide(current_setting('foundit.test_claim')::uuid, 'completed', auth.uid(), null)$q$);
select pg_temp.denied($q$update notifications set body = 'Forged message' where user_id = auth.uid()$q$);
update notifications set read = true where type = 'claim_status' and user_id = auth.uid();
select pg_temp.assert((select count(*) from notifications where type = 'claim_status' and read) = 1, 'Recipient can mark own notification read');

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000005', true);
update moderation_reports set status = 'reviewed', reviewed_by = auth.uid()
where reported_claim_id = current_setting('foundit.test_rival')::uuid;
select pg_temp.assert((select status from moderation_reports where reported_claim_id = current_setting('foundit.test_rival')::uuid) = 'reviewed', 'Same-community moderator can review report');
select public.claim_decide(current_setting('foundit.test_claim')::uuid, 'completed', auth.uid(), null);
select pg_temp.assert((select status = 'completed' and returned_at is not null and returned_by = auth.uid()
  and decision_reason = 'Ownership verified' from claims where id = current_setting('foundit.test_claim')::uuid), 'Recovery must preserve approval and record return actor and time');
select pg_temp.denied($q$select public.claim_decide(current_setting('foundit.test_claim')::uuid, 'completed', auth.uid(), null)$q$, '22023');

reset role;
select pg_temp.assert((select count(*) from notifications where type = 'recovery'
  and user_id in ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002')) = 2, 'One return alert per participant');
select pg_temp.assert(not exists (select 1 from notifications where body like '%Private claim evidence%' or body like '%Blue stitching%'), 'Notifications contain no evidence');
select pg_temp.assert(exists (select 1 from audit_logs where action = 'report_review' and actor_id = '10000000-0000-4000-8000-000000000005'), 'Moderation decision is audited');

set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select pg_temp.assert((select count(*) from claims) = 0, 'Anonymous users must see no claims');
select pg_temp.denied($q$select public.claim_submit('30000000-0000-4000-8000-000000000001', 'Private claim evidence', null)$q$);

rollback;
