import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { STATUS_COLOR, STATUS_LABEL } from "@/lib/packages";
import { OrderProgressBar, OrderTimeline } from "@/components/order-timeline";
import { PaymentProofViewer } from "@/components/payment-proof-viewer";
import { OrderReviewSection } from "@/components/order-review-section";
import { ExternalLink, Eye, Plus, ShoppingBag, XCircle, CreditCard, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  findPackageIdFromOrder,
  getPaymentProofBadgeClass,
  getPaymentProofStatus,
} from "@/lib/order-experience";

export const Route = createFileRoute("/dashboard/orders")({ component: OrdersRoute });

type Order = Tables<"orders">;

function OrdersRoute() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (path !== "/dashboard/orders") return <Outlet />;
  return <OrdersList />;
}

function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();
  const load = () => {
    setLoading(true);
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders(data ?? []);
        setLoading(false);
      });
  };
  useEffect(() => {
    load();
  }, []);

  const cancelOrder = async (order: Order) => {
    if (!canCancel(order.status)) return;
    const ok = window.confirm("Cancel this order?");
    if (!ok) return;

    const { error } = await supabase
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", order.id);
    if (error) return toast.error(error.message);

    toast.success("Order cancelled");
    setOrders((current) =>
      current.map((item) => (item.id === order.id ? { ...item, status: "cancelled" } : item)),
    );
  };

  const reorder = (order: Order) => {
    saveReorderDraft(order);
    toast.success("Order details loaded into a new order");
    nav({ to: "/new-order", search: { pkg: findPackageIdFromOrder(order) } });
  };

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">My orders</h1>
        <Button asChild className="bg-gradient-primary text-primary-foreground">
          <Link to="/new-order" search={{ pkg: undefined }}>
            <Plus className="mr-1.5 h-4 w-4" /> New order
          </Link>
        </Button>
      </div>
      <Card className="border-border/60 bg-gradient-card p-0 shadow-card-soft overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-lg" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary shadow-violet-soft">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold">No orders yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Your orders will show up here with live status, payment details, and delivery
              progress.
            </p>
            <Button className="mt-4 bg-gradient-primary text-primary-foreground" asChild>
              <Link to="/new-order" search={{ pkg: undefined }}>
                Create your first order
              </Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="table-head-sticky text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {orders.map((o) => (
                  <tr key={o.id} className="table-row-soft">
                    <td className="px-4 py-3 font-mono text-xs">
                      <OrderDetailsDialog order={o} onCancel={() => cancelOrder(o)} />
                    </td>
                    <td className="px-4 py-3">{o.package_name}</td>
                    <td className="px-4 py-3">${Number(o.package_price).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1.5">
                        <Badge variant="outline" className={STATUS_COLOR[o.status]}>
                          {STATUS_LABEL[o.status]}
                        </Badge>
                        <PaymentStatusBadge order={o} />
                      </div>
                    </td>
                    <td className="min-w-56 px-4 py-3">
                      <OrderProgressBar status={o.status} compact />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => reorder(o)}>
                          <RotateCcw className="h-3.5 w-3.5" /> Reorder
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!canCancel(o.status)}
                          onClick={() => cancelOrder(o)}
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}

function OrderDetailsDialog({ order, onCancel }: { order: Order; onCancel: () => void }) {
  const nav = useNavigate();
  const proof = getPaymentProofStatus(order);
  const reorder = () => {
    saveReorderDraft(order);
    toast.success("Order details loaded into a new order");
    nav({ to: "/new-order", search: { pkg: findPackageIdFromOrder(order) } });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="inline-flex items-center gap-1 text-primary hover:underline">
          <Eye className="h-3.5 w-3.5" /> #{order.id.slice(0, 8)}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Order #{order.id.slice(0, 8)}</DialogTitle>
          <DialogDescription>
            Placed {new Date(order.created_at).toLocaleString()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <section className="rounded-lg border border-border/60 bg-muted/20 p-4">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Roblox account
                </div>
                <div className="mt-1 text-lg font-semibold">@{order.roblox_username}</div>
              </div>
              <Badge variant="outline" className={STATUS_COLOR[order.status]}>
                {STATUS_LABEL[order.status]}
              </Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Info
                label="Package"
                value={`${order.package_name} - $${Number(order.package_price).toFixed(2)}`}
              />
              <Info label="Payment method" value={order.payment_method.toUpperCase()} />
              <Info
                label="Payment proof status"
                value={
                  <Badge variant="outline" className={getPaymentProofBadgeClass(proof.tone)}>
                    {proof.label}
                  </Badge>
                }
              />
              <Info label="Order ID" value={order.id} mono />
              <Info label="Created" value={new Date(order.created_at).toLocaleString()} />
              <Info label="Updated" value={new Date(order.updated_at).toLocaleString()} />
              <Info label="Maturity confirmed" value={order.maturity_confirmed ? "Yes" : "No"} />
              {order.transaction_id && (
                <Info label="Transaction ID" value={order.transaction_id} mono />
              )}
            </div>
          </section>

          <section className="rounded-lg border border-border/60 bg-background/60 p-4">
            <div className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">
              Progress
            </div>
            <OrderTimeline status={order.status} />
          </section>

          <section className="rounded-lg border border-border/60 bg-background/60 p-4">
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">Payment proof: {proof.label}</div>
                <p className="mt-1 text-sm text-muted-foreground">{proof.description}</p>
              </div>
            </div>
          </section>

          {order.payment_proof && (
            <section className="rounded-lg border border-border/60 bg-background/60 p-4">
              <div className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">
                Payment proof
              </div>
              <PaymentProofViewer path={order.payment_proof} />
            </section>
          )}

          <OrderReviewSection order={order} />

          {(order.gamepass_link || order.note || order.admin_note) && (
            <section className="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-4">
              {order.gamepass_link && (
                <Info
                  label="Gamepass link"
                  value={
                    <a
                      href={order.gamepass_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 break-all text-primary hover:underline"
                    >
                      {order.gamepass_link}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  }
                />
              )}
              {order.note && <Info label="Your note" value={order.note} />}
              {order.admin_note && <Info label="Message from support" value={order.admin_note} />}
            </section>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={reorder}>
              <RotateCcw className="h-4 w-4" /> Reorder
            </Button>
            <Button variant="outline" disabled={!canCancel(order.status)} onClick={onCancel}>
              <XCircle className="h-4 w-4" /> Cancel order
            </Button>
            <Button asChild variant="outline">
              <Link to="/dashboard/orders/$id" params={{ id: order.id }}>
                Open full order
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PaymentStatusBadge({ order }: { order: Order }) {
  const proof = getPaymentProofStatus(order);
  return (
    <Badge variant="outline" className={getPaymentProofBadgeClass(proof.tone)}>
      {proof.label}
    </Badge>
  );
}

function saveReorderDraft(order: Order) {
  const draft = {
    packageId: findPackageIdFromOrder(order),
    paymentMethod: order.payment_method,
    robloxUsername: order.roblox_username,
    apiKey: order.roblox_api_key ?? "",
  };
  sessionStorage.setItem("instantblox:reorder-draft", JSON.stringify(draft));
}

function canCancel(status: Order["status"]) {
  return status !== "cancelled" && status !== "sent" && status !== "delivered";
}

function Info({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-0.5 break-words text-sm ${mono ? "font-mono text-xs" : ""}`}>{value}</div>
    </div>
  );
}
