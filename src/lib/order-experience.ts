import type { Tables } from "@/integrations/supabase/types";
import { PACKAGES } from "@/lib/packages";

export type Order = Tables<"orders">;
export type OrderStatus = Order["status"];

export const ORDER_PROGRESS_STEPS: Array<{ status: OrderStatus; label: string; short: string }> = [
  { status: "pending", label: "Submitted", short: "Submitted" },
  { status: "payment_received", label: "Payment Review", short: "Review" },
  { status: "processing", label: "Processing", short: "Processing" },
  { status: "sent", label: "Sent", short: "Sent" },
  { status: "delivered", label: "Delivered", short: "Delivered" },
];

const STEP_INDEX: Record<OrderStatus, number> = {
  pending: 0,
  payment_received: 1,
  processing: 2,
  sent: 3,
  delivered: 4,
  cancelled: -1,
};

export function getOrderStepIndex(status: OrderStatus) {
  return STEP_INDEX[status] ?? 0;
}

export function getOrderProgressPercent(status: OrderStatus) {
  if (status === "cancelled") return 100;
  return Math.max(
    0,
    Math.round((getOrderStepIndex(status) / (ORDER_PROGRESS_STEPS.length - 1)) * 100),
  );
}

export function getPaymentProofStatus(order: Pick<Order, "payment_proof" | "status">) {
  if (
    order.status === "payment_received" ||
    order.status === "processing" ||
    order.status === "sent" ||
    order.status === "delivered"
  ) {
    return {
      label: "Verified",
      tone: "success" as const,
      description: "Your payment proof has been reviewed by support.",
    };
  }

  if (order.payment_proof) {
    return {
      label: "Pending Review",
      tone: "warning" as const,
      description: "Your proof is attached and waiting for manual verification.",
    };
  }

  return {
    label: "Needs Action",
    tone: "danger" as const,
    description: "Upload a receipt or screenshot so support can verify the payment.",
  };
}

export function getPaymentProofBadgeClass(tone: "success" | "warning" | "danger") {
  if (tone === "success") return "border-emerald-500/40 bg-emerald-500/10 text-emerald-300";
  if (tone === "warning") return "border-amber-500/40 bg-amber-500/10 text-amber-200";
  return "border-rose-500/40 bg-rose-500/10 text-rose-300";
}

export function findPackageIdFromOrder(order: Pick<Order, "package_name" | "package_price">) {
  const byPrice = PACKAGES.find((pkg) => Number(pkg.price) === Number(order.package_price));
  if (byPrice) return byPrice.id;

  const byRobux = PACKAGES.find((pkg) => order.package_name.includes(String(pkg.robux)));
  return byRobux?.id ?? PACKAGES[0]?.id ?? "p1000";
}

export function calculateRewardStats(orders: Order[]) {
  const delivered = orders.filter((order) => order.status === "delivered");
  const spent = delivered.reduce((sum, order) => sum + Number(order.package_price || 0), 0);
  const points = Math.floor(spent * 10);
  const nextReward = Math.max(0, 500 - (points % 500 || (points > 0 ? 500 : 0)));

  return {
    delivered: delivered.length,
    points,
    tier:
      points >= 1500 ? "Platinum" : points >= 750 ? "Gold" : points >= 250 ? "Silver" : "Starter",
    nextReward,
  };
}

export function buildOrderNotification(order: Order) {
  const proof = getPaymentProofStatus(order);

  if (order.status === "delivered") {
    return {
      title: "Order delivered",
      body: `${order.package_name} for @${order.roblox_username} is complete.`,
      tone: "success" as const,
      createdAt: order.updated_at,
      orderId: order.id,
    };
  }

  if (order.status === "sent") {
    return {
      title: "Delivery sent",
      body: `${order.package_name} for @${order.roblox_username} was sent. Roblox may take up to 3 days before it is fully delivered.`,
      tone: "success" as const,
      createdAt: order.updated_at,
      orderId: order.id,
    };
  }

  if (order.status === "processing") {
    return {
      title: "Delivery in progress",
      body: `Support is preparing ${order.package_name}.`,
      tone: "info" as const,
      createdAt: order.updated_at,
      orderId: order.id,
    };
  }

  if (proof.tone === "danger") {
    return {
      title: "Payment proof needed",
      body: `Upload proof for #${order.id.slice(0, 8)} to continue verification.`,
      tone: "danger" as const,
      createdAt: order.created_at,
      orderId: order.id,
    };
  }

  if (order.status === "payment_received") {
    return {
      title: "Payment verified",
      body: `${order.package_name} is ready for fulfillment.`,
      tone: "success" as const,
      createdAt: order.updated_at,
      orderId: order.id,
    };
  }

  return {
    title: "Payment under review",
    body: `Your proof for #${order.id.slice(0, 8)} is waiting for support.`,
    tone: "warning" as const,
    createdAt: order.updated_at,
    orderId: order.id,
  };
}
