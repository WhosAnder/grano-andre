import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import type { MenuItem, OrderLine } from '../api/types';
import { useStoredState } from '../lib/hooks';

/** Una línea por producto. Las notas se arman con chips (options) + texto libre (note). */
export interface CartLine {
  menuId: number;
  qty: number;
  options: string[];
  note: string;
}

export const STORAGE = {
  cart: 'grano:carrito',
  name: 'grano:nombre',
  last: 'grano:lo-de-siempre',
  active: 'grano:pedido-activo',
};

export function lineNotes(line: Pick<CartLine, 'options' | 'note'>) {
  return [...line.options, line.note.trim()].filter(Boolean).join(' · ');
}

export function toOrderLines(lines: CartLine[]): OrderLine[] {
  return lines.map((l) => ({ menuId: l.menuId, qty: l.qty, notes: lineNotes(l) }));
}

/** Separa lo que se puede pedir de lo que se agotó mientras el cliente armaba su pedido. */
export function splitAvailability(lines: CartLine[], menu: MenuItem[] | undefined) {
  const byId = new Map(menu?.map((m) => [m.id, m]));
  const available: { line: CartLine; item: MenuItem }[] = [];
  const soldOut: { line: CartLine; item: MenuItem }[] = [];
  for (const line of lines) {
    const item = byId.get(line.menuId);
    if (!item) continue;
    (item.soldOut ? soldOut : available).push({ line, item });
  }
  const total = available.reduce((sum, { line, item }) => sum + line.qty * item.price, 0);
  const count = available.reduce((sum, { line }) => sum + line.qty, 0);
  return { available, soldOut, total, count };
}

/** Sugerencia cuando algo se agota: lo más parecido en la misma categoría (por precio). */
export function suggestReplacement(item: MenuItem, menu: MenuItem[] | undefined, exclude: number[] = []) {
  return menu
    ?.filter((m) => m.category === item.category && !m.soldOut && m.id !== item.id && !exclude.includes(m.id))
    .sort((a, b) => Math.abs(a.price - item.price) - Math.abs(b.price - item.price))[0];
}

interface CartApi {
  lines: CartLine[];
  qtyOf: (menuId: number) => number;
  add: (menuId: number) => void;
  decrement: (menuId: number) => void;
  remove: (menuId: number) => void;
  toggleOption: (menuId: number, option: string) => void;
  setNote: (menuId: number, note: string) => void;
  replace: (fromId: number, toId: number) => void;
  load: (lines: CartLine[]) => void;
  clear: () => void;
}

const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useStoredState<CartLine[]>(STORAGE.cart, []);

  const update = useCallback(
    (menuId: number, fn: (l: CartLine) => CartLine | null) =>
      setLines((ls) => ls.flatMap((l) => (l.menuId === menuId ? (fn(l) ?? []) : [l]))),
    [setLines],
  );

  const api = useMemo<CartApi>(
    () => ({
      lines,
      qtyOf: (id) => lines.find((l) => l.menuId === id)?.qty ?? 0,
      add: (menuId) =>
        setLines((ls) =>
          ls.some((l) => l.menuId === menuId)
            ? ls.map((l) => (l.menuId === menuId ? { ...l, qty: Math.min(l.qty + 1, 20) } : l))
            : [...ls, { menuId, qty: 1, options: [], note: '' }],
        ),
      decrement: (menuId) => update(menuId, (l) => (l.qty > 1 ? { ...l, qty: l.qty - 1 } : null)),
      remove: (menuId) => update(menuId, () => null),
      toggleOption: (menuId, option) =>
        update(menuId, (l) => ({
          ...l,
          options: l.options.includes(option) ? l.options.filter((o) => o !== option) : [...l.options, option],
        })),
      setNote: (menuId, note) => update(menuId, (l) => ({ ...l, note })),
      replace: (fromId, toId) =>
        setLines((ls) => {
          const from = ls.find((l) => l.menuId === fromId);
          if (!from) return ls;
          const rest = ls.filter((l) => l.menuId !== fromId);
          const existing = rest.find((l) => l.menuId === toId);
          if (existing) return rest.map((l) => (l.menuId === toId ? { ...l, qty: l.qty + from.qty } : l));
          // Las notas libres viajan con la línea; los chips son por producto y no siempre aplican.
          return [...rest, { menuId: toId, qty: from.qty, options: [], note: from.note }];
        }),
      load: (next) => setLines(next),
      clear: () => setLines([]),
    }),
    [lines, setLines, update],
  );

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart necesita <CartProvider>');
  return ctx;
}
