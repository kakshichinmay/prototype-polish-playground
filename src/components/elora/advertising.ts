import { PRODUCTS, productById, type Category } from "./data";

export const AD_FORMATS = {
  search: { name: "Sponsored search", billing: "CPC", rate: 8, cap: Infinity },
  category: { name: "Category card", billing: "CPC", rate: 6, cap: Infinity },
  similar: { name: "Similar product", billing: "CPC", rate: 5, cap: Infinity },
  home: { name: "Home discovery", billing: "CPM", rate: 120, cap: 2 },
  banner: { name: "Category banner", billing: "CPM", rate: 80, cap: 3 },
} as const;
export type AdFormat = keyof typeof AD_FORMATS;
export type Factors = [number, number, number, number, number, number];
export type Campaign = {
  id: string; name: string; productId: number; format: AdFormat; category: Category;
  keyword: string; bid: number; budget: number; start: string; end: string;
  status: "active" | "paused"; creative: string; factors: Factors;
  approved: boolean; inStock: boolean; deliverable: boolean; listingActive: boolean;
};
export type AdContext = { format: AdFormat; category?: string; query?: string; productId?: number; organicCount: number };
export type AdEvent = { campaignId: string; productId: number; type: "impression" | "click" | "report" | "hide"; at: number; cost: number };
export type AdOrder = { id: string; at: number; refunded: boolean; lines: { productId: number; value: number; campaignId?: string }[] };
export const WEIGHTS = [0.35, 0.2, 0.15, 0.1, 0.1, 0.1] as const;
export const CLICK_WINDOW = 7 * 24 * 60 * 60 * 1000;
export const relevance = (scores: Factors) => scores.reduce((sum, score, i) => sum + score * (WEIGHTS[i] ?? 0), 0);
export const adRank = (c: Campaign) => c.bid * relevance(c.factors) / 100;
export function placementAllowed(ctx: AdContext) {
  if (ctx.format === "search") return ctx.organicCount >= 4 && !!ctx.query?.trim();
  if (ctx.format === "category" || ctx.format === "banner") return ctx.organicCount > 0 && ctx.category !== "All" && !!ctx.category;
  if (ctx.format === "home") return ctx.organicCount >= 10;
  return ctx.organicCount >= 5;
}
export function eligible(c: Campaign, ctx: AdContext, spent: number, impressionsToday: number, now: number) {
  const today = new Date(now).toISOString().slice(0, 10);
  const product = productById(c.productId);
  if (!product || c.format !== ctx.format || !placementAllowed(ctx) || c.status !== "active" ||
    !c.approved || !c.inStock || !c.deliverable || !c.listingActive || today < c.start || today > c.end ||
    relevance(c.factors) < 60 || spent + (AD_FORMATS[c.format].billing === "CPM" ? c.bid / 1000 : c.bid) > c.budget ||
    impressionsToday >= AD_FORMATS[c.format].cap) return false;
  if (ctx.category && ctx.category !== "All" && c.category !== ctx.category) return false;
  if (ctx.format === "similar" && (c.productId === ctx.productId || c.category !== productById(ctx.productId ?? 0)?.cat)) return false;
  if (ctx.format === "search") {
    const query = ctx.query?.trim().toLowerCase() ?? "";
    if (!(product.name + " " + product.brand + " " + product.cat).toLowerCase().includes(query)) return false;
    if (c.keyword && !query.includes(c.keyword.toLowerCase())) return false;
  }
  return true;
}
export function selectAd(candidates: Campaign[], ctx: AdContext, events: AdEvent[], hidden: string[], now: number) {
  const today = new Date(now).toISOString().slice(0, 10);
  const dailyFormatImpressions = events.filter(e => e.type === "impression" && new Date(e.at).toISOString().slice(0, 10) === today && candidates.find(c => c.id === e.campaignId)?.format === ctx.format).length;
  return candidates.filter(c => !hidden.includes(c.id) && eligible(c, ctx,
    events.filter(e => e.campaignId === c.id).reduce((s, e) => s + e.cost, 0), dailyFormatImpressions, now))
    .map(c => ({ c, tie: Math.random() })).sort((a, b) => adRank(b.c) - adRank(a.c) || relevance(b.c.factors) - relevance(a.c.factors) || b.c.factors[2] - a.c.factors[2] || a.tie - b.tie).map(x => x.c);
}
export function clearingPrice(winner: Campaign, runner?: Campaign) {
  if (!runner) return Math.min(winner.bid, AD_FORMATS[winner.format].rate);
  return Math.min(winner.bid, adRank(runner) / (relevance(winner.factors) / 100) + 0.01);
}
export function attributeOrder(id: string, cart: { id: number; qty: number }[], events: AdEvent[], at: number): AdOrder {
  return { id, at, refunded: false, lines: cart.map(l => {
    const click = events.filter(e => e.type === "click" && e.productId === l.id && at >= e.at && at - e.at <= CLICK_WINDOW).sort((a, b) => b.at - a.at)[0];
    return { productId: l.id, value: (productById(l.id)?.price ?? 0) * l.qty, ...(click ? { campaignId: click.campaignId } : {}) };
  }) };
}
export function metrics(events: AdEvent[], orders: AdOrder[], campaignId?: string) {
  const selected = events.filter(e => !campaignId || e.campaignId === campaignId);
  const liveOrders = [...new Map(orders.map(o => [o.id, o])).values()].filter(o => !o.refunded);
  const spend = selected.reduce((sum, e) => sum + e.cost, 0);
  const impressions = selected.filter(e => e.type === "impression").length;
  const clicks = selected.filter(e => e.type === "click").length;
  const totalGmv = liveOrders.reduce((sum, o) => sum + o.lines.reduce((s, l) => s + l.value, 0), 0);
  const gmv = liveOrders.reduce((sum, o) => sum + o.lines.filter(l => l.campaignId && (!campaignId || l.campaignId === campaignId)).reduce((s, l) => s + l.value, 0), 0);
  const attributedOrders = liveOrders.filter(o => o.lines.some(l => l.campaignId && (!campaignId || l.campaignId === campaignId))).length;
  return { spend, impressions, clicks, totalGmv, gmv, attributedOrders, organicGmv: totalGmv - gmv,
    ctr: impressions ? clicks / impressions * 100 : 0, cpc: clicks ? spend / clicks : 0,
    cpm: impressions ? spend / impressions * 1000 : 0, conversion: clicks ? attributedOrders / clicks * 100 : 0,
    roas: spend ? gmv / spend : 0, costPerOrder: attributedOrders ? spend / attributedOrders : 0,
    share: totalGmv ? gmv / totalGmv * 100 : 0, reports: selected.filter(e => e.type === "report").length,
    hides: selected.filter(e => e.type === "hide").length };
}
export function initialCampaigns(): Campaign[] {
  return ([ ["search", 4], ["category", 5], ["similar", 4], ["home", 8], ["banner", 5] ] as [AdFormat, number][]).flatMap(([format, id]) => {
    const p = PRODUCTS.find(p => p.id === id);
    return p ? [{ id: `demo-${format}`, name: `${p.brand} · ${AD_FORMATS[format].name}`, productId: id, format, category: p.cat,
      keyword: "", bid: AD_FORMATS[format].rate, budget: 500, start: "2026-01-01", end: "2027-12-31",
      status: "active" as const, creative: format === "banner" ? "Discover barrier care" : p.name,
      factors: [90, 80, 85, 75, 70, 65] as Factors, approved: true, inStock: true, deliverable: true, listingActive: true }] : [];
  });
}