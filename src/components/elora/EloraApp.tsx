import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Bell, BookOpen, Check, ChevronRight, Crown, Gift, Heart, Home, Layers, Megaphone, Minus, Package, Plus, Search, ShieldCheck, ShoppingBag, Sparkles, Star, Sun, Moon, Trash2, Trophy, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdPlacement } from "./AdPlacement";
import { AdConsole, AdControls } from "./AdConsole";
import { useAdvertising, type Advertising } from "./useAdvertising";
import logo from "@/assets/elora-logo.jpg.asset.json";
import { Bottle } from "./Bottle";
import {
  CATEGORIES, PLANS, PRODUCTS, ROUTINES, SHELF_STATUSES, cartTotal, deliveryFee, productById, rupees, shelfLimit,
  type PlanName, type Product, type ShelfStatus,
} from "./data";

type View = "splash" | "home" | "learn" | "shelf" | "shop" | "pdp" | "cmp" | "cart" | "done" | "rew" | "me" | "plans" | "ads" | "ad-settings";
type Tab = "home" | "shelf" | "shop" | "rew" | "me";
const TAB_OF: Record<View, Tab> = { splash: "home", home: "home", learn: "home", shelf: "shelf", shop: "shop", pdp: "shop", cmp: "shop", cart: "shop", done: "shop", rew: "rew", me: "me", plans: "me", ads: "me", "ad-settings": "me" };
const BACK: Partial<Record<View, View>> = { learn: "home", pdp: "shop", cmp: "shop", cart: "shop", done: "shop", plans: "me", ads: "me", "ad-settings": "me" };
const TITLES: Partial<Record<View, string>> = { learn: "Learn", shelf: "My Beauty Shelf", shop: "Marketplace", pdp: "Product", cmp: "Compare", cart: "Your bag", done: "Order placed", rew: "Rewards", me: "Beauty Profile", plans: "Plans", ads: "Advertising", "ad-settings": "Ad preferences" };

export function EloraApp() {
  const ads = useAdvertising();
  const [view, setView] = useState<View>("splash");
  const [plan, setPlan] = useState<PlanName>("Essential");
  const [pts, setPts] = useState(240);
  const [day, setDay] = useState(3);
  const [claimed, setClaimed] = useState(false);
  const [routine, setRoutine] = useState<"Products" | "AM" | "PM">("Products");
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const [q, setQ] = useState("");
  const [pid, setPid] = useState(3);
  const [cmp, setCmp] = useState<number[]>([]);
  const [cart, setCart] = useState<{ id: number; qty: number }[]>([]);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [shelf, setShelf] = useState<{ id: number; st: ShelfStatus }[]>([{ id: 1, st: "Using" }, { id: 3, st: "Running low" }, { id: 5, st: "Using" }, { id: 7, st: "Finished" }]);
  const [orderNo, setOrderNo] = useState("");
  const [toast, setToast] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [view, pid]);
  const say = (m: string) => { setToast(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(""), 2000); };
  const go = (v: View) => setView(v);
  const openProduct = (id: number) => { setPid(id); go("pdp"); };
  const addToCart = (id: number) => { setCart((c) => (c.some((l) => l.id === id) ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...c, { id, qty: 1 }])); say("Added to your bag"); };
  const toggleCmp = (id: number) => setCmp((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? (say("Compare up to 3 products"), c) : [...c, id]));
  const addToShelf = (id: number) => {
    if (shelf.some((s) => s.id === id)) return say("Already on your shelf");
    if (shelf.length >= shelfLimit(plan)) { say("Shelf full — Glow unlocks unlimited"); return; }
    setShelf((s) => [...s, { id, st: "Using" }]); say("Saved to your shelf");
  };
  const toggleStep = (key: string) => setDone((d) => ({ ...d, [key]: !d[key] }));
  const bagCount = cart.reduce((a, l) => a + l.qty, 0);

  const ctx = { ads, plan, setPlan, pts, setPts, day, setDay, claimed, setClaimed, routine, setRoutine, filter, setFilter, q, setQ, pid, cmp, setCmp, cart, setCart, done, shelf, setShelf, orderNo, setOrderNo, go, openProduct, addToCart, toggleCmp, addToShelf, toggleStep, say };

  return (
    <div className="relative mx-auto flex h-[min(860px,calc(100vh-2rem))] w-[400px] max-w-full flex-col overflow-hidden rounded-[2.75rem] border-[10px] border-foreground bg-background shadow-phone">
      <div className="pointer-events-none absolute left-1/2 top-2 z-30 h-6 w-28 -translate-x-1/2 rounded-full bg-foreground" />
      {view !== "splash" && (
        <header className="z-20 flex items-center gap-3 bg-background/85 px-5 pb-3 pt-10 backdrop-blur-md">
          {BACK[view] ? (
            <button aria-label="Back" onClick={() => { const back = BACK[view]; if (back) go(back); }} className="grid h-9 w-9 place-items-center rounded-full bg-card shadow-soft"><ArrowLeft className="h-4 w-4" /></button>
          ) : (
            <img src={logo.url} alt="ELORA" className="h-9 w-9 rounded-full object-cover object-[50%_30%] scale-150" />
          )}
          <h1 className="min-w-0 flex-1 truncate font-serif text-2xl font-semibold">{TITLES[view] ?? "ELORA"}</h1>
          <button aria-label="Open bag" onClick={() => go("cart")} className="relative grid h-9 w-9 place-items-center rounded-full bg-card shadow-soft">
            <ShoppingBag className="h-4 w-4" />
            {bagCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">{bagCount}</span>}
          </button>
        </header>
      )}
      <div ref={scroller} className="no-scrollbar flex-1 overflow-y-auto">
        <div key={view + pid} className="animate-rise">
          {view === "splash" && <Splash go={go} />}
          {view === "home" && <HomeV {...ctx} />}
          {view === "learn" && <Learn go={go} />}
          {view === "shelf" && <ShelfV {...ctx} />}
          {view === "shop" && <Shop {...ctx} />}
          {view === "pdp" && <Pdp {...ctx} />}
          {view === "cmp" && <Compare {...ctx} />}
          {view === "cart" && <Cart {...ctx} />}
          {view === "done" && <Done {...ctx} />}
          {view === "rew" && <Rewards {...ctx} />}
          {view === "me" && <Me {...ctx} />}
          {view === "plans" && <Plans {...ctx} />}
          {view === "ads" && <AdConsole ads={ads} say={say} />}
          {view === "ad-settings" && <div className="px-5 pb-8"><AdControls ads={ads} /></div>}
        </div>
      </div>
      {view !== "splash" && (
        <nav className="z-20 grid grid-cols-5 border-t border-border bg-card/95 px-2 pb-5 pt-2 backdrop-blur-md">
          {([["home", "Home", Home], ["shelf", "Shelf", Layers], ["shop", "Shop", ShoppingBag], ["rew", "Rewards", Trophy], ["me", "Me", User]] as const).map(([t, label, Icon]) => {
            const on = TAB_OF[view] === t;
            return (
              <button key={t} onClick={() => go(t)} aria-current={on ? "page" : undefined} className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${on ? "text-primary" : "text-muted-foreground"}`}>
                <span className={`grid h-8 w-12 place-items-center rounded-full transition-all ${on ? "bg-secondary" : ""}`}><Icon className="h-[18px] w-[18px]" /></span>
                {label}
              </button>
            );
          })}
        </nav>
      )}
      <div role="status" className={`pointer-events-none absolute inset-x-6 bottom-24 z-40 rounded-2xl bg-foreground px-4 py-3 text-center text-sm font-medium text-background shadow-soft transition-all duration-300 ${toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>{toast}</div>
    </div>
  );
}

type Ctx = {
  ads: Advertising;
  plan: PlanName; setPlan: (p: PlanName) => void; pts: number; setPts: (f: (n: number) => number) => void; day: number; setDay: (f: (n: number) => number) => void;
  claimed: boolean; setClaimed: (b: boolean) => void; routine: "Products" | "AM" | "PM"; setRoutine: (r: "Products" | "AM" | "PM") => void;
  filter: (typeof CATEGORIES)[number]; setFilter: (f: (typeof CATEGORIES)[number]) => void; q: string; setQ: (s: string) => void; pid: number;
  cmp: number[]; setCmp: (f: number[]) => void; cart: { id: number; qty: number }[]; setCart: (f: (c: { id: number; qty: number }[]) => { id: number; qty: number }[]) => void;
  done: Record<string, boolean>; shelf: { id: number; st: ShelfStatus }[]; setShelf: (f: (s: { id: number; st: ShelfStatus }[]) => { id: number; st: ShelfStatus }[]) => void;
  orderNo: string; setOrderNo: (s: string) => void; go: (v: View) => void; openProduct: (id: number) => void; addToCart: (id: number) => void; toggleCmp: (id: number) => void;
  addToShelf: (id: number) => void; toggleStep: (k: string) => void; say: (m: string) => void;
};

const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <section className={`rounded-3xl border border-border/70 bg-card p-5 shadow-soft ${className}`}>{children}</section>;
const Eyebrow = ({ children }: { children: ReactNode }) => <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">{children}</p>;
const Btn = ({ children, onClick, variant = "solid", className = "" }: { children: ReactNode; onClick?: () => void; variant?: "solid" | "soft" | "ghost"; className?: string }) => (
  <button onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-transform active:scale-[0.97] ${variant === "solid" ? "bg-primary text-primary-foreground shadow-soft" : variant === "soft" ? "bg-secondary text-secondary-foreground" : "border border-border text-foreground"} ${className}`}>{children}</button>
);
const Chip = ({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) => (
  <button onClick={onClick} aria-pressed={on} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${on ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground ring-1 ring-border"}`}>{children}</button>
);
const Rating = ({ p }: { p: Product }) => <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Star className="h-3 w-3 fill-gold text-gold" />{p.rating} <span>({p.reviews.toLocaleString("en-IN")})</span></span>;

function ProductCard({ p, onOpen }: { p: Product; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="flex w-full flex-col gap-1.5 text-left">
      <Bottle p={p} />
      <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{p.brand}</span>
      <span className="line-clamp-2 text-sm font-semibold leading-snug">{p.name}</span>
      <span className="text-sm font-bold text-primary">{rupees(p.price)} <span className="font-normal text-muted-foreground">· {p.size}</span></span>
      <Rating p={p} />
    </button>
  );
}

function Splash({ go }: { go: (v: View) => void }) {
  return (
    <div className="flex min-h-[800px] flex-col bg-soft px-7 pb-10 pt-16">
      <img src={logo.url} alt="ELORA — Your beauty, evolving" className="mx-auto w-full rounded-[2rem] shadow-soft" fetchPriority="high" />
      <div className="mt-10 space-y-3 text-center">
        <p className="font-serif text-3xl leading-tight">Understand your beauty.<br /><em className="text-accent">Build your ritual.</em><br />Discover what suits you.</p>
        <p className="text-sm text-muted-foreground">Personal guidance, routines and a curated marketplace — in one place.</p>
      </div>
      <div className="mt-auto space-y-3 pt-10">
        <Btn onClick={() => go("home")} className="w-full py-4 text-base">Begin my journey <ChevronRight className="h-4 w-4" /></Btn>
        <p className="text-center text-xs text-muted-foreground">Free to start · No card needed</p>
      </div>
    </div>
  );
}

function Ring({ value, total }: { value: number; total: number }) {
  const r = 26, c = 2 * Math.PI * r, f = total ? value / total : 0;
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
      <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="6" />
      <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - f)} className="transition-all duration-500" />
    </svg>
  );
}

function HomeV(c: Ctx) {
  const am = ROUTINES.AM, n = am.filter((i) => c.done["AM" + i]).length;
  const low = c.shelf.filter((s) => s.st !== "Using");
  return (
    <div className="space-y-5 px-5 pb-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-hero p-6 text-primary-foreground shadow-soft">
        <Sparkles className="absolute right-5 top-5 h-5 w-5 opacity-70" />
        <p className="text-sm opacity-80">Good morning</p>
        <h2 className="font-serif text-4xl font-semibold">Hi, Chinmay</h2>
        <div className="mt-5 flex items-center gap-4">
          <div className="relative text-primary-foreground"><Ring value={n} total={am.length} /><span className="absolute inset-0 grid place-items-center text-sm font-bold">{n}/{am.length}</span></div>
          <div className="min-w-0 flex-1"><p className="font-semibold">Today's AM ritual</p><p className="text-xs opacity-80">{n === am.length ? "Glowing — all steps done ✨" : `${am.length - n} steps to go`}</p></div>
          <button onClick={() => { c.setRoutine("AM"); c.go("shelf"); }} className="rounded-full bg-primary-foreground/15 px-4 py-2 text-xs font-semibold backdrop-blur">Open</button>
        </div>
      </div>

      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {am.map((i) => { const p = productById(i)!; const on = !!c.done["AM" + i]; return (
          <button key={i} onClick={() => c.toggleStep("AM" + i)} aria-pressed={on} aria-label={`Mark ${p.name} done`} className={`flex shrink-0 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-xs font-semibold ring-1 transition-all ${on ? "bg-secondary text-primary ring-transparent" : "bg-card ring-border"}`}>
            <span className={`grid h-7 w-7 place-items-center rounded-full ${on ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{on ? <Check className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-muted-foreground" />}</span>{p.cat}
          </button>); })}
      </div>

      <Card>
        <Eyebrow>Your action plan</Eyebrow>
        <div className="mt-3 divide-y divide-border">
          {low.map((s) => { const p = productById(s.id)!; return (
            <div key={s.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
              <Bottle p={p} size="sm" />
              <div className="min-w-0"><p className="truncate text-sm font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{s.st === "Finished" ? "Finished on your shelf" : "Running low on your shelf"}</p></div>
              <Btn variant="soft" className="px-4 py-2 text-xs" onClick={() => (p.cat === "Sunscreen" ? (c.setCmp([7, 8]), c.go("cmp")) : c.openProduct(p.id))}>{p.cat === "Sunscreen" ? "Compare" : "Refill"}</Btn>
            </div>); })}
          <button onClick={() => c.go("learn")} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3 text-left">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-blush"><BookOpen className="h-5 w-5 text-primary" /></span>
            <div className="min-w-0"><p className="text-sm font-semibold">The right order to layer</p><p className="text-xs text-muted-foreground">3-min read · for your routine goal</p></div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </Card>

      <Card className="bg-soft">
        <div className="flex items-center justify-between"><Eyebrow>Mission · 7-day ritual</Eyebrow><span className="text-xs font-semibold">Day {c.day} of 7</span></div>
        <div className="mt-4 grid grid-cols-7 gap-1.5">{Array.from({ length: 7 }, (_, i) => <span key={i} className={`h-2 rounded-full ${i < c.day ? "bg-accent" : "bg-border"}`} />)}</div>
        {c.day < 7 ? <Btn className="mt-4 w-full" onClick={() => { c.setDay((d) => d + 1); c.setPts((p) => p + 10); c.say("+10 points · keep glowing"); }}>Mark today done · +10 pts</Btn>
          : c.claimed ? <p className="mt-4 text-center text-sm font-semibold text-primary">Mission complete — bonus claimed 🎉</p>
          : <Btn className="mt-4 w-full bg-goldg" onClick={() => { c.setClaimed(true); c.setPts((p) => p + 100); c.say("+100 bonus points!"); }}><Gift className="h-4 w-4" /> Claim 100 bonus points</Btn>}
      </Card>

      <div>
        <div className="mb-3 flex items-end justify-between"><h3 className="font-serif text-2xl font-semibold">Picked for your goals</h3><button onClick={() => c.go("shop")} className="text-xs font-semibold text-accent">See all</button></div>
        <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 pb-2">{PRODUCTS.map((p) => <div key={p.id} className="w-36 shrink-0"><ProductCard p={p} onOpen={() => c.openProduct(p.id)} /></div>)}</div>
      </div>
      <AdPlacement ads={c.ads} context={{ format: "home", organicCount: PRODUCTS.length + low.length }} openProduct={c.openProduct} say={c.say} />
    </div>
  );
}

function Learn({ go }: { go: (v: View) => void }) {
  const steps = [["Cleanse", "Start with a clean canvas. Gentle formulas keep your barrier happy."], ["Treat", "Serums go on next — thinnest texture first, so actives absorb best."], ["Moisturise", "Seal in hydration and support your skin barrier."], ["Protect", "Sunscreen is always last in the morning. Reapply every 2–3 hours outdoors."]];
  return (
    <div className="space-y-5 px-5 pb-8">
      <div className="rounded-[2rem] bg-soft p-6"><Eyebrow>Routine basics</Eyebrow><h2 className="mt-2 font-serif text-3xl font-semibold leading-tight">Thinnest to thickest: the order to layer</h2><p className="mt-2 text-sm text-muted-foreground">A simple rule that makes every product work harder.</p></div>
      <ol className="space-y-3">{steps.map(([t, d], i) => (
        <li key={t} className="flex gap-4 rounded-3xl bg-card p-4 ring-1 ring-border"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary font-serif text-lg text-primary-foreground">{i + 1}</span><div><p className="font-semibold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div></li>
      ))}</ol>
      <Btn className="w-full" onClick={() => go("shelf")}>Apply to my routine</Btn>
    </div>
  );
}

function ShelfV(c: Ctx) {
  const limit = shelfLimit(c.plan);
  const tone: Record<ShelfStatus, string> = { Using: "bg-secondary text-primary", "Running low": "bg-gold/20 text-foreground", Finished: "bg-muted text-muted-foreground" };
  return (
    <div className="space-y-4 px-5 pb-8">
      <div className="grid grid-cols-3 gap-1 rounded-full bg-muted p-1">
        {(["Products", "AM", "PM"] as const).map((r) => <button key={r} onClick={() => c.setRoutine(r)} className={`rounded-full py-2 text-xs font-semibold transition-all ${c.routine === r ? "bg-card text-primary shadow-soft" : "text-muted-foreground"}`}>{r === "Products" ? "Products" : `${r} ritual`}</button>)}
      </div>
      {c.routine === "Products" ? (<>
        {limit !== Infinity && (
          <div><div className="mb-1 flex justify-between text-xs"><span className="font-semibold">{c.shelf.length} of {limit} saved</span><span className="text-muted-foreground">Essential plan</span></div><div className="h-1.5 rounded-full bg-border"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(c.shelf.length / limit) * 100}%` }} /></div></div>
        )}
        {c.shelf.map((s) => { const p = productById(s.id)!; return (
          <Card key={s.id} className="p-4">
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
              <Bottle p={p} size="sm" />
              <button onClick={() => c.openProduct(p.id)} className="min-w-0 text-left"><p className="truncate text-sm font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{p.brand} · {p.size}</p></button>
              <button aria-label={`Remove ${p.name}`} onClick={() => { c.setShelf((sh) => sh.filter((x) => x.id !== s.id)); c.say("Removed from shelf"); }} className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <button onClick={() => c.setShelf((sh) => sh.map((x) => x.id === s.id ? { ...x, st: SHELF_STATUSES[(SHELF_STATUSES.indexOf(x.st) + 1) % 3]! } : x))} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${tone[s.st]}`}>{s.st} ↻</button>
              {s.st !== "Using" && <button onClick={() => c.addToCart(p.id)} className="text-xs font-semibold text-accent">Refill · {rupees(p.price)}</button>}
            </div>
          </Card>); })}
        {c.plan === "Essential" && <UpsellCard go={c.go} text="Glow unlocks an unlimited shelf and multiple custom routines." />}
        <Btn variant="ghost" className="w-full" onClick={() => c.go("shop")}><Plus className="h-4 w-4" /> Add a product you own</Btn>
      </>) : (() => { const r = c.routine; const ids = ROUTINES[r]; const n = ids.filter((i) => c.done[r + i]).length; return (
        <Card>
          <div className="flex items-center gap-3">{r === "AM" ? <Sun className="h-5 w-5 text-gold" /> : <Moon className="h-5 w-5 text-primary" />}<h3 className="flex-1 font-serif text-2xl font-semibold">{r === "AM" ? "Morning" : "Evening"} ritual</h3><span className="text-sm font-semibold text-muted-foreground">{n}/{ids.length}</span></div>
          <ol className="relative mt-4 space-y-1">
            {ids.map((i, k) => { const p = productById(i)!; const on = !!c.done[r + i]; return (
              <li key={i}><button onClick={() => c.toggleStep(r + i)} aria-pressed={on} aria-label={`Mark ${p.name} done`} className={`grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl p-2 text-left transition-colors ${on ? "bg-secondary" : ""}`}>
                <span className={`grid h-9 w-9 place-items-center rounded-full border-2 ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{on ? <Check className="h-4 w-4" /> : <span className="text-xs font-bold text-muted-foreground">{k + 1}</span>}</span>
                <span className="min-w-0"><span className="block text-sm font-semibold">{p.cat}</span><span className={`block truncate text-xs text-muted-foreground ${on ? "line-through" : ""}`}>{p.name}</span></span>
              </button></li>); })}
          </ol>
          {n === ids.length && <p className="mt-4 rounded-2xl bg-soft p-3 text-center text-sm font-semibold text-primary">Ritual complete. Your skin thanks you ✨</p>}
        </Card>); })()}
    </div>
  );
}

function UpsellCard({ go, text }: { go: (v: View) => void; text: string }) {
  return (
    <button onClick={() => go("plans")} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-hero p-4 text-left text-primary-foreground">
      <Crown className="h-6 w-6 text-gold" /><span className="text-sm"><b className="block">Upgrade to Glow</b><span className="opacity-85">{text}</span></span><ChevronRight className="h-4 w-4" />
    </button>
  );
}

function Shop(c: Ctx) {
  const ql = c.q.toLowerCase();
  const list = PRODUCTS.filter((p) => (c.filter === "All" || p.cat === c.filter) && (p.name + p.brand).toLowerCase().includes(ql));
  return (
    <div className="space-y-4 px-5 pb-28">
      <label className="flex items-center gap-2 rounded-full bg-card px-4 py-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-ring">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input type="search" aria-label="Search products" placeholder="Search cleansers, serums, SPF…" value={c.q} onChange={(e) => c.setQ(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground" />
      </label>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">{CATEGORIES.map((f) => <Chip key={f} on={c.filter === f} onClick={() => c.setFilter(f)}>{f}</Chip>)}</div>
      <div className="flex items-center justify-between text-[10px] text-muted-foreground"><span>{list.length} organic products</span><Button variant="ghost" size="sm" className="h-7 px-2 text-[10px]" onClick={() => c.go("ad-settings")}><ShieldCheck />Ad preferences</Button></div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6">
        {list.map((p, i) => { const on = c.cmp.includes(p.id); return (
          <div key={p.id} className="contents">
          {((c.q.trim() && i === 3) || (!c.q.trim() && c.filter !== "All" && i === 1)) && <AdPlacement ads={c.ads} context={{ format: c.q.trim() ? "search" : "category", category: c.filter, query: c.q, organicCount: list.length }} openProduct={c.openProduct} say={c.say} />}
          <div key={p.id} className="relative">
            <ProductCard p={p} onOpen={() => c.openProduct(p.id)} />
            <button onClick={() => c.toggleCmp(p.id)} aria-pressed={on} className={`mt-2 w-full rounded-full py-1.5 text-xs font-semibold ring-1 transition-colors ${on ? "bg-primary text-primary-foreground ring-primary" : "ring-border"}`}>{on ? "✓ Comparing" : "+ Compare"}</button>
          </div></div>); })}
        {list.length === 0 && <p className="col-span-2 py-10 text-center text-sm text-muted-foreground">No products match your search.</p>}
      </div>
      {!c.q.trim() && c.filter !== "All" && <AdPlacement ads={c.ads} context={{ format: "banner", category: c.filter, organicCount: list.length }} openProduct={c.openProduct} say={c.say} />}
      {c.cmp.length > 0 && (
        <div className="sticky bottom-3 flex items-center gap-3 rounded-full bg-foreground p-2 pl-5 text-background shadow-phone">
          <span className="flex-1 text-sm font-semibold">{c.cmp.length} selected</span>
          <button onClick={() => c.setCmp([])} aria-label="Clear compare" className="grid h-9 w-9 place-items-center rounded-full"><X className="h-4 w-4" /></button>
          <button disabled={c.cmp.length < 2} onClick={() => c.go("cmp")} className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground disabled:opacity-50">Compare</button>
        </div>
      )}
    </div>
  );
}

function Pdp(c: Ctx) {
  const p = productById(c.pid);
  if (!p) return null;
  const owned = c.shelf.find((s) => productById(s.id)?.cat === p.cat);
  return (
    <div className="space-y-5 px-5 pb-8">
      <div className="relative"><Bottle p={p} size="lg" /><button aria-label="Save to shelf" onClick={() => c.addToShelf(p.id)} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-card shadow-soft"><Heart className={`h-4 w-4 ${c.shelf.some((s) => s.id === p.id) ? "fill-accent text-accent" : ""}`} /></button></div>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{p.brand} · {p.cat}</p>
        <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight">{p.name}</h2>
        <div className="mt-2 flex items-center gap-3"><span className="text-xl font-bold text-primary">{rupees(p.price)}</span><span className="text-sm text-muted-foreground">{p.size}</span><Rating p={p} /></div>
        <p className="mt-3 text-sm text-muted-foreground">{p.why}.</p>
      </div>
      <Card className="bg-soft">
        <Eyebrow>Why it suits you</Eyebrow>
        <p className="mt-2 text-sm">{owned && owned.id !== p.id ? <>You already use <b>{productById(owned.id)!.name}</b> as your {p.cat.toLowerCase()}. This could replace it when it runs out.</> : owned ? <>This is on your shelf — marked <b>{owned.st.toLowerCase()}</b>.</> : <>Fills the <b>{p.cat.toLowerCase()}</b> step missing from your routine, within your ₹300–700 budget.</>}</p>
      </Card>
      <div><h3 className="text-sm font-semibold">Key ingredients</h3><div className="mt-2 flex flex-wrap gap-2">{p.ingredients.split(", ").map((x) => <span key={x} className="rounded-full bg-card px-3 py-1.5 text-xs ring-1 ring-border">{x}</span>)}</div></div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <Btn variant="ghost" onClick={() => c.toggleCmp(p.id)}>{c.cmp.includes(p.id) ? "✓ Comparing" : "Compare"}</Btn>
        <Btn onClick={() => c.addToCart(p.id)}><ShoppingBag className="h-4 w-4" /> Add to bag</Btn>
      </div>
      <section className="border-t border-border pt-5"><h3 className="font-serif text-xl font-semibold">Reviews</h3><div className="mt-2"><Rating p={p} /></div><p className="mt-2 text-xs text-muted-foreground">Aggregate ratings from the prototype catalogue; individual reviews are not available.</p></section>
      <section className="border-t border-border pt-5"><h3 className="mb-3 font-serif text-xl font-semibold">Similar options</h3><div className="grid grid-cols-2 gap-4">
        {PRODUCTS.filter(x => x.id !== p.id).sort((a, b) => Number(b.cat === p.cat) - Number(a.cat === p.cat)).slice(0, 5).map(x => <ProductCard key={x.id} p={x} onOpen={() => c.openProduct(x.id)} />)}
        <AdPlacement ads={c.ads} context={{ format: "similar", category: p.cat, productId: p.id, organicCount: 5 }} openProduct={c.openProduct} say={c.say} />
      </div></section>
    </div>
  );
}

function Compare(c: Ctx) {
  const items = c.cmp.map(productById).filter((p): p is Product => !!p);
  if (items.length < 2) return <div className="px-5 py-16 text-center text-sm text-muted-foreground">Pick two or three products in the marketplace to compare.<Btn className="mt-6 w-full" onClick={() => c.go("shop")}>Go to marketplace</Btn></div>;
  const best = Math.min(...items.map((p) => p.price));
  const top = Math.max(...items.map((p) => p.rating));
  const rows: [string, (p: Product) => ReactNode][] = [
    ["Price", (p) => <span className={p.price === best ? "font-bold text-primary" : ""}>{rupees(p.price)}{p.price === best && <span className="block text-[10px] text-accent">Best price</span>}</span>],
    ["Size", (p) => p.size],
    ["Rating", (p) => <span className={p.rating === top ? "font-bold text-primary" : ""}>★ {p.rating}{p.rating === top && <span className="block text-[10px] text-accent">Top rated</span>}</span>],
    ["Reviews", (p) => p.reviews.toLocaleString("en-IN")],
    ["Ingredients", (p) => <span className="text-[11px] leading-snug text-muted-foreground">{p.ingredients}</span>],
  ];
  return (
    <div className="space-y-4 px-5 pb-8">
      <div className={`grid gap-3`} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
        {items.map((p) => <div key={p.id}><Bottle p={p} /><p className="mt-2 line-clamp-2 text-xs font-semibold">{p.name}</p></div>)}
      </div>
      <Card className="p-0">
        {rows.map(([label, f]) => (
          <div key={label} className="border-b border-border px-4 py-3 last:border-0">
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
            <div className="grid gap-3 text-sm" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>{items.map((p) => <div key={p.id}>{f(p)}</div>)}</div>
          </div>
        ))}
      </Card>
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
        {items.map((p) => <Btn key={p.id} variant="soft" className="px-2 text-xs" onClick={() => c.addToCart(p.id)}>Add</Btn>)}
      </div>
      {c.plan !== "Plus" && <UpsellCard go={c.go} text="Plus lets you save comparisons and see deeper ingredient insights." />}
    </div>
  );
}

function Cart(c: Ctx) {
  const sub = cartTotal(c.cart), fee = deliveryFee(sub);
  if (c.cart.length === 0) return (
    <div className="flex flex-col items-center px-8 py-20 text-center"><span className="grid h-20 w-20 place-items-center rounded-full bg-soft"><ShoppingBag className="h-8 w-8 text-primary" /></span><h2 className="mt-5 font-serif text-2xl font-semibold">Your bag is empty</h2><p className="mt-1 text-sm text-muted-foreground">Discover products picked for your goals.</p><Btn className="mt-6" onClick={() => c.go("shop")}>Browse marketplace</Btn></div>
  );
  return (
    <div className="space-y-4 px-5 pb-8">
      {c.cart.map((l) => { const p = productById(l.id)!; return (
        <div key={l.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-card p-3 ring-1 ring-border">
          <Bottle p={p} size="sm" />
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{p.name}</p><p className="text-sm font-bold text-primary">{rupees(p.price * l.qty)}</p></div>
          <div className="flex items-center gap-2 rounded-full bg-muted p-1">
            <button aria-label="Decrease" onClick={() => c.setCart((cs) => cs.flatMap((x) => (x.id === l.id ? (x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : []) : [x])))} className="grid h-7 w-7 place-items-center rounded-full bg-card"><Minus className="h-3 w-3" /></button>
            <span className="w-4 text-center text-sm font-semibold">{l.qty}</span>
            <button aria-label="Increase" onClick={() => c.setCart((cs) => cs.map((x) => (x.id === l.id ? { ...x, qty: x.qty + 1 } : x)))} className="grid h-7 w-7 place-items-center rounded-full bg-card"><Plus className="h-3 w-3" /></button>
          </div>
        </div>); })}
      <Card>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{rupees(sub)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{fee ? rupees(fee) : "Free"}</span></div>
          {fee > 0 && <p className="text-xs text-accent">Add {rupees(499 - sub)} more for free delivery</p>}
          <div className="flex justify-between border-t border-border pt-3 text-base font-bold"><span>Total</span><span className="text-primary">{rupees(sub + fee)}</span></div>
        </div>
      </Card>
      <Btn className="w-full py-4" onClick={() => { const order = "EL" + String(Date.now()); c.ads.placeOrder(order, c.cart); c.setOrderNo(order); c.setCart(() => []); c.setPts((p) => p + Math.floor((sub + fee) / 20)); c.go("done"); }}>Place order · {rupees(sub + fee)}</Btn>
      <p className="text-center text-xs text-muted-foreground">Prototype checkout — no payment is taken.</p>
    </div>
  );
}

function Done(c: Ctx) {
  const steps = [["Order confirmed", true], ["Packed", true], ["Out for delivery", false], ["Delivered", false]] as const;
  return (
    <div className="space-y-5 px-5 pb-8">
      <div className="rounded-[2rem] bg-hero p-7 text-center text-primary-foreground"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary-foreground/20"><Check className="h-8 w-8" /></span><h2 className="mt-4 font-serif text-3xl font-semibold">Thank you!</h2><p className="text-sm opacity-85">Order {c.orderNo} · arriving in 2–3 days</p></div>
      <Card>
        <Eyebrow>Tracking</Eyebrow>
        <ol className="mt-4 space-y-4">{steps.map(([t, on], i) => (
          <li key={t} className="flex items-center gap-3"><span className={`grid h-8 w-8 place-items-center rounded-full ${on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{on ? <Check className="h-4 w-4" /> : <Package className="h-4 w-4" />}</span><span className={`text-sm ${on ? "font-semibold" : "text-muted-foreground"}`}>{t}</span>{i === 1 && <span className="ml-auto text-xs text-accent">Now</span>}</li>
        ))}</ol>
      </Card>
      <p className="text-center text-sm text-muted-foreground">Points earned have been added to your rewards.</p>
      <Btn variant="ghost" className="w-full" onClick={() => c.go("home")}>Back to home</Btn>
    </div>
  );
}

function Rewards(c: Ctx) {
  const tier = c.pts >= 500 ? "Rose Gold" : "Blush";
  const missions = [["7-day ritual", `Day ${c.day} of 7`, c.day / 7, "+100"], ["Try a new serum", "Add one to your shelf", c.shelf.some((s) => productById(s.id)?.cat === "Serum") ? 1 : 0, "+50"], ["Review a product", "Share how it worked", 0, "+30"]] as const;
  const perks = [["Free delivery voucher", 150], ["₹100 off over ₹699", 300], ["Deluxe sample box", 450]] as const;
  return (
    <div className="space-y-5 px-5 pb-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-hero p-6 text-primary-foreground">
        <Sparkles className="absolute -right-4 -top-4 h-28 w-28 opacity-10" />
        <p className="text-sm opacity-80">{tier} member</p>
        <p className="font-serif text-6xl font-semibold">{c.pts}</p><p className="text-sm opacity-80">beauty points</p>
        <div className="mt-4 h-1.5 rounded-full bg-primary-foreground/20"><div className="h-full rounded-full bg-goldg" style={{ width: `${Math.min(100, (c.pts / 500) * 100)}%` }} /></div>
        <p className="mt-2 text-xs opacity-80">{c.pts >= 500 ? "Top tier unlocked" : `${500 - c.pts} pts to Rose Gold`}</p>
      </div>
      <div><h3 className="mb-3 font-serif text-2xl font-semibold">Missions</h3>
        <div className="space-y-3">{missions.map(([t, d, f, r]) => (
          <div key={t} className="rounded-3xl bg-card p-4 ring-1 ring-border"><div className="flex items-center justify-between"><p className="text-sm font-semibold">{t}</p><span className="rounded-full bg-gold/20 px-2.5 py-1 text-xs font-bold">{r}</span></div><p className="text-xs text-muted-foreground">{d}</p><div className="mt-3 h-1.5 rounded-full bg-border"><div className="h-full rounded-full bg-accent" style={{ width: `${f * 100}%` }} /></div></div>
        ))}</div></div>
      <div><h3 className="mb-3 font-serif text-2xl font-semibold">Redeem</h3>
        <div className="space-y-2">{perks.map(([t, cost]) => (
          <div key={t} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-card p-3 ring-1 ring-border"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-blush"><Gift className="h-5 w-5 text-primary" /></span><div className="min-w-0"><p className="truncate text-sm font-semibold">{t}</p><p className="text-xs text-muted-foreground">{cost} pts</p></div>
            <Btn variant={c.pts >= cost ? "solid" : "ghost"} className="px-4 py-2 text-xs" onClick={() => (c.pts >= cost ? (c.setPts((p) => p - cost), c.say(`Redeemed: ${t}`)) : c.say(`You need ${cost - c.pts} more points`))}>Redeem</Btn></div>
        ))}</div></div>
    </div>
  );
}

function Me(c: Ctx) {
  const diary = [["Today", "Skin felt calmer after barrier cream", "😊"], ["Mon", "A little dry around cheeks", "😐"], ["Sat", "Glowy! Vitamin C is working", "✨"]] as const;
  return (
    <div className="space-y-5 px-5 pb-8">
      <div className="flex items-center gap-4"><span className="grid h-16 w-16 place-items-center rounded-full bg-hero font-serif text-2xl text-primary-foreground">C</span><div className="min-w-0 flex-1"><h2 className="font-serif text-2xl font-semibold">Chinmay</h2><span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-primary"><Crown className="h-3 w-3" />{c.plan} plan</span></div><button aria-label="Notifications" className="grid h-10 w-10 place-items-center rounded-full bg-card shadow-soft"><Bell className="h-4 w-4" /></button></div>
      <Card>
        <Eyebrow>Beauty profile</Eyebrow>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">{[["Skin type", "Combination"], ["Main goal", "Even glow"], ["Concerns", "Dullness, dryness"], ["Budget", "₹300–700"]].map(([k, v]) => <div key={k} className="rounded-2xl bg-muted p-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
      </Card>
      <Card>
        <div className="flex items-center justify-between"><Eyebrow>Progress diary</Eyebrow><button onClick={() => c.say("Diary entry saved")} className="text-xs font-semibold text-accent">+ Add entry</button></div>
        <ul className="mt-3 space-y-3">{diary.map(([d, t, e]) => <li key={d} className="flex gap-3 text-sm"><span className="text-lg">{e}</span><div><p className="font-medium">{t}</p><p className="text-xs text-muted-foreground">{d}</p></div></li>)}</ul>
      </Card>
      <button onClick={() => c.go("plans")} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-card p-4 text-left ring-1 ring-border"><Crown className="h-5 w-5 text-gold" /><span className="text-sm font-semibold">Plans & membership</span><ChevronRight className="h-4 w-4 text-muted-foreground" /></button>
      <Button variant="outline" className="h-auto w-full justify-between whitespace-normal py-4" onClick={() => c.go("ad-settings")}><span className="flex items-center gap-3"><ShieldCheck />Ad preferences</span><ChevronRight /></Button>
      <Button variant="outline" className="h-auto w-full justify-between whitespace-normal py-4" onClick={() => c.go("ads")}><span className="flex items-center gap-3"><Megaphone />Advertising studio</span><ChevronRight /></Button>
    </div>
  );
}

function Plans(c: Ctx) {
  return (
    <div className="space-y-4 px-5 pb-8">
      <div className="text-center"><h2 className="font-serif text-3xl font-semibold">A plan for every stage</h2><p className="mt-1 text-sm text-muted-foreground">Shopping stays free for everyone.</p></div>
      {PLANS.map((p) => { const cur = c.plan === p.name; const hi = p.name === "Glow"; return (
        <div key={p.name} className={`relative rounded-[2rem] p-5 ${hi ? "bg-hero text-primary-foreground shadow-soft" : "bg-card ring-1 ring-border"}`}>
          {hi && <span className="absolute right-5 top-5 rounded-full bg-goldg px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground">Most loved</span>}
          <p className="font-serif text-2xl font-semibold">ELORA {p.name}</p>
          <p className={`text-xs ${hi ? "opacity-80" : "text-muted-foreground"}`}>{p.tag}</p>
          <p className="mt-3 text-3xl font-bold">{p.price}</p>
          <ul className="mt-4 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className={`mt-0.5 h-4 w-4 shrink-0 ${hi ? "text-gold" : "text-accent"}`} />{f}</li>)}</ul>
          <button disabled={cur} onClick={() => { c.setPlan(p.name); c.say(`You're on ${p.name} now`); }} className={`mt-5 w-full rounded-full py-3 text-sm font-semibold disabled:opacity-70 ${hi ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"}`}>{cur ? "Current plan" : `Choose ${p.name}`}</button>
        </div>); })}
      <p className="text-center text-xs text-muted-foreground">Illustrative prices for this prototype.</p>
    </div>
  );
}
