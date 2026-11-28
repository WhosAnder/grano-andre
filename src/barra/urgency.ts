import type { OrderStatus } from '../api/types';

/** Umbrales de espera. Arriba de esto la comanda cambia de color en la barra. */
export const WAIT = { warn: 5, late: 8 } as const;

export type Urgency = 'fresh' | 'warn' | 'late';

export function urgencyOf(minutes: number): Urgency {
  if (minutes >= WAIT.late) return 'late';
  if (minutes >= WAIT.warn) return 'warn';
  return 'fresh';
}

export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  recibido: 'preparando',
  preparando: 'listo',
  listo: 'entregado',
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  recibido: 'Nuevo',
  preparando: 'En preparación',
  listo: 'Listo',
  entregado: 'Entregado',
};
