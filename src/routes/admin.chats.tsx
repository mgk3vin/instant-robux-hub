import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Tables } from "@/integrations/supabase/types";
import { STATUS_COLOR, STATUS_LABEL } from "@/lib/packages";
import { BrandLoader } from "@/components/brand-logo";
import { MessageCircle, Send, CheckCircle2, Trash2, RotateCw, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/chats")({ component: AdminChats });

type Conversation = Tables<"chat_conversations">;
type Message = Tables<"chat_messages">;
type Order = Tables<"orders">;

function AdminChats() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"open" | "closed" | "all">("open");
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadConversations = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("chat_conversations")
      .select("*")
      .order("last_message_at", { ascending: false });
    setConversations(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadConversations();
    const ch = supabase
      .channel("admin:chat_conversations")
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_conversations" }, () =>
        loadConversations(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    supabase
      .from("chat_messages")
      .select("*")
      .eq("conversation_id", activeId)
      .order("created_at", { ascending: true })
      .then(({ data }) => setMessages(data ?? []));

    const ch = supabase
      .channel(`admin:chat:${activeId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `conversation_id=eq.${activeId}`,
        },
        (payload) => setMessages((m) => [...m, payload.new as Message]),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, activeId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((c) => {
      if (filter !== "all" && c.status !== filter) return false;
      if (q && !c.subject.toLowerCase().includes(q) && !c.user_id.includes(q)) return false;
      return true;
    });
  }, [conversations, filter, search]);

  const active = conversations.find((c) => c.id === activeId) ?? null;
  const activeOrderId =
    active && Object.prototype.hasOwnProperty.call(active, "order_id") ? active.order_id : null;

  useEffect(() => {
    if (!activeOrderId) {
      setActiveOrder(null);
      return;
    }
    supabase
      .from("orders")
      .select("*")
      .eq("id", activeOrderId)
      .maybeSingle()
      .then(({ data }) => setActiveOrder(data ?? null));
  }, [activeOrderId]);

  const sendReply = async () => {
    if (!active || !user || !input.trim()) return;
    setSending(true);
    const body = input.trim();
    setInput("");
    const { error } = await supabase.from("chat_messages").insert({
      conversation_id: active.id,
      sender_id: user.id,
      sender_role: "admin",
      body,
    });
    setSending(false);
    if (error) toast.error(error.message);
  };

  const setStatus = async (status: "open" | "closed") => {
    if (!active) return;
    const { error } = await supabase
      .from("chat_conversations")
      .update({ status })
      .eq("id", active.id);
    if (error) return toast.error(error.message);
    toast.success(status === "closed" ? "Chat closed" : "Chat reopened");
  };

  const deleteChat = async () => {
    if (!active) return;
    if (!confirm("Delete this conversation? This cannot be undone.")) return;
    const { error } = await supabase.from("chat_conversations").delete().eq("id", active.id);
    if (error) return toast.error(error.message);
    toast.success("Chat deleted");
    setActiveId(null);
  };

  return (
    <DashboardShell admin>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Live chats</h1>
          <p className="text-sm text-muted-foreground">
            Reply to customers and manage conversations in real time.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadConversations}>
          <RotateCw className="mr-1 h-3.5 w-3.5" /> Refresh
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card className="border-border/60 bg-gradient-card p-0 shadow-card-soft overflow-hidden">
          <div className="space-y-2 border-b border-border/60 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search subject / user id..."
                className="pl-7"
              />
            </div>
            <div className="flex gap-1 text-xs">
              {(["open", "closed", "all"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-3 py-1 capitalize ${
                    filter === f
                      ? "bg-primary/20 text-primary"
                      : "text-muted-foreground hover:bg-muted/40"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
            {loading ? (
              <div className="grid place-items-center py-10">
                <BrandLoader className="h-7 w-7" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                <MessageCircle className="mx-auto mb-2 h-6 w-6 opacity-40" />
                No conversations
              </div>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className={`table-row-soft flex w-full flex-col gap-1 border-b border-border/60 px-3 py-3 text-left text-sm transition ${
                    activeId === c.id ? "bg-primary/10" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{c.subject}</span>
                    <Badge
                      variant="outline"
                      className={
                        c.status === "open"
                          ? "border-emerald-400/40 text-emerald-400"
                          : "border-muted-foreground/30 text-muted-foreground"
                      }
                    >
                      {c.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="truncate font-mono">{c.user_id.slice(0, 8)}</span>
                    <span>{new Date(c.last_message_at).toLocaleString()}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        <Card className="flex min-h-[60vh] flex-col border-border/60 bg-gradient-card p-0 shadow-card-soft overflow-hidden">
          {!active ? (
            <div className="grid flex-1 place-items-center p-8 text-center text-sm text-muted-foreground">
              <div>
                <MessageCircle className="mx-auto mb-2 h-8 w-8 opacity-40" />
                Select a conversation to start replying
              </div>
            </div>
          ) : (
            <>
              <header className="flex items-center justify-between gap-3 border-b border-border/60 p-4">
                <div>
                  <div className="font-semibold">{active.subject}</div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    User {active.user_id}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {active.status === "open" ? (
                    <Button size="sm" variant="outline" onClick={() => setStatus("closed")}>
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Close
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => setStatus("open")}>
                      <RotateCw className="mr-1 h-3.5 w-3.5" /> Reopen
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={deleteChat}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </header>

              {activeOrder && (
                <div className="border-b border-border/60 bg-background/40 p-4">
                  <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
                    Linked order
                  </div>
                  <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <Info label="Order" value={`#${activeOrder.id.slice(0, 8)}`} mono />
                    <Info
                      label="Status"
                      value={
                        <Badge variant="outline" className={STATUS_COLOR[activeOrder.status]}>
                          {STATUS_LABEL[activeOrder.status]}
                        </Badge>
                      }
                    />
                    <Info label="Roblox" value={`@${activeOrder.roblox_username}`} />
                    <Info label="Payment" value={activeOrder.payment_method.toUpperCase()} />
                    <Info
                      label="Package"
                      value={`${activeOrder.package_name} - $${Number(activeOrder.package_price).toFixed(2)}`}
                    />
                    {activeOrder.transaction_id && (
                      <Info label="Transaction ID" value={activeOrder.transaction_id} mono />
                    )}
                  </div>
                </div>
              )}

              <div
                ref={scrollRef}
                className="flex-1 space-y-3 overflow-y-auto bg-background/40 p-4"
              >
                {messages.map((m) => (
                  <AdminBubble key={m.id} message={m} />
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendReply();
                }}
                className="flex items-center gap-2 border-t border-border/60 p-3"
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    active.status === "open" ? "Reply as support..." : "Reopen the chat to reply"
                  }
                  disabled={active.status !== "open" || sending}
                />
                <Button
                  type="submit"
                  disabled={!input.trim() || active.status !== "open" || sending}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </DashboardShell>
  );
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
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-0.5 break-words ${mono ? "font-mono text-xs" : ""}`}>{value}</div>
    </div>
  );
}

function AdminBubble({ message }: { message: Message }) {
  if (message.sender_role === "system") {
    return (
      <div className="mx-auto max-w-[80%] rounded-md border border-border/60 bg-muted/30 px-3 py-2 text-center text-[11px] text-muted-foreground">
        {message.body}
      </div>
    );
  }
  const isAdmin = message.sender_role === "admin";
  return (
    <div className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
          isAdmin
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted text-foreground"
        }`}
      >
        <div className="mb-0.5 text-[10px] uppercase tracking-wider opacity-70">
          {isAdmin ? "You (Support)" : "Customer"}
        </div>
        <div className="whitespace-pre-wrap break-words">{message.body}</div>
        <div className="mt-0.5 text-[10px] opacity-60">
          {new Date(message.created_at).toLocaleString()}
        </div>
      </div>
    </div>
  );
}
