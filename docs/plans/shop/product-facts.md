# A product's Listing and Sourcing, minimal (drawing, 2026-12-17)

His word (2026-12-17), over the admin's product view (two columns of rows, half of them "—", and the import's notes
as a wall of addresses): "can you optimize and minimalize this section? looks like a big mess".

Built as `components/admin/shop/ProductFacts.tsx` and drawn on the IC XC NIKA bracelet's own figures in
`app/admin/product-facts-preview` by `product-facts/mock.mjs`: `product-facts/img/phone.jpg`. checkMock: every rule.

## Why each choice (the text design standard, CLAUDE.md)

- **Each section one heading and one quiet line:** Listing says what it is ("Jewelry · Bracelet", the section and
  the kind once, in place of two rows "Category" and "Classification" that both said Jewelry); Sourcing says the
  supplier and its cost ("temu.com · $3.68 a unit"), with Open to the supplier's page beside it.
- **Facts of one kind on one line:** "Special Order · ships in 10 to 21 days" (availability, dispatch and the count
  on hand); "Resale confirmed · no credit needed".
- **A row only for what has a value:** materials, size, maker, origin and subjects show when filled; when not, one
  quiet line says which ("Not filled: materials, size, ..."), in place of six rows of "—".
- **Sold elsewhere quiet until asked:** "0 elsewhere" and Change; the box and Save open on Change (Cancel puts it
  back). Its paragraph of help moved into the box's own name for a screen reader.
- **"At import" in place of "Stock status":** that figure is the supplier's stock read once at the import, not now;
  the old label read as the shop's own, beside "special order".
- **The notes readable:** "Imported 2026-12-17 from temu.com" (the address as its site, linked), and the photo
  sources folded behind their count ("Photos copied into our storage · 9"), opened with a tap.
- No line between the rows: the space and the labels' quieter ink set them apart.
