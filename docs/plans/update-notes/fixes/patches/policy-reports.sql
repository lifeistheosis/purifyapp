-- Empties the policy's reports once, by hand, after the push that carries policy-reports.patch is live, and only at Ven's
-- own yes. Never a migration.
delete from public.csp_reports;
