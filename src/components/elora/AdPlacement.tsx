import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Flag, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Bottle } from "./Bottle";
import { productById, rupees } from "./data";
import { clearingPrice, selectAd, type AdContext } from "./advertising";
import type { Advertising } from "./useAdvertising";

export function AdPlacement({ ads, context, openProduct, say }: { ads: Advertising; context: AdContext; openProduct: (id: number) => void; say: (m: string) => void }) {
  const slot = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [info, setInfo] = useState(false);
  const { format, category, query, productId, organicCount } = context;
  const candidates = useMemo(() => ads.enabled ? selectAd(ads.campaigns,
    { format, organicCount, ...(category ? { category } : {}), ...(query ? { query } : {}), ...(productId ? { productId } : {}) },
    ads.snapshot(), ads.hidden, Date.now()) : [], [ads.enabled, ads.campaigns, ads.hidden, format, category, query, productId, organicCount]);
  const campaign = candidates[0];
  const price = campaign ? clearingPrice(campaign, candidates[1]) : 0;
  useEffect(() => {
    const element = ref.current;
    if (!element || !campaign) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(entries => {
      clearTimeout(timer);
      if ((entries[0]?.intersectionRatio ?? 0) >= 0.5) timer = setTimeout(() => ads.record(campaign, "impression", slot, price), 1000);
    }, { threshold: [0, 0.5] });
    observer.observe(element);
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, [campaign, price, slot, ads.record]);
  const product = campaign ? productById(campaign.productId) : undefined;
  if (!campaign || !product) return null;
  const banner = format === "banner";
  return (
    <div ref={ref} className="col-span-2 overflow-hidden rounded-lg border border-accent/30 bg-secondary/40" data-ad-format={format}>
      <div className="flex items-center justify-between px-3 py-1.5">
        <span className="text-[10px] font-bold uppercase text-primary">Sponsored</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Why this ad?" title="Why this ad?" onClick={() => setInfo(v => !v)}><Info /></Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Dismiss ad" title="Dismiss ad" onClick={() => { ads.dismiss(campaign, slot, false); say("Ad hidden"); }}><X /></Button>
        </div>
      </div>
      <Button variant="ghost" className="h-auto w-full justify-start gap-4 whitespace-normal rounded-none px-3 pb-4 text-left hover:bg-secondary" aria-label={`Sponsored: ${product.name}`} onClick={() => { ads.record(campaign, "click", slot, price); openProduct(product.id); }}>
        <Bottle p={product} size="sm" />
        <span className="min-w-0 flex-1"><span className="block text-[10px] uppercase text-muted-foreground">{product.brand}</span><span className={banner ? "block font-serif text-xl leading-tight" : "block text-sm font-semibold leading-snug"}>{campaign.creative}</span><span className="mt-1 block text-xs text-primary">{rupees(product.price)} · {product.size}</span></span>
        <ArrowUpRight className="shrink-0 text-primary" />
      </Button>
      {info && <div className="space-y-2 border-t border-border px-3 py-3 text-xs text-muted-foreground">
        <p>{product.brand} paid for this placement. Matched to {format === "search" ? "your search" : format === "home" ? "beauty product discovery" : "this product category"}, not sensitive profile data.</p>
        <Button variant="outline" size="sm" onClick={() => { ads.dismiss(campaign, slot, true); say("Ad reported and hidden"); }}><Flag /> Report this ad</Button>
      </div>}
    </div>
  );
}