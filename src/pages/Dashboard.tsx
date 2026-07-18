import { useMemo } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { useEtapas } from '../hooks/useEtapas';
import { useCompras } from '../hooks/useCompras';
import { useOrcamento } from '../hooks/useOrcamento';
import { formatMoney } from '../lib/format';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { etapas, loading: loadingEtapas } = useEtapas();
  const { compras, loading: loadingCompras } = useCompras();
  const { orcamento } = useOrcamento();

  const totalGasto = useMemo(() => compras.reduce((sum, c) => sum + Number(c.valor), 0), [compras]);
  const totalPrevisto = orcamento?.valor_total ?? 0;
  const saldo = totalPrevisto - totalGasto;

  const gastoPorEtapa = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of compras) {
      if (!c.etapa_id) continue;
      map.set(c.etapa_id, (map.get(c.etapa_id) ?? 0) + Number(c.valor));
    }
    return map;
  }, [compras]);

  const etapasOverBudget = etapas.filter(
    (e) => e.orcamento_previsto > 0 && (gastoPorEtapa.get(e.id) ?? 0) > e.orcamento_previsto,
  );

  const loading = loadingEtapas || loadingCompras;

  return (
    <div>
      <TopBar title={orcamento?.nome_obra ?? 'Minha obra'} subtitle={orcamento?.endereco ?? undefined} />

      <div className="space-y-4 px-4 py-4">
        <Card className="bg-brand-700 text-white">
          <p className="text-sm text-brand-200">Orçamento total</p>
          <p className="mt-1 text-2xl font-semibold">{formatMoney(totalPrevisto)}</p>
          <div className="mt-3">
            <ProgressBar value={totalGasto} max={totalPrevisto} color="#d4a34f" height={10} />
          </div>
          <div className="mt-2 flex justify-between text-sm">
            <span className="text-brand-200">Gasto: {formatMoney(totalGasto)}</span>
            <span className={saldo < 0 ? 'font-semibold text-red-300' : 'text-brand-200'}>
              {saldo < 0 ? 'Excedeu: ' : 'Saldo: '}
              {formatMoney(Math.abs(saldo))}
            </span>
          </div>
        </Card>

        {etapasOverBudget.length > 0 && (
          <Card className="border-red-200 bg-red-50">
            <p className="text-sm font-semibold text-red-700">⚠️ Etapas acima do orçamento</p>
            <ul className="mt-1 space-y-0.5 text-sm text-red-600">
              {etapasOverBudget.map((e) => (
                <li key={e.id}>{e.nome}</li>
              ))}
            </ul>
          </Card>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold text-brand-900">Progresso por etapa</h2>
            <Link to="/etapas" className="text-sm text-brand-500">
              Gerenciar
            </Link>
          </div>

          {!loading && etapas.length === 0 && (
            <EmptyState icon="🏗️" title="Nenhuma etapa cadastrada" description="Cadastre as etapas da obra para acompanhar o orçamento." />
          )}

          <div className="space-y-3">
            {etapas.map((etapa) => {
              const gasto = gastoPorEtapa.get(etapa.id) ?? 0;
              return (
                <Card key={etapa.id}>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-medium text-brand-900">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: etapa.cor }} />
                      {etapa.nome}
                    </span>
                    {etapa.concluida && <span className="text-xs font-semibold text-brand-500">✓ Concluída</span>}
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={gasto} max={etapa.orcamento_previsto} color={etapa.cor} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-xs text-brand-400">
                    <span>{formatMoney(gasto)} gasto</span>
                    <span>previsto {formatMoney(etapa.orcamento_previsto)}</span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
