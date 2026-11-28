import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Link, Outlet, Route, Routes } from 'react-router-dom';
import { BarraScreen } from './barra/BarraScreen';
import { CartProvider } from './cliente/cart';
import { MenuScreen } from './cliente/MenuScreen';
import { TrackScreen } from './cliente/TrackScreen';
import { StateMessage } from './components/StateMessage';
import { ToastProvider } from './components/Toast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, retryDelay: 800 },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ToastProvider>
          <Routes>
            <Route element={<ClienteShell />}>
              <Route index element={<MenuScreen />} />
              <Route path="pedido/:id" element={<TrackScreen />} />
            </Route>
            <Route path="barra" element={<BarraScreen />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ToastProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

function ClienteShell() {
  return (
    <CartProvider>
      <Outlet />
    </CartProvider>
  );
}

function NotFound() {
  return (
    <StateMessage title="Esta página no existe" action={<Link to="/">Ir al menú</Link>}>
      Quizá buscabas el menú o la barra.
    </StateMessage>
  );
}
