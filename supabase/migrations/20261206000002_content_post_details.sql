-- Add assignee, drafting, and scheduled review fields to content_items
alter table public.content_items
  add column if not exists serial_no integer null,
  add column if not exists assigned_to text null,
  add column if not exists draft_body text null,
  add column if not exists brief_notes text null,
  add column if not exists asset_url text null,
  add column if not exists review_date date null,
  add column if not exists reviewer text null,
  add column if not exists review_status text not null default 'Pending',
  add column if not exists review_notes text null;
