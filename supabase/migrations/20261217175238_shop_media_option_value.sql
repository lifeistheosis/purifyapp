-- A product photo given to one of its styles (docs/plans/v2.1/shop-variants.md, "Photos per style").
--
-- His word, 2026-12-17, with a picture of the editor's Photos section holding a black and a silver bracelet: "allow me
-- to assign certain photo to a certain style (if there are multiple styles enabled)", and his yes to this SQL the
-- same day ("Yes, build it").
--
-- One column, and nothing else: the value of one of the product's choices that the photo shows ({"Style": "Silver"}).
-- The product page then shows, for the chosen type, the photos given to its values and those given to none. Null, as
-- every photo is today, shows the photo for every type. Read by anyone where its product is public, as the photo is;
-- written by the service role alone, as the photo is.
--
-- Written to run twice: the column is added only if it is not there. Nothing is dropped and no row is changed.

set lock_timeout = '3s';
set statement_timeout = '30s';

alter table public.shop_product_media
  add column if not exists option_value jsonb;

comment on column public.shop_product_media.option_value is
  'The value of one of the product''s choices this photo shows, as {"Style": "Silver"}; null for every type.';
