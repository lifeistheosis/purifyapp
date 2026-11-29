-- What's new's pictures (2.0): the before and after a line of a note can carry
-- (docs/plans/v2.0/whats-new-2.md; his word of 2026-11-29, "allow us to upload
-- before and after images").
--
-- Run by hand by the owner in the SQL editor on 2026-11-29 ("sql done"), and
-- probed the same day: the public read of a missing object in this bucket
-- answers "Object not found", where a bucket that does not exist answers
-- "Bucket not found". This file records it, and runs again as nothing.
--
-- Public, as the shop's and the kitchen's are: the pictures are read on the
-- What's new page by anyone. Uploads go through /api/admin/whats-new/picture
-- with the service role, the owner's alone; nothing is written from the page.

insert into storage.buckets (id, name, public)
values ('whats-new', 'whats-new', true)
on conflict (id) do nothing;
