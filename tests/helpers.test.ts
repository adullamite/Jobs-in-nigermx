import { describe, expect, it } from "vitest";
import { scamFlags } from "@/lib/scam";
import { formatNaira, formatSalary, initials, timeAgo } from "@/lib/format";
import { slugify, uniqueSlug } from "@/lib/slug";
import { expiryFor } from "@/lib/expiry";

describe("scamFlags", () => {
  it("flags advance-fee wording", () => {
    expect(scamFlags("Pay a registration fee of ₦5,000 to secure your slot")).toContain("registration fee");
    expect(scamFlags("Send money for your form")).not.toHaveLength(0);
  });
  it("leaves normal adverts alone", () => {
    expect(scamFlags("Secondary school teacher, salary ₦90,000 monthly, accommodation provided")).toEqual([]);
  });
});

describe("format", () => {
  it("formats salary ranges in Naira", () => {
    expect(formatSalary(70000, 120000)).toBe("₦70,000 – ₦120,000 / month");
    expect(formatSalary(null, 50000)).toBe("₦50,000 / month");
    expect(formatSalary(70000, 120000, false)).toBeNull();
  });
  it("converts kobo", () => expect(formatNaira(1_000_000)).toBe("₦10,000"));
  it("makes initials", () => expect(initials("Bida Model Academy")).toBe("BM"));
  it("describes recent times", () => {
    const now = Date.parse("2026-11-30T12:00:00Z");
    expect(timeAgo("2026-11-30T11:30:00Z", now)).toBe("30 min ago");
    expect(timeAgo("2026-11-29T11:00:00Z", now)).toBe("Yesterday");
  });
});

describe("slugs", () => {
  it("slugifies titles", () => expect(slugify("Driver & Logistics Officer (Minna)")).toBe("driver-and-logistics-officer-minna"));
  it("adds a random suffix", () => expect(uniqueSlug("Driver")).toMatch(/^driver-[a-z0-9]{5}$/));
});

describe("expiryFor", () => {
  const from = new Date("2026-12-01T10:00:00Z");
  it("is 30 days by default", () => {
    expect(expiryFor(null, from)).toBe("2026-12-31T10:00:00.000Z");
  });
  it("uses the deadline when it is sooner", () => {
    expect(expiryFor("2026-12-10", from)).toBe("2026-12-10T22:59:59.000Z");
  });
  it("caps a far deadline at 30 days", () => {
    expect(expiryFor("2027-03-01", from)).toBe("2026-12-31T10:00:00.000Z");
  });
});
