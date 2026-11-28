import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, LayoutGroup } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useActiveOrders, useMenu, useSetOrderStatus } from '../api/hooks';
import type { Order, OrderStatus } from '../api/types';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { StateMessage } from '../components/StateMessage';
import { useToast } from '../components/Toast';
import { formatClock, formatWait, minutesSince, shortName } from '../lib/format';
import { useMediaQuery, useNow } from '../lib/hooks';
import { Availability } from './Availability';
import { ReadyShelf } from './ReadyShelf';
import { Ticket } from './Ticket';
import { NEXT_STATUS, STATUS_LABEL, urgencyOf } from './urgency';
import styles from './BarraScreen.module.css';

type Tab = 'cola' | 'listos' | 'menu';

export function BarraScreen() {
  const orders = useActiveOrders();
  const menu = useMenu();
  const setStatus = useSetOrderStatus();
  const toast = useToast();
  const now = useNow(10_000);
  const split = useMediaQuery('(min-width: 768px)');
  const [tab, setTab] = useState<Tab>('cola');
  const [drawer, setDrawer] = useState(false);
  const fresh = useFreshIds(orders.data);

  const menuById = useMemo(() => new Map(menu.data?.map((m) => [m.id, m])), [menu.data]);
  const queue = useMemo(
    () => (orders.data ?? []).filter((o) => o.status === 'recibido' || o.status === 'preparando'),
    [orders.data],
  );
  const ready = useMemo(
    () =>
      (orders.data ?? [])
        .filter((o) => o.status === 'listo')
        .sort((a, b) => (a.readyAt ?? a.createdAt).localeCompare(b.readyAt ?? b.createdAt)),
    [orders.data],
  );
  const nextId = queue.find((o) => o.status === 'recibido')?.id;
  const oldest = queue[0] ? minutesSince(queue[0].createdAt, now) : null;
  const soldOutCount = menu.data?.filter((m) => m.soldOut).length ?? 0;

  // En celular los toasts van arriba de las tabs.
  useEffect(() => {
    document.documentElement.style.setProperty('--toast-offset', split ? '0px' : '68px');
    return () => void document.documentElement.style.removeProperty('--toast-offset');
  }, [split]);

  useEffect(() => {
    document.title = queue.length ? `(${queue.length}) Barra · Grano` : 'Barra · Grano';
    return () => void (document.title = 'Grano');
  }, [queue.length]);

  // Sin modales de confirmación: cada cambio se aplica al instante y se puede deshacer.
  function move(order: Order, to: OrderStatus) {
    const from = order.status;
    setStatus.mutate(
      { id: order.id, status: to },
      {
        onError: () =>
          toast.show({ tone: 'warning', message: `No se guardó el cambio del #${order.id}. Revisa la conexión.` }),
      },
    );
    toast.show({
      tone: to === 'listo' ? 'success' : 'default',
      message: (
        <>
          <strong>
            #{order.id} {shortName(order.customer, 16)}
          </strong>{' '}
          → {STATUS_LABEL[to].toLowerCase()}
        </>
      ),
      action: { label: 'Deshacer', onClick: () => setStatus.mutate({ id: order.id, status: from }) },
    });
  }

  const advance = (o: Order) => {
    const next = NEXT_STATUS[o.status];
    if (next) move(o, next);
  };

  const loading = orders.isPending || menu.isPending;
  const fatal = !orders.data && orders.isError;
  const offline = Boolean(orders.data && orders.isError);

  const queuePane = (
    <section className={styles.queue} aria-labelledby="queue-title">
      <div className={styles.paneHead}>
        <h2 id="queue-title" className={styles.paneTitle}>
          Cola <span className={styles.paneCount}>{queue.length}</span>
        </h2>
        <p className={styles.paneHint}>El más antiguo primero</p>
      </div>
      {loading ? (
        <QueueSkeleton />
      ) : fatal ? (
        <StateMessage
          tone="dark"
          art="spill"
          title="Se perdió la conexión con los pedidos"
          action={
            <Button variant="primary" onClick={() => orders.refetch()} loading={orders.isFetching}>
              Reintentar
            </Button>
          }
        >
          Los pedidos siguen guardados. En cuanto vuelva la conexión aparecen aquí.
        </StateMessage>
      ) : queue.length === 0 ? (
        <StateMessage tone="dark" art="calm" title="Barra al día">
          No hay pedidos por preparar. Cuando entre uno aparece aquí, arriba a la izquierda.
        </StateMessage>
      ) : (
        <div className={styles.grid}>
          <AnimatePresence initial={false} mode="popLayout">
            {queue.map((o) => (
              <Ticket
                key={o.id}
                order={o}
                menu={menuById}
                now={now}
                isNext={o.id === nextId}
                isNew={fresh.has(o.id)}
                onAdvance={() => advance(o)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );

  const readyPane = (
    <section className={styles.shelf} aria-labelledby="ready-title">
      <div className={styles.paneHead}>
        <h2 id="ready-title" className={styles.paneTitle}>
          Para recoger <span className={styles.paneCount}>{ready.length}</span>
        </h2>
      </div>
      {!loading && !fatal && (
        <ReadyShelf
          orders={ready}
          menu={menuById}
          now={now}
          onDeliver={(o) => move(o, 'entregado')}
          onBack={(o) => move(o, 'preparando')}
        />
      )}
    </section>
  );

  const availability = menu.data ? (
    <Availability menu={menu.data} />
  ) : menu.isError ? (
    <StateMessage tone="dark" art="spill" title="No cargó el menú" action={<Button onClick={() => menu.refetch()}>Reintentar</Button>} />
  ) : null;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Logo tone="cream" tag="Barra" />
        <dl className={styles.stats}>
          <Stat label="En cola" value={orders.data ? queue.length : '—'} />
          <Stat label="Para recoger" value={orders.data ? ready.length : '—'} />
          <Stat
            label="Espera más larga"
            value={oldest == null ? '—' : formatWait(oldest)}
            tone={oldest == null ? undefined : urgencyOf(oldest)}
          />
        </dl>
        <div className={styles.headEnd}>
          {offline && <span className={styles.offline}>Sin conexión · reintentando</span>}
          <time className={styles.clock}>{formatClock(now)}</time>
          {split && (
            <Dialog.Root open={drawer} onOpenChange={setDrawer}>
              <Dialog.Trigger asChild>
                <button type="button" className={styles.menuButton}>
                  Disponibilidad
                  {soldOutCount > 0 && (
                    <span className={styles.badge}>
                      {soldOutCount} <span className="visually-hidden">agotados</span>
                    </span>
                  )}
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className={styles.overlay} />
                <Dialog.Content className={styles.drawer} aria-describedby="drawer-desc">
                  <div className={styles.drawerHead}>
                    <div>
                      <Dialog.Title className={styles.drawerTitle}>Disponibilidad</Dialog.Title>
                      <p id="drawer-desc" className={styles.drawerDesc}>
                        Lo que marques como agotado deja de poderse pedir al momento.
                      </p>
                    </div>
                    <Dialog.Close className={styles.drawerClose} aria-label="Cerrar">
                      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                        <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                      </svg>
                    </Dialog.Close>
                  </div>
                  {availability}
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          )}
        </div>
      </header>

      <LayoutGroup>
        {split ? (
          <main className={styles.split}>
            {queuePane}
            {readyPane}
          </main>
        ) : (
          <main className={styles.single}>
            {tab === 'cola' && queuePane}
            {tab === 'listos' && readyPane}
            {tab === 'menu' && (
              <section className={styles.queue} aria-labelledby="menu-title">
                <div className={styles.paneHead}>
                  <h2 id="menu-title" className={styles.paneTitle}>
                    Disponibilidad
                  </h2>
                </div>
                {availability}
              </section>
            )}
          </main>
        )}
      </LayoutGroup>

      {!split && (
        <nav className={styles.tabs} aria-label="Secciones de la barra">
          <TabButton current={tab} value="cola" onSelect={setTab} label="Cola" count={queue.length} />
          <TabButton current={tab} value="listos" onSelect={setTab} label="Recoger" count={ready.length} />
          <TabButton current={tab} value="menu" onSelect={setTab} label="Menú" count={soldOutCount} countLabel="agotados" />
        </nav>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className={styles.stat} data-tone={tone}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function TabButton({
  current,
  value,
  label,
  count,
  countLabel,
  onSelect,
}: {
  current: Tab;
  value: Tab;
  label: string;
  count: number;
  countLabel?: string;
  onSelect: (t: Tab) => void;
}) {
  return (
    <button
      type="button"
      className={styles.tab}
      aria-current={current === value ? 'page' : undefined}
      onClick={() => onSelect(value)}
    >
      {label}
      {count > 0 && (
        <span className={styles.tabCount} data-alert={value === 'menu' || undefined}>
          {count}
          {countLabel && <span className="visually-hidden"> {countLabel}</span>}
        </span>
      )}
    </button>
  );
}

function QueueSkeleton() {
  return (
    <div className={styles.grid} aria-busy="true" aria-label="Cargando pedidos">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={styles.skTicket}>
          <span className={styles.sk} style={{ width: 70, height: 26 }} />
          <span className={styles.sk} style={{ width: '70%', height: 20 }} />
          <span className={styles.sk} style={{ width: '90%', height: 16 }} />
          <span className={styles.sk} style={{ width: '60%', height: 16 }} />
          <span className={styles.sk} style={{ width: '100%', height: 56, marginTop: 'auto', borderRadius: 14 }} />
        </div>
      ))}
    </div>
  );
}

/** Pedidos que llegaron después de abrir la barra: se iluminan un momento al entrar. */
function useFreshIds(orders?: Order[]) {
  const seen = useRef<Set<number>>();
  const [fresh, setFresh] = useState<Set<number>>(new Set());
  useEffect(() => {
    if (!orders) return;
    const ids = orders.map((o) => o.id);
    if (!seen.current) {
      seen.current = new Set(ids);
      return;
    }
    const added = ids.filter((id) => !seen.current!.has(id));
    added.forEach((id) => seen.current!.add(id));
    if (added.length === 0) return;
    setFresh((f) => new Set([...f, ...added]));
    // Sin cleanup a propósito: el polling cambia `orders` cada pocos segundos y no queremos cancelar el apagado.
    window.setTimeout(() => setFresh((f) => new Set([...f].filter((id) => !added.includes(id)))), 4000);
  }, [orders]);
  return fresh;
}
