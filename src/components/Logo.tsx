import styles from './Logo.module.css';

interface Props {
  tag?: string;
  tone?: 'ink' | 'cream';
}

export function Logo({ tag, tone = 'ink' }: Props) {
  return (
    <span className={styles.logo} data-tone={tone}>
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" className={styles.mark}>
        <rect width="32" height="32" rx="9" fill="var(--cereza)" />
        <g transform="rotate(-28 16 16)">
          <ellipse cx="16" cy="16" rx="8" ry="11" fill="#f6f1e7" />
          <path
            d="M16 5.5c-3 3.5 3 7 0 10.5s3 7 0 10.5"
            fill="none"
            stroke="var(--cereza)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </svg>
      <span className={styles.word}>grano</span>
      {tag && <span className={styles.tag}>{tag}</span>}
    </span>
  );
}
