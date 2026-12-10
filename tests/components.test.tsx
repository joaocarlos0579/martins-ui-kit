import { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  AppShell, Button, Checkbox, ConfirmProvider, Container, Grid, Menu, Modal, SideNav, Stack, Tabs, ToastProvider,
  useConfirm, useToast,
} from '../src';

describe('Button', () => {
  it('aplica variante e tamanho e dispara o clique', async () => {
    const onClick = vi.fn();
    render(<Button variant="accent" size="lg" onClick={onClick}>Salvar</Button>);
    const b = screen.getByRole('button', { name: 'Salvar' });
    expect(b).toHaveClass('btn', 'btn-accent', 'btn-lg');
    expect(b).toHaveAttribute('type', 'button');
    await userEvent.click(b);
    expect(onClick).toHaveBeenCalledOnce();
  });
  it('loading desabilita e marca aria-busy', () => {
    render(<Button loading>Enviar</Button>);
    const b = screen.getByRole('button');
    expect(b).toBeDisabled();
    expect(b).toHaveAttribute('aria-busy', 'true');
  });
});

describe('Checkbox', () => {
  it('marca e desmarca pelo rótulo', async () => {
    render(<Checkbox label="Aceito os termos" />);
    const c = screen.getByLabelText('Aceito os termos');
    expect(c).not.toBeChecked();
    await userEvent.click(screen.getByText('Aceito os termos'));
    expect(c).toBeChecked();
  });
});

describe('Tabs', () => {
  it('troca de aba pelas setas', async () => {
    function T() {
      const [v, setV] = useState('a');
      return <Tabs label="Seções" value={v} onChange={setV} items={[{ value: 'a', label: 'Um' }, { value: 'b', label: 'Dois' }]} />;
    }
    render(<T />);
    await userEvent.click(screen.getByRole('tab', { name: 'Um' }));
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Dois' })).toHaveAttribute('aria-selected', 'true');
  });
});

describe('Modal', () => {
  it('foca dentro, fecha com Esc e devolve o foco', async () => {
    function M() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Abrir</Button>
          <Modal open={open} onClose={() => setOpen(false)} title="Título" actions={<Button>Ok</Button>} />
        </>
      );
    }
    render(<M />);
    const abrir = screen.getByRole('button', { name: 'Abrir' });
    await userEvent.click(abrir);
    expect(screen.getByRole('dialog', { name: 'Título' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ok' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(abrir).toHaveFocus();
  });
});

describe('Menu', () => {
  it('anda com as setas, pula o desabilitado e escolhe com Enter', async () => {
    const onSelect = vi.fn();
    function M() {
      const btn = useRef<HTMLButtonElement>(null);
      const [open, setOpen] = useState(false);
      return (
        <>
          <button ref={btn} onClick={() => setOpen(true)}>Ações</button>
          <Menu
            anchor={btn.current}
            open={open}
            onClose={() => setOpen(false)}
            onSelect={onSelect}
            items={[
              { key: 'editar', label: 'Editar' },
              { key: 'off', label: 'Desligado', disabled: true },
              { key: 'excluir', label: 'Excluir', destructive: true },
            ]}
          />
        </>
      );
    }
    render(<M />);
    await userEvent.click(screen.getByRole('button', { name: 'Ações' }));
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Editar' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Excluir' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith('excluir');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

describe('useConfirm', () => {
  function Pergunta({ onResult }: { onResult: (ok: boolean) => void }) {
    const confirm = useConfirm();
    return <Button onClick={async () => onResult(await confirm({ title: 'Excluir?', tone: 'danger', confirmLabel: 'Excluir' }))}>Apagar</Button>;
  }
  it('resolve true ao confirmar; o foco começa em Cancelar', async () => {
    const onResult = vi.fn();
    render(<ConfirmProvider><Pergunta onResult={onResult} /></ConfirmProvider>);
    await userEvent.click(screen.getByRole('button', { name: 'Apagar' }));
    expect(screen.getByRole('alertdialog', { name: 'Excluir?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(onResult).toHaveBeenCalledWith(true));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
  it('resolve false com Esc', async () => {
    const onResult = vi.fn();
    render(<ConfirmProvider><Pergunta onResult={onResult} /></ConfirmProvider>);
    await userEvent.click(screen.getByRole('button', { name: 'Apagar' }));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(onResult).toHaveBeenCalledWith(false));
  });
  it('sem provider avisa o erro', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Pergunta onResult={() => {}} />)).toThrow(/ConfirmProvider/);
    spy.mockRestore();
  });
});

describe('useToast', () => {
  it('mostra o aviso', async () => {
    function T() {
      const toast = useToast();
      return <Button onClick={() => toast({ children: 'Salvo' })}>Salvar</Button>;
    }
    render(<ToastProvider><T /></ToastProvider>);
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Salvo');
  });
});

describe('Layout', () => {
  it('Stack aplica tag, direção, alinhamento e espaço', () => {
    render(<Stack data-testid="s" as="ul" direction="row" gap={8} justify="between" wrap />);
    const s = screen.getByTestId('s');
    expect(s.tagName).toBe('UL');
    expect(s).toHaveClass('mk-stack', 'is-row', 'is-justify-between', 'is-wrap');
    expect(s.style.getPropertyValue('--stack-gap')).toBe('8px');
  });
  it('Grid fixa ou automática', () => {
    render(<><Grid data-testid="f" columns={3} /><Grid data-testid="a" minItemWidth="12rem" columns={3} /></>);
    expect(screen.getByTestId('f').style.getPropertyValue('--grid-cols')).toBe('3');
    const a = screen.getByTestId('a');
    expect(a).toHaveClass('is-auto');
    expect(a.style.getPropertyValue('--grid-min')).toBe('12rem');
    expect(a.style.getPropertyValue('--grid-cols')).toBe('');
  });
  it('Container usa lg por padrão', () => {
    render(<Container data-testid="c" />);
    expect(screen.getByTestId('c')).toHaveClass('mk-container', 'is-lg');
  });
});

describe('AppShell e SideNav', () => {
  const groups = [{ items: [{ key: 'a', label: 'Início' }, { key: 'b', label: 'Relatórios', href: '#/r', badge: 3 }] }];

  it('marca o item ativo e avisa a escolha', async () => {
    const onSelect = vi.fn();
    render(<AppShell sidebar={<SideNav groups={groups} value="a" onSelect={onSelect} />}>Conteúdo</AppShell>);
    expect(screen.getByRole('button', { name: 'Início' })).toHaveAttribute('aria-current', 'page');
    const link = screen.getByRole('link', { name: /Relatórios/ });
    expect(link).toHaveAttribute('href', '#/r');
    await userEvent.click(link);
    expect(onSelect).toHaveBeenCalledWith('b', expect.anything());
    expect(screen.getByRole('main')).toHaveTextContent('Conteúdo');
  });

  it('sem header, no desktop não desenha a barra vazia', () => {
    render(<AppShell sidebar={<SideNav groups={groups} />}>x</AppShell>);
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
  });

  it('no celular abre como gaveta e fecha ao escolher', async () => {
    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({ ...mm(q), matches: true })) as typeof window.matchMedia;
    try {
      render(<AppShell sidebar={<SideNav groups={groups} />}>x</AppShell>);
      const menu = screen.getByRole('button', { name: 'Abrir menu' });
      expect(menu).toHaveAttribute('aria-expanded', 'false');
      await userEvent.click(menu);
      expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Início' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(menu).toHaveAttribute('aria-expanded', 'false');
    } finally {
      window.matchMedia = mm;
    }
  });
});
