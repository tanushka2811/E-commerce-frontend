"use client";
import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  useMemo,
  type ReactNode,
} from "react";
import type { ProductSummary, VariantOption } from "../lib/contracts";

type Style = { item: ProductSummary; sampleImage?: string };
type Line = Style & { option: VariantOption; quantity: number };
type Basket = { lines: Line[]; saved: Style[] };
const empty: Basket = { lines: [], saved: [] };
type ShoppingState = Basket & {
  demo: boolean;
  change: (style: Style, option: VariantOption, by: number) => void;
  toggle: (style: Style) => void;
  panel: string;
  open: (panel: string) => void;
};
const Shopping = createContext<ShoppingState>({
  ...empty,
  demo: false,
  panel: "",
  change() {},
  toggle() {},
  open() {},
});
export const useShopping = () => useContext(Shopping);

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  return () => window.removeEventListener("storage", refresh);
}

function readBasket(raw: string | null): Basket {
  if (!raw) return empty;
  try {
    const value = JSON.parse(raw);
    if (Array.isArray(value.lines) && Array.isArray(value.saved)) return value;
  } catch {
    /* Ignore damaged storage. */
  }
  return empty;
}

export function ShoppingProvider({
  children,
  demo = false,
}: {
  children: ReactNode;
  demo?: boolean;
}) {
  const storageKey = demo ? "form-demo-v1" : "form-shop-v1";
  const [fallback, setFallback] = useState<string | null>(null);
  const [panel, open] = useState("");
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return fallback ?? localStorage.getItem(storageKey);
      } catch {
        return fallback;
      }
    },
    () => null,
  );
  const basket = useMemo(() => readBasket(raw), [raw]);
  function update(next: Basket) {
    const value = JSON.stringify(next);
    try {
      localStorage.setItem(storageKey, value);
      setFallback(null);
      window.dispatchEvent(new StorageEvent("storage", { key: storageKey }));
    } catch {
      setFallback(value);
    }
  }
  function change(style: Style, option: VariantOption, by: number) {
    const matches = (line: Line) => line.option.id === option.id;
    const lines = basket.lines.some(matches)
      ? basket.lines.map((line) =>
          matches(line) ? { ...line, quantity: line.quantity + by } : line,
        )
      : [...basket.lines, { ...style, option, quantity: by }];
    update({ ...basket, lines: lines.filter((line) => line.quantity > 0) });
  }
  function toggle(style: Style) {
    const others = basket.saved.filter((s) => s.item.id !== style.item.id);
    update({
      ...basket,
      saved:
        others.length === basket.saved.length ? [style, ...others] : others,
    });
  }
  return (
    <Shopping.Provider value={{ ...basket, change, toggle, panel, open, demo }}>
      {children}
    </Shopping.Provider>
  );
}
