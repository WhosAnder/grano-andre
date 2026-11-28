import type { MenuItem, NewOrder, Order } from './types';

const BASE = '/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Agrega ?simular-error a cualquier URL para ver los estados de error sin apagar el mock. */
function simulatingError() {
  return new URLSearchParams(window.location.search).has('simular-error');
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (simulatingError()) {
    await new Promise((r) => setTimeout(r, 600));
    throw new ApiError(503, 'Error simulado');
  }

  let res: Response;
  try {
    res = await fetch(BASE + path, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError(0, 'Sin conexión');
  }

  if (!res.ok) throw new ApiError(res.status, res.statusText || 'Error del servidor');
  return res.json() as Promise<T>;
}

const json = (body: unknown) => JSON.stringify(body);

export const api = {
  menu: () => request<MenuItem[]>('/menu'),
  updateMenuItem: (id: number, patch: Partial<MenuItem>) =>
    request<MenuItem>(`/menu/${id}`, { method: 'PATCH', body: json(patch) }),

  /** Cola de la barra: todo lo que no se ha entregado, del más antiguo al más nuevo. */
  activeOrders: () => request<Order[]>('/orders?status_ne=entregado&_sort=createdAt&_order=asc'),
  order: (id: number) => request<Order>(`/orders/${id}`),
  createOrder: (order: NewOrder) => request<Order>('/orders', { method: 'POST', body: json(order) }),
  updateOrder: (id: number, patch: Partial<Order>) =>
    request<Order>(`/orders/${id}`, { method: 'PATCH', body: json(patch) }),
};
