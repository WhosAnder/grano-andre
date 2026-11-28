import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { ApiError, api } from './client';
import type { MenuItem, NewOrder, Order, OrderStatus } from './types';

export const keys = {
  menu: ['menu'] as const,
  activeOrders: ['orders', 'active'] as const,
  order: (id: number) => ['orders', id] as const,
};

/**
 * El mock no empuja cambios, así que todas las vistas hacen polling.
 * Mientras hay una mutación en vuelo pausamos el polling: si no, una
 * respuesta vieja puede pisar la actualización optimista y el ticket "brinca".
 */
const poll = (qc: QueryClient, ms: number) => () => (qc.isMutating() > 0 ? false : ms);

export function useMenu() {
  const qc = useQueryClient();
  return useQuery({ queryKey: keys.menu, queryFn: api.menu, refetchInterval: poll(qc, 5000) });
}

export function useActiveOrders() {
  const qc = useQueryClient();
  return useQuery({ queryKey: keys.activeOrders, queryFn: api.activeOrders, refetchInterval: poll(qc, 3000) });
}

export function useOrder(id: number) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.order(id),
    queryFn: () => api.order(id),
    refetchInterval: poll(qc, 3000),
    // Un 404 no se arregla reintentando.
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 2,
  });
}

export function useSetSoldOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, soldOut }: { id: number; soldOut: boolean }) => api.updateMenuItem(id, { soldOut }),
    onMutate: async ({ id, soldOut }) => {
      await qc.cancelQueries({ queryKey: keys.menu });
      const prev = qc.getQueryData<MenuItem[]>(keys.menu);
      qc.setQueryData<MenuItem[]>(keys.menu, (menu) => menu?.map((m) => (m.id === id ? { ...m, soldOut } : m)));
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(keys.menu, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.menu }),
  });
}

export function useSetOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      api.updateOrder(id, { status, readyAt: status === 'listo' ? new Date().toISOString() : undefined }),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ['orders'] });
      const prev = qc.getQueryData<Order[]>(keys.activeOrders);
      qc.setQueryData<Order[]>(keys.activeOrders, (orders) =>
        orders
          ?.map((o) =>
            o.id === id ? { ...o, status, readyAt: status === 'listo' ? new Date().toISOString() : o.readyAt } : o,
          )
          .filter((o) => o.status !== 'entregado'),
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(keys.activeOrders, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (order: NewOrder) => api.createOrder(order),
    onSuccess: (order) => {
      qc.setQueryData(keys.order(order.id), order);
      qc.invalidateQueries({ queryKey: keys.activeOrders });
    },
  });
}
