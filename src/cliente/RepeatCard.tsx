import { useEffect, useRef, useState } from 'react';
import type { MenuItem } from '../api/types';
import { Button } from '../components/Button';
import { ProductGlyph } from '../components/ProductGlyph';
import { useToast } from '../components/Toast';
import { formatPrice, shortName } from '../lib/format';
import { readStored } from '../lib/hooks';
import { STORAGE, lineNotes, splitAvailability, useCart, type CartLine } from './cart';
import { usePlaceOrder } from './usePlaceOrder';
import styles from './RepeatCard.module.css';

const GRACE_MS = 4000;

interface Props {
  menu: MenuItem[];
  onOpenCart: () => void;
}

/**
 * "Lo de siempre": la acción más frecuente en un solo toque.
 * No hay confirmación; hay 4 segundos para deshacer antes de que el pedido salga.
 */
export function RepeatCard({ menu, onOpenCart }: Props) {
  const [last] = useState(() => readStored<CartLine[] | null>(STORAGE.last, null));
  const [name] = useState(() => readStored(STORAGE.name, ''));
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number>();
  const toastId = useRef<number>();
  const cart = useCart();
  const toast = useToast();
  const { place, isPending } = usePlaceOrder();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!last?.length || !name) return null;

  const { available, soldOut, total } = splitAvailability(last, menu);
  if (available.length === 0 && soldOut.length === 0) return null;

  function cancel() {
    window.clearTimeout(timer.current);
    if (toastId.current) toast.dismiss(toastId.current);
    setPending(false);
  }

  function start() {
    setFailed(false);
    setPending(true);
    toastId.current = toast.show({
      message: 'Mandando lo de siempre…',
      action: { label: 'Deshacer', onClick: cancel },
      duration: GRACE_MS,
    });
    timer.current = window.setTimeout(async () => {
      const result = await place(last!, name, { fromCart: false });
      if (!result.ok) {
        setPending(false);
        setFailed(true);
      }
    }, GRACE_MS);
  }

  function buildSimilar() {
    cart.load(available.map((a) => a.line));
    onOpenCart();
  }

  const partial = soldOut.length > 0;

  return (
    <section className={styles.card} aria-labelledby="repeat-title" data-pending={pending || undefined}>
      <div className={styles.top}>
        <div className={styles.glyphs} aria-hidden="true">
          {last.slice(0, 3).map((l) => {
            const item = menu.find((m) => m.id === l.menuId);
            return item ? <ProductGlyph key={l.menuId} look={item.look} size={44} className={styles.glyph} /> : null;
          })}
        </div>
        <div className={styles.text}>
          <h2 id="repeat-title" className={styles.eyebrow}>
            Lo de siempre
          </h2>
          <ul className={styles.items}>
            {last.map((l) => {
              const item = menu.find((m) => m.id === l.menuId);
              if (!item) return null;
              const notes = lineNotes(l);
              return (
                <li key={l.menuId} data-soldout={item.soldOut || undefined}>
                  <span className={styles.qty}>{l.qty}×</span> {shortName(item.name, 26)}
                  {notes && <span className={styles.notes}> · {notes}</span>}
                  {item.soldOut && <span className={styles.out}> (agotado hoy)</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {failed && (
        <p className={styles.error} role="alert">
          No salió el pedido. Revisa tu conexión e intenta de nuevo.
        </p>
      )}

      {partial ? (
        available.length > 0 && (
          <Button variant="primary" size="lg" block onClick={buildSimilar}>
            Pedir sin lo agotado · {formatPrice(total)}
          </Button>
        )
      ) : pending ? (
        <Button variant="quiet" size="lg" block onClick={cancel} disabled={isPending} className={styles.undo}>
          <span className={styles.progress} style={{ animationDuration: `${GRACE_MS}ms` }} aria-hidden="true" />
          {isPending ? 'Mandando…' : 'Deshacer'}
        </Button>
      ) : (
        <Button variant="primary" size="lg" block onClick={start}>
          Pedir otra vez · {formatPrice(total)}
        </Button>
      )}
    </section>
  );
}
