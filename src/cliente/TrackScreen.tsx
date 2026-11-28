import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { useActiveOrders, useMenu, useOrder } from '../api/hooks';
import type { MenuItem, Order, OrderStatus } from '../api/types';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { StateMessage } from '../components/StateMessage';
import { formatClock, formatPrice, plural } from '../lib/format';
import { writeStored } from '../lib/hooks';
import { STORAGE } from './cart';
import { STATUS_COPY } from './status';
import styles from './TrackScreen.module.css';

const STEPS: OrderStatus[] = ['recibido', 'preparando', 'listo'];

export function TrackScreen() {
  const { id } = useParams();
  const orderId = Number(id);
  const order = useOrder(orderId);
  const menu = useMenu();
  const data = order.data;

  useReadyEffects(data);

  useEffect(() => {
    if (data?.status === 'entregado') writeStored(STORAGE.active, null);
  }, [data?.status]);

  const notFound = order.error instanceof ApiError && order.error.status === 404;

  return (
    <div className={styles.page} data-status={data?.status ?? 'loading'}>
      <header className={styles.header}>
        <Link to="/" className={styles.back}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M12 4 6 10l6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Menú
        </Link>
        <Logo tone={data?.status === 'listo' ? 'cream' : 'ink'} />
      </header>

      <main className={styles.main}>
        {notFound ? (
          <StateMessage
            title="No encontramos este pedido"
            action={
              <Link to="/" className={styles.linkButton}>
                Ir al menú
              </Link>
            }
          >
            Puede que ya se haya entregado o que el enlace esté incompleto.
          </StateMessage>
        ) : !data && order.isError ? (
          <StateMessage
            art="spill"
            title="No pudimos ver tu pedido"
            action={
              <Button variant="ink" onClick={() => order.refetch()} loading={order.isFetching}>
                Intentar de nuevo
              </Button>
            }
          >
            Tu pedido sí llegó a la barra. Solo no podemos mostrarte su estado ahora.
          </StateMessage>
        ) : !data ? (
          <TrackSkeleton />
        ) : (
          <>
            <StatusBlock order={data} offline={order.isError} />
            <Receipt order={data} menu={menu.data} />
          </>
        )}
      </main>
    </div>
  );
}

function StatusBlock({ order, offline }: { order: Order; offline: boolean }) {
  const copy = STATUS_COPY[order.status];
  const current = STEPS.indexOf(order.status);
  const done = order.status === 'entregado';

  return (
    <section className={styles.status} aria-labelledby="status-title">
      <p className={styles.number}>
        <span className={styles.numberLabel}>Pedido</span>#{order.id}
      </p>
      <div aria-live="polite" aria-atomic="true">
        <h1 id="status-title" className={styles.title}>
          {copy.title(order.customer)}
        </h1>
        <p className={styles.sub}>
          <StatusDetail order={order} />
        </p>
      </div>

      {!done && (
        <ol className={styles.steps} aria-label="Avance del pedido">
          {STEPS.map((step, i) => (
            <li
              key={step}
              className={styles.step}
              data-state={i < current ? 'done' : i === current ? 'current' : 'todo'}
              aria-current={i === current ? 'step' : undefined}
            >
              <span className={styles.stepBar} />
              <span className={styles.stepLabel}>{STATUS_COPY[step].step}</span>
            </li>
          ))}
        </ol>
      )}

      {offline && <p className={styles.offline}>Sin conexión · reintentando…</p>}

      {(order.status === 'listo' || done) && (
        <Link to="/" className={styles.linkButton} data-tone={order.status === 'listo' ? 'light' : 'dark'}>
          Pedir algo más
        </Link>
      )}
    </section>
  );
}

/** Cuántos pedidos van antes: la pregunta que todos se hacen frente a la barra. */
function StatusDetail({ order }: { order: Order }) {
  const queue = useActiveOrders();
  if (order.status === 'listo') return <>Pasa a la barra y di tu nombre. Te lo tenemos a la mano.</>;
  if (order.status === 'entregado') return <>Gracias por pedir en Grano.</>;
  if (order.status === 'preparando') return <>Sale en un par de minutos. Puedes ir acercándote.</>;
  if (!queue.data) return <>Calculando tu lugar en la fila…</>;
  const ahead = queue.data.filter(
    (o) => (o.status === 'recibido' || o.status === 'preparando') && o.createdAt < order.createdAt,
  ).length;
  return ahead === 0 ? (
    <>Eres el siguiente en la barra.</>
  ) : (
    <>
      {ahead === 1 ? 'Hay 1 pedido' : `Hay ${plural(ahead, 'pedido', 'pedidos')}`} antes del tuyo.
    </>
  );
}

function Receipt({ order, menu }: { order: Order; menu?: MenuItem[] }) {
  const byId = new Map(menu?.map((m) => [m.id, m]));
  const total =
    order.total ?? order.items.reduce((sum, l) => sum + (byId.get(l.menuId)?.price ?? 0) * l.qty, 0);

  return (
    <article className={styles.receipt} aria-label="Resumen del pedido">
      <header className={styles.receiptHead}>
        <span className={styles.receiptName}>{order.customer}</span>
        <time dateTime={order.createdAt}>{formatClock(new Date(order.createdAt))}</time>
      </header>
      <ul className={styles.receiptLines}>
        {order.items.map((l) => (
          <li key={l.menuId}>
            <span className={styles.rQty}>{l.qty}×</span>
            <span className={styles.rName}>
              {byId.get(l.menuId)?.name ?? `Producto ${l.menuId}`}
              {l.notes && <span className={styles.rNotes}>{l.notes}</span>}
            </span>
          </li>
        ))}
      </ul>
      <footer className={styles.receiptFoot}>
        <span>Total · pagas en barra</span>
        <strong>{menu || order.total ? formatPrice(total) : '—'}</strong>
      </footer>
    </article>
  );
}

function TrackSkeleton() {
  return (
    <div className={styles.status} aria-busy="true" aria-label="Cargando tu pedido">
      <span className={styles.sk} style={{ width: 160, height: 72 }} />
      <span className={styles.sk} style={{ width: '80%', height: 36 }} />
      <span className={styles.sk} style={{ width: '60%', height: 20 }} />
      <span className={styles.sk} style={{ width: '100%', height: 10, marginTop: 24 }} />
    </div>
  );
}

/** Cuando está listo: vibra (si el teléfono puede) y cambia el título de la pestaña. */
function useReadyEffects(order?: Order) {
  const prev = useRef<OrderStatus>();
  useEffect(() => {
    if (!order) return;
    const was = prev.current;
    prev.current = order.status;
    document.title = order.status === 'listo' ? `¡Listo! #${order.id} · Grano` : `Pedido #${order.id} · Grano`;
    if (was && was !== 'listo' && order.status === 'listo') navigator.vibrate?.([180, 80, 180]);
  }, [order]);
  useEffect(() => () => void (document.title = 'Grano'), []);
}
