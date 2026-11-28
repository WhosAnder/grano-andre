import { motion } from 'motion/react';
import { forwardRef, useState } from 'react';
import type { MenuItem, Order } from '../api/types';
import { formatWait, minutesSince } from '../lib/format';
import { STATUS_LABEL, urgencyOf } from './urgency';
import styles from './Ticket.module.css';

interface Props {
  order: Order;
  menu: Map<number, MenuItem>;
  now: number;
  isNext: boolean;
  isNew: boolean;
  onAdvance: () => void;
}

/**
 * Una comanda. Lo que se lee a un metro: número, tiempo de espera (con color) y el botón.
 * Lo que se lee de cerca: productos y notas (resaltadas, porque son lo que más se olvida).
 */
export const Ticket = forwardRef<HTMLElement, Props>(function Ticket(
  { order, menu, now, isNext, isNew, onAdvance },
  ref,
) {
  const minutes = minutesSince(order.createdAt, now);
  const urgency = urgencyOf(minutes);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const units = order.items.reduce((n, l) => n + l.qty, 0);
  const preparing = order.status === 'preparando';

  const toggle = (menuId: number) =>
    setChecked((s) => {
      const next = new Set(s);
      if (next.has(menuId)) next.delete(menuId);
      else next.add(menuId);
      return next;
    });

  return (
    <motion.article
      ref={ref}
      layout
      layoutId={`ticket-${order.id}`}
      initial={{ opacity: 0, y: -16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.95, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
      className={styles.ticket}
      data-urgency={urgency}
      data-status={order.status}
      data-new={isNew || undefined}
      aria-labelledby={`t-${order.id}`}
    >
      <header className={styles.head}>
        <h3 id={`t-${order.id}`} className={styles.id}>
          <span className="visually-hidden">Pedido </span>#{order.id}
        </h3>
        <span className={styles.wait} aria-label={`Esperando ${formatWait(minutes)}`}>
          {urgency === 'late' && <ClockIcon />}
          {formatWait(minutes)}
        </span>
      </header>

      <div className={styles.meta}>
        <span className={styles.state}>
          {preparing && <span className={styles.steam} aria-hidden="true" />}
          {isNext && !preparing ? 'Siguiente' : STATUS_LABEL[order.status]}
        </span>
        <span className={styles.units}>{units} pz</span>
      </div>

      <p className={styles.name} title={order.customer}>
        {order.customer}
      </p>

      <ul className={styles.items}>
        {order.items.map((line) => {
          const item = menu.get(line.menuId);
          const done = checked.has(line.menuId);
          return (
            <li key={line.menuId}>
              <button
                type="button"
                className={styles.item}
                aria-pressed={done}
                onClick={() => toggle(line.menuId)}
              >
                <span className={styles.qty} data-many={line.qty > 1 || undefined}>
                  {line.qty}
                </span>
                <span className={styles.itemText}>
                  <span className={styles.itemName}>{item?.name ?? `Producto ${line.menuId}`}</span>
                  {line.notes && <span className={styles.notes}>{line.notes}</span>}
                </span>
                {item?.soldOut && <span className={styles.out}>Agotado</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <button type="button" className={styles.advance} data-next={preparing ? 'listo' : 'preparando'} onClick={onAdvance}>
        {preparing ? (
          <>
            <CheckIcon /> Marcar listo
          </>
        ) : (
          <>Empezar</>
        )}
      </button>
    </motion.article>
  );
});

const ClockIcon = () => (
  <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
    <circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8 4.5V8l2.2 1.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
