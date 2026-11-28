import { useMemo } from 'react';
import { useSetSoldOut } from '../api/hooks';
import type { MenuItem } from '../api/types';
import { ProductGlyph } from '../components/ProductGlyph';
import { useToast } from '../components/Toast';
import { shortName } from '../lib/format';
import styles from './Availability.module.css';

/** Disponibilidad del menú. Un toque marca agotado; el toast permite deshacer. */
export function Availability({ menu }: { menu: MenuItem[] }) {
  const setSoldOut = useSetSoldOut();
  const toast = useToast();

  const groups = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const m of menu) map.set(m.category, [...(map.get(m.category) ?? []), m]);
    return [...map.entries()];
  }, [menu]);

  function toggle(item: MenuItem) {
    const soldOut = !item.soldOut;
    setSoldOut.mutate(
      { id: item.id, soldOut },
      {
        onError: () =>
          toast.show({ tone: 'warning', message: `No se guardó el cambio de ${shortName(item.name)}. Intenta otra vez.` }),
      },
    );
    toast.show({
      message: (
        <>
          <strong>{shortName(item.name, 26)}</strong> {soldOut ? 'agotado. Ya no aparece para pedir.' : 'disponible otra vez.'}
        </>
      ),
      action: { label: 'Deshacer', onClick: () => setSoldOut.mutate({ id: item.id, soldOut: !soldOut }) },
    });
  }

  return (
    <div className={styles.wrap}>
      {groups.map(([cat, items]) => (
        <section key={cat} className={styles.group} aria-labelledby={`av-${cat}`}>
          <h3 id={`av-${cat}`} className={styles.cat}>
            {cat}
          </h3>
          <ul className={styles.list}>
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!item.soldOut}
                  className={styles.row}
                  onClick={() => toggle(item)}
                >
                  <ProductGlyph look={item.look} size={36} className={styles.glyph} />
                  <span className={styles.name}>{item.name}</span>
                  <span className={styles.state}>{item.soldOut ? 'Agotado' : 'Hay'}</span>
                  <span className={styles.switch} aria-hidden="true">
                    <span className={styles.knob} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
