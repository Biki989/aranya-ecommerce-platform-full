"use client";

import { Sparkles, X, Send, ArrowUpRight, ShoppingBag, Minimize2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useStore } from "@/components/store/store-context";

type AiProduct = {
  slug: string;
  name: string;
  subtitle: string;
  image: string;
  price: number;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  products?: AiProduct[];
  suggestions?: string[];
};

const QUICK = ["Best honey for tea", "Is COD available?", "Track my order", "Help me choose a gift"];

export function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello — I am the Aranya guide. I can help you choose a honey, check ingredients, find a gift or track an order. What are you looking for?",
      suggestions: QUICK,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [confirmSlug, setConfirmSlug] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { setCartOpen, refresh, toast } = useStore();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    const id = `m_${Date.now()}`;
    setMessages((m) => [...m, { id, role: "user", text: message }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, conversationId }),
      });
      const data = (await res.json()) as {
        reply?: string;
        products?: AiProduct[];
        conversationId?: string;
        suggestions?: string[];
        error?: string;
      };
      if (conversationId === null && data.conversationId) setConversationId(data.conversationId);
      setMessages((m) => [
        ...m,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          text: data.reply ?? data.error ?? "I could not answer that just now. Please try again.",
          products: data.products,
          suggestions: data.suggestions,
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { id: `a_${Date.now()}`, role: "assistant", text: "The assistant is temporarily unavailable. You can keep shopping — or write to care@aranya.in." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function addProduct(p: AiProduct) {
    if (confirmSlug !== p.slug) {
      setConfirmSlug(p.slug);
      return;
    }
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add-by-slug", slug: p.slug }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (data.ok) {
      await refresh();
      toast("Added to your bag");
      setConfirmSlug(null);
      setCartOpen(true);
    } else {
      toast(data.error ?? "Could not add this item.");
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-4 right-4 z-[65] flex h-14 w-14 items-center justify-center rounded-full bg-ink text-porcelain shadow-[0_12px_40px_rgba(0,0,0,0.28)] transition-all hover:bg-ink-soft md:bottom-7 md:right-7 md:h-auto md:w-auto md:gap-3 md:rounded-none md:pl-4 md:pr-5"
        aria-label={open ? "Close Aranya guide" : "Open Aranya guide"}
      >
        <span className="flex h-10 items-center justify-center">
          <Sparkles size={16} className="text-honey" />
        </span>
        <span className="hidden pr-1 font-mono text-[9px] uppercase leading-tight tracking-[0.18em] md:block">
          Ask
          <br />
          Aranya
        </span>
      </button>

      <section
        aria-label="Aranya shopping assistant"
        aria-hidden={!open}
        className={cn(
          "fixed bottom-[92px] right-4 z-[68] flex w-[calc(100vw-32px)] max-w-[400px] flex-col overflow-hidden border border-ink/10 bg-porcelain shadow-[0_24px_80px_rgba(0,0,0,0.3)] transition-all duration-500 [transition-timing-function:var(--ease-expo)] sm:right-6 md:bottom-[100px] md:right-8",
          open ? "visible translate-y-0 opacity-100" : "invisible translate-y-4 opacity-0"
        )}
        style={{ height: "min(620px, calc(100dvh - 130px))" }}
      >
        <header className="flex items-center justify-between bg-ink px-5 py-4 text-porcelain">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-honey/15">
              <Sparkles size={15} className="text-honey" />
            </span>
            <div>
              <p className="font-display text-[18px] leading-none">Aranya guide</p>
              <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-porcelain/45">
                Answers from our live catalogue
              </p>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="icon-btn text-porcelain/70" aria-label="Close assistant">
            {open ? <X size={17} /> : <Minimize2 size={17} />}
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {messages.map((m) => (
            <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[86%]", m.role === "user" ? "items-end" : "items-start")}>
                <div
                  className={cn(
                    "px-4 py-3 text-[13px] leading-relaxed",
                    m.role === "user"
                      ? "rounded-[2px] bg-cobalt text-white"
                      : "rounded-[2px] border border-ink/10 bg-cream text-ink"
                  )}
                >
                  {m.text}
                </div>

                {m.products?.length ? (
                  <div className="mt-3 space-y-2">
                    {m.products.map((p) => (
                      <div key={p.slug} className="flex gap-3 border border-ink/10 bg-white/60 p-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.image} alt={p.name} className="h-16 w-14 object-cover" />
                        <div className="min-w-0 flex-1">
                          <Link href={`/product/${p.slug}`} className="font-display text-[15px] leading-tight hover:underline">
                            {p.name}
                          </Link>
                          <p className="mt-0.5 truncate font-mono text-[8px] uppercase tracking-[0.12em] text-ink/45">
                            {p.subtitle}
                          </p>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="tnum text-[12px] font-semibold">{formatINR(p.price)}</span>
                            <button
                              onClick={() => void addProduct(p)}
                              className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.12em] text-cobalt underline underline-offset-2"
                            >
                              <ShoppingBag size={10} />
                              {confirmSlug === p.slug ? "Confirm?" : "Add to bag"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {m.suggestions?.length && m.role === "assistant" ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => void send(s)}
                        className="border border-ink/15 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/60 transition-colors hover:border-ink hover:text-ink"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))}

          {loading ? (
            <div className="flex justify-start">
              <div className="flex gap-1.5 border border-ink/10 bg-cream px-4 py-3.5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink/40"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="flex items-center gap-2 border-t border-ink/10 bg-porcelain p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about products, shipping, orders…"
            className="field h-11 flex-1 text-[12px]"
            aria-label="Message Aranya guide"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex h-11 w-11 items-center justify-center bg-ink text-porcelain transition-colors hover:bg-honey hover:text-ink disabled:opacity-30"
            aria-label="Send message"
          >
            <Send size={15} />
          </button>
        </form>
        <p className="border-t border-ink/5 bg-porcelain px-4 pb-2.5 pt-2 font-mono text-[7.5px] uppercase tracking-[0.12em] text-ink/35">
          AI answers use live product data. Prices and stock are confirmed at checkout.
        </p>
      </section>
    </>
  );
}
