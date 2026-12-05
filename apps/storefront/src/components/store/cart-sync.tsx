"use client";

import { useEffect } from "react";
import { useStore } from "@/components/store/store-context";

/** Re-syncs the bag badge after an order converts the cart. */
export function CartSync() {
  const { refresh } = useStore();
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return null;
}
