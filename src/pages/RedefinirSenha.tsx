import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { FieldWrapper, Input } from '../components/ui/Input';

export function RedefinirSenha() {
  const { updatePassword, clearPasswordRecovery } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmacao) {
      setError('As senhas não coincidem.');
      return;
    }
    setLoading(true);
    const result = await updatePassword(password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setDone(true);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-brand-700 px-6 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-500 text-3xl">
            🔒
          </div>
          <h1 className="text-xl font-semibold text-white">Nova senha</h1>
        </div>

        <div className="space-y-4 rounded-3xl bg-white p-6 shadow-lg">
          {done ? (
            <>
              <p className="text-sm text-brand-600">Senha alterada com sucesso!</p>
              <Button fullWidth onClick={clearPasswordRecovery}>
                Continuar
              </Button>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldWrapper label="Nova senha" htmlFor="nova-senha" required>
                <Input
                  id="nova-senha"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </FieldWrapper>
              <FieldWrapper label="Confirmar nova senha" htmlFor="confirmacao-senha" required>
                <Input
                  id="confirmacao-senha"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmacao}
                  onChange={(e) => setConfirmacao(e.target.value)}
                  placeholder="••••••••"
                />
              </FieldWrapper>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button type="submit" fullWidth disabled={loading}>
                {loading ? 'Salvando…' : 'Salvar nova senha'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
