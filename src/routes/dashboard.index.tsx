import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { STATUS_LABEL, STATUS_COLOR } from "@/lib/packages";
import type { Tables } from "@/integrations/supabase/types";
import {
  buildOrderNotification,
  calculateRewardStats,
  getPaymentProofBadgeClass,
  getPaymentProofStatus,
} from "@/lib/order-experience";
import { OrderProgressBar } from "@/components/order-timeline";
import { Plus, ShoppingBag, Clock, CheckCircle2, Bell, Gift, CreditCard } from "lucide-react";

export const Route = createFileRoute("/dashboard/")({ component: DashboardHome });

type Order = Tables<"orders">;

function DashboardHome() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders((data ?? []) as Order[]);
        setLoading(false);
      });
  }, [user]);

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
  };
  const rewards = calculateRewardStats(orders);
  const notifications = orders.map(buildOrderNotification).slice(0, 4);

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Welcome back</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <Button asChild className="bg-gradient-primary text-primary-foreground">
          <Link to="/new-order" search={{ pkg: undefined }}>
            <Plus className="mr-1.5 h-4 w-4" /> New order
          </Link>
        </Button>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard icon={ShoppingBag} label="Recent orders" value={stats.total} />
        <StatCard icon={Clock} label="Pending" value={stats.pending} />
        <StatCard icon={CheckCircle2} label="Delivered" value={stats.delivered} />
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <RewardCard rewards={rewards} loading={loading} />
        <NotificationCenter notifications={notifications} loading={loading} />
      </div>

      <Card className="border-border/60 bg-gradient-card p-6 shadow-card-soft">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent orders</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard/orders">View all</Link>
          </Button>
        </div>
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-lg" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center py-12 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary shadow-violet-soft">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold">No orders yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Start a new order and this panel will track the latest activity.
            </p>
            <Button className="mt-4 bg-gradient-primary text-primary-foreground" asChild>
              <Link to="/new-order" search={{ pkg: undefined }}>
                Create your first order
              </Link>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {orders.slice(0, 5).map((o) => (
              <Link
                key={o.id}
                to="/dashboard/orders/$id"
                params={{ id: o.id }}
                className="table-row-soft -mx-2 flex items-center justify-between rounded px-2 py-3 text-sm"
              >
                <div className="min-w-0 flex-1 pr-4">
                  <div className="font-medium">{o.package_name}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(o.created_at).toLocaleString()}
                  </div>
                  <div className="mt-2 max-w-md">
                    <OrderProgressBar status={o.status} compact />
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <PaymentStatusBadge order={o} />
                  <span className="font-medium">${Number(o.package_price).toFixed(2)}</span>
                  <Badge variant="outline" className={STATUS_COLOR[o.status]}>
                    {STATUS_LABEL[o.status]}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}

function RewardCard({
  rewards,
  loading,
}: {
  rewards: ReturnType<typeof calculateRewardStats>;
  loading: boolean;
}) {
  const progress = Math.min(100, ((rewards.points % 500) / 500) * 100);

  return (
    <Card className="border-border/60 bg-gradient-card p-5 shadow-card-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Gift className="h-4 w-4 text-primary" /> Loyalty rewards
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Earn points from delivered orders and unlock returning-user perks.
          </p>
        </div>
        <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
          {loading ? "Loading" : rewards.tier}
        </Badge>
      </div>
      {loading ? (
        <div className="mt-5 space-y-2">
          <Skeleton className="h-7 w-28 rounded" />
          <Skeleton className="h-2 rounded-full" />
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-end justify-between gap-4">
            <div>
              <div className="text-3xl font-semibold text-gradient">{rewards.points}</div>
              <div className="text-xs text-muted-foreground">Reward points</div>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              {rewards.delivered} delivered orders
            </div>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted/50">
            <div
              className="h-full rounded-full bg-gradient-primary shadow-glow transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {rewards.nextReward === 0
              ? "Next reward unlocked on your next delivered order."
              : `${rewards.nextReward} points until the next reward milestone.`}
          </p>
        </>
      )}
    </Card>
  );
}

function NotificationCenter({
  notifications,
  loading,
}: {
  notifications: ReturnType<typeof buildOrderNotification>[];
  loading: boolean;
}) {
  return (
    <Card className="border-border/60 bg-gradient-card p-5 shadow-card-soft">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Bell className="h-4 w-4 text-primary" /> Notifications
        </div>
        <Badge variant="outline" className="border-cyan-400/40 bg-cyan-400/10 text-cyan-200">
          Live
        </Badge>
      </div>
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-lg border border-border/60 bg-background/40 p-4 text-sm text-muted-foreground">
          No account notifications yet.
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((item) => (
            <Link
              key={`${item.orderId}-${item.title}`}
              to="/dashboard/orders/$id"
              params={{ id: item.orderId }}
              className="table-row-soft block rounded-lg border border-border/60 bg-background/40 p-3"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                    item.tone === "success"
                      ? "bg-emerald-400"
                      : item.tone === "danger"
                        ? "bg-rose-400"
                        : item.tone === "warning"
                          ? "bg-amber-300"
                          : "bg-cyan-300"
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className="truncate text-xs text-muted-foreground">{item.body}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}

function PaymentStatusBadge({ order }: { order: Order }) {
  const proof = getPaymentProofStatus(order);
  return (
    <Badge variant="outline" className={getPaymentProofBadgeClass(proof.tone)}>
      <CreditCard className="mr-1 h-3 w-3" /> {proof.label}
    </Badge>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <Card className="border-border/60 bg-gradient-card p-5 shadow-card-soft">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-2xl font-semibold">{value}</div>
        </div>
      </div>
    </Card>
  );
}
