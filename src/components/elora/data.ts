export type Category = "Cleanser" | "Serum" | "Moisturiser" | "Sunscreen";
export type Product = {
  id: number; name: string; brand: string; cat: Category; price: number; size: string;
  rating: number; reviews: number; ingredients: string; hue: number; why: string;
};
const raw: [number, string, string, Category, number, string, number, number, string, number, string][] = [
  [1, "Gentle Gel Cleanser", "Veda Botanics", "Cleanser", 349, "150 ml", 4.5, 1280, "Aloe, glycerin, green tea extract", 140, "Soothes and cleans without stripping"],
  [2, "Creamy Foam Wash", "Kaya Roots", "Cleanser", 299, "100 ml", 4.2, 860, "Oat extract, ceramides, glycerin", 30, "Cushiony foam for dry, tight skin"],
  [3, "Vitamin C Glow Serum", "Lumi Lab", "Serum", 699, "30 ml", 4.4, 2140, "10% vitamin C, ferulic acid, vitamin E", 35, "Brightens dullness and uneven tone"],
  [4, "Niacinamide Clarity Serum", "Veda Botanics", "Serum", 549, "30 ml", 4.3, 1675, "5% niacinamide, zinc PCA, panthenol", 200, "Balances oil and refines pores"],
  [5, "Barrier Repair Cream", "Kaya Roots", "Moisturiser", 499, "50 g", 4.6, 940, "Ceramides, squalane, shea butter", 330, "Restores a stressed skin barrier"],
  [6, "Water Gel Moisturiser", "Lumi Lab", "Moisturiser", 399, "50 g", 4.1, 720, "Hyaluronic acid, aloe, glycerin", 190, "Weightless hydration for humid days"],
  [7, "Daily Mineral Sunscreen SPF 50", "Veda Botanics", "Sunscreen", 449, "50 g", 4.5, 3010, "Zinc oxide, vitamin E, squalane", 50, "Gentle mineral protection"],
  [8, "Light Gel Sunscreen SPF 50", "Lumi Lab", "Sunscreen", 599, "40 g", 4.4, 1520, "PA++++ filters, aloe, niacinamide", 100, "No white cast, invisible finish"],
];
export const PRODUCTS: Product[] = raw.map(([id, name, brand, cat, price, size, rating, reviews, ingredients, hue, why]) => ({ id, name, brand, cat, price, size, rating, reviews, ingredients, hue, why }));
export const CATEGORIES = ["All", "Cleanser", "Serum", "Moisturiser", "Sunscreen"] as const;
export const ROUTINES: Record<"AM" | "PM", number[]> = { AM: [1, 3, 5, 7], PM: [1, 4, 5] };
export const SHELF_STATUSES = ["Using", "Running low", "Finished"] as const;
export type ShelfStatus = (typeof SHELF_STATUSES)[number];

export type PlanName = "Essential" | "Glow" | "Plus";
export const PLANS: { name: PlanName; price: string; tag: string; features: string[] }[] = [
  { name: "Essential", price: "Free", tag: "For beauty beginners", features: ["Basic Beauty Profile & Action Plan", "Beauty Shelf · up to 6 products", "One AM and one PM routine", "Basic product comparison", "Selected missions & rewards"] },
  { name: "Glow", price: "₹99/mo", tag: "For routine-focused people", features: ["Everything in Essential", "Unlimited Beauty Shelf", "Multiple custom routines", "Beauty Calendar & reminders", "Longer Progress Diary"] },
  { name: "Plus", price: "₹199/mo", tag: "For beauty enthusiasts", features: ["Everything in Glow", "Advanced saved comparisons", "Personalised mission library", "Monthly progress summary", "Premium learning & early access"] },
];
export const shelfLimit = (plan: PlanName) => (plan === "Essential" ? 6 : Infinity);
export const productById = (id: number) => PRODUCTS.find((p) => p.id === id);
export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
export const cartTotal = (cart: { id: number; qty: number }[]) =>
  cart.reduce((sum, l) => sum + (productById(l.id)?.price ?? 0) * l.qty, 0);
export const deliveryFee = (subtotal: number) => (subtotal >= 499 || subtotal === 0 ? 0 : 49);
