import { useMemo, useState } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { CompraForm } from '../components/CompraForm';
import { StorageImage } from '../components/StorageImage';
import { useCompras } from '../hooks/useCompras';
import { useEtapas } from '../hooks/useEtapas';
import { formatDate, formatMoney } from '../lib/format';
import { NOTAS_BUCKET, deleteFile } from '../lib/supabase';
import type { Compra } from '../lib/types';

export function Compras() {
  const { compras, loading, createCompra, updateCompra, deleteCompra } = useCompras();
  const { etapas } = useEtapas();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Compra | null>(null);
  const [filtroEtapa, setFiltroEtapa] = useState('');

  const etapaById = useMemo(() => new Map(etapas.map((e) => [e.id, e])), [etapas]);

  const comprasFiltradas = filtroEtapa ? compras.filter((c) => c.etapa_id === filtroEtapa) : compras;

  const total = comprasFiltradas.reduce((sum, c) => sum + Number(c.valor), 0);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (compra: Compra) => {
    setEditing(compra);
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    const compra = compras.find((c) => c.id === id);
    await deleteCompra(id);
    if (compra?.nota_fiscal_path) {
      deleteFile(NOTAS_BUCKET, compra.nota_fiscal_path).catch(() => {});
    }
  };

  return (
    <div>
      <TopBar
        title="Compras"
        subtitle={`${comprasFiltradas.length} lançamento(s) · ${formatMoney(total)}`}
        action={
          <button
            onClick={openNew}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-500 text-xl text-brand-900"
            aria-label="Nova compra"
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

      <div className="space-y-3 px-4 py-4">
        {!loading && comprasFiltradas.length === 0 && (
          <EmptyState
            icon="🧾"
            title="Nenhuma compra cadastrada"
            description="Toque no + para registrar sua primeira compra de material."
          />
        )}

        {comprasFiltradas.map((compra) => {
          const etapa = compra.etapa_id ? etapaById.get(compra.etapa_id) : null;
          return (
            <Card key={compra.id} onClick={() => openEdit(compra)} className="cursor-pointer active:opacity-80">
              <div className="flex gap-3">
                {compra.nota_fiscal_path ? (
                  <StorageImage
                    bucket={NOTAS_BUCKET}
                    path={compra.nota_fiscal_path}
                    alt="Nota fiscal"
                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-2xl">
                    🧾
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate font-medium text-brand-900">{compra.descricao}</p>
                    <p className="shrink-0 font-semibold text-brand-800">{formatMoney(Number(compra.valor))}</p>
                  </div>
                  <p className="mt-0.5 text-xs text-brand-400">
                    {formatDate(compra.data_compra)}
                    {compra.fornecedor ? ` · ${compra.fornecedor}` : ''}
                  </p>
                  {etapa && (
                    <span
                      className="mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
                      style={{ backgroundColor: etapa.cor }}
                    >
                      {etapa.nome}
                    </span>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <CompraForm
        key={editing?.id ?? 'new'}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        etapas={etapas}
        initial={editing}
        onSave={async (data) => {
          if (editing) {
            await updateCompra(editing.id, data);
          } else {
            await createCompra(data);
          }
        }}
        onDelete={handleDelete}
      />
    </div>
  );
}
