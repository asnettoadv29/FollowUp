import { useState, type FormEvent } from 'react';
import { Modal } from './ui/Modal';
import { FieldWrapper, Input } from './ui/Input';
import { Button } from './ui/Button';
import type { Etapa } from '../lib/types';

const CORES = ['#3d6d4e', '#d4a34f', '#6b5b95', '#8c7355', '#4a90a4', '#c1666b', '#5c8a6c', '#7a9cc6', '#8b4513', '#a0a0a0'];

interface EtapaFormProps {
  open: boolean;
  onClose: () => void;
  initial?: Etapa | null;
  onSave: (data: { nome: string; orcamento_previsto: number; cor: string; concluida: boolean }) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export function EtapaForm({ open, onClose, initial, onSave, onDelete }: EtapaFormProps) {
  const [nome, setNome] = useState(initial?.nome ?? '');
  const [orcamento, setOrcamento] = useState(initial?.orcamento_previsto?.toString() ?? '');
  const [cor, setCor] = useState(initial?.cor ?? CORES[0]);
  const [concluida, setConcluida] = useState(initial?.concluida ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      setError('Informe o nome da etapa.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({ nome: nome.trim(), orcamento_previsto: Number(orcamento) || 0, cor, concluida });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar etapa.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Editar etapa' : 'Nova etapa'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <FieldWrapper label="Nome da etapa" htmlFor="nome-etapa" required>
          <Input
            id="nome-etapa"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Fundação"
          />
        </FieldWrapper>

        <FieldWrapper label="Orçamento previsto (R$)" htmlFor="orcamento-etapa">
          <Input
            id="orcamento-etapa"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            value={orcamento}
            onChange={(e) => setOrcamento(e.target.value)}
            placeholder="0,00"
          />
        </FieldWrapper>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-brand-800">Cor</span>
          <div className="flex flex-wrap gap-2">
            {CORES.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCor(c)}
                className={`h-8 w-8 rounded-full ${cor === c ? 'ring-2 ring-offset-2 ring-brand-700' : ''}`}
                style={{ backgroundColor: c }}
                aria-label={`Selecionar cor ${c}`}
              />
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={concluida} onChange={(e) => setConcluida(e.target.checked)} className="h-5 w-5 rounded" />
          <span className="text-sm text-brand-800">Etapa concluída</span>
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 pt-2">
          {initial && onDelete && (
            <Button
              type="button"
              variant="danger"
              onClick={async () => {
                if (confirm('Excluir esta etapa? As compras vinculadas ficarão sem etapa.')) {
                  await onDelete(initial.id);
                  onClose();
                }
              }}
            >
              Excluir
            </Button>
          )}
          <Button type="submit" fullWidth disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar etapa'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
