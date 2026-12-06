begin;

insert into public.communities (name, description, public_identifier, approximate_location)
values ('Demo Campus', 'Sample community for local demonstrations.', 'demo-campus', 'Campus grounds')
on conflict (public_identifier) do nothing;

insert into auth.users (id, email, email_confirmed_at)
values
  ('90000000-0000-4000-8000-000000000001', 'demo-owner@example.invalid', now()),
  ('90000000-0000-4000-8000-000000000002', 'demo-finder@example.invalid', now())
on conflict (id) do nothing;

insert into public.items (id, reporter_id, community_id, title, category, description,
  colour, brand, approximate_location, date_lost_or_found, type, safe_handover_location)
select listings.id, reporter_id, community.id, title, 'Accessories', 'Fabric wallet with a snap closure',
  'green', 'Demo', 'Student Centre', current_date, type, handover
from public.communities community cross join (
  values
    ('91000000-0000-4000-8000-000000000001'::uuid, '90000000-0000-4000-8000-000000000001'::uuid,
      'Lost green wallet', 'lost', null),
    ('91000000-0000-4000-8000-000000000002'::uuid, '90000000-0000-4000-8000-000000000002'::uuid,
      'Found green wallet', 'found', 'Campus security desk')
) as listings(id, reporter_id, title, type, handover)
where community.public_identifier = 'demo-campus'
on conflict (id) do nothing;

commit;
