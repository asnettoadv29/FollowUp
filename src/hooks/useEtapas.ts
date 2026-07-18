import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Etapa } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';

export function useEtapas() {
  const { user } = useAuth();
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('etapas')
        .select('*')
        .eq('user_id', user.id)
        .order('ordem', { ascending: true });
      if (!error && data) setEtapas(data as Etapa[]);
    } catch {
      // sem conexão ou Supabase indisponível — mantém os dados já carregados
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createEtapa = async (input: Partial<Etapa> & { nome: string }) => {
    if (!user) return;
    const nextOrdem = etapas.length ? Math.max(...etapas.map((e) => e.ordem)) + 1 : 1;
    const { error } = await supabase
      .from('etapas')
      .insert({ user_id: user.id, ordem: nextOrdem, orcamento_previsto: 0, cor: '#3d6d4e', ...input });
    if (error) throw error;
    await refresh();
  };

  const updateEtapa = async (id: string, patch: Partial<Etapa>) => {
    const { error } = await supabase.from('etapas').update(patch).eq('id', id);
    if (error) throw error;
    await refresh();
  };

  const deleteEtapa = async (id: string) => {
    const { error } = await supabase.from('etapas').delete().eq('id', id);
    if (error) throw error;
    await refresh();
  };

  return { etapas, loading, refresh, createEtapa, updateEtapa, deleteEtapa };
}
