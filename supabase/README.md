# ByteZen Supabase backend setup

This project expects a Supabase table named `applications` with the fields used by the applicant flow and admin dashboard.

## 1) Apply the database schema

Open the Supabase SQL editor and run the contents of `schema.sql`.

This creates:
- `public.applications`
- RLS policies
- indexes for filtering and dashboard stats

## 2) Create the admin account

In Supabase, open Authentication > Users and create a user with:
- email: `admin@bytezen.in`
- password: use your chosen admin password

This matches the app’s default admin login in [src/App.tsx](../src/App.tsx).

## 3) Configure the app env vars

Set these in the app environment:

```env
VITE_SUPABASE_URL=https://nlptqiniwjpvqatfogpl.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key
VITE_ENABLE_DEMO_MODE=false
```

## 4) Confirm the project matches the app

The project reference in this setup is:
- `nlptqiniwjpvqatfogpl`

The app is already configured to use `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from [src/lib/supabase.ts](../src/lib/supabase.ts).

## 5) Test the live flow

After the schema and admin user are created, test:
- application submission
- admin login
- dashboard load
- status update
- export

If the app still falls back to demo mode, check the env vars and ensure the admin email exists in Supabase Auth.

## 6) Deploy the frontend

This is a Vite single-page app. Deploy the project with:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

For Vercel, import this repository, keep the default Vite settings, and add these production environment variables in Project Settings > Environment Variables:

```env
VITE_SUPABASE_URL=https://nlptqiniwjpvqatfogpl.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key
VITE_ENABLE_DEMO_MODE=false
```

The deployed URLs use the same app:

- Applicant form: `https://your-domain.com/`
- Admin login: `https://your-domain.com/admin`

The included `vercel.json` makes direct visits to `/admin` load the React app instead of returning a 404.

After deployment, open Supabase Authentication > URL Configuration and set:

- Site URL: `https://your-domain.com`
- Redirect URL: `https://your-domain.com/**`

Never add `SUPABASE_DB_URL`, a service-role key, or a database password to Vercel environment variables used by the browser. Only the public Supabase URL and publishable/anon key belong in the frontend deployment.
