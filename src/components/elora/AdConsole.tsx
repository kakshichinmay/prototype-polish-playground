import { useState } from "react";
import { BarChart3, Check, Download, FlaskConical, Megaphone, Pause, Play, Plus, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { AD_FORMATS, metrics, relevance, type AdFormat, type Campaign } from "./advertising";
import { PRODUCTS, productById, rupees } from "./data";
import type { Advertising } from "./useAdvertising";

export const OUTCOMES = ["Task completed", "Product findability", "Purchase intention", "Ad recognition", "Relevance", "Clutter", "Trust", "Interruption", "Continue using"] as const;
export type PairedRecord = { participant: string; order: "Control first" | "Ads first"; control: number[]; treatment: number[] };
function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="border-b border-border py-3"><p className="text-[10px] uppercase text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold text-primary">{value}</p></div>;
}
const field = "grid gap-1.5 text-xs font-medium";
const selectClass = "h-9 w-full min-w-0 rounded-md border border-input bg-card px-2 text-xs text-foreground";

export function AdConsole({ ads, say }: { ads: Advertising; say: (m: string) => void }) {
  const [tab, setTab] = useState<"insights" | "campaigns" | "test" | "settings">("insights");
  return <div className="space-y-5 px-5 pb-8">
    <div className="border-b border-border pb-4"><p className="text-[10px] font-bold uppercase text-accent">ELORA partners · Classroom prototype</p><h2 className="mt-1 font-serif text-3xl font-semibold">Advertising studio</h2><p className="mt-1 text-xs text-muted-foreground">Session data · illustrative rates · no real billing</p></div>
    <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1">{([["insights", BarChart3, "Insights"], ["campaigns", Megaphone, "Campaigns"], ["test", FlaskConical, "Test"], ["settings", ShieldCheck, "Controls"]] as const).map(([key, Icon, label]) => <Button key={key} variant={tab === key ? "secondary" : "ghost"} className="h-auto min-w-0 flex-col gap-1 px-1 py-2 text-[10px]" onClick={() => setTab(key)} aria-pressed={tab === key}><Icon />{label}</Button>)}</div>
    {tab === "insights" && <Insights ads={ads} />}
    {tab === "campaigns" && <Campaigns ads={ads} say={say} />}
    {tab === "test" && <Experiment ads={ads} say={say} />}
    {tab === "settings" && <AdControls ads={ads} />}
  </div>;
}

function Insights({ ads }: { ads: Advertising }) {
  const m = metrics(ads.events, ads.orders);
  return <div className="space-y-5">
    <div className="grid grid-cols-2 gap-x-5"><Metric label="Ad spend" value={rupees(Number(m.spend.toFixed(2)))} /><Metric label="Attributed GMV" value={rupees(m.gmv)} /><Metric label="Viewable impressions" value={m.impressions} /><Metric label="Valid clicks" value={m.clicks} /><Metric label="CTR" value={`${m.ctr.toFixed(1)}%`} /><Metric label="ROAS" value={`${m.roas.toFixed(2)}×`} /><Metric label="Effective CPC" value={rupees(Number(m.cpc.toFixed(2)))} /><Metric label="Effective CPM" value={rupees(Number(m.cpm.toFixed(2)))} /><Metric label="Attributed orders" value={m.attributedOrders} /><Metric label="Click → order" value={`${m.conversion.toFixed(1)}%`} /><Metric label="Cost / order" value={rupees(Number(m.costPerOrder.toFixed(2)))} /><Metric label="Reports / hides" value={`${m.reports} / ${m.hides}`} /></div>
    <section className="border-b border-border pb-5"><h3 className="font-serif text-xl font-semibold">GMV mix</h3><div className="mt-3 grid grid-cols-[2fr_3fr] overflow-hidden rounded-sm text-center text-[10px] font-semibold"><span className="bg-primary py-2 text-primary-foreground">40% ad target</span><span className="bg-secondary py-2 text-secondary-foreground">60% organic target</span></div><p className="mt-3 text-sm">{m.totalGmv ? `Observed ad share: ${m.share.toFixed(1)}%` : "Observed share: no orders yet"}</p><dl className="mt-2 flex justify-between text-xs text-muted-foreground"><div><dt>Ad-attributed</dt><dd className="font-semibold text-foreground">{rupees(m.gmv)}</dd></div><div><dt>Organic</dt><dd className="font-semibold text-foreground">{rupees(m.organicGmv)}</dd></div><div><dt>Net total</dt><dd className="font-semibold text-foreground">{rupees(m.totalGmv)}</dd></div></dl><p className="mt-3 text-[11px] text-muted-foreground">40/60 is an assignment target, not a forecast. Seven-day advertised-SKU click attribution; no view-through. Delivery excluded. GMV is not ad revenue.</p></section>
    <section><h3 className="font-serif text-xl font-semibold">Order ledger</h3>{ads.orders.length === 0 ? <p className="mt-2 text-xs text-muted-foreground">No session orders.</p> : ads.orders.map(o => <div key={o.id} className="flex items-center gap-2 border-b border-border py-3"><div className="min-w-0 flex-1"><p className="text-xs font-semibold">{o.id}</p><p className="text-[10px] text-muted-foreground">{o.refunded ? "Refunded · excluded" : `${rupees(o.lines.reduce((s, l) => s + l.value, 0))} · ${o.lines.some(l => l.campaignId) ? "Ad-attributed SKU" : "Organic"}`}</p></div><Button variant="outline" size="sm" disabled={o.refunded} onClick={() => ads.refund(o.id)}>Refund</Button></div>)}</section>
  </div>;
}

function Campaigns({ ads, say }: { ads: Advertising; say: (m: string) => void }) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [format, setFormat] = useState<AdFormat>("category");
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const productId = Number(form.get("product")), product = productById(productId);
    const name = String(form.get("name") ?? "").trim(), creative = String(form.get("creative") ?? "").trim();
    const bid = Number(form.get("bid")), budget = Number(form.get("budget"));
    const start = String(form.get("start")), end = String(form.get("end"));
    if (!product || !name || !creative || bid <= 0 || !Number.isFinite(bid) || budget < bid || !Number.isFinite(budget) || start > end) return setError("Check the product, dates and budget. Budget must cover at least one bid.");
    if (/cure|diagnos|guaranteed|medical|treats eczema|treats acne/i.test(creative)) return setError("Medical, diagnostic and guaranteed-result claims are not allowed.");
    const c: Campaign = { id: `campaign-${Date.now()}`, name, productId, format, category: product.cat, creative, keyword: String(form.get("keyword") ?? "").trim(), bid, budget, start, end,
      status: "active", factors: [90, 80, 85, 75, 70, 65], approved: false, inStock: true, deliverable: true, listingActive: true };
    ads.setCampaigns(old => [...old, c]); setCreating(false); setError(""); say("Campaign submitted for review");
  };
  return <div className="space-y-4">
    <div className="flex items-center justify-between"><h3 className="font-serif text-xl font-semibold">Campaigns</h3><Button size="sm" onClick={() => setCreating(v => !v)}><Plus />{creating ? "Close" : "Create"}</Button></div>
    {creating && <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-card p-4">
      <label className={field}>Campaign name<Input name="name" required maxLength={60} /></label>
      <label className={field}>Advertised product<select name="product" className={selectClass}>{PRODUCTS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label className={field}>Format<select className={selectClass} value={format} onChange={e => setFormat(e.target.value as AdFormat)}>{Object.entries(AD_FORMATS).map(([key, f]) => <option key={key} value={key}>{f.name} · {f.billing}</option>)}</select></label>
      <label className={field}>Creative headline<Input name="creative" required maxLength={65} /></label>
      {format === "search" && <label className={field}>Keyword (optional)<Input name="keyword" maxLength={40} /></label>}
      <div className="grid grid-cols-2 gap-3"><label className={field}>Max {AD_FORMATS[format].billing} bid (₹)<Input key={format} name="bid" type="number" min="0.01" step="0.01" defaultValue={AD_FORMATS[format].rate} required /></label><label className={field}>Budget (₹)<Input name="budget" type="number" min="1" step="0.01" defaultValue="500" required /></label><label className={field}>Starts<Input name="start" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></label><label className={field}>Ends<Input name="end" type="date" required defaultValue="2027-12-31" /></label></div>
      <p className="text-[11px] text-muted-foreground">Category follows the SKU. Eligibility and relevance are simulated; review is manual. No live seller, stock or PIN-code service is connected.</p>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}<Button className="w-full" type="submit">Submit for review</Button>
    </form>}
    {ads.campaigns.map(c => { const m = metrics(ads.events, ads.orders, c.id), p = productById(c.productId); return <article key={c.id} className="space-y-3 rounded-lg border border-border bg-card p-4">
      <div className="flex items-start gap-2"><div className="min-w-0 flex-1"><h4 className="break-words text-sm font-semibold">{c.name}</h4><p className="mt-1 text-[10px] text-muted-foreground">{AD_FORMATS[c.format].name} · {c.category}</p></div><Button variant="ghost" size="icon" title={c.status === "active" ? "Pause campaign" : "Resume campaign"} aria-label={c.status === "active" ? `Pause ${c.name}` : `Resume ${c.name}`} onClick={() => ads.setCampaigns(old => old.map(x => x.id === c.id ? { ...x, status: x.status === "active" ? "paused" : "active" } : x))}>{c.status === "active" ? <Pause /> : <Play />}</Button></div>
      <p className="text-xs">{p?.name}</p><div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground"><span>{c.approved ? c.status === "active" ? "Active" : "Paused" : "Awaiting review"}</span><span>Relevance {relevance(c.factors).toFixed(2)}/100</span><span>Bid {rupees(c.bid)}</span></div>
      <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-xs"><div><p className="text-muted-foreground">Spend</p><b>{rupees(Number(m.spend.toFixed(2)))}</b></div><div><p className="text-muted-foreground">Budget</p><b>{rupees(c.budget)}</b></div><div><p className="text-muted-foreground">Clicks</p><b>{m.clicks}</b></div></div>
      <details className="text-xs"><summary className="cursor-pointer text-primary">Eligibility review</summary><div className="mt-3 space-y-3">{([["listingActive", "Listing active"], ["inStock", "In stock"], ["deliverable", "Deliverable to PIN"], ["approved", "Seller, listing & creative approved"]] as const).map(([key, label]) => <label key={key} className="flex items-center justify-between gap-2">{label}<Switch aria-label={`${label}: ${c.name}`} checked={c[key]} onCheckedChange={checked => ads.setCampaigns(old => old.map(x => x.id === c.id ? { ...x, [key]: checked } : x))} /></label>)}<p className="text-[10px] text-muted-foreground">{c.start} → {c.end}. Hard gates override any bid. A 60/100 relevance floor applies.</p></div></details>
    </article>; })}
    <section className="border-t border-border pt-4"><h3 className="text-sm font-semibold">Proposed rate card</h3>{Object.entries(AD_FORMATS).map(([key, f]) => <div key={key} className="flex justify-between gap-2 py-2 text-xs"><span>{f.name}</span><span className="shrink-0 font-semibold">{rupees(f.rate)} {f.billing}</span></div>)}<p className="mt-2 text-[11px] text-muted-foreground">Closed second-price-style auction. Rank = bid × relevance. Simulated factor weights: 35% context, 20% attributes, 15% listing, 10% feedback, 10% click probability, 10% purchase probability. Rates and scores are assumptions.</p></section>
  </div>;
}

export function AdControls({ ads }: { ads: Advertising }) {
  return <div className="space-y-5"><label className="flex items-center justify-between gap-4"><span><span className="block text-sm font-semibold">Sponsored placements</span><span className="block text-xs text-muted-foreground">{ads.enabled ? "Treatment · ads visible" : "Control · organic only"}</span></span><Switch aria-label="Sponsored placements" checked={ads.enabled} onCheckedChange={ads.setEnabled} /></label>
    <label className="flex items-center justify-between gap-4"><span><span className="block text-sm font-semibold">Personalisation consent</span><span className="block text-xs text-muted-foreground">Optional consent; this prototype still uses context only.</span></span><Switch aria-label="Personalisation consent" checked={ads.personalisation} onCheckedChange={ads.setPersonalisation} /></label>
    <div className="border-y border-border py-4"><h3 className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-primary" />Your rituals stay yours</h3><p className="mt-2 text-xs text-muted-foreground">No ads in routines, action-plan steps, your bag, checkout or order tracking. No sensitive skin or hair data is used for ad targeting.</p></div>
    <div className="flex items-center justify-between"><span className="text-xs">{ads.hidden.length} hidden placements</span><Button variant="outline" size="sm" disabled={!ads.hidden.length} onClick={ads.restore}>Restore hidden ads</Button></div>
    <p className="text-[11px] text-muted-foreground">Session-only controls and data reset on reload. Optional sponsored video is not included.</p>
  </div>;
}

function Experiment({ ads, say }: { ads: Advertising; say: (m: string) => void }) {
  const [participant, setParticipant] = useState("");
  const [order, setOrder] = useState<PairedRecord["order"]>("Control first");
  const [assigned, setAssigned] = useState(false);
  const [error, setError] = useState("");
  const save = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const fd = new FormData(e.currentTarget);
    const control = OUTCOMES.map((_, i) => Number(fd.get(`control-${i}`))), treatment = OUTCOMES.map((_, i) => Number(fd.get(`treatment-${i}`)));
    if (!assigned || !participant.trim() || ads.records.some(r => r.participant === participant.trim())) return setError("Assign a unique anonymous participant ID first.");
    ads.setRecords(r => [...r, { participant: participant.trim(), order, control, treatment }]); setAssigned(false); setParticipant(""); setError(""); e.currentTarget.reset(); say("Paired response saved");
  };
  const download = () => {
    const quote = (s: string) => `"${(/^[=+@\-]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"`;
    const csv = [ ["Participant", "Version order", ...OUTCOMES.map(o => `Control: ${o}`), ...OUTCOMES.map(o => `Ads: ${o}`)].map(quote).join(","), ...ads.records.map(r => [quote(r.participant), quote(r.order), ...r.control, ...r.treatment].join(",")) ].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); const a = document.createElement("a"); a.href = url; a.download = "elora-paired-responses.csv"; a.click(); URL.revokeObjectURL(url);
  };
  return <div className="space-y-4"><h3 className="font-serif text-xl font-semibold">Ads vs. organic</h3><p className="text-xs text-muted-foreground">Paired reverse A/B · minimum 20 students · both conditions per participant. No results are prefilled.</p>
    <div className="flex items-center justify-between border-y border-border py-3"><span className="text-sm font-semibold">{ads.records.length}/20 paired responses</span><Button size="sm" variant="outline" disabled={!ads.records.length} onClick={download}><Download />CSV</Button></div>
    <form onSubmit={save} className="space-y-4"><label className={field}>Anonymous participant ID<Input value={participant} onChange={e => { setParticipant(e.target.value); setAssigned(false); }} required maxLength={30} /></label><Button type="button" variant="outline" className="w-full" onClick={() => { if (!participant.trim()) return setError("Enter an anonymous ID."); const first = ads.records[0]?.order ?? (Math.random() < .5 ? "Control first" : "Ads first"); const next = ads.records.length % 2 === 0 ? first : first === "Control first" ? "Ads first" : "Control first"; setOrder(next); setAssigned(true); ads.setEnabled(next === "Ads first"); setError(""); }}>Assign counterbalanced order</Button>
      {assigned && <p className="flex items-center gap-2 text-xs font-semibold text-primary"><Check className="h-4 w-4" />{order}</p>}
      <div className="grid grid-cols-2 gap-2"><Button type="button" variant={!ads.enabled ? "default" : "outline"} onClick={() => ads.setEnabled(false)}>Control</Button><Button type="button" variant={ads.enabled ? "default" : "outline"} onClick={() => ads.setEnabled(true)}>With ads</Button></div>
      <div className="grid grid-cols-[minmax(0,1fr)_58px_58px] items-center gap-2 border-b border-border pb-2 text-[10px] font-semibold"><span>Outcome</span><span>Control</span><span>Ads</span></div>
      {OUTCOMES.map((label, i) => <div key={label} className="grid grid-cols-[minmax(0,1fr)_58px_58px] items-center gap-2"><span className="text-xs">{label}</span>{(["control", "treatment"] as const).map(condition => <select key={condition} name={`${condition}-${i}`} aria-label={`${condition === "control" ? "Control" : "Ads"}: ${label}`} className={selectClass} required defaultValue=""><option value="" disabled>—</option>{(i === 0 ? [0, 1] : [1, 2, 3, 4, 5]).map(n => <option key={n} value={n}>{i === 0 ? n ? "Yes" : "No" : n}</option>)}</select>)}</div>)}
      <p className="text-[10px] text-muted-foreground">Ratings: 1 low, 5 high. Clutter and interruption: lower is better. Task completed: yes/no.</p>{error && <p role="alert" className="text-xs text-destructive">{error}</p>}<Button type="submit" disabled={!assigned} className="w-full">Save paired response</Button>
    </form>
    {ads.records.length > 0 && <section className="border-t border-border pt-4"><h4 className="text-sm font-semibold">Observed paired means</h4>{OUTCOMES.map((label, i) => { const c = ads.records.reduce((s, r) => s + (r.control[i] ?? 0), 0) / ads.records.length, t = ads.records.reduce((s, r) => s + (r.treatment[i] ?? 0), 0) / ads.records.length; return <div key={label} className="flex justify-between gap-3 py-2 text-[11px]"><span>{label}</span><span className="shrink-0">{c.toFixed(2)} → {t.toFixed(2)}</span></div>; })}<p className="mt-2 text-[10px] text-muted-foreground">Descriptive only. Export paired data for t-test/Wilcoxon or McNemar analysis. No significance or format-retention claim is made.</p></section>}
  </div>;
}