import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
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
  Star,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Coins,
  HeadphonesIcon,
  Lock,
  Gamepad2,
} from "lucide-react";
import {
  PACKAGES,
  formatPackagePrice,
  getPackageBasePrice,
  getPackageDiscount,
} from "@/lib/packages";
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
              <Sparkles className="mr-1 h-3 w-3" /> Fast Robux packages
            </Badge>
            <h1 className="max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Buy Robux through a guided gamepass order
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
              Choose a package, confirm your Roblox account, then follow the exact steps for a safe
              gamepass-based delivery. No Roblox password required.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="bg-gradient-primary text-primary-foreground hover:opacity-90 shadow-glow"
                asChild
              >
                <Link to="/new-order" search={{ pkg: undefined }}>
                  Create Order <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#packages">View Packages</a>
              </Button>
            </div>
            <div className="mt-8 grid max-w-xl gap-3 text-sm text-muted-foreground sm:grid-cols-3">
              {["No password needed", "Gamepass method", "Manual verification"].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_oklch(0.78_0.13_206)]" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md animate-rise-in [animation-delay:120ms] lg:mx-0 lg:justify-self-end">
            <ValueCalculator />
          </div>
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
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PACKAGES.map((p) => (
            <PackageCard key={p.id} pkg={p} />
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
                title: "No password",
                desc: "You never share your Roblox login with InstantBlox.",
              },
              {
                icon: Gamepad2,
                title: "Gamepass method",
                desc: "Delivery uses the Roblox gamepass flow shown during checkout.",
              },
              {
                icon: Lock,
                title: "Manual check",
                desc: "Payment proof and account details are reviewed before fulfillment.",
              },
              {
                icon: HeadphonesIcon,
                title: "Support context",
                desc: "Your order details stay attached when you contact support.",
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

      {/* REVIEWS */}
      {reviews.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Verified customer reviews
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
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
      )}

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
            <Link to="/new-order" search={{ pkg: undefined }}>
              Create Order <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </Card>
      </section>

      <SiteFooter />
    </div>
  );
}

const ROBLOX_REFERENCE_PRICE_PER_1000 = 10;

function ValueCalculator() {
  const [selectedPackageId, setSelectedPackageId] = useState(PACKAGES[PACKAGES.length - 1].id);
  const selectedPackage =
    PACKAGES.find((pkg) => pkg.id === selectedPackageId) ?? PACKAGES[PACKAGES.length - 1];
  const robloxReferencePrice = (selectedPackage.robux / 1000) * ROBLOX_REFERENCE_PRICE_PER_1000;
  const savings = Math.max(0, robloxReferencePrice - selectedPackage.price);
  const cheaperPercent = Math.round((savings / robloxReferencePrice) * 100);
  const selectedRobuxPerDollar = Math.round(selectedPackage.robux / selectedPackage.price);
  const rateAdvantage = Math.max(0, selectedRobuxPerDollar - 100);
  const isBestValue = selectedPackage.robux === Math.max(...PACKAGES.map((pkg) => pkg.robux));

  return (
    <Card className="surface-line relative overflow-hidden border-border/60 bg-gradient-card p-3 shadow-card-soft">
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Value calculator
          </div>
          <div className="mt-1 text-2xl font-semibold">See what you save</div>
        </div>
        <Badge className="border-cyan-400/30 bg-cyan-400/10 text-cyan-200">vs Roblox rate</Badge>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {PACKAGES.map((pkg) => (
          <button
            key={pkg.id}
            type="button"
            onClick={() => setSelectedPackageId(pkg.id)}
            className={`rounded-md border px-2 py-1 text-center transition-premium ${
              selectedPackage.id === pkg.id
                ? "border-cyan-300/60 bg-cyan-300/12 shadow-[0_0_22px_oklch(0.78_0.13_206/0.16)]"
                : "border-border/60 bg-background/40 hover:border-primary/45"
            }`}
          >
            <div className="text-xs font-semibold">{pkg.robux.toLocaleString("en-US")}</div>
          </button>
        ))}
      </div>

      <div className="relative mt-3 rounded-lg border border-cyan-300/35 bg-cyan-300/10 p-2 shadow-[0_0_34px_oklch(0.78_0.13_206/0.12)]">
        <div className="grid gap-2 sm:grid-cols-[0.82fr_1.36fr_0.82fr] sm:items-stretch">
          <div className="rounded-md border border-cyan-300/25 bg-background/35 p-2">
            <div className="text-xs uppercase tracking-wider text-cyan-100">InstantBlox</div>
            <div className="mt-1 text-2xl font-bold text-gradient">
              $<AnimatedNumber value={selectedPackage.price} />
            </div>
          </div>
          <div className="relative overflow-hidden rounded-md border border-emerald-400/55 bg-emerald-400/16 p-3 text-center shadow-[0_0_34px_oklch(0.74_0.14_155/0.24)]">
            <span className="pointer-events-none absolute -right-3 -top-3 h-10 w-10 rounded-full border border-amber-200/30 bg-amber-300/12" />
            <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-wider text-emerald-200">
              <Coins className="h-3.5 w-3.5 text-amber-200" />
              You save
            </div>
            <div className="mt-1 text-4xl font-bold text-emerald-100">
              $<AnimatedNumber value={savings} />
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-emerald-200">
              <span>
                <AnimatedNumber value={cheaperPercent} />% cheaper
              </span>
              {isBestValue && (
                <Badge className="border-amber-300/35 bg-amber-300/12 px-2 py-0 text-[10px] text-amber-100">
                  Best value
                </Badge>
              )}
            </div>
          </div>
          <div className="rounded-md border border-border/60 bg-background/35 p-2 sm:text-right">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Roblox reference
            </div>
            <div className="mt-1 text-2xl font-semibold text-muted-foreground line-through">
              $<AnimatedNumber value={robloxReferencePrice} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-border/60 bg-background/40 p-3">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Exchange rate
          </div>
          <div className="mt-1 text-2xl font-semibold text-cyan-100">
            <AnimatedNumber value={selectedRobuxPerDollar} /> Robux
          </div>
          <div className="text-xs text-muted-foreground">per $1 at InstantBlox</div>
        </div>
        <div className="rounded-lg border border-emerald-400/35 bg-emerald-400/10 p-3">
          <div className="text-xs uppercase tracking-wider text-emerald-200">Rate advantage</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-100">
            +<AnimatedNumber value={rateAdvantage} />
          </div>
          <div className="text-xs text-emerald-200">more Robux per $1 vs reference</div>
        </div>
      </div>
    </Card>
  );
}

function AnimatedNumber({
  value,
  format = (number) => Math.round(number).toLocaleString("en-US"),
}: {
  value: number;
  format?: (value: number) => string;
}) {
  const [displayValue, setDisplayValue] = useState(value);
  const displayValueRef = useRef(value);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const startValue = displayValueRef.current;
    const difference = value - startValue;
    let frame = 0;
    const frameCount = 18;

    if (difference === 0) return;

    if (animationFrameRef.current) {
      window.cancelAnimationFrame(animationFrameRef.current);
    }

    const step = () => {
      frame += 1;
      const progress = 1 - Math.pow(1 - frame / frameCount, 3);
      const nextValue = startValue + difference * progress;
      displayValueRef.current = nextValue;
      setDisplayValue(nextValue);

      if (frame < frameCount) {
        animationFrameRef.current = window.requestAnimationFrame(step);
      }
    };

    animationFrameRef.current = window.requestAnimationFrame(step);

    return () => {
      if (animationFrameRef.current) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [value]);

  return <>{format(displayValue)}</>;
}

function PackageCard({ pkg }: { pkg: (typeof PACKAGES)[number] }) {
  const discount = getPackageDiscount(pkg);
  const robuxPerDollar = Math.round(pkg.robux / pkg.price);
  const isBestValue = pkg.robux === Math.max(...PACKAGES.map((item) => item.robux));
  const queuePriority =
    pkg.robux >= 5000
      ? "Max priority"
      : pkg.robux >= 3500
        ? "High priority"
        : pkg.robux >= 2000
          ? "Priority"
          : "Standard";

  return (
    <Card
      className={`group surface-line relative overflow-hidden border-border/60 bg-gradient-card p-6 transition-premium hover:-translate-y-1 hover:border-primary/45 hover:shadow-glow ${
        pkg.popular ? "ring-1 ring-primary/40" : ""
      } ${discount ? "border-cyan-300/35 shadow-violet-soft" : ""}`}
    >
      {pkg.popular && (
        <Badge className="absolute right-4 top-4 border-primary/30 bg-primary/15 text-primary">
          Most Popular
        </Badge>
      )}
      {isBestValue && (
        <Badge className="absolute right-4 top-4 border-amber-300/35 bg-amber-300/12 text-amber-100">
          Best value
        </Badge>
      )}
      {discount > 0 && (
        <div
          className={`absolute right-4 rounded-md border border-cyan-300/45 bg-cyan-300/12 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-100 shadow-[0_0_24px_oklch(0.78_0.13_206/0.24)] ${
            isBestValue ? "top-12" : "top-4"
          }`}
        >
          Save {discount}% - more value
        </div>
      )}
      <div className="text-sm uppercase tracking-wider text-muted-foreground">{pkg.name}</div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-4xl font-bold text-gradient">
          {pkg.robux.toLocaleString("en-US")}
        </span>
        <span className="text-sm text-muted-foreground">Robux</span>
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-2xl font-semibold">${formatPackagePrice(pkg.price)}</span>
        {discount > 0 && (
          <span className="text-xs text-muted-foreground line-through">
            ${formatPackagePrice(getPackageBasePrice(pkg))}
          </span>
        )}
      </div>
      {discount > 0 && (
        <div className="mt-3 rounded-md border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-xs font-medium text-cyan-100">
          Bigger package, better rate per Robux.
        </div>
      )}
      <div className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Coins className="h-4 w-4 text-amber-200" /> {robuxPerDollar} Robux per $1
      </div>
      <div className="mt-4 rounded-md border border-border/60 bg-background/45 px-3 py-2 text-xs text-muted-foreground">
        <span className="text-cyan-200">Status:</span> Queue priority: {queuePriority}
      </div>
      <Button
        className="mt-6 w-full bg-gradient-primary text-primary-foreground hover:opacity-90"
        asChild
      >
        <Link to="/new-order" search={{ pkg: pkg.id }}>
          Order now
        </Link>
      </Button>
    </Card>
  );
}
