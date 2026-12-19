import { describe, expect, it } from "vitest";

import { formatDims, parseDims, presetsFor } from "../presets";

// The product editor's dimensions as fields with units, and its presets (his word, 2026-12-18, relayed by the
// overseer: "Dimensions entered as fields with units, not typed as text. Presets for production, material and
// dimensions; the maker can stay typed").
describe("dimensions as fields", () => {
  it("writes the fields in one house line, the other unit beside it", () => {
    expect(formatDims({ w: "12.4", h: "9.4", d: "", unit: "cm" })).toBe("12.4 × 9.4 cm (4.9 × 3.7 in)");
    // What was typed stays as typed; only the other unit is worked out.
    expect(formatDims({ w: "4.25", h: "7.87", d: "", unit: "in" })).toBe("4.25 × 7.87 in (10.8 × 20 cm)");
    expect(formatDims({ w: "20", h: "26", d: "2", unit: "cm" })).toBe("20 × 26 × 2 cm (7.9 × 10.2 × 0.8 in)");
    expect(formatDims({ w: "", h: "", d: "", unit: "cm" })).toBeNull();
  });

  it("reads the shop's own lines back into the fields", () => {
    expect(parseDims("12.4x9.4cm")).toEqual({ w: "12.4", h: "9.4", d: "", unit: "cm" });
    expect(parseDims("60 x 90 cm (2 x 3 ft)")).toEqual({ w: "60", h: "90", d: "", unit: "cm" });
    expect(parseDims("12.4 × 9.4 cm (4.9 × 3.7 in)")).toEqual({ w: "12.4", h: "9.4", d: "", unit: "cm" });
    expect(parseDims('4 x 6"')).toEqual({ w: "4", h: "6", d: "", unit: "in" });
    expect(parseDims("100 x 140 mm")).toEqual({ w: "10", h: "14", d: "", unit: "cm" });
  });

  it("leaves a line with no size in it to be shown as it is", () => {
    expect(parseDims("1.9g (0.07 oz) Weight")).toBeNull();
    expect(parseDims(null)).toBeNull();
  });

  it("offers presets by the kind of piece, sizes as fields", () => {
    const flag = presetsFor("flag");
    expect(flag.materials).toContain("Polyester, brass grommets");
    expect(flag.production).toContain("Printed");
    expect(flag.sizes[0]).toEqual({ w: "60", h: "90", d: "", unit: "cm" });
    expect(presetsFor("wooden").materials[0]).toBe("Wood");
    expect(presetsFor("prayer_rope").production).toContain("Hand-knotted");
    expect(presetsFor(null).materials.length).toBeGreaterThan(0);
  });
});
