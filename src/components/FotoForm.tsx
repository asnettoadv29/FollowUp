import { useState, type FormEvent } from 'react';
import { Modal } from './ui/Modal';
import { FieldWrapper, Input, Select, Textarea } from './ui/Input';
import { Button } from './ui/Button';
import { PhotoCapture } from './PhotoCapture';
import type { Etapa, FotoObra } from '../lib/types';
import { todayISO } from '../lib/format';
import { FOTOS_BUCKET, uploadFile } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface FotoFormProps {
  open: boolean;
  onClose: () => void;
  etapas: Etapa[];
  onSave: (data: Omit<FotoObra, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
}

export function FotoForm({ open, onClose, etapas, onSave }: FotoFormProps) {
  const { user } = useAuth();
  const [etapaId, setEtapaId] = useState(etapas[0]?.id ?? '');
  const [descricao, setDescricao] = useState('');
  const [dataFoto, setDataFoto] = useState(todayISO());
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!arquivo) {
      setError('Tire ou selecione uma foto da obra.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const ext = arquivo.type.split('/')[1] || 'jpg';
      const path = await uploadFile(FOTOS_BUCKET, user.id, arquivo, ext);
      await onSave({
        etapa_id: etapaId || null,
        descricao: descricao.trim() || null,
        data_foto: dataFoto,
        foto_path: path,
      });
      setDescricao('');
      setArquivo(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar foto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nova foto da obra">
      <form onSubmit={handleSubmit} className="space-y-4">
        <PhotoCapture label="Foto do andamento da obra" onSelect={setArquivo} />

        <FieldWrapper label="Etapa da obra" htmlFor="etapa-foto">
          <Select id="etapa-foto" value={etapaId} onChange={(e) => setEtapaId(e.target.value)}>
            <option value="">Sem etapa definida</option>
            {etapas.map((et) => (
              <option key={et.id} value={et.id}>
                {et.nome}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        <FieldWrapper label="Data" htmlFor="data-foto">
          <Input id="data-foto" type="date" value={dataFoto} onChange={(e) => setDataFoto(e.target.value)} />
        </FieldWrapper>

        <FieldWrapper label="Descrição" htmlFor="descricao-foto">
          <Textarea
            id="descricao-foto"
            rows={2}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex: Laje concretada, vista do fundo do terreno..."
          />
        </FieldWrapper>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" fullWidth disabled={saving}>
          {saving ? 'Salvando…' : 'Salvar foto'}
        </Button>
      </form>
    </Modal>
  );
}
