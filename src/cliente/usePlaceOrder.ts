import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { keys, useCreateOrder } from '../api/hooks';
import type { MenuItem } from '../api/types';
import { writeStored } from '../lib/hooks';
import { STORAGE, splitAvailability, toOrderLines, useCart, type CartLine } from './cart';

export type PlaceResult = { ok: true } | { ok: false; reason: 'sold-out'; items: MenuItem[] } | { ok: false; reason: 'error' };

/**
 * Antes de mandar el pedido revisamos el menú una vez más: con 600 ms de latencia
 * y varias personas pidiendo, algo pudo agotarse entre el último polling y el toque.
 */
export function usePlaceOrder() {
  const qc = useQueryClient();
  const create = useCreateOrder();
  const cart = useCart();
  const navigate = useNavigate();

  async function place(lines: CartLine[], customer: string, { fromCart = true } = {}): Promise<PlaceResult> {
    try {
      // Lo que el cliente ya vio como agotado simplemente no se manda; solo frenamos si
      // algo se agotó *después* de lo que tiene en pantalla, para que no se lleve sorpresas.
      const seen = splitAvailability(lines, qc.getQueryData<MenuItem[]>(keys.menu));
      const seenOut = new Set(seen.soldOut.map((s) => s.item.id));
      const freshMenu = await qc.fetchQuery({ queryKey: keys.menu, queryFn: api.menu, staleTime: 0 });
      const { available, soldOut, total } = splitAvailability(lines, freshMenu);
      const surprise = soldOut.filter((s) => !seenOut.has(s.item.id));

      if (surprise.length > 0 || available.length === 0) {
        return { ok: false, reason: 'sold-out', items: surprise.map((s) => s.item) };
      }

      const order = await create.mutateAsync({
        customer: customer.trim(),
        items: toOrderLines(available.map((a) => a.line)),
        status: 'recibido',
        createdAt: new Date().toISOString(),
        total,
      });

      writeStored(STORAGE.last, available.map((a) => a.line));
      writeStored(STORAGE.active, order.id);
      if (fromCart) cart.clear();
      navigate(`/pedido/${order.id}`);
      return { ok: true };
    } catch {
      return { ok: false, reason: 'error' };
    }
  }

  return { place, isPending: create.isPending };
}
