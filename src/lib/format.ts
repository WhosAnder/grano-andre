const mxn = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
});

export const formatPrice = (n: number) => mxn.format(n);

export function minutesSince(iso: string, now: number) {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));
}

export function formatWait(minutes: number) {
  if (minutes < 1) return 'Ahora';
  return `${minutes} min`;
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

const clock = new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' });
export const formatClock = (d: Date | number) => clock.format(d);

/** "Cold brew de origen Chiapas con espuma…" → nombre corto para toasts y resúmenes. */
export function shortName(name: string, max = 22) {
  return name.length > max ? `${name.slice(0, max).trimEnd()}…` : name;
}
