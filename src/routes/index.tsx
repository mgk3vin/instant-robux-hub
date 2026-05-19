import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  Zap,
  Users,
  Star,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Clock,
  HeadphonesIcon,
  Lock,
  Activity,
  ArrowUpRight,
  Check,
  ChevronDown,
  CreditCard,
  MessageCircle,
  MoreHorizontal,
  PackageCheck,
  Search,
  Send,
  WalletCards,
} from "lucide-react";
import { PACKAGES } from "@/lib/packages";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const [reviews, setReviews] = useState<
    Array<{ id: string; username: string; rating: number; review_text: string }>
  >([]);

  useEffect(() => {
    supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(6)
      .then(({ data }) => {
        if (data) setReviews(data);
      });
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />

      {/* HERO */}
      <section className="relative overflow-hidden bg-hero">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[12%] top-20 h-48 w-48 rounded-full bg-primary/12 blur-[90px]" />
          <div className="absolute right-[10%] top-32 h-56 w-56 rounded-full bg-cyan-400/8 blur-[110px]" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-20">
          <div className="animate-rise-in">
            <Badge variant="outline" className="mb-5 border-primary/30 bg-primary/8 text-primary">
              <Sparkles className="mr-1 h-3 w-3" /> Premium digital order desk
            </Badge>
            <h1 className="max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              InstantBlox secure service platform
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
              A refined order experience for fast Robux fulfillment, manual verification, payment
              review, and live support inside one midnight-purple control center.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="bg-gradient-primary text-primary-foreground hover:opacity-90 shadow-glow"
                asChild
              >
                <Link to="/new-order">
                  Create Order <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/" hash="packages">
                  View Packages
                </Link>
              </Button>
            </div>
            <div className="mt-8 grid max-w-xl gap-3 text-sm text-muted-foreground sm:grid-cols-3">
              {["Encrypted handling", "Manual review", "Live order telemetry"].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_oklch(0.78_0.13_206)]" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative animate-rise-in [animation-delay:120ms]">
            <PlatformPreview />
          </div>
        </div>
      </section>

      {/* PLATFORM SURFACE */}
      <section className="border-y border-border/60 bg-card/20 py-10">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          <Metric label="Fulfillment queue" value="184" trend="+12%" />
          <Metric label="Payment review" value="2.4 min" trend="live" cyan />
          <Metric label="Success rate" value="99.1%" trend="+0.8%" />
          <Metric label="Support SLA" value="1.8 min" trend="online" cyan />
        </div>
      </section>

      {/* PACKAGES */}
      <section id="packages" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Order packages</h2>
          <p className="mt-3 text-muted-foreground">
            Structured pricing with immediate ticket creation and verification routing.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PACKAGES.map((p) => (
            <Card
              key={p.id}
              className={`group surface-line relative overflow-hidden border-border/60 bg-gradient-card p-6 transition-premium hover:-translate-y-1 hover:border-primary/45 hover:shadow-glow ${p.popular ? "ring-1 ring-primary/40" : ""}`}
            >
              {p.popular && (
                <Badge className="absolute right-4 top-4 border-primary/30 bg-primary/15 text-primary">
                  Most Popular
                </Badge>
              )}
              <div className="text-sm uppercase tracking-wider text-muted-foreground">{p.name}</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-gradient">
                  {p.robux.toLocaleString("en-US")}
                </span>
                <span className="text-sm text-muted-foreground">Robux</span>
              </div>
              <div className="mt-1 text-2xl font-semibold">${p.price}</div>
              <div className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="h-4 w-4 text-primary" /> {p.delivery}
              </div>
              <div className="mt-4 rounded-md border border-border/60 bg-background/45 px-3 py-2 text-xs text-muted-foreground">
                <span className="text-cyan-200">Status:</span> Queue priority:{" "}
                {p.popular ? "Accelerated" : "Standard"}
              </div>
              <Button
                className="mt-6 w-full bg-gradient-primary text-primary-foreground hover:opacity-90"
                asChild
              >
                <Link to="/new-order" search={{ pkg: p.id }}>
                  Order now
                </Link>
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* TRUST */}
      <section id="how-it-works" className="border-y border-border/60 bg-card/30 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Built for trust and speed
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Secure Delivery",
                desc: "End-to-end encrypted handling of every order.",
              },
              {
                icon: HeadphonesIcon,
                title: "Fast Support",
                desc: "Real humans on standby, average reply in minutes.",
              },
              {
                icon: Lock,
                title: "Manual Verification",
                desc: "Each order is checked by a person before fulfilment.",
              },
              {
                icon: Users,
                title: "Trusted by Thousands",
                desc: "12,000+ orders delivered with a 4.9 star rating.",
              },
            ].map((f) => (
              <Card
                key={f.title}
                className="border-border/60 bg-gradient-card p-6 hover:-translate-y-1 hover:border-primary/40"
              >
                <div className="grid h-11 w-11 place-items-center rounded-lg border border-primary/25 bg-primary/12 text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="surface-line grid gap-6 rounded-lg border border-border/60 bg-gradient-card p-8 shadow-card-soft sm:grid-cols-2 lg:grid-cols-4">
          {[
            { v: "12,000+", l: "Orders delivered" },
            { v: "4.9/5", l: "Customer rating" },
            { v: "5 min", l: "Average delivery" },
            { v: "2,500+", l: "Returning customers" },
          ].map((s) => (
            <div key={s.l} className="text-center">
              <div className="text-4xl font-bold text-gradient">{s.v}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Verified customer signals
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(reviews.length
            ? reviews
            : [
                {
                  id: "sample-1",
                  username: "Avery",
                  rating: 5,
                  review_text: "Clean order flow, fast response, and clear status updates.",
                },
                {
                  id: "sample-2",
                  username: "Mika",
                  rating: 5,
                  review_text: "The dashboard made the whole process feel secure and professional.",
                },
                {
                  id: "sample-3",
                  username: "Theo",
                  rating: 5,
                  review_text: "Support linked my order instantly and kept me updated.",
                },
              ]
          ).map((r) => (
            <Card key={r.id} className="border-border/60 bg-gradient-card p-6 shadow-card-soft">
              <div className="flex items-center gap-1 text-amber-300">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-3 text-sm text-foreground/90">"{r.review_text}"</p>
              <div className="mt-4 text-sm font-medium text-muted-foreground">- {r.username}</div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-border/60 bg-card/30 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Frequently asked questions</h2>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {[
              {
                q: "How does delivery work?",
                a: "You create a Roblox gamepass at the exact price we tell you. We purchase the gamepass to deliver the Robux - Roblox handles the actual transfer.",
              },
              {
                q: "How do I create a Roblox gamepass?",
                a: "Open Roblox, go to one of your experiences -> Monetization -> Passes -> Create a Pass. We provide a step-by-step tutorial inside the order flow.",
              },
              {
                q: "How long does delivery take?",
                a: "Most orders are completed in under 5 minutes after payment is verified. Larger packages may take up to 15 minutes.",
              },
              {
                q: "Is this safe?",
                a: "Yes. We never ask for your Roblox password. All deliveries happen through the official gamepass system, and every order is manually reviewed.",
              },
              {
                q: "What payment methods are supported?",
                a: "Crypto, PayPal and Card - all handled manually. Instructions are shown after you create your order.",
              },
            ].map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-border/60">
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <Card className="surface-line relative overflow-hidden border-primary/30 bg-gradient-card p-10 text-center shadow-glow">
          <div className="absolute inset-0 -z-10 bg-hero opacity-50" />
          <Zap className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Ready to get your Robux?</h2>
          <p className="mt-3 text-muted-foreground">Create your order in under a minute.</p>
          <Button
            size="lg"
            className="mt-6 bg-gradient-primary text-primary-foreground hover:opacity-90"
            asChild
          >
            <Link to="/new-order">
              Create Order <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </Card>
      </section>

      <SiteFooter />
    </div>
  );
}

function PlatformPreview() {
  return (
    <Card className="surface-line overflow-hidden border-border/60 bg-gradient-card p-0 shadow-card-soft">
      <div className="flex items-center justify-between border-b border-border/60 bg-background/45 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-300 animate-soft-pulse" />
          <span className="text-sm font-medium">Operations Console</span>
        </div>
        <div className="flex items-center gap-1">
          {[Search, MoreHorizontal].map((Icon, i) => (
            <button
              key={i}
              className="grid h-8 w-8 place-items-center rounded-md border border-border/60 bg-background/50 text-muted-foreground transition-premium hover:border-primary/50 hover:text-foreground"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 p-4 lg:grid-cols-[1fr_0.85fr]">
        <div className="space-y-4">
          <div className="rounded-lg border border-border/60 bg-background/45 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Active order
                </div>
                <div className="mt-1 font-semibold">Elite package - 4,500 Robux</div>
              </div>
              <Badge className="border-cyan-400/30 bg-cyan-400/10 text-cyan-200">
                <Activity className="mr-1 h-3 w-3" /> Processing
              </Badge>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Payment", "Verified"],
                ["Queue", "#08"],
                ["ETA", "12 min"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md border border-border/60 bg-card/70 p-3">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    {label}
                  </div>
                  <div className="mt-1 text-sm font-semibold">{value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border/60 bg-background/45 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-medium">Checkout fields</div>
                <WalletCards className="h-4 w-4 text-primary" />
              </div>
              <div className="space-y-2">
                <div className="rounded-md border border-input bg-background/70 px-3 py-2 text-sm text-muted-foreground">
                  @RobloxUsername
                </div>
                <div className="flex items-center justify-between rounded-md border border-input bg-background/70 px-3 py-2 text-sm">
                  <span className="text-muted-foreground">Payment method</span>
                  <span className="flex items-center gap-1 text-foreground">
                    Card <ChevronDown className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border/60 bg-background/45 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-medium">Admin metrics</div>
                <ArrowUpRight className="h-4 w-4 text-cyan-200" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <MetricMini label="Revenue" value="$8.4k" />
                <MetricMini label="Open" value="21" />
                <MetricMini label="Paid" value="96%" />
                <MetricMini label="SLA" value="1.8m" />
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-border/60 bg-background/45">
            <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-3 px-4 py-3 text-sm transition-premium hover:bg-primary/5">
              <div>
                <div className="font-mono text-xs text-primary">#IB-9024</div>
                <div className="text-xs text-muted-foreground">NovaBlade</div>
              </div>
              <div className="text-muted-foreground">Plus package</div>
              <Badge
                variant="outline"
                className="border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
              >
                Delivered
              </Badge>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border/60 bg-background/45 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-medium">Review signal</div>
              <div className="flex text-amber-300">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              "Clean dashboard, quick verification, and support already had my order context."
            </p>
          </div>

          <div className="rounded-lg border border-border/60 bg-background/45 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium">
              <MessageCircle className="h-4 w-4 text-primary" /> Live chat
            </div>
            <div className="space-y-2">
              <div className="max-w-[86%] rounded-lg rounded-bl-sm border border-border/60 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                Payment received. Your order is now in verification.
              </div>
              <div className="ml-auto max-w-[82%] rounded-lg rounded-br-sm bg-primary px-3 py-2 text-xs text-primary-foreground shadow-glow">
                Great, can you keep me posted?
              </div>
              <div className="flex items-center gap-2 rounded-md border border-input bg-background/70 px-3 py-2">
                <span className="flex-1 text-xs text-muted-foreground">Type a message...</span>
                <Send className="h-3.5 w-3.5 text-primary" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-primary/30 bg-primary/8 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-primary">
              <PackageCheck className="h-4 w-4" /> Fulfillment checklist
            </div>
            <div className="mt-3 space-y-2 text-xs text-muted-foreground">
              {[
                "Payment proof attached",
                "Gamepass permissions verified",
                "Support thread linked",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-cyan-200" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function Metric({
  label,
  value,
  trend,
  cyan = false,
}: {
  label: string;
  value: string;
  trend: string;
  cyan?: boolean;
}) {
  return (
    <Card className="border-border/60 bg-gradient-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-1 text-2xl font-semibold">{value}</div>
        </div>
        <Badge
          variant="outline"
          className={
            cyan
              ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
              : "border-primary/30 bg-primary/10 text-primary"
          }
        >
          {trend}
        </Badge>
      </div>
    </Card>
  );
}

function MetricMini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border/60 bg-card/70 p-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  );
}
