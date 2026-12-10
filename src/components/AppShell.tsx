import {
  createContext, useContext, useEffect, useRef, useState,
  type CSSProperties, type MouseEvent, type ReactNode,
} from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';
import { useControlled } from './controlled';
import { useDialogFocus } from './Overlay';

/** Largura em que o menu lateral sai da tela e vira gaveta. */
const MOBILE = '(max-width: 960px)';

function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

/* ---------------- AppShell ---------------- */

interface ShellCtx { mobile: boolean; closeSidebar: () => void }
const ShellContext = createContext<ShellCtx | null>(null);

/** Dentro do `AppShell`: `{ mobile, closeSidebar }`. Fora dele, `null`. */
export function useAppShell() {
  return useContext(ShellContext);
}

export interface AppShellProps {
  /** Menu lateral, normalmente um `SideNav`. */
  sidebar: ReactNode;
  /** Conteúdo do cabeçalho (trilha, busca, usuário). O botão de menu do celular entra antes dele. */
  header?: ReactNode;
  children: ReactNode;
  /** No celular, o menu aberto como gaveta. Controlado com `onSidebarOpenChange`. */
  sidebarOpen?: boolean;
  defaultSidebarOpen?: boolean;
  onSidebarOpenChange?: (open: boolean) => void;
  /** Largura do menu lateral. Padrão 248px. */
  sidebarWidth?: number | string;
  /** Rótulo do botão que abre o menu no celular. */
  menuLabel?: string;
  className?: string;
}

/**
 * Esqueleto de tela de sistema: menu lateral fixo, cabeçalho e área de conteúdo.
 * Até 960px o menu sai da tela e abre como gaveta pelo botão do cabeçalho
 * (prende o foco, fecha com Esc, com clique fora e ao escolher um item do `SideNav`).
 */
export function AppShell({
  sidebar, header, children, sidebarOpen, defaultSidebarOpen = false, onSidebarOpenChange, sidebarWidth, menuLabel = 'Abrir menu', className,
}: AppShellProps) {
  const mobile = useMedia(MOBILE);
  const [open, setOpen] = useControlled(sidebarOpen, defaultSidebarOpen, onSidebarOpenChange);
  const side = useRef<HTMLElement>(null);
  const drawer = mobile && open;
  useDialogFocus(drawer, side, () => setOpen(false));
  // Ao alargar a janela com a gaveta aberta, ela não deve reaparecer quando a tela estreitar de novo.
  useEffect(() => { if (!mobile && open) setOpen(false); }, [mobile]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ShellContext.Provider value={{ mobile, closeSidebar: () => { if (mobile) setOpen(false); } }}>
      <div
        className={cx('mk-shell', drawer && 'is-open', className)}
        style={sidebarWidth !== undefined ? { '--shell-side-w': typeof sidebarWidth === 'number' ? `${sidebarWidth}px` : sidebarWidth } as CSSProperties : undefined}
      >
        <aside
          ref={side}
          className="mk-shell-side"
          tabIndex={-1}
          role={drawer ? 'dialog' : undefined}
          aria-modal={drawer || undefined}
          aria-label={drawer ? 'Menu' : undefined}
        >
          {sidebar}
        </aside>
        {drawer && <div className="mk-shell-scrim" onMouseDown={() => setOpen(false)} />}
        <div className="mk-shell-main">
          {(header !== undefined || mobile) && (
          <header className="mk-shell-hd">
            <button
              type="button"
              className="btn btn-ghost btn-icon mk-shell-menu"
              aria-label={menuLabel}
              title={menuLabel}
              aria-expanded={drawer}
              onClick={() => setOpen(!open)}
            >
              <Icon name="menu" />
            </button>
            {header}
          </header>
          )}
          <main className="mk-shell-body">{children}</main>
        </div>
      </div>
    </ShellContext.Provider>
  );
}

/* ---------------- SideNav ---------------- */

export interface NavItem {
  key: string;
  label: ReactNode;
  icon?: IconName;
  /** Com `href`, o item é um link; sem ele, um botão. */
  href?: string;
  /** Contador ou etiqueta à direita. */
  badge?: ReactNode;
  disabled?: boolean;
}

export interface NavGroup {
  title?: ReactNode;
  items: NavItem[];
}

export interface SideNavProps {
  /** Grupos de itens. Para um grupo só, sem título, passe `[{ items }]`. */
  groups: NavGroup[];
  /** Chave do item ativo (`aria-current="page"`). */
  value?: string;
  /** Escolha de item. Em links, chame `e.preventDefault()` para navegar pelo seu roteador. */
  onSelect?: (key: string, e: MouseEvent<HTMLElement>) => void;
  /** Marca no topo (logo e nome). */
  brand?: ReactNode;
  /** Rodapé (usuário, sair). */
  footer?: ReactNode;
  /** Nome do `<nav>` para leitor de tela. Padrão "Menu principal". */
  label?: string;
  className?: string;
}

/** Menu lateral escuro com grupos, ícones e contadores. Dentro do `AppShell`, fecha a gaveta do celular ao escolher. */
export function SideNav({ groups, value, onSelect, brand, footer, label = 'Menu principal', className }: SideNavProps) {
  const shell = useAppShell();
  function pick(key: string, e: MouseEvent<HTMLElement>) {
    onSelect?.(key, e);
    shell?.closeSidebar();
  }
  return (
    <div className={cx('mk-nav', className)}>
      {brand && <div className="mk-nav-brand">{brand}</div>}
      <nav className="mk-nav-list" aria-label={label}>
        {groups.map((g, gi) => (
          <div className="mk-nav-group" key={gi}>
            {g.title && <div className="mk-nav-title">{g.title}</div>}
            {g.items.map((it) => {
              const on = it.key === value;
              const inner = (
                <>
                  {it.icon && <Icon name={it.icon} />}
                  <span className="mk-nav-label">{it.label}</span>
                  {it.badge !== undefined && <span className="mk-nav-badge">{it.badge}</span>}
                </>
              );
              return it.href && !it.disabled ? (
                <a key={it.key} href={it.href} className={cx('mk-nav-item', on && 'is-on')} aria-current={on ? 'page' : undefined} onClick={(e) => pick(it.key, e)}>
                  {inner}
                </a>
              ) : (
                <button key={it.key} type="button" className={cx('mk-nav-item', on && 'is-on')} aria-current={on ? 'page' : undefined} disabled={it.disabled} onClick={(e) => pick(it.key, e)}>
                  {inner}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      {footer && <div className="mk-nav-foot">{footer}</div>}
    </div>
  );
}
