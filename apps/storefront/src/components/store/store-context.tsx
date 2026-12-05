"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type StoreContextValue = {
  count: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  refresh: () => Promise<void>;
  toast: (message: string) => void;
  toastMessage: string | null;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { count?: number };
      setCount(data.count ?? 0);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const toast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  return (
    <StoreContext.Provider value={{ count, cartOpen, setCartOpen, refresh, toast, toastMessage }}>
      {children}
      {toastMessage ? (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 bg-ink px-5 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-porcelain fade-in"
        >
          {toastMessage}
        </div>
      ) : null}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
