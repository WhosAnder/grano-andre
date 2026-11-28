import { AnimatePresence, motion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { useMenu } from '../api/hooks';
import type { MenuItem } from '../api/types';
import { Button } from '../components/Button';
import { ProductGlyph } from '../components/ProductGlyph';
import { useToast } from '../components/Toast';
import { formatPrice, plural, shortName } from '../lib/format';
import { STORAGE, splitAvailability, suggestReplacement, useCart, type CartLine } from './cart';
import { useStoredState } from '../lib/hooks';
import { QtyControl } from './QtyControl';
import { usePlaceOrder } from './usePlaceOrder';
import styles from './CartPanel.module.css';

interface Props {
  /** En el sheet de celular el título lo pone el Dialog. */
  titleId?: string;
}

export function CartPanel({ titleId }: Props) {
  const cart = useCart();
  const { data: menu } = useMenu();
  const toast = useToast();
  const { place, isPending } = usePlaceOrder();
  const [name, setName] = useStoredState(STORAGE.name, '');
  const [nameError, setNameError] = useState(false);
  const [sendError, setSendError] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const nameId = useId();

  const byId = new Map(menu?.map((m) => [m.id, m]));
  const { soldOut, total, count } = splitAvailability(cart.lines, menu);
  const inCart = cart.lines.map((l) => l.menuId);

  async function submit() {
    setSendError(false);
    if (!name.trim()) {
      setNameError(true);
      nameRef.current?.focus();
      return;
    }
    const result = await place(cart.lines, name);
    if (result.ok) return;
    if (result.reason === 'sold-out') {
      toast.show({
        tone: 'warning',
        message: (
          <>
            Mientras pedías se agotó <strong>{result.items.map((i) => shortName(i.name)).join(', ')}</strong>. Revisa tu
            pedido.
          </>
        ),
      });
    } else {
      setSendError(true);
    }
  }

  if (cart.lines.length === 0) {
    return (
      <div className={styles.panel}>
        <h2 id={titleId} className={styles.title}>
          Tu pedido
        </h2>
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Aún no hay nada aquí.</p>
          <p>
            Toca <span className={styles.plusHint}>+</span> en lo que se te antoje y aparecerá en tu pedido.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      className={styles.panel}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      noValidate
    >
      <header className={styles.head}>
        <h2 id={titleId} className={styles.title}>
          Tu pedido
        </h2>
        <span className={styles.count}>{plural(count, 'producto', 'productos')}</span>
      </header>

      <ul className={styles.lines}>
        <AnimatePresence initial={false}>
          {cart.lines.map((line) => {
            const item = byId.get(line.menuId);
            if (!item) return null;
            return (
              <motion.li
                key={line.menuId}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                className={styles.lineWrap}
              >
                {item.soldOut ? (
                  <SoldOutLine
                    item={item}
                    line={line}
                    replacement={suggestReplacement(item, menu, inCart)}
                    onRemove={() => cart.remove(item.id)}
                    onReplace={(to) => cart.replace(item.id, to.id)}
                  />
                ) : (
                  <Line item={item} line={line} />
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <div className={styles.field}>
        <label htmlFor={nameId} className={styles.label}>
          ¿A nombre de quién?
        </label>
        <input
          ref={nameRef}
          id={nameId}
          className={styles.input}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (e.target.value.trim()) setNameError(false);
          }}
          placeholder="Así te llamamos en barra"
          autoComplete="given-name"
          enterKeyHint="send"
          maxLength={40}
          aria-invalid={nameError || undefined}
          aria-describedby={nameError ? `${nameId}-err` : undefined}
        />
        {nameError && (
          <p id={`${nameId}-err`} className={styles.fieldError}>
            Necesitamos un nombre para llamarte cuando esté listo.
          </p>
        )}
      </div>

      <footer className={styles.foot}>
        {sendError && (
          <p className={styles.sendError} role="alert">
            No pudimos mandar tu pedido. Sigue aquí, intenta otra vez.
          </p>
        )}
        <Button type="submit" size="lg" block loading={isPending} disabled={count === 0}>
          {isPending ? 'Mandando…' : count === 0 ? 'Nada disponible' : <>Pedir · {formatPrice(total)}</>}
        </Button>
        <p className={styles.fine}>
          {soldOut.length > 0
            ? `${plural(soldOut.length, 'producto agotado no se incluye', 'productos agotados no se incluyen')}.`
            : 'Pagas al recoger en barra.'}
        </p>
      </footer>
    </form>
  );
}

function Line({ item, line }: { item: MenuItem; line: CartLine }) {
  const cart = useCart();
  const [noteOpen, setNoteOpen] = useState(line.note.length > 0);
  const noteId = useId();

  return (
    <div className={styles.line}>
      <ProductGlyph look={item.look} size={44} className={styles.glyph} />
      <div className={styles.lineMain}>
        <div className={styles.lineTop}>
          <div>
            <p className={styles.lineName}>{item.name}</p>
            <p className={styles.linePrice}>{formatPrice(item.price * line.qty)}</p>
          </div>
          <QtyControl
            size="sm"
            name={item.name}
            qty={line.qty}
            onAdd={() => cart.add(item.id)}
            onRemove={() => cart.decrement(item.id)}
          />
        </div>

        {item.options.length > 0 && (
          <div className={styles.chips} role="group" aria-label={`Notas para ${item.name}`}>
            {item.options.map((opt) => {
              const on = line.options.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  className={styles.chip}
                  aria-pressed={on}
                  onClick={() => cart.toggleOption(item.id, opt)}
                >
                  {on && <Check />}
                  {opt}
                </button>
              );
            })}
            {!noteOpen && (
              <button type="button" className={styles.chip} data-kind="add" onClick={() => setNoteOpen(true)}>
                + Nota
              </button>
            )}
          </div>
        )}

        {(noteOpen || item.options.length === 0) && (
          <>
            <label htmlFor={noteId} className="visually-hidden">
              Nota para {item.name}
            </label>
            <input
              id={noteId}
              className={styles.note}
              value={line.note}
              onChange={(e) => cart.setNote(item.id, e.target.value)}
              placeholder="Ej. uno sin azúcar"
              maxLength={80}
              autoFocus={noteOpen && line.note.length === 0 && item.options.length > 0}
            />
          </>
        )}
      </div>
    </div>
  );
}

function SoldOutLine({
  item,
  line,
  replacement,
  onRemove,
  onReplace,
}: {
  item: MenuItem;
  line: CartLine;
  replacement?: MenuItem;
  onRemove: () => void;
  onReplace: (to: MenuItem) => void;
}) {
  return (
    <div className={styles.line} data-soldout>
      <ProductGlyph look={item.look} size={44} className={styles.glyph} />
      <div className={styles.lineMain}>
        <div className={styles.lineTop}>
          <p className={styles.lineName}>
            <span className={styles.stamp}>Se agotó</span>
            <s>
              {line.qty}× {item.name}
            </s>
          </p>
        </div>
        <p className={styles.soldOutCopy}>Se acabó mientras armabas tu pedido. No te lo vamos a cobrar.</p>
        <div className={styles.soldOutActions}>
          {replacement && (
            <Button type="button" variant="ink" onClick={() => onReplace(replacement)}>
              Cambiar por {shortName(replacement.name, 18)}
            </Button>
          )}
          <Button type="button" variant="quiet" onClick={onRemove}>
            Quitar
          </Button>
        </div>
      </div>
    </div>
  );
}

const Check = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
