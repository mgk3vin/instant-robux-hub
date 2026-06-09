import { CheckCircle2, Circle, Clock } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import {
  getOrderProgressPercent,
  getOrderStepIndex,
  ORDER_PROGRESS_STEPS,
} from "@/lib/order-experience";

type OrderStatus = Tables<"orders">["status"];

export function OrderProgressBar({
  status,
  compact = false,
}: {
  status: OrderStatus;
  compact?: boolean;
}) {
  const activeIndex = getOrderStepIndex(status);
  const progress = getOrderProgressPercent(status);

  if (status === "cancelled") {
    return (
      <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-xs text-rose-200">
        Cancelled
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative h-1.5 overflow-hidden rounded-full bg-muted/50">
        <div
          className="h-full rounded-full bg-gradient-primary shadow-glow transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className={`grid grid-cols-5 gap-2 ${compact ? "text-[10px]" : "text-xs"}`}>
        {ORDER_PROGRESS_STEPS.map((step, index) => {
          const done = index <= activeIndex;
          return (
            <div
              key={step.status}
              className={`truncate ${done ? "text-primary" : "text-muted-foreground"}`}
            >
              {compact ? step.short : step.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const LEGACY_STEPS: Array<{ status: OrderStatus; label: string; description: string }> = [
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
    status: "sent",
    label: "Sent",
    description: "Delivery has been sent. Roblox may take up to 3 days to finalize it.",
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "Robux delivery has been completed.",
  },
];

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-4 text-sm text-rose-200">
        This order was cancelled. No further fulfillment steps will run.
      </div>
    );
  }

  const activeIndex = getOrderStepIndex(status);

  return (
    <div className="space-y-4">
      <OrderProgressBar status={status} />
      <div className="space-y-3">
        {LEGACY_STEPS.map((step, index) => {
          const active = index === activeIndex;
          const sentWaiting = step.status === "sent" && active;
          const done = index <= activeIndex && !sentWaiting;
          const next = index === activeIndex + 1;
          const Icon = done ? CheckCircle2 : sentWaiting || next ? Clock : Circle;

          return (
            <div key={step.status} className="flex gap-3">
              <div
                className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border ${
                  done
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : sentWaiting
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
    </div>
  );
}
