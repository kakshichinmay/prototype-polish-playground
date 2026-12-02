import type { Product } from "./data";

export function Bottle({ p, size = "md" }: { p: Product; size?: "sm" | "md" | "lg" }) {
  const m = `hsl(${p.hue} 45% 64%)`, d = `hsl(${p.hue} 40% 32%)`, bg = `hsl(${p.hue} 60% 94%)`;
  const box = size === "lg" ? "h-64 rounded-[2rem]" : size === "sm" ? "h-14 w-14 shrink-0 rounded-2xl" : "h-32 rounded-2xl";
  return (
    <div className={`relative grid place-items-center overflow-hidden ${box}`} style={{ background: `radial-gradient(circle at 30% 20%, white, ${bg} 70%)` }} aria-hidden="true">
      <svg viewBox="0 0 100 100" className={size === "lg" ? "h-48" : size === "sm" ? "h-11" : "h-24"}>
        <ellipse cx="50" cy="95" rx="26" ry="3.5" fill={d} opacity=".15" />
        {p.cat === "Cleanser" && (<><rect x="38" y="8" width="24" height="10" rx="3" fill={d} /><rect x="42" y="2" width="16" height="7" rx="2" fill={d} /><rect x="26" y="18" width="48" height="74" rx="16" fill={m} /></>)}
        {p.cat === "Serum" && (<><rect x="43" y="4" width="14" height="20" rx="7" fill={d} /><rect x="38" y="23" width="24" height="9" rx="3" fill={d} /><rect x="28" y="32" width="44" height="60" rx="13" fill={m} /></>)}
        {p.cat === "Moisturiser" && (<><rect x="18" y="38" width="64" height="18" rx="7" fill={d} /><rect x="22" y="54" width="56" height="38" rx="12" fill={m} /></>)}
        {p.cat === "Sunscreen" && (<><path d="M30 14h40l-5 68a8 8 0 0 1-8 8H43a8 8 0 0 1-8-8z" fill={m} /><rect x="30" y="8" width="40" height="9" rx="3" fill={d} /></>)}
        <rect x="35" y="56" width="30" height="20" rx="4" fill="white" opacity=".8" />
        <rect x="31" y="38" width="4" height="42" rx="2" fill="white" opacity=".35" />
      </svg>
    </div>
  );
}
