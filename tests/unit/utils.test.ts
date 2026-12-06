import { describe, it, expect } from "vitest";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, formatRelativeDate, slugify } from "@/lib/utils";

describe("utils", () => {
  it("cn merges classes correctly", () => {
    expect(cn("a", "b", undefined, false, null, "c")).toBe("a b c");
  });

  it("formatCurrency formats EUR", () => {
    const result = formatCurrency(20, "EUR");
    expect(result).toContain("20");
    expect(result).toContain("€");
  });

  it("formatDate returns French formatted date", () => {
    const result = formatDate("2025-01-15");
    expect(result).toContain("2025");
    expect(result).toContain("janvier");
  });

  it("formatRelativeDate handles today", () => {
    expect(formatRelativeDate(new Date())).toBe("Aujourd'hui");
  });

  it("slugify creates slugs", () => {
    expect(slugify("ChatGPT Plus")).toBe("chatgpt-plus");
    expect(slugify("Test & Validation")).toBe("test-validation");
  });
});

describe("types", () => {
  it("USER_ROLES has expected roles", async () => {
    const types = await import("@/types");
    expect(types.USER_ROLES.CLIENT).toBeDefined();
    expect(types.USER_ROLES.ADMIN).toBeDefined();
    expect(types.USER_ROLES.SUPER_ADMIN).toBeDefined();
    expect(types.SUBSCRIPTION_STATUS_LABELS.ACTIVE).toBeDefined();
  });
});
