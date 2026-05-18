import { CheckCircle2, Circle, Clock } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

type OrderStatus = Tables<"orders">["status"];

const STEPS: Array<{ status: OrderStatus; label: string; description: string }> = [
  {
    status: "pending",
    label: "Order created",
    description: "We received the order and are waiting for payment review.",
  },
  {
    status: "payment_received",
    label: "Payment checked",
    description: "Payment has been confirmed by support.",
  },
  {
    status: "processing",
    label: "Processing",
    description: "The delivery is being prepared.",
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "Robux delivery has been completed.",
  },
];

const ORDER: Record<OrderStatus, number> = {
  pending: 0,
  payment_received: 1,
  processing: 2,
  delivered: 3,
  cancelled: -1,
};

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-4 text-sm text-rose-200">
        This order was cancelled. No further fulfillment steps will run.
      </div>
    );
  }

  const activeIndex = ORDER[status];

  return (
    <div className="space-y-3">
      {STEPS.map((step, index) => {
        const done = index <= activeIndex;
        const next = index === activeIndex + 1;
        const Icon = done ? CheckCircle2 : next ? Clock : Circle;

        return (
          <div key={step.status} className="flex gap-3">
            <div
              className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border ${
                done
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : next
                    ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                    : "border-border bg-muted/20 text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 pb-3">
              <div className="text-sm font-medium">{step.label}</div>
              <div className="text-xs text-muted-foreground">{step.description}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
