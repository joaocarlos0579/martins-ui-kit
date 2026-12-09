import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/styles/kit.css';
import '../../src/styles/type.css';
import '../../src/react.css';
import '../../src/datagrid.css';
import '../../src/extras.css';
import '../../src/themes/teal/teal.css';
import './teal-page.css';
import { ToastProvider } from '../../src';
import { TealPage } from './TealPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <TealPage />
    </ToastProvider>
  </StrictMode>,
);
