export type Situacao = 'Em estoque' | 'Acabando' | 'Em falta' | 'Inativo';

export interface Produto {
  codigo: string;
  categoria: string;
  nome: string;
  quantidade: number;
  /** AAAA-MM-DD */
  validade: string;
  situacao: Situacao | string;
  /** Situação antes de inativar, para voltar ao reativar. */
  situacaoAnterior?: string;
  marca: string;
  loja: string;
  codigoBarras: string;
  preco: number;
  /** Motivo de "Remover" estar bloqueado nesta linha. */
  bloqueioRemover?: string;
}
