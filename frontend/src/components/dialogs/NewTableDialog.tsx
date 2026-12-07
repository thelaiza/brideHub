import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface NewTableDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => Promise<void> | void;
  defaultName?: string;
}

export const NewTableDialog: React.FC<NewTableDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  defaultName = '',
}) => {
  const [name, setName] = useState(defaultName);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(defaultName);
      setErrorMessage(null);
    }
  }, [isOpen, defaultName]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || submitting) return;

    try {
      setSubmitting(true);
      setErrorMessage(null);
      await onSave(trimmed);
      setName('');
      onClose();
    } catch (error: any) {
      const msg = error?.response?.data?.error || 'Não foi possível criar a mesa.';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm sm:p-4 animate-fade-in">
      <div className="my-auto max-h-[90dvh] w-full max-w-md min-w-0 space-y-4 overflow-y-auto rounded-3xl border border-border bg-card p-4 shadow-2xl sm:space-y-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold text-foreground sm:text-xl">Nova mesa</h3>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Crie um card para organizar os convidados que se sentarão juntos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="shrink-0 cursor-pointer rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="min-w-0">
            <label
              htmlFor="new-table-name"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Nome da mesa
            </label>
            <input
              id="new-table-name"
              type="text"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mesa 1"
              className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none sm:px-4"
            />
          </div>

          {errorMessage && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="w-full cursor-pointer rounded-2xl border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:w-auto"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              className="w-full cursor-pointer rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 disabled:opacity-50 sm:w-auto"
            >
              {submitting ? 'Criando...' : 'Criar mesa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};