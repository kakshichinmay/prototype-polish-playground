import { createFileRoute } from "@tanstack/react-router";
import { Layers, ShoppingBag, Sparkles, Trophy } from "lucide-react";
import { EloraApp } from "@/components/elora/EloraApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ELORA — Your beauty, evolving" },
      { name: "description", content: "Interactive prototype of ELORA: beauty profile, routines, shelf, marketplace and rewards." },
      { property: "og:title", content: "ELORA — Your beauty, evolving" },
      { property: "og:description", content: "Interactive prototype of ELORA: beauty profile, routines, shelf, marketplace and rewards." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const pillars = [[Sparkles, "Personal action plan", "Guidance tuned to your skin, goals and budget."], [Layers, "Beauty Shelf & rituals", "Track what you own and build AM/PM routines."], [ShoppingBag, "Curated marketplace", "Compare, shop and refill in a tap."], [Trophy, "Missions & rewards", "Stay consistent and earn as you glow."]] as const;
  return (
    <main className="min-h-screen bg-soft font-sans">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-6 lg:grid-cols-[1fr_auto] lg:py-4">
        <section className="hidden lg:block">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">Interactive prototype</p>
          <h1 className="mt-4 font-serif text-7xl font-semibold leading-[0.95] text-foreground">Your beauty,<br /><em className="text-accent">evolving.</em></h1>
          <p className="mt-6 max-w-md text-lg text-muted-foreground">ELORA brings beauty guidance, routine care and product discovery together in one thoughtful experience.</p>
          <ul className="mt-10 grid max-w-lg grid-cols-2 gap-5">
            {pillars.map(([Icon, t, d]) => (
              <li key={t} className="rounded-3xl bg-card/70 p-5 ring-1 ring-border backdrop-blur">
                <Icon className="h-5 w-5 text-primary" /><p className="mt-3 font-semibold">{t}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ul>
        </section>
        <EloraApp />
      </div>
    </main>
  );
}
