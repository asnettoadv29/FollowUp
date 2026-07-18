export interface OrcamentoGeral {
  user_id: string;
  nome_obra: string;
  endereco: string | null;
  valor_total: number;
  updated_at: string;
}

export interface Etapa {
  id: string;
  user_id: string;
  nome: string;
  ordem: number;
  orcamento_previsto: number;
  cor: string;
  concluida: boolean;
  created_at: string;
}

export interface Compra {
  id: string;
  user_id: string;
  etapa_id: string | null;
  descricao: string;
  fornecedor: string | null;
  categoria: string | null;
  quantidade: number | null;
  unidade: string | null;
  valor: number;
  forma_pagamento: string | null;
  data_compra: string;
  observacoes: string | null;
  nota_fiscal_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface FotoObra {
  id: string;
  user_id: string;
  etapa_id: string | null;
  descricao: string | null;
  data_foto: string;
  foto_path: string;
  created_at: string;
}

export const FORMAS_PAGAMENTO = [
  'Dinheiro',
  'PIX',
  'Cartão de débito',
  'Cartão de crédito',
  'Boleto',
  'Transferência',
] as const;

export const CATEGORIAS_MATERIAL = [
  'Cimento e argamassa',
  'Areia, brita e agregados',
  'Aço e ferragens',
  'Tijolo e bloco',
  'Madeira',
  'Elétrico',
  'Hidráulico',
  'Tinta e pintura',
  'Revestimento (piso/azulejo)',
  'Esquadrias',
  'Louças e metais',
  'Mão de obra',
  'Empreiteiro',
  'Ferramentas e equipamentos',
  'Frete',
  'Outros',
] as const;
