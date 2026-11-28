import type { MenuLook } from '../api/types';

interface Props {
  look: MenuLook;
  size?: number;
  className?: string;
}

/**
 * Ilustración del producto vista desde arriba, generada a partir de sus colores.
 * Evita depender de fotos y le da al menú una textura propia.
 */
export function ProductGlyph({ look, size = 56, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className}>
      {look.kind === 'cup' && <Cup look={look} />}
      {look.kind === 'glass' && <Glass look={look} />}
      {look.kind === 'pastry' && <Pastry look={look} />}
    </svg>
  );
}

function Cup({ look }: { look: MenuLook }) {
  return (
    <>
      <circle cx="32" cy="32" r="30" fill="#fbf8f2" stroke="#ddd1bf" strokeWidth="1.5" />
      <rect x="49" y="28" width="12" height="8" rx="4" fill="#fffdf8" stroke="#cbbca6" strokeWidth="1.5" />
      <circle cx="31" cy="32" r="21" fill="#fffdf8" stroke="#cbbca6" strokeWidth="1.5" />
      <circle cx="31" cy="32" r="17" fill={look.base} />
      {look.top && (
        <>
          <ellipse cx="31" cy="34" rx="10" ry="9" fill={look.top} />
          <ellipse cx="31" cy="30.5" rx="5.5" ry="4.5" fill={look.base} />
          <ellipse cx="31" cy="27.5" rx="3" ry="2.2" fill={look.top} />
        </>
      )}
      <ellipse cx="25" cy="25" rx="4" ry="2" fill="#fff" opacity="0.22" transform="rotate(-35 25 25)" />
    </>
  );
}

function Glass({ look }: { look: MenuLook }) {
  return (
    <>
      <circle cx="32" cy="32" r="30" fill="#fbf8f2" stroke="#ddd1bf" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="22" fill="#eef1f0" stroke="#c4ccc9" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="19" fill={look.base} />
      {look.top && <path d="M14 29a18.5 18.5 0 0 1 36 0c-6 3-11 2-18 0s-12-3-18 0Z" fill={look.top} />}
      <rect x="22" y="33" width="9" height="9" rx="2.2" fill="#fff" opacity="0.5" transform="rotate(14 26 37)" />
      <rect x="34" y="36" width="8" height="8" rx="2" fill="#fff" opacity="0.42" transform="rotate(-18 38 40)" />
      <circle cx="40" cy="25" r="3.4" fill="#d2402b" />
      <circle cx="40" cy="25" r="1.6" fill="#7a1e12" />
    </>
  );
}

function Pastry({ look }: { look: MenuLook }) {
  return (
    <>
      <circle cx="32" cy="32" r="30" fill="#fbf8f2" stroke="#ddd1bf" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="23" fill="#fffdf8" stroke="#e3d8c6" strokeWidth="1.5" />
      <path
        d="M14 36c0-9 8-17 18-17s18 8 18 17c0 3-2 5-5 5H19c-3 0-5-2-5-5Z"
        fill={look.base}
        stroke="rgb(0 0 0 / 0.12)"
        strokeWidth="1"
      />
      <path
        d="M22 27c3 2 4 6 3 13M32 23c1 4 1 11 0 17M42 27c-3 2-4 6-3 13"
        fill="none"
        stroke="rgb(0 0 0 / 0.16)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse cx="27" cy="25" rx="5" ry="2" fill="#fff" opacity="0.28" transform="rotate(-20 27 25)" />
    </>
  );
}
