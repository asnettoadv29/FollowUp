import { useState } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { EtapaForm } from '../components/EtapaForm';
import { useEtapas } from '../hooks/useEtapas';
import { formatMoney } from '../lib/format';
import type { Etapa } from '../lib/types';

export function Etapas() {
  const { etapas, loading, createEtapa, updateEtapa, deleteEtapa } = useEtapas();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Etapa | null>(null);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (etapa: Etapa) => {
    setEditing(etapa);
    setFormOpen(true);
  };

  const totalPrevisto = etapas.reduce((sum, e) => sum + Number(e.orcamento_previsto), 0);

  return (
    <div>
      <TopBar
        title="Etapas da obra"
        subtitle={`${etapas.length} etapa(s) · previsto ${formatMoney(totalPrevisto)}`}
        action={
          <button
            onClick={openNew}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-500 text-xl text-brand-900"
            aria-label="Nova etapa"
          >
            +
          </button>
        }
      />

      <div className="space-y-3 px-4 py-4">
        {!loading && etapas.length === 0 && (
          <EmptyState icon="🏗️" title="Nenhuma etapa cadastrada" description="Toque no + para criar a primeira etapa da obra." />
        )}

        {etapas.map((etapa) => (
          <Card key={etapa.id} onClick={() => openEdit(etapa)} className="cursor-pointer active:opacity-80">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium text-brand-900">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: etapa.cor }} />
                {etapa.nome}
              </span>
              {etapa.concluida && <span className="text-xs font-semibold text-brand-500">✓ Concluída</span>}
            </div>
            <p className="mt-1 text-sm text-brand-400">Orçamento previsto: {formatMoney(Number(etapa.orcamento_previsto))}</p>
          </Card>
        ))}
      </div>

      <EtapaForm
        key={editing?.id ?? 'new'}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initial={editing}
        onSave={async (data) => {
          if (editing) {
            await updateEtapa(editing.id, data);
          } else {
            await createEtapa(data);
          }
        }}
        onDelete={deleteEtapa}
      />
    </div>
  );
}
