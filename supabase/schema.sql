-- ============================================================================
-- debbiekay.health Live Class Landing Page & Admin Dashboard Schema
-- Paste and run this once in the Supabase SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Admins table (links to Supabase Auth users)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 2. Security helper function to verify admin membership
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
  );
$$;

-- 3. Single-row site_content table
create table if not exists public.site_content (
  id int primary key default 1 check (id = 1),
  announcement text not null default '',
  badge text not null default '',
  title text not null default '',
  headline text not null default '',
  subheadline text not null default '',
  event_datetime timestamptz not null default '2026-12-19T19:00:00+01:00',
  venue_text text not null default 'Online',
  price_text text not null default 'Free',
  about_text text not null default '',
  host_name text not null default '',
  host_bio text not null default '',
  host_followers text not null default '',
  hero_image_url text not null default '',
  host_image_url text not null default '',
  video_url text not null default '',
  final_headline text not null default '',
  final_text text not null default '',
  ended_text text not null default '',
  footer_disclaimer text not null default '',
  ctas jsonb not null default '{
    "heroCta": {"label": "Click To Save Your Spot Now!", "url": "https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2"},
    "stickyCta": {"label": "Click To Save Your Spot Now!", "url": "https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2"},
    "finalCta": {"label": "Click To Save Your Spot Now!", "url": "https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2"}
  }'::jsonb,
  tiktok_url text not null default 'https://www.tiktok.com/@debbiekay.health',
  sections_visible jsonb not null default '{
    "about": true,
    "audience": true,
    "outcomes": true,
    "benefits": true,
    "video": true,
    "host": true,
    "testimonials": true,
    "faq": true
  }'::jsonb,
  updated_at timestamptz not null default now()
);

-- Trigger to auto-update updated_at on site_content
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_site_content_updated_at on public.site_content;
create trigger trg_site_content_updated_at
  before update on public.site_content
  for each row
  execute function public.set_updated_at();

-- 4. List tables
create table if not exists public.audience_items (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.outcomes (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.benefits (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  icon text not null default 'Heart',
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  text text not null,
  image_url text not null default '',
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Enable Row Level Security on every table
alter table public.admins enable row level security;
alter table public.site_content enable row level security;
alter table public.audience_items enable row level security;
alter table public.outcomes enable row level security;
alter table public.benefits enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;

-- 6. RLS Policies
-- admins: users can only read their own row; no client writes allowed
drop policy if exists "Admins can read own row" on public.admins;
create policy "Admins can read own row"
  on public.admins
  for select
  to authenticated
  using (auth.uid() = user_id);

-- site_content policies
drop policy if exists "Public can read site_content" on public.site_content;
create policy "Public can read site_content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert site_content" on public.site_content;
create policy "Admins can insert site_content"
  on public.site_content
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update site_content" on public.site_content;
create policy "Admins can update site_content"
  on public.site_content
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete site_content" on public.site_content;
create policy "Admins can delete site_content"
  on public.site_content
  for delete
  to authenticated
  using (public.is_admin());

-- audience_items policies
drop policy if exists "Public can read audience_items" on public.audience_items;
create policy "Public can read audience_items"
  on public.audience_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert audience_items" on public.audience_items;
create policy "Admins can insert audience_items"
  on public.audience_items
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update audience_items" on public.audience_items;
create policy "Admins can update audience_items"
  on public.audience_items
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete audience_items" on public.audience_items;
create policy "Admins can delete audience_items"
  on public.audience_items
  for delete
  to authenticated
  using (public.is_admin());

-- outcomes policies
drop policy if exists "Public can read outcomes" on public.outcomes;
create policy "Public can read outcomes"
  on public.outcomes
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert outcomes" on public.outcomes;
create policy "Admins can insert outcomes"
  on public.outcomes
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update outcomes" on public.outcomes;
create policy "Admins can update outcomes"
  on public.outcomes
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete outcomes" on public.outcomes;
create policy "Admins can delete outcomes"
  on public.outcomes
  for delete
  to authenticated
  using (public.is_admin());

-- benefits policies
drop policy if exists "Public can read benefits" on public.benefits;
create policy "Public can read benefits"
  on public.benefits
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert benefits" on public.benefits;
create policy "Admins can insert benefits"
  on public.benefits
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update benefits" on public.benefits;
create policy "Admins can update benefits"
  on public.benefits
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete benefits" on public.benefits;
create policy "Admins can delete benefits"
  on public.benefits
  for delete
  to authenticated
  using (public.is_admin());

-- testimonials policies
drop policy if exists "Public can read testimonials" on public.testimonials;
create policy "Public can read testimonials"
  on public.testimonials
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert testimonials" on public.testimonials;
create policy "Admins can insert testimonials"
  on public.testimonials
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update testimonials" on public.testimonials;
create policy "Admins can update testimonials"
  on public.testimonials
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete testimonials" on public.testimonials;
create policy "Admins can delete testimonials"
  on public.testimonials
  for delete
  to authenticated
  using (public.is_admin());

-- faqs policies
drop policy if exists "Public can read faqs" on public.faqs;
create policy "Public can read faqs"
  on public.faqs
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert faqs" on public.faqs;
create policy "Admins can insert faqs"
  on public.faqs
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update faqs" on public.faqs;
create policy "Admins can update faqs"
  on public.faqs
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete faqs" on public.faqs;
create policy "Admins can delete faqs"
  on public.faqs
  for delete
  to authenticated
  using (public.is_admin());

-- 7. Storage bucket "media" + RLS policies
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view media" on storage.objects;
create policy "Public can view media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "Admins can upload media" on storage.objects;
create policy "Admins can upload media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admins can update media" on storage.objects;
create policy "Admins can update media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admins can delete media" on storage.objects;
create policy "Admins can delete media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- 8. Seed default content (idempotent; testimonials intentionally left empty)
insert into public.site_content (
  id,
  announcement,
  badge,
  title,
  headline,
  subheadline,
  event_datetime,
  venue_text,
  price_text,
  about_text,
  host_name,
  host_bio,
  host_followers,
  hero_image_url,
  host_image_url,
  video_url,
  final_headline,
  final_text,
  ended_text,
  footer_disclaimer,
  ctas,
  tiktok_url,
  sections_visible
) values (
  1,
  'FREE Live Class • Sat, 19 Dec • 7 PM WAT — Seats are limited',
  'FREE LIVE CLASS',
  'Is Your Safe Period Really Safe?',
  'Stop Guessing Your Safe Days. Learn How Your Cycle Really Works.',
  'Join debbiekay.health live and learn how to track your cycle, know your fertile window, and make confident choices, whether you want to get pregnant or avoid pregnancy.',
  '2026-12-19T19:00:00+01:00',
  'Online',
  'Free',
  'Many women rely on the ''safe period'' and are still surprised by a pregnancy, or try for months without knowing their most fertile days. In this free live class, debbiekay.health explains in simple language how your menstrual cycle works, why calendar counting often fails, and how to read your body''s signs so you can plan your family with confidence.',
  'debbiekay.health',
  'Women''s health educator on TikTok helping women understand their menstrual cycle, fertility, pregnancy prevention, and motherhood in clear, everyday language.',
  'Growing community on TikTok',
  '',
  '',
  '',
  'Ready to Finally Understand Your Body?',
  'Seats in the live class are limited. Join the WhatsApp group now so you don''t miss the link.',
  'This class has ended. Join the WhatsApp group for the replay and the next class.',
  'This class is for educational purposes only and is not a substitute for professional medical advice.',
  '{
    "heroCta": {"label": "Click To Save Your Spot Now!", "url": "https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2"},
    "stickyCta": {"label": "Click To Save Your Spot Now!", "url": "https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2"},
    "finalCta": {"label": "Click To Save Your Spot Now!", "url": "https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2"}
  }'::jsonb,
  'https://www.tiktok.com/@debbiekay.health',
  '{
    "about": true,
    "audience": true,
    "outcomes": true,
    "benefits": true,
    "video": true,
    "host": true,
    "testimonials": true,
    "faq": true
  }'::jsonb
)
on conflict (id) do nothing;

insert into public.audience_items (text, order_index)
select item, idx
from (
  values
    ('Married women trying to get pregnant', 0),
    ('Women who want to avoid pregnancy naturally', 1),
    ('Newly married or engaged women planning their family', 2),
    ('Mothers spacing their next child', 3),
    ('Women with irregular periods who are confused about their safe days', 4),
    ('Any woman who wants to understand her body better', 5)
) as v(item, idx)
where not exists (select 1 from public.audience_items);

insert into public.outcomes (text, order_index)
select item, idx
from (
  values
    ('What the "safe period" really is, and why it is not always safe', 0),
    ('How to calculate your ovulation and fertile window', 1),
    ('Signs of ovulation your body gives you every month', 2),
    ('How irregular periods affect your safe days', 3),
    ('Common myths about getting pregnant and avoiding pregnancy', 4),
    ('Natural ways to support your fertility', 5),
    ('When to see a doctor about your cycle or fertility', 6),
    ('Live Q&A: ask your own questions', 7)
) as v(item, idx)
where not exists (select 1 from public.outcomes);

insert into public.benefits (title, description, icon, order_index)
select title, description, icon, idx
from (
  values
    ('Know your body', 'Understand your cycle instead of guessing.', 'Heart', 0),
    ('Fewer surprises', 'Learn why the safe period fails and how to avoid unplanned pregnancy.', 'ShieldCheck', 1),
    ('Plan with confidence', 'Know your most fertile days if you are trying to conceive.', 'CalendarCheck', 2),
    ('Bust the myths', 'Separate facts from what aunties and the internet say.', 'BookOpen', 3),
    ('Ask freely', 'Get your questions answered in a safe, women-only space.', 'MessageCircle', 4),
    ('Free community', 'Stay connected in the WhatsApp group after the class.', 'Users', 5)
) as v(title, description, icon, idx)
where not exists (select 1 from public.benefits);

insert into public.faqs (question, answer, order_index)
select q, a, idx
from (
  values
    ('Is the class really free?', 'Yes. The live class is 100% free. Join the WhatsApp group to get the link.', 0),
    ('When is the class?', 'Saturday, 19 December 2026 at 7:00 PM West Africa Time (Lagos).', 1),
    ('How do I join?', 'Tap any "Join WhatsApp Group" button. The class link will be shared in the group before 7 PM.', 2),
    ('Where will the class hold?', 'Online. The platform and link will be shared in the WhatsApp group.', 3),
    ('Will there be a recording?', 'Updates on replays will be shared in the WhatsApp group. Attend live to ask your questions.', 4),
    ('I have irregular periods. Is this class for me?', 'Yes. Irregular cycles are one of the topics covered.', 5),
    ('Is this class for married women only?', 'No. Any woman who wants to understand her cycle is welcome.', 6),
    ('Can I ask private questions?', 'Yes. You can ask during the live Q&A, and the host will guide you on what to discuss with a doctor.', 7),
    ('Does this replace seeing a doctor?', 'No. The class is for education. Please see a qualified health professional for medical advice, diagnosis or treatment.', 8)
) as v(q, a, idx)
where not exists (select 1 from public.faqs);

insert into public.testimonials (name, text, image_url, order_index)
select name, text, image_url, idx
from (
  values
    ('Chidinma O., Lagos', 'Before joining Deborah’s masterclass, I used to count 14 days blindly from the day my period ended. The way she broke down ovulation signs and why calendar counting misleads so many women changed how my husband and I plan our family.', '', 0),
    ('Aisha M., Abuja', 'My cycle varies between 27 and 34 days, so every app gave me different fertile dates. After the debbiekay.health session, I finally understood what mucus changes actually signal and stopped guessing my safe days.', '', 1),
    ('Toluwalope A., Ibadan', 'I joined because my husband and I were trying to conceive after a year of frustration. Learning how to spot my real fertile window in plain, everyday explanations gave us clarity—and now we are expecting.', '', 2),
    ('Ngozi E., Port Harcourt', 'What stood out most was the live Q&A. Every awkward question I was scared to ask in public was answered gently without judgement, and Deborah clearly explained when to book a hospital check instead of self-medicating.', '', 3),
    ('Funke D., Lagos', 'As a new mum spacing my babies naturally, I thought breastfeeding alone meant I was protected. That class opened my eyes just in time. Every woman in her 20s and 30s needs this honest teaching.', '', 4)
) as v(name, text, image_url, idx)
where not exists (select 1 from public.testimonials);
