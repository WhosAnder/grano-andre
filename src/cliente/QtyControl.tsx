import styles from './QtyControl.module.css';

interface Props {
  name: string;
  qty: number;
  onAdd: () => void;
  onRemove: () => void;
  size?: 'md' | 'sm';
}

/** "+" cuando no hay nada; stepper cuando ya está en el pedido. El "+" no se mueve de lugar. */
export function QtyControl({ name, qty, onAdd, onRemove, size = 'md' }: Props) {
  if (qty === 0) {
    return (
      <button type="button" className={styles.add} data-size={size} onClick={onAdd} aria-label={`Agregar ${name}`}>
        <PlusIcon />
      </button>
    );
  }
  return (
    <div className={styles.stepper} data-size={size} role="group" aria-label={`Cantidad de ${name}`}>
      <button type="button" className={styles.step} onClick={onRemove} aria-label={qty === 1 ? `Quitar ${name}` : `Uno menos de ${name}`}>
        {qty === 1 && size === 'sm' ? <TrashIcon /> : <MinusIcon />}
      </button>
      <span key={qty} className={styles.qty} aria-live="polite">
        {qty}
      </span>
      <button type="button" className={styles.step} onClick={onAdd} aria-label={`Uno más de ${name}`} disabled={qty >= 20}>
        <PlusIcon />
      </button>
    </div>
  );
}

const PlusIcon = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
const MinusIcon = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <path d="M4 10h12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
const TrashIcon = () => (
  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
    <path
      d="M4 6h12M8 6V4h4v2M6 6l.7 10h6.6L14 6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
