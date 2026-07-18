import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { OrcamentoGeral } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';

export function useOrcamento() {
  const { user } = useAuth();
  const [orcamento, setOrcamento] = useState<OrcamentoGeral | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orcamento_geral')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!error && data) setOrcamento(data as OrcamentoGeral);
    } catch {
      // sem conexão ou Supabase indisponível — mantém os dados já carregados
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateOrcamento = async (patch: Partial<OrcamentoGeral>) => {
    if (!user) return;
    const { error } = await supabase
      .from('orcamento_geral')
      .upsert({ user_id: user.id, ...orcamento, ...patch, updated_at: new Date().toISOString() });
    if (error) throw error;
    await refresh();
  };

  return { orcamento, loading, refresh, updateOrcamento };
}
