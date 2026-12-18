import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(path.join(process.cwd(), f), "utf8");

// The product editor in the admin's calm design (docs/plans/shop/product-editor.md; his word, 2026-12-18: "the overall
// design just looks messy. There's massive gaps ... make sure the UI and UX experience is high quality and everything's
// just kept together"). Every test here fails on the editor before it.
describe("the product editor, calm", () => {
  const tab = read("components/admin/tabs/ShopTab.tsx");
  const editor = tab.slice(tab.indexOf("function ProductEditor("), tab.indexOf("/* ── Requests"));

  it("still binds every field a product saves, so the new layout loses none", () => {
    for (const key of [
      "title",
      "slug",
      "subtitle",
      "description_md",
      "price_cents",
      "inventory_status",
      "quantity_available",
      "dispatch_min_days",
      "dispatch_max_days",
      "dimensions",
      "materials",
      "production_method",
      "maker_name",
      "country_of_origin",
      "status",
      "image_is_representative",
      "media",
      "video_url",
      "subjects",
    ]) {
      expect(editor, key).toContain(`set("${key}", `);
    }
    expect(editor).toContain("category: v,");
    expect(editor).toContain("kind: v, classification: SHOP_KINDS[v].classification");
    expect(editor).toContain("classification: v,");
    for (const key of ["supplier_sku", "supplier_cost_cents", "supplier_url", "lead_time_days", "resale_rights_confirmed", "attribution_required", "internal_notes"]) {
      expect(editor, key).toContain(`${key}: `);
    }
    expect(editor).toContain("setSupplierName(e.target.value)");
  });

  it("draws every field as a line, in sections with one heading each, two columns on a computer and the phone in a listing's order", () => {
    expect(editor).not.toContain("className={field}");
    expect(editor).toContain("md:grid-cols-[minmax(0,1fr)_17.5rem]");
    for (const [title, order] of [
      ["Listing", 1],
      ["Photos", 2],
      ["Price", 3],
      ["Status", 4],
      ["Section", 5],
      ["Stock", 6],
      ["Details", 8],
      ["Linked pages", 9],
      ["Sourcing", 10],
    ] as const) {
      expect(editor, title).toMatch(new RegExp(`title="${title}"[^>]*className="order-${order} md:order-none"`, "s"));
    }
    expect(editor).toContain('className="order-7 md:order-none"');
    expect(read("components/admin/shop/editorParts.tsx")).toContain('"block min-h-11 w-full min-w-0 resize-none border-b bg-transparent');
  });

  it("brings Save up only when something changed, and Discard undoes an edit in place", () => {
    expect(editor).toContain('const barShown = draftKind !== "edit" || dirty || busy || Boolean(error);');
    expect(editor).toContain("const dirty = JSON.stringify({ p, src, supplierName }) !== initial.key;");
    expect(editor).toContain('<QuietButton onClick={draftKind === "edit" ? revert : discard}>Discard</QuietButton>');
    expect(editor).toContain("setP(initial.p);");
  });

  it("asks the supplier's cost in dollars, as the price beside it, and keeps it in cents", () => {
    expect(editor).not.toContain("Supplier cost (cents)");
    expect(editor).toContain("supplier_cost_cents: e.target.value === \"\" || !Number.isFinite(cents) ? null : Math.max(0, cents)");
  });

  it("keeps a new line in the linked pages while it is written (it used to vanish as it was made)", () => {
    expect(editor).toContain("setSubjectsDraft(e.target.value);");
    expect(editor).toContain('set("subjects", subjectsOf(e.target.value));');
  });

  it("opens the size chart in the editor's place, with its way back, and comes back when it is saved", () => {
    expect(editor).toContain('tool === "size-chart" ? (');
    expect(editor).toContain("Back to the listing");
    expect(editor).toContain("setTool(null);\n    return null;");
  });

  it("says the web address once: a field of the listing, not the header's line as well", () => {
    expect(tab).toContain('? mode === "edit"\n            ? undefined\n            : product.slug');
  });

  it("draws a type as a compact card: name, price and availability on one line", () => {
    const cards = read("components/admin/shop/TypeCards.tsx");
    expect(cards).toContain("sm:grid-cols-[minmax(0,1fr)_6.5rem_10.5rem]");
    expect(cards).toContain('<QuietButton pressed={t.active} onClick={() => setType(i, { active: !t.active })}>');
  });
});
