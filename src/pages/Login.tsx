import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { FieldWrapper, Input } from '../components/ui/Input';
import { isSupabaseConfigured } from '../lib/supabase';

type Mode = 'entrar' | 'cadastrar' | 'recuperar';

export function Login() {
  const { signInWithPassword, signUp, sendPasswordReset } = useAuth();
  const [mode, setMode] = useState<Mode>('entrar');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const changeMode = (newMode: Mode) => {
    setMode(newMode);
    setError(null);
    setInfo(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    if (mode === 'recuperar') {
      const result = await sendPasswordReset(email);
      setLoading(false);
      if (result.error) {
        setError(result.error);
      } else {
        setInfo('Enviamos um link para redefinir sua senha. Verifique seu e-mail (e a caixa de spam).');
      }
      return;
    }

    const result =
      mode === 'entrar' ? await signInWithPassword(email, password) : await signUp(email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else if (mode === 'cadastrar') {
      setInfo('Cadastro realizado! Se a confirmação de e-mail estiver ativa, verifique sua caixa de entrada antes de entrar.');
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-brand-700 px-6 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-500 text-3xl">
            🏗️
          </div>
          <h1 className="text-xl font-semibold text-white">Obra Coophavila II</h1>
          <p className="mt-1 text-sm text-brand-200">Controle de compras da construção da kitnet</p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-4 rounded-xl bg-amber-100 p-3 text-sm text-amber-800">
            Supabase não configurado. Copie <code>.env.example</code> para <code>.env</code> e preencha com os
            dados do seu projeto Supabase (veja o README).
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl bg-white p-6 shadow-lg">
          {mode === 'recuperar' && (
            <p className="text-sm text-brand-500">
              Informe seu e-mail e enviaremos um link para você criar uma nova senha.
            </p>
          )}

          <FieldWrapper label="E-mail" htmlFor="email" required>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
            />
          </FieldWrapper>

          {mode !== 'recuperar' && (
            <FieldWrapper label="Senha" htmlFor="password" required>
              <Input
                id="password"
                type="password"
                autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </FieldWrapper>
          )}

          {mode === 'entrar' && (
            <button
              type="button"
              onClick={() => changeMode('recuperar')}
              className="-mt-2 block text-right text-sm text-brand-500"
            >
              Esqueci minha senha
            </button>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}
          {info && <p className="text-sm text-brand-600">{info}</p>}

          <Button type="submit" fullWidth disabled={loading}>
            {loading
              ? 'Aguarde…'
              : mode === 'entrar'
                ? 'Entrar'
                : mode === 'cadastrar'
                  ? 'Criar conta'
                  : 'Enviar link de recuperação'}
          </Button>

          {mode === 'recuperar' ? (
            <button
              type="button"
              onClick={() => changeMode('entrar')}
              className="w-full text-center text-sm text-brand-500"
            >
              Voltar para o login
            </button>
          ) : (
            <button
              type="button"
              onClick={() => changeMode(mode === 'entrar' ? 'cadastrar' : 'entrar')}
              className="w-full text-center text-sm text-brand-500"
            >
              {mode === 'entrar' ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Entrar'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
