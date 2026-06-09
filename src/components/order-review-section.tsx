import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

type Order = Tables<"orders">;
type Review = Tables<"reviews">;

export function OrderReviewSection({ order }: { order: Order }) {
  const { user } = useAuth();
  const [review, setReview] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reviewsReady, setReviewsReady] = useState(true);

  useEffect(() => {
    let active = true;
    const loadReview = async () => {
      setLoading(true);
      setReviewsReady(true);
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("order_id", order.id)
        .maybeSingle();

      if (active) {
        if (error && /order_id|schema cache/i.test(error.message)) {
          setReviewsReady(false);
        } else {
          setReview(data ?? null);
        }
        setLoading(false);
      }
    };

    void loadReview();

    return () => {
      active = false;
    };
  }, [order.id]);

  const submitReview = async () => {
    if (!user || text.trim().length < 5) {
      toast.error("Please write a short review first");
      return;
    }

    setSaving(true);
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        user_id: user.id,
        order_id: order.id,
        username: order.roblox_username,
        rating,
        review_text: text.trim(),
      })
      .select()
      .single();
    setSaving(false);
    if (error) return toast.error(error.message);
    setReview(data);
    toast.success("Thanks for your review");
  };

  if (order.status !== "delivered" || loading) return null;

  if (!reviewsReady) {
    return (
      <section className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-100">
        Reviews are ready in the app, but the Supabase review migration still needs to be applied.
      </section>
    );
  }

  if (review) {
    return (
      <section className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
        <div className="mb-2 text-xs uppercase tracking-wider text-emerald-300">Your review</div>
        <div className="flex items-center gap-1 text-amber-300">
          {Array.from({ length: review.rating }).map((_, index) => (
            <Star key={index} className="h-4 w-4 fill-current" />
          ))}
        </div>
        <p className="mt-2 text-sm">{review.review_text}</p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-border/60 bg-background/60 p-4">
      <div className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">
        Leave a review
      </div>
      <div className="mb-3 flex gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            className={value <= rating ? "text-amber-300" : "text-muted-foreground"}
            aria-label={`${value} stars`}
          >
            <Star className={`h-5 w-5 ${value <= rating ? "fill-current" : ""}`} />
          </button>
        ))}
      </div>
      <Textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={3}
        placeholder="How was your delivery?"
      />
      <Button
        type="button"
        onClick={submitReview}
        disabled={saving || text.trim().length < 5}
        className="mt-3 bg-gradient-primary text-primary-foreground"
      >
        {saving ? "Submitting..." : "Submit review"}
      </Button>
    </section>
  );
}
