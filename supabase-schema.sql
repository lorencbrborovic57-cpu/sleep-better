-- Run this in your Supabase SQL editor (supabase.com → your project → SQL Editor)

-- Survey results table
create table public.survey_results (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  answers jsonb not null,
  score integer not null,
  insomnia_type text not null,
  is_pro boolean default false,
  stripe_payment_id text,
  created_at timestamptz default now()
);

-- Allow users to read/write only their own results
alter table public.survey_results enable row level security;

create policy "Users can read own results"
  on public.survey_results for select
  using (auth.uid() = user_id);

create policy "Users can insert own results"
  on public.survey_results for insert
  with check (auth.uid() = user_id);

create policy "Users can update own results"
  on public.survey_results for update
  using (auth.uid() = user_id);

-- Index for fast lookups
create index survey_results_user_id_idx on public.survey_results(user_id);
create index survey_results_created_at_idx on public.survey_results(created_at desc);
