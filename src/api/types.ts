export type OrderStatus = 'recibido' | 'preparando' | 'listo' | 'entregado';

export const ORDER_FLOW: OrderStatus[] = ['recibido', 'preparando', 'listo', 'entregado'];

export interface MenuLook {
  /** Cómo dibujamos el producto: taza vista desde arriba, vaso con hielo o pan. */
  kind: 'cup' | 'glass' | 'pastry';
  base: string;
  top?: string;
}

export interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  soldOut: boolean;
  description: string;
  look: MenuLook;
  /** Notas rápidas sugeridas para este producto (chips en el carrito). */
  options: string[];
}

export interface OrderLine {
  menuId: number;
  qty: number;
  notes: string;
}

export interface Order {
  id: number;
  customer: string;
  items: OrderLine[];
  status: OrderStatus;
  createdAt: string;
  readyAt?: string;
  total?: number;
}

export type NewOrder = Omit<Order, 'id'>;
