# Supabase Schema & Real-Time Sync Governance

Whenever any feature, module, or data model in Strata OS CRM is added or modified:

1. **Schema & Migration Sync**: Update `supabase/migrations/` with SQL DDL changes, indexes, and RLS policies following `supabase-postgres-best-practices`.
2. **Repository & Realtime Sync**: Update `src/lib/crmRepository.ts` so every new or modified table is fetched in `fetchInitialCrmData()`, persisted via `sync*()` helpers, and subscribed to in `subscribeToCrmChanges()`.
3. **Realtime Publication**: Ensure any new table is added to `supabase_realtime` publication so changes in Supabase auto-reflect in the UI.
4. **Target Project**: `kvpmedhjuqdvkgyrbtrv` (`https://kvpmedhjuqdvkgyrbtrv.supabase.co`).
