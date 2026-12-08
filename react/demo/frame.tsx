import { useState, type ReactNode } from 'react';
import { Button } from '../src';

/* ---------- moldura de exemplo: demo + código ---------- */

export function Example({ children, code, plain }: { children: ReactNode; code: string; plain?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ marginBottom: 8 }}>
      {plain ? children : <div className="demo">{children}</div>}
      <div className="code-tg">
        <Button variant="ghost" size="sm" icon={show ? 'chevd' : 'chevr'} aria-expanded={show} onClick={() => setShow((s) => !s)}>
          {show ? 'Ocultar código' : 'Ver código'}
        </Button>
      </div>
      {show && <pre className="code">{code.trim()}</pre>}
    </div>
  );
}

export function Sub({ children }: { children: ReactNode }) {
  return <h4 className="sub">{children}</h4>;
}
