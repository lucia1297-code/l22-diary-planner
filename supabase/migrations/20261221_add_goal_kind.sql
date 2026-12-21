-- L22 Diary Planner schema extension for monthly goals
-- Run in Supabase SQL Editor once: extends the kind allow-list used by the app.
alter table public.planner_records drop constraint if exists planner_records_kind_check;
alter table public.planner_records add constraint planner_records_kind_check
  check (kind in ('task','event','journal','goal'));
