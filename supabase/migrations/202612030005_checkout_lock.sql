-- Never automatically create a second preference after an ambiguous timeout.
alter table public.orders add column checkout_started_at timestamptz;
