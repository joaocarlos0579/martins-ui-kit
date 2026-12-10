import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useRef, useState, } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';
import { useControlled } from './controlled';
import { useDialogFocus } from './Overlay';
/** Largura em que o menu lateral sai da tela e vira gaveta. */
const MOBILE = '(max-width: 960px)';
function useMedia(query) {
    const [match, setMatch] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches);
    useEffect(() => {
        const mq = window.matchMedia?.(query);
        if (!mq)
            return;
        const on = () => setMatch(mq.matches);
        on();
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, [query]);
    return match;
}
const ShellContext = createContext(null);
/** Dentro do `AppShell`: `{ mobile, closeSidebar }`. Fora dele, `null`. */
export function useAppShell() {
    return useContext(ShellContext);
}
/**
 * Esqueleto de tela de sistema: menu lateral fixo, cabeçalho e área de conteúdo.
 * Até 960px o menu sai da tela e abre como gaveta pelo botão do cabeçalho
 * (prende o foco, fecha com Esc, com clique fora e ao escolher um item do `SideNav`).
 */
export function AppShell({ sidebar, header, children, sidebarOpen, defaultSidebarOpen = false, onSidebarOpenChange, sidebarWidth, menuLabel = 'Abrir menu', className, }) {
    const mobile = useMedia(MOBILE);
    const [open, setOpen] = useControlled(sidebarOpen, defaultSidebarOpen, onSidebarOpenChange);
    const side = useRef(null);
    const drawer = mobile && open;
    useDialogFocus(drawer, side, () => setOpen(false));
    // Ao alargar a janela com a gaveta aberta, ela não deve reaparecer quando a tela estreitar de novo.
    useEffect(() => { if (!mobile && open)
        setOpen(false); }, [mobile]); // eslint-disable-line react-hooks/exhaustive-deps
    return (_jsx(ShellContext.Provider, { value: { mobile, closeSidebar: () => { if (mobile)
                setOpen(false); } }, children: _jsxs("div", { className: cx('mk-shell', drawer && 'is-open', className), style: sidebarWidth !== undefined ? { '--shell-side-w': typeof sidebarWidth === 'number' ? `${sidebarWidth}px` : sidebarWidth } : undefined, children: [_jsx("aside", { ref: side, className: "mk-shell-side", tabIndex: -1, role: drawer ? 'dialog' : undefined, "aria-modal": drawer || undefined, "aria-label": drawer ? 'Menu' : undefined, children: sidebar }), drawer && _jsx("div", { className: "mk-shell-scrim", onMouseDown: () => setOpen(false) }), _jsxs("div", { className: "mk-shell-main", children: [(header !== undefined || mobile) && (_jsxs("header", { className: "mk-shell-hd", children: [_jsx("button", { type: "button", className: "btn btn-ghost btn-icon mk-shell-menu", "aria-label": menuLabel, title: menuLabel, "aria-expanded": drawer, onClick: () => setOpen(!open), children: _jsx(Icon, { name: "menu" }) }), header] })), _jsx("main", { className: "mk-shell-body", children: children })] })] }) }));
}
/** Menu lateral escuro com grupos, ícones e contadores. Dentro do `AppShell`, fecha a gaveta do celular ao escolher. */
export function SideNav({ groups, value, onSelect, brand, footer, label = 'Menu principal', className }) {
    const shell = useAppShell();
    function pick(key, e) {
        onSelect?.(key, e);
        shell?.closeSidebar();
    }
    return (_jsxs("div", { className: cx('mk-nav', className), children: [brand && _jsx("div", { className: "mk-nav-brand", children: brand }), _jsx("nav", { className: "mk-nav-list", "aria-label": label, children: groups.map((g, gi) => (_jsxs("div", { className: "mk-nav-group", children: [g.title && _jsx("div", { className: "mk-nav-title", children: g.title }), g.items.map((it) => {
                            const on = it.key === value;
                            const inner = (_jsxs(_Fragment, { children: [it.icon && _jsx(Icon, { name: it.icon }), _jsx("span", { className: "mk-nav-label", children: it.label }), it.badge !== undefined && _jsx("span", { className: "mk-nav-badge", children: it.badge })] }));
                            return it.href && !it.disabled ? (_jsx("a", { href: it.href, className: cx('mk-nav-item', on && 'is-on'), "aria-current": on ? 'page' : undefined, onClick: (e) => pick(it.key, e), children: inner }, it.key)) : (_jsx("button", { type: "button", className: cx('mk-nav-item', on && 'is-on'), "aria-current": on ? 'page' : undefined, disabled: it.disabled, onClick: (e) => pick(it.key, e), children: inner }, it.key));
                        })] }, gi))) }), footer && _jsx("div", { className: "mk-nav-foot", children: footer })] }));
}
