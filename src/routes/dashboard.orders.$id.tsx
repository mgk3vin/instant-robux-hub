import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { STATUS_COLOR, STATUS_LABEL } from "@/lib/packages";
import { BrandLoader } from "@/components/brand-logo";
import {
  ArrowLeft,
  Upload,
  XCircle,
  Copy,
  CreditCard,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { OrderProgressBar, OrderTimeline } from "@/components/order-timeline";
import { PaymentProofViewer } from "@/components/payment-proof-viewer";
import { OrderReviewSection } from "@/components/order-review-section";
import {
  findPackageIdFromOrder,
  getPaymentProofBadgeClass,
  getPaymentProofStatus,
} from "@/lib/order-experience";

export const Route = createFileRoute("/dashboard/orders/$id")({ component: OrderDetail });

type Order = Tables<"orders">;

function OrderDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const load = () => {
    supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        setOrder(data);
        setLoading(false);
      });
  };
  useEffect(load, [id]);
  const upload = async (file: File) => {
    if (!user) return;
    setUploading(true);
    const path = `${user.id}/${id}-${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("payment-proofs").upload(path, file);
    if (error) {
      setUploading(false);
      return toast.error(error.message);
    }
    const { error: e2 } = await supabase
      .from("orders")
      .update({ payment_proof: path })
      .eq("id", id);
    setUploading(false);
    if (e2) return toast.error(e2.message);
    toast.success("Payment proof uploaded");
    load();
  };
  const removeProof = async () => {
    if (!order?.payment_proof) return;
    const { error } = await supabase.from("orders").update({ payment_proof: null }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Payment proof removed");
    setOrder({ ...order, payment_proof: null });
  };
  const cancelOrder = async () => {
    if (!order || !canCancel(order.status)) return;
    const ok = window.confirm("Cancel this order?");
    if (!ok) return;

    const { error } = await supabase.from("orders").update({ status: "cancelled" }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Order cancelled");
    setOrder({ ...order, status: "cancelled" });
  };
  const copyOrderId = async () => {
    await navigator.clipboard.writeText(id);
    toast.success("Order ID copied");
  };
  const reorder = () => {
    if (!order) return;
    const draft = {
      packageId: findPackageIdFromOrder(order),
      paymentMethod: order.payment_method,
      robloxUsername: order.roblox_username,
      apiKey: order.roblox_api_key ?? "",
    };
    sessionStorage.setItem("instantblox:reorder-draft", JSON.stringify(draft));
    toast.success("Order details loaded into a new order");
    nav({ to: "/new-order", search: { pkg: draft.packageId } });
  };
  if (loading)
    return (
      <DashboardShell>
        <BrandLoader className="h-8 w-8" />
      </DashboardShell>
    );
  if (!order)
    return (
      <DashboardShell>
        <p>Order not found.</p>
      </DashboardShell>
    );
  const proof = getPaymentProofStatus(order);

  return (
    <DashboardShell>
      <Button variant="ghost" size="sm" asChild className="mb-4">
        <Link to="/dashboard/orders">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back
        </Link>
      </Button>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold">Order #{order.id.slice(0, 8)}</h1>
            <Button variant="ghost" size="sm" onClick={copyOrderId}>
              <Copy className="h-3.5 w-3.5" /> Copy ID
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Placed {new Date(order.created_at).toLocaleString()}
          </p>
        </div>
        <Badge variant="outline" className={STATUS_COLOR[order.status]}>
          {STATUS_LABEL[order.status]}
        </Badge>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/60 bg-gradient-card p-6 shadow-card-soft lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold">Order details</h2>
          <div className="rounded-lg border border-primary/25 bg-primary/5 p-4">
            <OrderProgressBar status={order.status} />
          </div>
          <F l="Package" v={`${order.package_name} - $${Number(order.package_price).toFixed(2)}`} />
          <F l="Roblox username" v={order.roblox_username} />
          {order.gamepass_link && (
            <F
              l="Gamepass link"
              v={
                <a
                  className="text-primary hover:underline break-all"
                  href={order.gamepass_link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {order.gamepass_link}
                </a>
              }
            />
          )}
          <F l="Payment method" v={order.payment_method.toUpperCase()} />
          <F
            l="Payment proof status"
            v={
              <Badge variant="outline" className={getPaymentProofBadgeClass(proof.tone)}>
                {proof.label}
              </Badge>
            }
          />
          <F l="Order ID" v={order.id} />
          {order.transaction_id && <F l="Transaction ID" v={order.transaction_id} />}
          {order.note && <F l="Your note" v={order.note} />}
          {order.admin_note && (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
              <div className="text-xs uppercase tracking-wider text-primary mb-1">
                Message from support
              </div>
              {order.admin_note}
            </div>
          )}
        </Card>
        <Card className="border-border/60 bg-gradient-card p-6 shadow-card-soft space-y-4">
          <h2 className="text-lg font-semibold">Manage order</h2>
          <Button onClick={reorder} className="w-full bg-gradient-primary text-primary-foreground">
            <RotateCcw className="mr-1.5 h-4 w-4" /> Reorder with same details
          </Button>
          <Button
            onClick={cancelOrder}
            disabled={!canCancel(order.status)}
            className="w-full"
            variant="outline"
          >
            <XCircle className="mr-1.5 h-4 w-4" /> Cancel order
          </Button>
          {!canCancel(order.status) && (
            <p className="text-xs text-muted-foreground">This order can no longer be cancelled.</p>
          )}
        </Card>
        <Card className="border-border/60 bg-gradient-card p-6 shadow-card-soft space-y-4">
          <h2 className="text-lg font-semibold">Progress</h2>
          <OrderTimeline status={order.status} />
        </Card>
        <Card className="border-border/60 bg-gradient-card p-6 shadow-card-soft space-y-4">
          <h2 className="text-lg font-semibold">Payment proof</h2>
          <div className="rounded-lg border border-border/60 bg-background/50 p-3">
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">{proof.label}</div>
                <p className="mt-1 text-xs text-muted-foreground">{proof.description}</p>
              </div>
            </div>
          </div>
          <PaymentProofViewer path={order.payment_proof} removable onRemove={removeProof} />
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
          <Button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="w-full"
            variant="outline"
          >
            <Upload className="mr-1.5 h-4 w-4" />{" "}
            {uploading ? "Uploading..." : order.payment_proof ? "Replace proof" : "Upload proof"}
          </Button>
        </Card>
        <Card className="border-border/60 bg-gradient-card p-6 shadow-card-soft space-y-3 lg:col-span-2">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-primary" />
            <h2 className="text-lg font-semibold">Support context</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Support can see this order ID, payment status, package, and Roblox username when you
            open chat from the dashboard.
          </p>
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <F l="Support ref" v={`#${order.id.slice(0, 8)}`} />
            <F l="Payment" v={proof.label} />
            <F l="Last update" v={new Date(order.updated_at).toLocaleString()} />
          </div>
        </Card>
        <div className="lg:col-span-3">
          <OrderReviewSection order={order} />
        </div>
      </div>
    </DashboardShell>
  );
}
function canCancel(status: Order["status"]) {
  return status !== "cancelled" && status !== "sent" && status !== "delivered";
}
function F({ l, v }: { l: string; v: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{l}</div>
      <div className="mt-1 text-sm">{v}</div>
    </div>
  );
}
