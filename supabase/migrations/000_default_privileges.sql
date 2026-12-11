-- ============================================================
-- 000_default_privileges.sql — Data API privileges for new objects
--
-- Every later migration assumes that a table, sequence or function
-- created in `public` is reachable by the Supabase API roles, with
-- RLS (and explicit REVOKEs) deciding what each caller may do.
-- Newer Supabase projects no longer grant that by default, which
-- leaves the app failing with "permission denied for table ...".
--
-- Must run BEFORE 001 so that later REVOKEs still take effect. On an
-- older project these defaults already exist and this changes nothing;
-- apply it there with `supabase db push --include-all`.
-- ============================================================

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
