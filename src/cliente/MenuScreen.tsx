import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMenu, useOrder } from '../api/hooks';
import type { MenuItem } from '../api/types';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { ProductGlyph } from '../components/ProductGlyph';
import { StateMessage } from '../components/StateMessage';
import { useToast } from '../components/Toast';
import { formatPrice, plural, shortName } from '../lib/format';
import { readStored, useMediaQuery, writeStored } from '../lib/hooks';
import { CartPanel } from './CartPanel';
import { STORAGE, splitAvailability, useCart } from './cart';
import { QtyControl } from './QtyControl';
import { RepeatCard } from './RepeatCard';
import { STATUS_COPY } from './status';
import styles from './MenuScreen.module.css';

export function MenuScreen() {
  const menu = useMenu();
  const cart = useCart();
  const wide = useMediaQuery('(min-width: 1024px)');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [name] = useState(() => readStored(STORAGE.name, ''));

  useSoldOutWatcher(menu.data, wide ? undefined : () => setSheetOpen(true));

  const { count, total, soldOut } = splitAvailability(cart.lines, menu.data);
  const showBar = !wide && cart.lines.length > 0 && Boolean(menu.data);

  // Si vacían el pedido desde el sheet, el sheet ya no tiene nada que mostrar.
  useEffect(() => {
    if (cart.lines.length === 0) setSheetOpen(false);
  }, [cart.lines.length]);

  // Los toasts se acomodan arriba de la barra del carrito para no taparla.
  useEffect(() => {
    document.documentElement.style.setProperty('--toast-offset', showBar ? '84px' : '0px');
    return () => void document.documentElement.style.removeProperty('--toast-offset');
  }, [showBar]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Logo />
        <p className={styles.pickup}>
          <span className={styles.dot} aria-hidden="true" />
          Recoges en barra
        </p>
      </header>

      <div className={styles.layout}>
        <main className={styles.main}>
          <ActiveOrderBanner />

          <h1 className={styles.hello}>
            {name ? `Hola, ${name}.` : 'Hola.'}
            <span className={styles.helloSub}> ¿Qué se te antoja?</span>
          </h1>

          {menu.isPending ? (
            <MenuSkeleton />
          ) : menu.isError ? (
            <StateMessage
              art="spill"
              title="No pudimos cargar el menú"
              action={
                <Button variant="ink" onClick={() => menu.refetch()} loading={menu.isFetching}>
                  Intentar de nuevo
                </Button>
              }
            >
              Revisa tu conexión. Tu pedido sigue guardado en este teléfono.
            </StateMessage>
          ) : (
            <>
              <RepeatCard menu={menu.data} onOpenCart={() => setSheetOpen(true)} />
              <MenuList menu={menu.data} />
            </>
          )}
        </main>

        {wide && (
          <aside className={styles.aside} aria-label="Tu pedido">
            <div className={styles.asideInner}>
              <CartPanel />
            </div>
          </aside>
        )}
      </div>

      {!wide && (
        <Dialog.Root open={sheetOpen} onOpenChange={setSheetOpen}>
          <AnimatePresence>
            {showBar && !sheetOpen && (
              <motion.div
                className={styles.barWrap}
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                exit={{ y: 100 }}
                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              >
                <Dialog.Trigger asChild>
                  <button type="button" className={styles.bar} data-warn={soldOut.length > 0 || undefined}>
                    <span className={styles.barCount} key={count}>
                      {count}
                    </span>
                    <span className={styles.barLabel}>
                      Ver pedido
                      {soldOut.length > 0 && (
                        <span className={styles.barWarn}>{plural(soldOut.length, 'se agotó', 'se agotaron')}</span>
                      )}
                    </span>
                    <span className={styles.barTotal}>{formatPrice(total)}</span>
                  </button>
                </Dialog.Trigger>
              </motion.div>
            )}
          </AnimatePresence>
          <Dialog.Portal>
            <Dialog.Overlay className={styles.overlay} />
            <Dialog.Content className={styles.sheet} aria-describedby={undefined}>
              <div className={styles.handle} aria-hidden="true" />
              <Dialog.Close className={styles.close} aria-label="Cerrar pedido">
                <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                  <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </Dialog.Close>
              <Dialog.Title asChild>
                <span className="visually-hidden">Tu pedido</span>
              </Dialog.Title>
              <CartPanel />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </div>
  );
}

function MenuList({ menu }: { menu: MenuItem[] }) {
  const cart = useCart();
  const categories = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of menu) map.set(item.category, [...(map.get(item.category) ?? []), item]);
    return [...map.entries()];
  }, [menu]);
  const active = useScrollSpy(categories.map(([c]) => slug(c)));

  if (menu.length === 0) {
    return <StateMessage title="El menú está vacío">Estamos actualizando la carta. Vuelve en un momento.</StateMessage>;
  }

  return (
    <>
      <nav className={styles.cats} aria-label="Categorías">
        {categories.map(([cat]) => (
          <a
            key={cat}
            href={`#${slug(cat)}`}
            className={styles.cat}
            aria-current={active === slug(cat) ? 'true' : undefined}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(slug(cat))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            {cat}
          </a>
        ))}
      </nav>

      {categories.map(([cat, items]) => (
        <section key={cat} id={slug(cat)} className={styles.section} aria-labelledby={`${slug(cat)}-t`}>
          <h2 id={`${slug(cat)}-t`} className={styles.sectionTitle}>
            {cat}
          </h2>
          <ul className={styles.items}>
            {items.map((item) => (
              <li key={item.id} className={styles.item} data-soldout={item.soldOut || undefined}>
                <ProductGlyph look={item.look} size={60} className={styles.glyph} />
                <div className={styles.itemText}>
                  <h3 className={styles.itemName}>{item.name}</h3>
                  <p className={styles.itemDesc}>{item.description}</p>
                  <p className={styles.itemPrice}>
                    {item.soldOut ? <span className={styles.stamp}>Agotado hoy</span> : formatPrice(item.price)}
                  </p>
                </div>
                <div className={styles.itemAction}>
                  {!item.soldOut && (
                    <QtyControl
                      name={item.name}
                      qty={cart.qtyOf(item.id)}
                      onAdd={() => cart.add(item.id)}
                      onRemove={() => cart.decrement(item.id)}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function ActiveOrderBanner() {
  const [id] = useState(() => readStored<number | null>(STORAGE.active, null));
  if (id == null) return null;
  return <ActiveOrderLink id={id} />;
}

function ActiveOrderLink({ id }: { id: number }) {
  const { data, error } = useOrder(id);
  const done = data?.status === 'entregado' || (error && 'status' in error && error.status === 404);
  useEffect(() => {
    if (done) writeStored(STORAGE.active, null);
  }, [done]);
  if (!data || done) return null;
  const copy = STATUS_COPY[data.status];
  return (
    <Link to={`/pedido/${id}`} className={styles.active} data-status={data.status}>
      <span className={styles.activePulse} aria-hidden="true" />
      <span className={styles.activeText}>
        <span className={styles.activeId}>Pedido #{id}</span>
        <span>{copy.short}</span>
      </span>
      <span className={styles.activeGo}>Ver →</span>
    </Link>
  );
}

function MenuSkeleton() {
  return (
    <div className={styles.skeleton} aria-busy="true" aria-label="Cargando el menú">
      <div className={styles.skCats}>
        {[72, 96, 88].map((w) => (
          <span key={w} className={styles.sk} style={{ width: w, height: 40, borderRadius: 999 }} />
        ))}
      </div>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className={styles.skRow}>
          <span className={styles.sk} style={{ width: 60, height: 60, borderRadius: '50%' }} />
          <span className={styles.skLines}>
            <span className={styles.sk} style={{ width: `${60 + ((i * 17) % 30)}%`, height: 18 }} />
            <span className={styles.sk} style={{ width: '45%', height: 14 }} />
            <span className={styles.sk} style={{ width: 48, height: 16 }} />
          </span>
          <span className={styles.sk} style={{ width: 48, height: 48, borderRadius: '50%' }} />
        </div>
      ))}
    </div>
  );
}

/** Avisa en cuanto algo que está en el carrito se agota del lado de la barra. */
function useSoldOutWatcher(menu: MenuItem[] | undefined, openCart?: () => void) {
  const cart = useCart();
  const toast = useToast();
  const prev = useRef<Map<number, boolean>>();

  useEffect(() => {
    if (!menu) return;
    const before = prev.current;
    prev.current = new Map(menu.map((m) => [m.id, m.soldOut]));
    if (!before) return;
    const newlyOut = menu.filter((m) => m.soldOut && before.get(m.id) === false && cart.qtyOf(m.id) > 0);
    for (const item of newlyOut) {
      toast.show({
        tone: 'warning',
        message: (
          <>
            Se acaba de agotar <strong>{shortName(item.name, 28)}</strong>. Ya no cuenta en tu total.
          </>
        ),
        action: openCart && { label: 'Ver', onClick: openCart },
        duration: 7000,
      });
    }
  }, [menu, cart, toast, openCart]);
}

function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join('|');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-120px 0px -65% 0px' },
    );
    for (const id of key.split('|')) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [key]);
  return active;
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-');
