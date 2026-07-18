import { useState, type FormEvent } from 'react';
import { Modal } from './ui/Modal';
import { FieldWrapper, Input, Select, Textarea } from './ui/Input';
import { Button } from './ui/Button';
import { PhotoCapture } from './PhotoCapture';
import { StorageImage } from './StorageImage';
import type { Compra, Etapa } from '../lib/types';
import { CATEGORIAS_MATERIAL, FORMAS_PAGAMENTO } from '../lib/types';
import { todayISO } from '../lib/format';
import { NOTAS_BUCKET, deleteFile, uploadFile } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface CompraFormProps {
  open: boolean;
  onClose: () => void;
  etapas: Etapa[];
  initial?: Compra | null;
  onSave: (data: Omit<Compra, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export function CompraForm({ open, onClose, etapas, initial, onSave, onDelete }: CompraFormProps) {
  const { user } = useAuth();
  const [descricao, setDescricao] = useState(initial?.descricao ?? '');
  const [etapaId, setEtapaId] = useState(initial?.etapa_id ?? etapas[0]?.id ?? '');
  const [fornecedor, setFornecedor] = useState(initial?.fornecedor ?? '');
  const [categoria, setCategoria] = useState(initial?.categoria ?? CATEGORIAS_MATERIAL[0]);
  const [quantidade, setQuantidade] = useState(initial?.quantidade?.toString() ?? '');
  const [unidade, setUnidade] = useState(initial?.unidade ?? '');
  const [valor, setValor] = useState(initial?.valor?.toString() ?? '');
  const [formaPagamento, setFormaPagamento] = useState(initial?.forma_pagamento ?? FORMAS_PAGAMENTO[0]);
  const [dataCompra, setDataCompra] = useState(initial?.data_compra ?? todayISO());
  const [observacoes, setObservacoes] = useState(initial?.observacoes ?? '');
  const notaFiscalPath = initial?.nota_fiscal_path ?? null;
  const [novoArquivo, setNovoArquivo] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    if (!descricao.trim() || !valor) {
      setError('Preencha ao menos a descrição e o valor.');
      return;
    }
    setSaving(true);
    try {
      let path = notaFiscalPath;
      if (novoArquivo) {
        const ext = novoArquivo.type.split('/')[1] || 'jpg';
        path = await uploadFile(NOTAS_BUCKET, user.id, novoArquivo, ext);
        if (initial?.nota_fiscal_path && initial.nota_fiscal_path !== path) {
          deleteFile(NOTAS_BUCKET, initial.nota_fiscal_path).catch(() => {});
        }
      }
      await onSave({
        descricao: descricao.trim(),
        etapa_id: etapaId || null,
        fornecedor: fornecedor.trim() || null,
        categoria: categoria || null,
        quantidade: quantidade ? Number(quantidade) : null,
        unidade: unidade.trim() || null,
        valor: Number(valor),
        forma_pagamento: formaPagamento || null,
        data_compra: dataCompra,
        observacoes: observacoes.trim() || null,
        nota_fiscal_path: path,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar compra.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Editar compra' : 'Nova compra'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <FieldWrapper label="Descrição" htmlFor="descricao" required>
          <Input
            id="descricao"
            required
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex: 50 sacos de cimento CP II"
          />
        </FieldWrapper>

        <FieldWrapper label="Etapa da obra" htmlFor="etapa">
          <Select id="etapa" value={etapaId} onChange={(e) => setEtapaId(e.target.value)}>
            <option value="">Sem etapa definida</option>
            {etapas.map((et) => (
              <option key={et.id} value={et.id}>
                {et.nome}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        <div className="grid grid-cols-2 gap-3">
          <FieldWrapper label="Valor (R$)" htmlFor="valor" required>
            <Input
              id="valor"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              required
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
            />
          </FieldWrapper>
          <FieldWrapper label="Data da compra" htmlFor="data">
            <Input id="data" type="date" value={dataCompra} onChange={(e) => setDataCompra(e.target.value)} />
          </FieldWrapper>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FieldWrapper label="Quantidade" htmlFor="quantidade">
            <Input
              id="quantidade"
              type="number"
              inputMode="decimal"
              step="0.01"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              placeholder="Ex: 50"
            />
          </FieldWrapper>
          <FieldWrapper label="Unidade" htmlFor="unidade">
            <Input
              id="unidade"
              value={unidade}
              onChange={(e) => setUnidade(e.target.value)}
              placeholder="saco, m², un..."
            />
          </FieldWrapper>
        </div>

        <FieldWrapper label="Categoria" htmlFor="categoria">
          <Select id="categoria" value={categoria ?? ''} onChange={(e) => setCategoria(e.target.value)}>
            {CATEGORIAS_MATERIAL.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        <FieldWrapper label="Fornecedor / loja" htmlFor="fornecedor">
          <Input
            id="fornecedor"
            value={fornecedor}
            onChange={(e) => setFornecedor(e.target.value)}
            placeholder="Ex: Casa do Construtor"
          />
        </FieldWrapper>

        <FieldWrapper label="Forma de pagamento" htmlFor="pagamento">
          <Select id="pagamento" value={formaPagamento ?? ''} onChange={(e) => setFormaPagamento(e.target.value)}>
            {FORMAS_PAGAMENTO.map((fp) => (
              <option key={fp} value={fp}>
                {fp}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        <FieldWrapper label="Observações" htmlFor="obs">
          <Textarea
            id="obs"
            rows={2}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Detalhes adicionais (opcional)"
          />
        </FieldWrapper>

        <PhotoCapture
          label="Foto da nota fiscal"
          onSelect={setNovoArquivo}
          previewUrl={null}
        />
        {!novoArquivo && notaFiscalPath && (
          <StorageImage
            bucket={NOTAS_BUCKET}
            path={notaFiscalPath}
            alt="Nota fiscal atual"
            className="h-40 w-full rounded-xl object-cover"
          />
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 pt-2">
          {initial && onDelete && (
            <Button
              type="button"
              variant="danger"
              onClick={async () => {
                if (confirm('Excluir esta compra?')) {
                  await onDelete(initial.id);
                  onClose();
                }
              }}
            >
              Excluir
            </Button>
          )}
          <Button type="submit" fullWidth disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar compra'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
