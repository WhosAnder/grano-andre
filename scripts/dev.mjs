// npm run dev: siembra el mock, busca un puerto libre para json-server y levanta
// el mock y Vite juntos. Vite lee el puerto elegido para su proxy de /api.
import { createServer } from 'node:net';
import concurrently from 'concurrently';
import './seed.mjs';

const START = Number(process.env.GRANO_API_PORT) || 4310;

/** Libre en IPv4 y en IPv6: json-server escucha en "localhost", que puede resolver a cualquiera. */
function isFree(port, host) {
  return new Promise((resolve) => {
    const server = createServer()
      .once('error', (err) => resolve(err.code !== 'EADDRINUSE'))
      .once('listening', () => server.close(() => resolve(true)))
      .listen(port, host);
  });
}

async function findPort(start) {
  for (let port = start; port < start + 50; port++) {
    if ((await isFree(port, '127.0.0.1')) && (await isFree(port, '::1'))) return port;
  }
  throw new Error(`No encontré un puerto libre entre ${start} y ${start + 49}`);
}

const port = await findPort(START);
if (port !== START) console.log(`ℹ El puerto ${START} está ocupado; el mock usará el ${port}.`);

const { result } = concurrently(
  [
    { name: 'api', prefixColor: 'yellow', command: `json-server --watch mock/db.json --port ${port} --delay 600` },
    { name: 'web', prefixColor: 'cyan', command: 'vite', env: { GRANO_API_PORT: String(port) } },
  ],
  { killOthers: ['failure', 'success'] },
);

result.catch(() => process.exit(1));
