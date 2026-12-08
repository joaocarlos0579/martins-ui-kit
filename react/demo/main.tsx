import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../kit.css';
import '../../type.css';
import '../src/react.css';
import '../src/datagrid.css';
import './demo.css';
import { App } from './App';
import { ToastProvider } from '../src';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);
