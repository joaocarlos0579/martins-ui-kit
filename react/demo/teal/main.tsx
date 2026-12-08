import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../kit.css';
import '../../../type.css';
import '../../src/react.css';
import '../../src/datagrid.css';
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
