import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Guest, WeddingTable } from '../../types';

interface AddGuestToTableDialogProps {
  isOpen: boolean;
  onClose: () => void;
  table: WeddingTable | null;
  availableGuests: Guest[];
  onAssign: (tableId: string, guestId: string) => Promise<void> | void;
}

export const AddGuestToTableDialog: React.FC<AddGuestToTableDialogProps> = ({
  isOpen,
  onClose,
  table,
  availableGuests,
  onAssign,
}) => {
  const [selectedGuestId, setSelectedGuestId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedGuestId('');
      setErrorMessage(null);
    }
  }, [isOpen, table?.id]);

  if (!isOpen || !table) return null;

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!selectedGuestId || submitting) return;

    try {
      setSubmitting(true);
      setErrorMessage(null);
      await onAssign(table.id, selectedGuestId);
      setSelectedGuestId('');
      onClose();
    } catch (error: any) {
      const msg = error?.response?.data?.error || 'Não foi possível adicionar o convidado à mesa.';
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
            <h3 className="break-words font-display text-lg font-bold text-foreground sm:text-xl">
              Adicionar à {table.name}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Apenas convidados que ainda não estão em outra mesa aparecem na seleção.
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
              htmlFor="select-guest-for-table"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Convidado
            </label>
            <select
              id="select-guest-for-table"
              value={selectedGuestId}
              onChange={(e) => setSelectedGuestId(e.target.value)}
              disabled={availableGuests.length === 0 || submitting}
              className="w-full min-w-0 cursor-pointer rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none sm:px-4"
            >
              <option value="" className="bg-card text-foreground">
                {availableGuests.length === 0
                  ? 'Todos os convidados já possuem mesa'
                  : 'Selecione um convidado'}
              </option>
              {availableGuests.map((guest) => (
                <option key={guest.id} value={guest.id} className="bg-card text-foreground">
                  {guest.name} — {guest.group}
                </option>
              ))}
            </select>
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
              disabled={!selectedGuestId || submitting}
              className="w-full cursor-pointer rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 disabled:opacity-50 sm:w-auto"
            >
              {submitting ? 'Adicionando...' : 'Adicionar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};