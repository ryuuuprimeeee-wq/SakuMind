-- Fix: grant table privileges for conversations/messages (RLS still enforced)
-- Fixes: permission denied for table conversations (42501)
-- Safe/idempotent.

grant usage on schema public to authenticated;

grant select, insert, update, delete on table public.conversations to authenticated;
grant select, insert, update, delete on table public.messages to authenticated;

-- Ensure RLS remains enabled (no-op if already enabled)
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
