import { useEffect, useState, type FormEvent } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { FieldWrapper, Input } from '../components/ui/Input';
import { useOrcamento } from '../hooks/useOrcamento';
import { useAuth } from '../contexts/AuthContext';

export function Config() {
  const { orcamento, updateOrcamento } = useOrcamento();
  const { user, signOut, updatePassword } = useAuth();
  const [nomeObra, setNomeObra] = useState('');
  const [endereco, setEndereco] = useState('');
  const [valorTotal, setValorTotal] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [senhaError, setSenhaError] = useState<string | null>(null);
  const [senhaSaving, setSenhaSaving] = useState(false);
  const [senhaSalva, setSenhaSalva] = useState(false);

  useEffect(() => {
    if (orcamento) {
      setNomeObra(orcamento.nome_obra);
      setEndereco(orcamento.endereco ?? '');
      setValorTotal(orcamento.valor_total?.toString() ?? '0');
    }
  }, [orcamento]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await updateOrcamento({
        nome_obra: nomeObra.trim() || 'Minha obra',
        endereco: endereco.trim() || null,
        valor_total: Number(valorTotal) || 0,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleTrocarSenha = async (e: FormEvent) => {
    e.preventDefault();
    setSenhaError(null);
    setSenhaSalva(false);
    if (novaSenha !== confirmarSenha) {
      setSenhaError('As senhas não coincidem.');
      return;
    }
    setSenhaSaving(true);
    const result = await updatePassword(novaSenha);
    setSenhaSaving(false);
    if (result.error) {
      setSenhaError(result.error);
    } else {
      setSenhaSalva(true);
      setNovaSenha('');
      setConfirmarSenha('');
      setTimeout(() => setSenhaSalva(false), 2500);
    }
  };

  return (
    <div>
      <TopBar title="Configurações" subtitle={user?.email ?? undefined} />

      <div className="space-y-4 px-4 py-4">
        <Card>
          <h2 className="mb-3 font-semibold text-brand-900">Dados da obra</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldWrapper label="Nome / apelido da obra" htmlFor="nome-obra">
              <Input id="nome-obra" value={nomeObra} onChange={(e) => setNomeObra(e.target.value)} />
            </FieldWrapper>
            <FieldWrapper label="Endereço" htmlFor="endereco">
              <Input id="endereco" value={endereco} onChange={(e) => setEndereco(e.target.value)} />
            </FieldWrapper>
            <FieldWrapper label="Orçamento total (R$)" htmlFor="valor-total">
              <Input
                id="valor-total"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                value={valorTotal}
                onChange={(e) => setValorTotal(e.target.value)}
              />
            </FieldWrapper>
            <Button type="submit" fullWidth disabled={saving}>
              {saving ? 'Salvando…' : saved ? 'Salvo ✓' : 'Salvar'}
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-1 font-semibold text-brand-900">Conta</h2>
          <p className="mb-3 text-sm text-brand-400">Conectado como {user?.email}</p>
          <Button variant="ghost" fullWidth onClick={signOut}>
            Sair da conta
          </Button>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold text-brand-900">Trocar senha</h2>
          <form onSubmit={handleTrocarSenha} className="space-y-4">
            <FieldWrapper label="Nova senha" htmlFor="nova-senha-config" required>
              <Input
                id="nova-senha-config"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="••••••••"
              />
            </FieldWrapper>
            <FieldWrapper label="Confirmar nova senha" htmlFor="confirmar-senha-config" required>
              <Input
                id="confirmar-senha-config"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                placeholder="••••••••"
              />
            </FieldWrapper>
            {senhaError && <p className="text-sm text-red-600">{senhaError}</p>}
            <Button type="submit" variant="ghost" fullWidth disabled={senhaSaving}>
              {senhaSaving ? 'Salvando…' : senhaSalva ? 'Senha alterada ✓' : 'Salvar nova senha'}
            </Button>
          </form>
        </Card>

        <p className="px-2 text-center text-xs text-brand-300">
          Todas as compras e fotos ficam salvas na nuvem (Supabase) e sincronizadas entre seus aparelhos.
        </p>
      </div>
    </div>
  );
}
