import type { OrderStatus } from '../api/types';

/** Lo que el cliente lee en cada estado. Tono cercano, sin jerga de cocina. */
export const STATUS_COPY: Record<OrderStatus, { short: string; title: (name: string) => string; step: string }> = {
  recibido: { short: 'Recibido', step: 'Recibido', title: () => 'Ya lo tenemos.' },
  preparando: { short: 'Preparándose', step: 'Preparando', title: () => 'Lo estamos preparando.' },
  listo: { short: '¡Listo! Pasa a la barra', step: 'Listo', title: (name) => `¡Listo, ${name}!` },
  entregado: { short: 'Entregado', step: 'Entregado', title: () => 'Que lo disfrutes.' },
};
