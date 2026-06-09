export interface Package {
  id: string;
  robux: number;
  name: string;
  price: number;
  popular?: boolean;
  delivery: string;
}

const PRICE_PER_1000_ROBUX = 7;

export const PACKAGES: Package[] = [
  { id: "p700", robux: 700, name: "Starter", price: 5, delivery: "~5 min" },
  { id: "p1000", robux: 1000, name: "Plus", price: 7, delivery: "~5 min", popular: true },
  { id: "p1500", robux: 1500, name: "Pro", price: 10, delivery: "~10 min" },
  { id: "p2000", robux: 2000, name: "Elite", price: 13, delivery: "~10 min" },
  { id: "p3500", robux: 3500, name: "Ultra", price: 22, delivery: "~15 min" },
  { id: "p5000", robux: 5000, name: "Max", price: 28, delivery: "~15 min" },
];

export function formatPackagePrice(price: number) {
  return Number.isInteger(price) ? String(price) : price.toFixed(2);
}

export function getPackageBasePrice(pkg: Pick<Package, "robux">) {
  return (pkg.robux / 1000) * PRICE_PER_1000_ROBUX;
}

export function getPackageDiscount(pkg: Pick<Package, "robux" | "price">) {
  const basePrice = getPackageBasePrice(pkg);
  return Math.max(0, Math.round(((basePrice - pkg.price) / basePrice) * 100));
}

export const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  payment_received: "Payment Received",
  processing: "Processing",
  sent: "Sent",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_COLOR: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  payment_received: "bg-primary/15 text-primary border-primary/30",
  processing: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  sent: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  delivered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  cancelled: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};
