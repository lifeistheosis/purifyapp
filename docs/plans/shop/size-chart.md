# Size chart maker (his yes 2026-12-18: "Build size chart maker")

His word, 2026-12-18: "i want us to have our own purify inspired sizing chart style. this style will be replacing the distributers sizing chart style", then "Draw size chart maker". The style is the one he approved on the bracelet (`docs/shop/size-charts/README.md`).

## What it is
In a product's Photos, a "Size chart" maker, as the bundle photo maker is: pick a photo, type the sizes, see the chart as it will be, save it. It draws only in Purify's style, so every chart in the shop looks the same.

## Why each choice
- **One photo, tapped to choose; its background removed by the admin's own remover:** the same tool and the same soft edges as the bundle photo, so nothing new to learn.
- **Sizes typed in cm; inches worked out:** a chart can never say two lengths that disagree, and he types half as much.
- **Width and Height side by side, then Around (None, Circumference, Chain length, Band length):** the three kinds of size the supplier charts carry. A size round the item is the chart's heading, never a dashed ellipse.
- **Weight and Material:** the foot line; Material starts as the product's own material.
- **Drag a line's ends to the part it measures:** a necklace's 7 cm is the cross, not the chain. Each end is a 44px handle, and moves with the arrow keys (Shift for bigger steps).
- **The preview at most 320px wide:** his "too big" on the bundle maker.
- **In place of:** Save puts the chart where the supplier's chart was (its place and its option, such as Hodegetria) and removes the supplier's; "Add as new" adds it last.

## Built so far (the drawing is the real part)
`lib/shop/sizeChart.ts` (the layout, tested in `lib/shop/__tests__/sizeChart.test.ts`), `components/admin/shop/SizeChart.tsx`, its preview `app/admin/size-chart-preview` on the cross necklace with the supplier's own figures. `node docs/plans/shop/size-chart/mock.mjs` draws `size-chart/img/phone.jpg`; checkMock passes (the four handles are allowed `mirror` by name: points on a picture, which does not mirror).

## At his yes
Wire it into the product's Photos (a "Make a size chart" button under the photos), with Save storing the PNG through the shop's media route and swapping it into the chosen photo's place; a test that the button and the swap are there; walk it; then the icon and necklace charts can be made in the admin itself.

## Built (2026-12-18)
- "Make a size chart" under a product's Photos (`components/admin/tabs/ShopTab.tsx`, `saveSizeChart`): the chart is stored with the shop's photos, then put in the place of the photo it replaces (keeping that photo's type) or added last. The product's Save keeps it, as with every photo; the maker says so.
- One in-browser cutter for both makers, `cutToAddress` in `lib/shop/cutter.ts`.
- Held by `lib/shop/__tests__/sizeChartBuild.test.ts` and `sizeChart.test.ts`.
- Walked on a phone with touch (the preview): a drag moves a line's end and redraws the chart, the arrow keys move it, a field redraws it, Save puts it in place. Not walked: the button inside the signed-in editor (no admin session on a dev machine); held by the test instead.

Live 2026-12-18 at his word ("Push it live"), main 9f726d2db.
