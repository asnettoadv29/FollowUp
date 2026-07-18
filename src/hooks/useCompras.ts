import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Compra } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';

export function useCompras() {
  const { user } = useAuth();
  const [compras, setCompras] = useState<Compra[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('compras')
        .select('*')
        .eq('user_id', user.id)
        .order('data_compra', { ascending: false })
        .order('created_at', { ascending: false });
      if (!error && data) setCompras(data as Compra[]);
    } catch {
      // sem conexão ou Supabase indisponível — mantém os dados já carregados
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createCompra = async (
    input: Omit<Compra, 'id' | 'user_id' | 'created_at' | 'updated_at'>,
  ) => {
    if (!user) return;
    const { error } = await supabase.from('compras').insert({ user_id: user.id, ...input });
    if (error) throw error;
    await refresh();
  };

  const updateCompra = async (id: string, patch: Partial<Compra>) => {
    const { error } = await supabase
      .from('compras')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
    await refresh();
  };

  const deleteCompra = async (id: string) => {
    const { error } = await supabase.from('compras').delete().eq('id', id);
    if (error) throw error;
    await refresh();
  };

  return { compras, loading, refresh, createCompra, updateCompra, deleteCompra };
}
