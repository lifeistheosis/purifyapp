/**
 * Whether a database error says one particular piece of SQL has not run yet: its own tables, columns or constraints are
 * named in the error, and nothing else (2026-12-22).
 *
 * Until then the stock's and the box's admin pages answered ANY "does not exist" with "Run the stock SQL first". So when
 * the stock read asked the photos for a column they never had (shop_product_media.position; the column is sort_order),
 * the page sent him to SQL that had long since run, and the box quietly fell back to its own shelf. A missing column on
 * another table is a fault in the code: the page shows its real words, and these say "run the SQL" only for their own.
 * Pure; lib/shop/__tests__/sqlMissing.test.ts holds it.
 */

/** The stock's own SQL (20261219031042_shop_stock.sql): its two tables, and a box item's type. */
export function stockSqlMissing(message: string): boolean {
  return /shop_stock_(orders|moves)/i.test(message) || (/eikon_stock_items/i.test(message) && /variant_id/i.test(message));
}

/** The box's packing SQL (20261218061053_eikon_box_packing.sql): its shelf, its kit, its boxes, and a claim's packing. */
export function packingSqlMissing(message: string): boolean {
  return /eikon_stock_(items|moves)|eikon_packing_kit|eikon_box_items|own_box|packed_took|pro_period/i.test(message);
}

/** The box's costs SQL (20261218214247_eikon_box_costs.sql): what a purchase cost, its reason, and the box's figures. */
export function costsSqlMissing(message: string): boolean {
  return /paid_cents|eikon_box_settings|eikon_stock_moves_reason_check/i.test(message);
}
