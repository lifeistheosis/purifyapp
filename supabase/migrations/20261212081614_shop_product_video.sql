-- A listing's video (docs/plans/v2.1/listing-video.md).
--
-- His word, 2026-12-12, on the import card: "the second system is to also
-- import the video that's included in the listing. And yes, we will be
-- including videos, if applicable, to the listings." His sign-off on this SQL
-- the same day: "yes push it live and approve the video column".
--
-- Its own column, never a row of shop_product_media: every store build in
-- readers' hands draws each media row as a picture, so a video there would be
-- a broken picture in the apps. The catalog reads every column of a product
-- (lib/shop/catalog.ts, `*`), so the website and the next store builds see
-- it; the builds already served ignore a field they do not know. Only a video
-- copied into our own storage is ever written here (app/api/admin/shop/products).
--
-- Safe to run twice.

alter table public.shop_products add column if not exists video_url text;
