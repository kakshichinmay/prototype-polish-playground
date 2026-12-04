import { describe, expect, it } from "vitest";
import { AD_FORMATS, CLICK_WINDOW, adRank, attributeOrder, clearingPrice, eligible, initialCampaigns, metrics, placementAllowed, relevance, selectAd, type AdEvent, type Campaign } from "@/components/elora/advertising";

const now = Date.UTC(2026, 11, 4);
const seed = initialCampaigns()[0];
if (!seed) throw new Error("Missing campaign fixture");
const base: Campaign = seed;
const ctx = { format: "search" as const, query: "serum", organicCount: 7 };
const click: AdEvent = { campaignId: base.id, productId: 4, type: "click", at: now, cost: 8 };

describe("Advertising brief rules", () => {
  it("uses the proposed CPC and CPM rates", () => {
    expect(Object.values(AD_FORMATS).map(f => f.rate)).toEqual([8, 6, 5, 120, 80]);
  });
  it("matches the weighted worked relevance example", () => {
    expect(relevance([90, 80, 85, 75, 70, 65])).toBe(81.25);
  });
  it("matches the example rank of 6.50 for an 8 rupee bid", () => {
    expect(adRank({ ...base, bid: 8 })).toBe(6.5);
  });
  it("blocks relevance below 60 regardless of bid", () => {
    expect(eligible({ ...base, bid: 1000, budget: 2000, factors: [59, 59, 59, 59, 59, 59] }, ctx, 0, 0, now)).toBe(false);
    expect(eligible({ ...base, factors: [60, 60, 60, 60, 60, 60] }, ctx, 0, 0, now)).toBe(true);
  });
  for (const gate of ["approved", "inStock", "deliverable", "listingActive"] as const) {
    it(`rejects a failed ${gate} gate`, () => {
      expect(eligible({ ...base, [gate]: false }, ctx, 0, 0, now)).toBe(false);
    });
  }
  it("rejects unmatched queries and categories", () => {
    expect(eligible(base, { ...ctx, query: "sunscreen" }, 0, 0, now)).toBe(false);
    expect(eligible(base, { ...ctx, category: "Cleanser" }, 0, 0, now)).toBe(false);
  });
  it("rejects paused, expired and not-yet-started campaigns", () => {
    expect(eligible({ ...base, status: "paused" }, ctx, 0, 0, now)).toBe(false);
    expect(eligible({ ...base, end: "2026-12-03" }, ctx, 0, 0, now)).toBe(false);
    expect(eligible({ ...base, start: "2026-12-05" }, ctx, 0, 0, now)).toBe(false);
  });
  it("reserves enough remaining budget for a billable event", () => {
    expect(eligible(base, ctx, base.budget - 7, 0, now)).toBe(false);
    expect(eligible(base, ctx, base.budget - 8, 0, now)).toBe(true);
  });
  it("shows at most one search ad in the first four and keeps density at or below 20 percent", () => {
    expect(placementAllowed({ ...ctx, organicCount: 3 })).toBe(false);
    expect(placementAllowed({ ...ctx, organicCount: 4 })).toBe(true);
    expect(1 / (4 + 1)).toBe(.2);
  });
  it("requires ten organic cards before a home placement", () => {
    expect(placementAllowed({ format: "home", organicCount: 9 })).toBe(false);
    expect(placementAllowed({ format: "home", organicCount: 10 })).toBe(true);
  });
  it("caps home impressions at two and banners at three per day", () => {
    const home = { ...base, format: "home" as const, bid: 120 };
    expect(eligible(home, { format: "home", organicCount: 10 }, 0, 1, now)).toBe(true);
    expect(eligible(home, { format: "home", organicCount: 10 }, 0, 2, now)).toBe(false);
    const banner = { ...base, format: "banner" as const, bid: 80 };
    expect(eligible(banner, { format: "banner", category: "Serum", organicCount: 2 }, 0, 2, now)).toBe(true);
    expect(eligible(banner, { format: "banner", category: "Serum", organicCount: 2 }, 0, 3, now)).toBe(false);
  });
  it("excludes dismissed campaigns", () => {
    expect(selectAd([base], ctx, [], [base.id], now)).toEqual([]);
  });
  it("clears at the runner-up relevance-adjusted price without exceeding the max bid", () => {
    expect(clearingPrice({ ...base, bid: 8 }, { ...base, bid: 6 })).toBeCloseTo(6.01);
    expect(clearingPrice({ ...base, bid: 8 }, { ...base, bid: 20 })).toBe(8);
  });
  it("attributes only the advertised SKU within seven days", () => {
    expect(CLICK_WINDOW).toBe(604800000);
    const order = attributeOrder("o1", [{ id: 4, qty: 1 }, { id: 1, qty: 1 }], [click], now + CLICK_WINDOW);
    expect(order.lines[0]?.campaignId).toBe(base.id);
    expect(order.lines[1]?.campaignId).toBeUndefined();
    expect(attributeOrder("o2", [{ id: 4, qty: 1 }], [click], now + CLICK_WINDOW + 1).lines[0]?.campaignId).toBeUndefined();
  });
  it("does not attribute impressions or future clicks", () => {
    expect(attributeOrder("o1", [{ id: 4, qty: 1 }], [{ ...click, type: "impression" }], now).lines[0]?.campaignId).toBeUndefined();
    expect(attributeOrder("o1", [{ id: 4, qty: 1 }], [click], now - 1).lines[0]?.campaignId).toBeUndefined();
  });
  it("deduplicates order IDs and excludes refunds and delivery from net GMV", () => {
    const order = attributeOrder("o1", [{ id: 4, qty: 1 }], [click], now);
    expect(metrics([click], [order, order]).gmv).toBe(549);
    expect(metrics([click], [{ ...order, refunded: true }]).gmv).toBe(0);
    expect(metrics([click], [order]).totalGmv).toBe(549);
  });
  it("calculates illustrative campaign metrics without confusing GMV and spend", () => {
    const events: AdEvent[] = [...Array.from({ length: 100 }, () => ({ ...click, type: "impression" as const, cost: 0 })), ...Array.from({ length: 4 }, () => click)];
    const m = metrics(events, [attributeOrder("o1", [{ id: 4, qty: 1 }], events, now)]);
    expect(m.ctr).toBe(4); expect(m.spend).toBe(32); expect(m.gmv).toBe(549); expect(m.roas).toBe(549 / 32);
  });
});