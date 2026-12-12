# Is Your Safe Period Really Safe? — debbiekay.health Live Class Landing Page & Admin

A mobile-first landing page and Supabase-backed admin dashboard for **debbiekay.health**'s free live class on safe periods, fertility, pregnancy prevention, and motherhood.

## Features
- **Public Landing Page (`/`)**: Sticky announcement bar, hero with live Africa/Lagos (`WAT`) countdown and visitor local-time conversion, `.ics` + Google Calendar links, About, Who It's For, What You Will Learn, Benefits, optional lazy-loaded Promo Video, Meet Your Host, Testimonials (auto-hidden when empty), FAQ Accordion, Final CTA, Footer, and mobile sticky bottom CTA.
- **Admin Dashboard (`/admin`)**: Email/password sign-in via Supabase Auth, verified against the `admins` table and protected by PostgreSQL Row Level Security (RLS), with 10 editing tabs, client-side image compression, and Supabase Storage media management.
- **Resilient Fallback**: Automatically renders default content from `src/data/defaultContent.ts` if Supabase is unconfigured, empty, or unreachable.

---

## 1. Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase keys:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
   VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
   ```
   > **Security note:** Never put your `service_role` key in `.env.local` or any frontend environment variable.
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Run unit tests:
   ```bash
   npx --yes tsx --test src/utils/utils.test.ts
   ```
5. Build for production:
   ```bash
   npm run build
   ```

---

## 2. Supabase Project Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard, paste the entire contents of `supabase/schema.sql`, and click **Run** once.
   - This creates all tables (`site_content`, `audience_items`, `outcomes`, `benefits`, `testimonials`, `faqs`, `admins`), `is_admin()` helper, RLS policies, the `media` storage bucket, and initial seed data (with `testimonials` left empty).
3. **Create your admin user**:
   - Go to **Authentication → Users** → **Add user** → **Create new user**.
   - Enter the admin email and a strong password, and check **Auto Confirm User**.
   - Copy the newly created user's **User UID**.
4. **Disable public sign-ups**:
   - Go to **Authentication → Providers → Email** (or **Sign In / Providers**), and turn **off** "Allow new users to sign up" so visitors cannot register accounts.
5. **Grant admin access** in the **SQL Editor**:
   ```sql
   insert into admins (user_id) values ('<USER_ID>');
   ```
   Replace `<USER_ID>` with the UUID copied in step 3.
6. **Copy API credentials**:
   - Go to **Project Settings → API** and copy the **Project URL** (`VITE_SUPABASE_URL`) and **anon public** key (`VITE_SUPABASE_ANON_KEY`).
7. **Configure Auth URLs**:
   - Go to **Authentication → URL Configuration**.
   - Set **Site URL** to your live domain (e.g., `https://your-domain.com`).
   - Add your live domain and `/admin` (e.g., `https://your-domain.com/**`) under **Redirect URLs** so password reset links work.

> **Important Note on Free Supabase Projects:** Free-tier Supabase projects pause automatically after 7 days of inactivity. If your project pauses, restore it from the Supabase dashboard—the landing page will continue rendering its built-in default content in the meantime.

---

## 3. Deploying to Vercel or Netlify

Both `vercel.json`, `netlify.toml`, and `public/_redirects` are already configured so `/admin` and unknown routes never return a 404.

1. Push this repository to GitHub/GitLab.
2. Import the project in **Vercel** or **Netlify**:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Add environment variables in your host's dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy!

---

## 4. Post-Deploy Test Checklist

- [ ] Open `/` — verify countdown, WAT time, WhatsApp buttons, and Add to Calendar (.ics + Google Calendar) work.
- [ ] Open `/admin` — verify the login page loads cleanly.
- [ ] Refresh both `/` and `/admin` in the browser — confirm neither returns a 404.
- [ ] Open `/random-path` — confirm the catch-all route renders the landing page without 404.
- [ ] Log in on `/admin` with your Supabase admin account.
- [ ] Edit the hero headline in **Class Info**, click **Save Changes**, open `/` and refresh to confirm the updated headline appears live.
- [ ] Check the page on a mobile viewport (375px) and confirm no horizontal overflow and crisp WhatsApp CTA links.
