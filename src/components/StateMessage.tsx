import type { ReactNode } from 'react';
import styles from './StateMessage.module.css';

interface Props {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  art?: 'spill' | 'empty-cup' | 'calm';
  tone?: 'light' | 'dark';
}

/** Vacío y error comparten forma: dibujo, título corto, una frase y una salida. */
export function StateMessage({ title, children, action, art = 'empty-cup', tone = 'light' }: Props) {
  return (
    <div className={styles.wrap} data-tone={tone} role={art === 'spill' ? 'alert' : undefined}>
      <Art kind={art} />
      <h2 className={styles.title}>{title}</h2>
      {children && <p className={styles.body}>{children}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}

function Art({ kind }: { kind: Props['art'] }) {
  if (kind === 'spill') {
    return (
      <svg className={styles.art} viewBox="0 0 120 80" aria-hidden="true">
        <path d="M18 62c10-6 30-4 44-2s34 6 44 0c4 6-6 12-24 12H30c-12 0-16-4-12-10Z" fill="#5b3a26" opacity="0.85" />
        <g transform="rotate(-72 46 40)">
          <path d="M28 22h36l-4 34a6 6 0 0 1-6 5H38a6 6 0 0 1-6-5Z" fill="#fffdf8" stroke="currentColor" strokeWidth="3" />
          <path d="M64 30h4a8 8 0 0 1 0 16h-6" fill="none" stroke="currentColor" strokeWidth="3" />
        </g>
        <circle cx="96" cy="52" r="3" fill="#5b3a26" />
        <circle cx="104" cy="58" r="2" fill="#5b3a26" />
      </svg>
    );
  }
  if (kind === 'calm') {
    return (
      <svg className={styles.art} viewBox="0 0 120 80" aria-hidden="true">
        <path d="M40 30h40l-4 36a6 6 0 0 1-6 5H50a6 6 0 0 1-6-5Z" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M80 38h4a8 8 0 0 1 0 16h-6" fill="none" stroke="currentColor" strokeWidth="3" />
        <path
          d="M52 22c-4-5 4-8 0-14M62 22c-4-5 4-8 0-14M72 22c-4-5 4-8 0-14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.5"
        />
      </svg>
    );
  }
  return (
    <svg className={styles.art} viewBox="0 0 120 80" aria-hidden="true">
      <ellipse cx="60" cy="70" rx="34" ry="5" fill="currentColor" opacity="0.12" />
      <path d="M40 26h40l-4 38a6 6 0 0 1-6 5H50a6 6 0 0 1-6-5Z" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M80 34h4a8 8 0 0 1 0 16h-6" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M44 34h32" stroke="currentColor" strokeWidth="2" strokeDasharray="3 5" opacity="0.5" />
    </svg>
  );
}
