import React, { useState } from 'react';
import { Heart, Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

export const MIN_PASSWORD_LENGTH = 8;

interface ResetPasswordPageProps {
  token: string;
  onBackToLogin: () => void;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ token, onBackToLogin }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');

    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(`A nova senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/api/auth/reset-password', {
        token,
        password,
      });
      setSuccessMessage(response.data?.message || 'Senha redefinida com sucesso!');
    } catch (error: any) {
      console.error('Erro ao redefinir senha:', error);
      setErrorMessage(
        error.response?.data?.error || 'Não foi possível redefinir a senha. Solicite um novo link.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-dvh w-full min-w-0 items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, oklch(0.97 0.02 15), oklch(0.93 0.04 30))',
      }}
    >
      <div className="w-full max-w-md min-w-0 space-y-6 rounded-3xl border border-border/60 bg-card/80 p-6 shadow-2xl backdrop-blur-xl sm:p-10 animate-fade-in">
        <div className="space-y-3 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Heart className="size-6 fill-current" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">BrideHub</h1>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-foreground">Criar nova senha</h2>
            <p className="text-xs text-muted-foreground">
              Escolha uma nova senha segura para acessar sua conta.
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-center text-xs text-red-500">
            {errorMessage}
          </div>
        )}

        {successMessage ? (
          <div className="space-y-5 text-center">
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs text-emerald-700">
              <CheckCircle2 className="size-6 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
            <button
              type="button"
              onClick={onBackToLogin}
              className="w-full cursor-pointer rounded-2xl bg-primary px-4 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90"
            >
              Ir para o login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="new-password"
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Nova Senha
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={16}
                />
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
                  className="w-full rounded-2xl border border-border bg-muted/50 py-3 pl-11 pr-4 text-sm text-foreground transition-colors focus:border-ring focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="confirm-password"
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Confirmar Nova Senha
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={16}
                />
                <input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a nova senha"
                  className="w-full rounded-2xl border border-border bg-muted/50 py-3 pl-11 pr-4 text-sm text-foreground transition-colors focus:border-ring focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full cursor-pointer rounded-2xl bg-primary px-4 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar nova senha'}
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={onBackToLogin}
                className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft size={14} />
                Voltar para o login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};