// Genera mock/db.json a partir de mock/seed.json.
// Los pedidos del seed usan "minutesAgo" para que los tiempos de espera
// tengan sentido cada vez que alguien levanta el proyecto.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../mock/', import.meta.url);
const seed = JSON.parse(readFileSync(fileURLToPath(new URL('seed.json', root)), 'utf8'));
const now = Date.now();
const ago = (min) => new Date(now - min * 60_000).toISOString();

const orders = seed.orders.map(({ minutesAgo, readyMinutesAgo, ...order }) => ({
  ...order,
  createdAt: ago(minutesAgo),
  ...(readyMinutesAgo != null ? { readyAt: ago(readyMinutesAgo) } : {}),
}));

writeFileSync(fileURLToPath(new URL('db.json', root)), JSON.stringify({ menu: seed.menu, orders }, null, 2));
console.log(`✓ mock/db.json listo: ${seed.menu.length} productos, ${orders.length} pedidos`);
