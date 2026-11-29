-- A prayer campaign its writer attached to their own Community post (2.0).
-- His word, 2026-11-29: "allow a user to attach their prayer campaign into
-- their own community post".
--
-- Signed off and run by hand by the owner in the SQL editor on 2026-11-29
-- ("yes push I ran the sql"), before the merge. Probed the same day: the
-- column answers on production (the public key is refused it for want of
-- rights, 42501, where a column that is not there answers 42703). The merge
-- runs it again, which every statement here allows, and records its version.
--
-- community_posts.campaign_id is a campaign's own thread (one post a campaign,
-- held unique by the campaign threads' index, 20261110135543), so a post that
-- carries a campaign as an attachment takes a column of its own. The route
-- writes it only for a campaign the writer started, open to every reader
-- (app/api/community/posts, lib/community/attachedCampaign.ts), and reads it
-- back only while the campaign still is. A campaign taken down or deleted
-- leaves the post standing, its card gone (on delete set null).
--
-- Reads nothing new to the public key: the column is a campaign's id, and the
-- card's words are read by the server from the campaign itself. Every
-- statement here can run twice.

alter table public.community_posts
  add column if not exists attached_campaign uuid;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'community_posts_attached_campaign_fkey') then
    alter table public.community_posts add constraint community_posts_attached_campaign_fkey
      foreign key (attached_campaign) references public.prayer_campaigns (id) on delete set null;
  end if;
end $$;

create index if not exists community_posts_attached_campaign_idx
  on public.community_posts (attached_campaign)
  where attached_campaign is not null;
