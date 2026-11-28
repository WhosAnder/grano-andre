import { AnimatePresence, motion } from 'motion/react';
import type { MenuItem, Order } from '../api/types';
import { StateMessage } from '../components/StateMessage';
import { formatWait, minutesSince, shortName } from '../lib/format';
import { WAIT } from './urgency';
import styles from './ReadyShelf.module.css';

interface Props {
  orders: Order[];
  menu: Map<number, MenuItem>;
  now: number;
  onDeliver: (o: Order) => void;
  onBack: (o: Order) => void;
}

/** El mostrador: nombres grandes para gritarlos, y quién lleva más tiempo esperando. */
export function ReadyShelf({ orders, menu, now, onDeliver, onBack }: Props) {
  if (orders.length === 0) {
    return (
      <StateMessage tone="dark" art="calm" title="Nadie esperando">
        Lo que marques como listo aparece aquí hasta que lo entregues.
      </StateMessage>
    );
  }

  return (
    <ul className={styles.list}>
      <AnimatePresence initial={false}>
        {orders.map((o) => {
          const waiting = minutesSince(o.readyAt ?? o.createdAt, now);
          const summary = o.items.map((l) => `${l.qty}× ${shortName(menu.get(l.menuId)?.name ?? '…', 16)}`).join(', ');
          return (
            <motion.li
              key={o.id}
              layout
              layoutId={`ticket-${o.id}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              className={styles.row}
              data-waiting={waiting >= WAIT.warn || undefined}
            >
              <div className={styles.info}>
                <p className={styles.name}>{o.customer}</p>
                <p className={styles.meta}>
                  <span className={styles.id}>#{o.id}</span> · {summary}
                </p>
                <p className={styles.since}>
                  {waiting < 1 ? 'Recién salido' : `Esperando hace ${formatWait(waiting)}`}
                </p>
              </div>
              <div className={styles.actions}>
                <button type="button" className={styles.deliver} onClick={() => onDeliver(o)}>
                  Entregado
                </button>
                <button
                  type="button"
                  className={styles.back}
                  onClick={() => onBack(o)}
                  aria-label={`Regresar pedido ${o.id} a preparación`}
                  title="Regresar a preparación"
                >
                  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                    <path
                      d="M8 5 4 9l4 4M4.5 9H12a4 4 0 0 1 0 8h-1"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
