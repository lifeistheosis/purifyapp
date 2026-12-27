-- MY OWN stand-in, only to try the trial on. Not the builder's.
create or replace function public.t_pass_bookmark() returns trigger language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.bookmarks b where b.user_id = new.user_id and b.kind = new.kind
    and coalesce(b.locator->>'book','') = coalesce(new.locator->>'book','') and coalesce(b.locator->>'chapter','') = coalesce(new.locator->>'chapter','')
    and coalesce(b.locator->>'verse','') = coalesce(new.locator->>'verse','') and coalesce(b.locator->>'saintSlug','') = coalesce(new.locator->>'saintSlug','')
    and coalesce(b.locator->>'workSlug','') = coalesce(new.locator->>'workSlug','') and coalesce(b.locator->>'sectionN','') = coalesce(new.locator->>'sectionN','')
    and coalesce(b.locator->>'ruleId','') = coalesce(new.locator->>'ruleId','') and coalesce(b.locator->>'prayerId','') = coalesce(new.locator->>'prayerId','')) then return null; end if;
  return new;
end $$;
drop trigger if exists t_pass_bookmark on public.bookmarks;
create trigger t_pass_bookmark before insert on public.bookmarks for each row execute function public.t_pass_bookmark();
create or replace function public.t_pass_annotation() returns trigger language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.annotations b where b.user_id = new.user_id and b.kind = new.kind
    and coalesce(b.locator->>'book','') = coalesce(new.locator->>'book','') and coalesce(b.locator->>'chapter','') = coalesce(new.locator->>'chapter','')
    and coalesce(b.locator->>'verse','') = coalesce(new.locator->>'verse','') and coalesce(b.locator->>'saintSlug','') = coalesce(new.locator->>'saintSlug','')
    and coalesce(b.locator->>'workSlug','') = coalesce(new.locator->>'workSlug','') and coalesce(b.locator->>'sectionN','') = coalesce(new.locator->>'sectionN','')
    and coalesce(b.locator->>'paragraphIdx','') = coalesce(new.locator->>'paragraphIdx','')
    and coalesce(b.locator->>'ruleId','') = coalesce(new.locator->>'ruleId','') and coalesce(b.locator->>'prayerId','') = coalesce(new.locator->>'prayerId','')
    and coalesce(b.locator->>'text','') = coalesce(new.locator->>'text','') and coalesce(b.locator->>'slug','') = coalesce(new.locator->>'slug','')
    and coalesce(b.locator->>'doc','') = coalesce(new.locator->>'doc','')) then return null; end if;
  return new;
end $$;
drop trigger if exists t_pass_annotation on public.annotations;
create trigger t_pass_annotation before insert on public.annotations for each row execute function public.t_pass_annotation();
