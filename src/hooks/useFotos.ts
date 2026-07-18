import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { FotoObra } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';

export function useFotos() {
  const { user } = useAuth();
  const [fotos, setFotos] = useState<FotoObra[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('fotos_obra')
        .select('*')
        .eq('user_id', user.id)
        .order('data_foto', { ascending: false })
        .order('created_at', { ascending: false });
      if (!error && data) setFotos(data as FotoObra[]);
    } catch {
      // sem conexão ou Supabase indisponível — mantém os dados já carregados
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createFoto = async (input: Omit<FotoObra, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return;
    const { error } = await supabase.from('fotos_obra').insert({ user_id: user.id, ...input });
    if (error) throw error;
    await refresh();
  };

  const deleteFoto = async (id: string) => {
    const { error } = await supabase.from('fotos_obra').delete().eq('id', id);
    if (error) throw error;
    await refresh();
  };

  return { fotos, loading, refresh, createFoto, deleteFoto };
}
