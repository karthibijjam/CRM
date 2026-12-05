-- Add logo_url column to businesses table
alter table public.businesses
  add column if not exists logo_url text null;
