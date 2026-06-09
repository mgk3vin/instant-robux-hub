import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { BrandLoader } from "@/components/brand-logo";
import { MessageCircle, X, Send, ChevronLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Tables } from "@/integrations/supabase/types";
import { toast } from "sonner";

type Conversation = Tables<"chat_conversations">;
type Message = Tables<"chat_messages">;
type Order = Tables<"orders">;

const FAQS: { q: string; a: string }[] = [
  {
    q: "Where is my order?",
    a: "Orders are processed manually after payment confirmation. Most are delivered within 5-30 minutes. You can track live status in My Orders.",
  },
  {
    q: "I paid but the status is still pending.",
    a: "Make sure you uploaded the payment proof and entered the correct transaction ID. Our team verifies payments within a few minutes during business hours.",
  },
  {
    q: "How do I create a gamepass?",
    a: "Open Roblox -> your experience -> Create -> Pass. Set the price so that after Roblox's 30% tax, you receive the package amount in Robux. Then paste the gamepass URL during checkout.",
  },
  {
    q: "Robux were not delivered.",
    a: "Check that the gamepass is public, priced correctly and that the Roblox username matches. If it's still missing after 1 hour, open a chat and we'll investigate.",
  },
  {
    q: "Can I get a refund?",
    a: "Refunds are available before delivery starts. After Robux are sent we cannot reverse the transaction. See our Refund Policy for details.",
  },
];

const QUICK_SUBJECTS = [
  "My order is delayed",
  "Payment issue",
  "Robux not received",
  "Refund request",
  "Other",
];

const STATUS_LABEL_FALLBACK: Record<string, string> = {
  pending: "Pending",
  payment_received: "Payment received",
  processing: "Processing",
  sent: "Sent",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function LiveChatWidget() {
  const { user, isAdmin, loading } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [conv, setConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Hide on admin routes (admins use the admin chat manager)
  const hidden = !user || loading || path.startsWith("/admin");

  // Load latest open conversation when widget opens
  useEffect(() => {
    if (!open || !user) return;
    let active = true;
    supabase
      .from("chat_conversations")
      .select("*")
      .eq("user_id", user.id)
      .order("last_message_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setConv(data);
      });
    return () => {
      active = false;
    };
  }, [open, user]);

  useEffect(() => {
    if (!open || !user || conv) return;
    supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8)
      .then(({ data }) => {
        setOrders(data ?? []);
      });
  }, [conv, open, user]);

  // Load messages + subscribe to realtime updates
  useEffect(() => {
    const conversationId = conv?.id;
    if (!conversationId) {
      setMessages([]);
      return;
    }
    let active = true;
    supabase
      .from("chat_messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (active) setMessages(data ?? []);
      });

    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => setMessages((m) => [...m, payload.new as Message]),
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "chat_conversations",
          filter: `id=eq.${conversationId}`,
        },
        (payload) => setConv(payload.new as Conversation),
      )
      .subscribe();
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [conv?.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, conv?.id]);

  const startConversation = async (subject: string, firstMessage?: string) => {
    if (!user) return;
    setBusy(true);
    const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? null;
    const insertConversation = async (withOrderId: boolean) =>
      supabase
        .from("chat_conversations")
        .insert({
          user_id: user.id,
          subject: selectedOrder ? `${subject} - #${selectedOrder.id.slice(0, 8)}` : subject,
          ...(withOrderId && selectedOrder ? { order_id: selectedOrder.id } : {}),
        })
        .select()
        .single();

    let { data, error } = await insertConversation(true);
    if (error && /order_id|schema cache/i.test(error.message)) {
      const fallback = await insertConversation(false);
      data = fallback.data;
      error = fallback.error;
    }
    if (error || !data) {
      setBusy(false);
      toast.error(error?.message ?? "Could not start chat");
      return;
    }
    setConv(data);
    if (firstMessage) {
      await supabase.from("chat_messages").insert({
        conversation_id: data.id,
        sender_id: user.id,
        sender_role: "user",
        body: firstMessage,
      });
    }
    await supabase.from("chat_messages").insert({
      conversation_id: data.id,
      sender_id: null,
      sender_role: "system",
      body: selectedOrder
        ? `Linked order #${selectedOrder.id.slice(0, 8)}: ${selectedOrder.package_name}, ${selectedOrder.payment_method.toUpperCase()}, ${STATUS_LABEL_FALLBACK[selectedOrder.status] ?? selectedOrder.status}, @${selectedOrder.roblox_username}. A support agent will reply shortly.`
        : "Thanks for reaching out! A support agent will reply shortly. In the meantime, please share any order ID or details that may help.",
    });
    setBusy(false);
  };

  const sendMessage = async () => {
    if (!conv || !user || !input.trim()) return;
    const body = input.trim();
    setInput("");
    const { error } = await supabase.from("chat_messages").insert({
      conversation_id: conv.id,
      sender_id: user.id,
      sender_role: "user",
      body,
    });
    if (error) toast.error(error.message);
  };

  const closeChat = async () => {
    if (!conv) return;
    const { error } = await supabase
      .from("chat_conversations")
      .update({ status: "closed" })
      .eq("id", conv.id);
    if (error) return toast.error(error.message);
    toast.success("Chat closed");
    setConv({ ...conv, status: "closed" });
  };

  const isOpenChat = conv && conv.status === "open";

  if (hidden) return null;

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="chat-online-button fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-gradient-primary px-4 py-3 pl-8 text-sm font-medium text-primary-foreground shadow-glow transition-premium hover:-translate-y-0.5"
        >
          <span className="chat-online-dot absolute left-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full" />
          <MessageCircle className="h-4 w-4" /> Live chat
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[560px] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-lg border border-border/60 bg-card shadow-2xl animate-in fade-in slide-in-from-bottom-4">
          <header className="flex items-center justify-between border-b border-border/60 bg-gradient-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              {conv && (
                <button onClick={() => setConv(null)} className="rounded p-1 hover:bg-white/10">
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )}
              <div>
                <div className="text-sm font-semibold leading-tight">
                  {conv ? conv.subject : "Support"}
                </div>
                <div className="text-[11px] opacity-80">
                  {conv
                    ? conv.status === "open"
                      ? "Usually replies within minutes"
                      : "Conversation closed"
                    : "We're here to help"}
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </header>

          {!conv ? (
            <ChatHome
              busy={busy}
              openFaq={openFaq}
              setOpenFaq={setOpenFaq}
              onStart={startConversation}
              orders={orders}
              selectedOrderId={selectedOrderId}
              setSelectedOrderId={setSelectedOrderId}
            />
          ) : (
            <>
              <div
                ref={scrollRef}
                className="flex-1 space-y-3 overflow-y-auto bg-background/40 p-4"
              >
                {messages.map((m) => (
                  <MessageBubble key={m.id} message={m} mine={m.sender_id === user!.id} />
                ))}
                {conv.status === "closed" && (
                  <div className="rounded-md border border-border/60 bg-muted/30 p-2 text-center text-xs text-muted-foreground">
                    This chat was closed. Start a new chat for further help.
                  </div>
                )}
              </div>
              <div className="border-t border-border/60 p-3">
                {isOpenChat ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void sendMessage();
                    }}
                    className="flex items-center gap-2"
                  >
                    <Input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type your message..."
                      autoFocus
                    />
                    <Button type="submit" size="icon" disabled={!input.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                ) : (
                  <Button onClick={() => setConv(null)} variant="outline" className="w-full">
                    Start new chat
                  </Button>
                )}
                {isOpenChat && (
                  <button
                    onClick={closeChat}
                    className="mt-2 flex w-full items-center justify-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    <CheckCircle2 className="h-3 w-3" /> Mark as resolved
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

function ChatHome({
  busy,
  openFaq,
  setOpenFaq,
  onStart,
  orders,
  selectedOrderId,
  setSelectedOrderId,
}: {
  busy: boolean;
  openFaq: number | null;
  setOpenFaq: (i: number | null) => void;
  onStart: (subject: string, firstMessage?: string) => void;
  orders: Order[];
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
}) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto p-4">
      <div>
        <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
          Frequently asked
        </div>
        <div className="space-y-1.5">
          {FAQS.map((f, i) => (
            <div key={i} className="rounded-lg border border-border/60 bg-muted/20">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm"
              >
                <span>{f.q}</span>
                <span className="text-xs text-muted-foreground">{openFaq === i ? "-" : "+"}</span>
              </button>
              {openFaq === i && (
                <div className="space-y-2 px-3 pb-3 text-xs text-muted-foreground">
                  <p>{f.a}</p>
                  <button
                    onClick={() => onStart(f.q, `I have a question about: ${f.q}`)}
                    disabled={busy}
                    className="text-primary hover:underline"
                  >
                    Still need help? Chat with us
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        {orders.length > 0 && (
          <div className="mb-4">
            <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
              Link an order
            </div>
            <div className="space-y-1.5">
              <button
                onClick={() => setSelectedOrderId(null)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-xs ${
                  selectedOrderId === null
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border/60 bg-background hover:border-primary/50"
                }`}
              >
                No specific order
              </button>
              {orders.map((order) => (
                <button
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-xs ${
                    selectedOrderId === order.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/60 bg-background hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono">#{order.id.slice(0, 8)}</span>
                    <span className="capitalize">{order.status.replace("_", " ")}</span>
                  </div>
                  <div className="mt-0.5 truncate text-muted-foreground">
                    {order.package_name} - @{order.roblox_username}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
          Start a new chat
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_SUBJECTS.map((s) => (
            <button
              key={s}
              disabled={busy}
              onClick={() => onStart(s)}
              className="rounded-full border border-border/60 bg-background px-3 py-1.5 text-xs hover:border-primary hover:text-primary disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {busy && (
        <div className="flex items-center justify-center py-2 text-xs text-muted-foreground">
          <BrandLoader className="mr-2 h-3.5 w-3.5" /> Opening chat...
        </div>
      )}
    </div>
  );
}

function MessageBubble({ message, mine }: { message: Message; mine: boolean }) {
  if (message.sender_role === "system") {
    return (
      <div className="mx-auto max-w-[85%] rounded-md border border-border/60 bg-muted/30 px-3 py-2 text-center text-[11px] text-muted-foreground">
        {message.body}
      </div>
    );
  }
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
          mine
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted text-foreground"
        }`}
      >
        {!mine && (
          <div className="mb-0.5 text-[10px] uppercase tracking-wider opacity-70">
            {message.sender_role === "admin" ? (
              <Badge variant="outline" className="border-primary/40 text-[9px] text-primary">
                Support
              </Badge>
            ) : null}
          </div>
        )}
        <div className="whitespace-pre-wrap break-words">{message.body}</div>
        <div className="mt-0.5 text-[10px] opacity-60">
          {new Date(message.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
    </div>
  );
}
