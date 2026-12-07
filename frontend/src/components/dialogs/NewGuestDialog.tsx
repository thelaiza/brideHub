import React, { useState } from 'react';
import type { Guest, GuestGroup, GuestStatus } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (guest: Omit<Guest, 'id'>) => Promise<void> | void;
}

const GUEST_GROUPS: GuestGroup[] = [
  'Família da noiva',
  'Família do noivo',
  'Amigos',
  'Padrinhos',
  'Fornecedores',
];

export const NewGuestDialog: React.FC<Props> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [group, setGroup] = useState<GuestGroup>('Amigos');
  const [status, setStatus] = useState<GuestStatus>('Pendente');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;

    try {
      setSubmitting(true);
      await onSave({
        name: name.trim(),
        group,
        status,
        email: email.trim() || '',
        phone: phone.trim() || '',
      });
      setName('');
      setGroup('Amigos');
      setStatus('Pendente');
      setEmail('');
      setPhone('');
    } catch (error) {
      console.error('Erro ao salvar convidado no dialog:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 backdrop-blur-sm sm:p-4 animate-fade-in">
      <div className="my-auto max-h-[90dvh] w-full max-w-lg min-w-0 space-y-4 overflow-y-auto rounded-3xl border border-border bg-card p-4 shadow-xl sm:space-y-6 sm:p-6">
        <h3 className="font-display text-lg font-bold text-foreground sm:text-xl">Novo Convidado</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="min-w-0">
            <label
              htmlFor="new-guest-name"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Nome
            </label>
            <input
              id="new-guest-name"
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome completo do convidado"
              className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none sm:px-4"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="new-guest-group"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Grupo
              </label>
              <select
                id="new-guest-group"
                value={group}
                onChange={(e) => setGroup(e.target.value as GuestGroup)}
                className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none sm:px-4"
              >
                {GUEST_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label
                htmlFor="new-guest-status"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Status (RSVP)
              </label>
              <select
                id="new-guest-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as GuestStatus)}
                className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none sm:px-4"
              >
                <option value="Pendente">Pendente</option>
                <option value="Confirmado">Confirmado</option>
                <option value="Negado">Negado</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="new-guest-email"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                E-mail
              </label>
              <input
                id="new-guest-email"
                type="email"
                maxLength={120}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@exemplo.com"
                className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none sm:px-4"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="new-guest-phone"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Telefone / WhatsApp
              </label>
              <input
                id="new-guest-phone"
                type="text"
                maxLength={30}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(00) 00000-0000"
                className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none sm:px-4"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="w-full cursor-pointer rounded-2xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted sm:w-auto"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-full cursor-pointer rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90 disabled:opacity-50 sm:w-auto"
            >
              {submitting ? 'Salvando...' : 'Adicionar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};