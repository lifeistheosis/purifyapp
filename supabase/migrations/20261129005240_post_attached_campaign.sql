-- A prayer campaign its writer attached to their own Community post (2.0).
-- His word, 2026-11-29: "allow a user to attach their prayer campaign into
-- their own community post".
--
-- NOT SIGNED OFF. Merging this file to main runs it against production
-- (AGENTS.md): the owner reads this SQL and says yes, or runs it by hand in
-- the SQL editor, before the merge.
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
