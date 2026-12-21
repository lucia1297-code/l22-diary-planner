# L22 Diary Planner PWA

Installable personal planner (dashboard, daily tasks, weekly planner, monthly goals, journal) with browser-local persistence and Supabase authentication/cloud sync.

## GitHub Pages deployment
Repository Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/ (root)` → Save. After publishing, visit `https://lucia1297-code.github.io/l22-diary-planner/`.

Supabase URL and client publishable key are configured in `index.html`. Do not add a service-role/secret key. Database table expected: `public.planner_records`, RLS scoped to `auth.uid() = user_id`. Ensure allowed kinds match task/event/journal in the SQL constraint.

PWA install requires HTTPS and a compatible browser. Service worker caches app shell; Supabase authentication/cloud sync requires internet.