import { expect, it } from "vitest";

import study from "@/data/theology/the-divine-liturgy.json";

// In many parishes the choir or a reader has the Creed, so a visitor who hears it so has not met a fault.
it("does not tell one parish's way with the Creed as every parish's", () => {
  const text = JSON.stringify(study.essay);
  expect(text).toContain("The Symbol of Faith");
  expect(text).not.toMatch(/Symbol of Faith is sung by everyone/);
});
