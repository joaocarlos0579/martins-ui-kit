import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/styles/kit.css';
import '../src/styles/type.css';
import '../src/react.css';
import '../src/datagrid.css';
import '../src/extras.css';
// Tema Escuro: só vale com <html class="dark">, ligado pelo seletor de tema do topo.
import '../src/themes/escuro/escuro.css';
import './demo.css';
import { App } from './App';
import { ConfirmProvider, ToastProvider } from '../src';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <ConfirmProvider>
        <App />
      </ConfirmProvider>
    </ToastProvider>
  </StrictMode>,
);
