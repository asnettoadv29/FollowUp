import { useMemo, useState } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { FotoForm } from '../components/FotoForm';
import { StorageImage } from '../components/StorageImage';
import { useFotos } from '../hooks/useFotos';
import { useEtapas } from '../hooks/useEtapas';
import { formatDate } from '../lib/format';
import { FOTOS_BUCKET, deleteFile } from '../lib/supabase';
import type { FotoObra } from '../lib/types';

export function Fotos() {
  const { fotos, loading, createFoto, deleteFoto } = useFotos();
  const { etapas } = useEtapas();
  const [formOpen, setFormOpen] = useState(false);
  const [filtroEtapa, setFiltroEtapa] = useState('');
  const [viewing, setViewing] = useState<FotoObra | null>(null);

  const etapaById = useMemo(() => new Map(etapas.map((e) => [e.id, e])), [etapas]);
  const fotosFiltradas = filtroEtapa ? fotos.filter((f) => f.etapa_id === filtroEtapa) : fotos;

  const handleDelete = async (foto: FotoObra) => {
    if (!confirm('Excluir esta foto?')) return;
    await deleteFoto(foto.id);
    deleteFile(FOTOS_BUCKET, foto.foto_path).catch(() => {});
    setViewing(null);
  };

  return (
    <div>
      <TopBar
        title="Fotos da obra"
        subtitle={`${fotosFiltradas.length} foto(s) de acompanhamento`}
        action={
          <button
            onClick={() => setFormOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-500 text-xl text-brand-900"
            aria-label="Nova foto"
          >
            +
          </button>
        }
      />

      <div className="px-4 pt-4">
        <select
          value={filtroEtapa}
          onChange={(e) => setFiltroEtapa(e.target.value)}
          className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2.5 text-sm text-brand-800"
        >
          <option value="">Todas as etapas</option>
          {etapas.map((et) => (
            <option key={et.id} value={et.id}>
              {et.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="px-4 py-4">
        {!loading && fotosFiltradas.length === 0 && (
          <EmptyState
            icon="📷"
            title="Nenhuma foto registrada"
            description="Fotografe o andamento da obra para ter um histórico visual."
          />
        )}

        <div className="grid grid-cols-3 gap-1.5">
          {fotosFiltradas.map((foto) => (
            <button key={foto.id} onClick={() => setViewing(foto)} className="aspect-square overflow-hidden rounded-lg">
              <StorageImage
                bucket={FOTOS_BUCKET}
                path={foto.foto_path}
                alt={foto.descricao ?? 'Foto da obra'}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      <FotoForm open={formOpen} onClose={() => setFormOpen(false)} etapas={etapas} onSave={createFoto} />

      {viewing && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/95 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          onClick={() => setViewing(null)}
        >
          <div className="flex justify-end p-4">
            <button
              onClick={() => setViewing(null)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
            >
              ✕
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center px-2" onClick={(e) => e.stopPropagation()}>
            <StorageImage
              bucket={FOTOS_BUCKET}
              path={viewing.foto_path}
              alt={viewing.descricao ?? 'Foto da obra'}
              className="max-h-full max-w-full rounded-lg object-contain"
            />
          </div>
          <div className="space-y-2 p-4 text-white" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm text-white/70">
              {formatDate(viewing.data_foto)}
              {viewing.etapa_id && etapaById.get(viewing.etapa_id) ? ` · ${etapaById.get(viewing.etapa_id)?.nome}` : ''}
            </p>
            {viewing.descricao && <p>{viewing.descricao}</p>}
            <Button variant="danger" onClick={() => handleDelete(viewing)}>
              Excluir foto
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
