import React, { useState, useEffect } from 'react';
import { Plus, Upload, Search, Pencil, Trash2, Mail, Phone, Check, X, Clock } from 'lucide-react';
import { NewGuestDialog } from '../components/dialogs/NewGuestDialog';
import { EditGuestDialog } from '../components/dialogs/EditGuestDialog';
import { ImportGuestsDialog } from '../components/dialogs/ImportGuestsDialog';
import type { Guest, GuestGroup, GuestStatus } from '../types';
import { api } from '../services/api';

const GUEST_GROUPS: GuestGroup[] = [
  'Família da noiva',
  'Família do noivo',
  'Amigos',
  'Padrinhos',
  'Fornecedores',
];

const statusMeta: Record<GuestStatus, { label: string; icon: typeof Check; cls: string }> = {
  Confirmado: {
    label: 'Confirmado',
    icon: Check,
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  Pendente: {
    label: 'Pendente',
    icon: Clock,
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  Negado: {
    label: 'Não vai',
    icon: X,
    cls: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const ConvidadosPage: React.FC = () => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<'Todos' | GuestGroup>('Todos');
  const [selectedStatus, setSelectedStatus] = useState<'Todos' | GuestStatus>('Todos');

  const [isNewOpen, setIsNewOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchGuests = async () => {
    try {
      const response = await api.get('/api/guests');
      setGuests(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar convidados:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchGuests();
  }, []);

  const total = guests.length;
  const count = (s: GuestStatus) => guests.filter((g) => g.status === s).length;
  const conf = count('Confirmado');
  const pend = count('Pendente');
  const neg = count('Negado');
  const pct = (n: number) => (total ? (n / total) * 100 : 0);

  const filteredGuests = guests.filter((g) => {
    const q = searchTerm.toLowerCase();
    const matchesGroup = selectedGroup === 'Todos' || g.group === selectedGroup;
    const matchesStatus = selectedStatus === 'Todos' || g.status === selectedStatus;
    const matchesSearch =
      !q ||
      g.name.toLowerCase().includes(q) ||
      (g.email?.toLowerCase() ?? '').includes(q) ||
      (g.phone ?? '').includes(q);
    return matchesGroup && matchesStatus && matchesSearch;
  });

  const handleAddGuest = async (newGuest: Omit<Guest, 'id'>): Promise<void> => {
    try {
      const response = await api.post('/api/guests', newGuest);
      setGuests((prev) => [response.data, ...prev]);
      setIsNewOpen(false);
    } catch (error) {
      console.error('Erro ao criar convidado:', error);
      throw error;
    }
  };

  const handleUpdateGuest = async (updatedGuest: Guest): Promise<void> => {
    try {
      const response = await api.patch(`/api/guests/${updatedGuest.id}`, updatedGuest);
      setGuests((prev) => prev.map((g) => (g.id === updatedGuest.id ? response.data : g)));
      setEditingGuest(null);
    } catch (error) {
      console.error('Erro ao atualizar convidado:', error);
      throw error;
    }
  };

  const handleQuickStatusChange = async (id: string, newStatus: GuestStatus) => {
    try {
      const response = await api.patch(`/api/guests/${id}`, { status: newStatus });
      setGuests((prev) => prev.map((g) => (g.id === id ? response.data : g)));
    } catch (error) {
      console.error('Erro ao atualizar status do convidado:', error);
    }
  };

  const handleDeleteGuest = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja remover este convidado?')) return;
    try {
      await api.delete(`/api/guests/${id}`);
      setGuests((prev) => prev.filter((g) => g.id !== id));
    } catch (error) {
      console.error('Erro ao deletar convidado:', error);
    }
  };

  const handleImportSuccess = async (message: string) => {
    setNotice(message);
    await fetchGuests();
    setTimeout(() => setNotice(null), 5000);
  };

  const renderContent = () => {
    if (loading) {
      return <div className="p-8 text-center text-sm text-muted-foreground sm:p-12">Carregando convidados...</div>;
    }

    if (filteredGuests.length === 0) {
      return <div className="p-8 text-center text-sm text-muted-foreground sm:p-12">Nenhum convidado encontrado.</div>;
    }

    return (
      <ul className="divide-y divide-border">
        {filteredGuests.map((g) => (
          <li
            key={g.id}
            className="grid min-w-0 grid-cols-1 items-center gap-x-4 gap-y-3 px-4 py-4 transition hover:bg-muted/20 sm:px-6 md:grid-cols-[2fr_1.3fr_1.8fr_auto_auto]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/10 font-display text-sm font-bold text-primary">
                {g.name
                  .split(' ')
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-foreground">{g.name}</div>
                <div className="mt-0.5 truncate text-xs text-muted-foreground md:hidden">{g.group}</div>
              </div>
            </div>

            <div className="hidden min-w-0 text-sm font-medium text-foreground/80 md:block">{g.group}</div>

            <div className="hidden min-w-0 space-y-1 text-xs text-muted-foreground md:block">
              {g.email && (
                <div className="flex items-center gap-1.5 truncate">
                  <Mail size={12} className="shrink-0 text-muted-foreground" />
                  <span className="truncate">{g.email}</span>
                </div>
              )}
              {g.phone && (
                <div className="flex items-center gap-1.5">
                  <Phone size={12} className="shrink-0 text-muted-foreground" />
                  <span>{g.phone}</span>
                </div>
              )}
              {!g.email && !g.phone && <span className="text-muted-foreground">—</span>}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 md:justify-start">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['Confirmado', 'Pendente', 'Negado'] as const).map((s) => {
                  const M = statusMeta[s];
                  const Icon = M.icon;
                  const on = g.status === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      title={M.label}
                      onClick={() => void handleQuickStatusChange(g.id, s)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition sm:px-3 ${
                        on
                          ? `${M.cls} shadow-sm`
                          : 'border-transparent text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      <Icon size={12} className="shrink-0" />
                      <span>{on ? M.label : M.label.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 md:hidden">
                <button
                  type="button"
                  onClick={() => setEditingGuest(g)}
                  className="cursor-pointer rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                  title="Editar convidado"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteGuest(g.id)}
                  className="cursor-pointer rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
                  title="Remover convidado"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="hidden items-center justify-end gap-1 md:flex">
              <button
                type="button"
                onClick={() => setEditingGuest(g)}
                className="cursor-pointer rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                title="Editar convidado"
              >
                <Pencil size={16} />
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteGuest(g.id)}
                className="cursor-pointer rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
                title="Remover convidado"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="min-w-0 space-y-5 sm:space-y-8 animate-fade-in">
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-bold tracking-tight text-foreground">Convidados</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirmação de presença e controle da lista de convidados (RSVP).
          </p>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-sm font-semibold shadow-sm transition-all hover:bg-muted sm:w-auto"
          >
            <Upload size={16} /> Importar planilha
          </button>
          <button
            type="button"
            onClick={() => setIsNewOpen(true)}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 sm:w-auto"
          >
            <Plus size={18} /> Novo Convidado
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl border border-border bg-muted/60 px-4 py-3 text-sm text-foreground">
          {notice}
        </div>
      )}

      <section className="min-w-0 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Confirmação de Presença
            </span>
            <div className="mt-1 font-display text-2xl text-foreground sm:text-4xl">
              {conf}
              <span className="text-base text-muted-foreground sm:text-xl"> / {total} convidados</span>
            </div>
          </div>
        </div>

        <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct(conf)}%` }} />
          <div className="h-full bg-amber-400 transition-all" style={{ width: `${pct(pend)}%` }} />
          <div className="h-full bg-rose-400 transition-all" style={{ width: `${pct(neg)}%` }} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
          {(['Confirmado', 'Pendente', 'Negado'] as const).map((s) => {
            const M = statusMeta[s];
            const Icon = M.icon;
            const n = count(s);
            const active = selectedStatus === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setSelectedStatus(active ? 'Todos' : s)}
                className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                  active ? `${M.cls} ring-2 ring-ring/30` : 'border-border bg-muted/30 hover:bg-muted/60'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Icon size={14} /> {s === 'Negado' ? 'Não comparecerão' : `${s}s`}
                </div>
                <div className="mt-1 font-display text-2xl tabular-nums text-foreground sm:text-3xl">{n}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{Math.round(pct(n))}% do total</div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex min-w-0 flex-col gap-4 rounded-3xl border border-border bg-card p-4 shadow-sm">
        <div className="relative w-full">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome, e-mail, telefone..."
            className="w-full rounded-2xl border border-border bg-muted/55 py-2.5 pl-11 pr-4 text-sm text-foreground transition-colors focus:border-ring focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          {(['Todos', ...GUEST_GROUPS] as const).map((g) => {
            const n = g === 'Todos' ? total : guests.filter((x) => x.group === g).length;
            const active = selectedGroup === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGroup(g)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-foreground bg-foreground text-background shadow-sm'
                    : 'border-border bg-muted/40 text-foreground/70 hover:bg-muted'
                }`}
              >
                {g} <span className="ml-1 opacity-60">({n})</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="hidden grid-cols-[2fr_1.3fr_1.8fr_auto_auto] gap-4 border-b border-border bg-muted/40 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:grid">
          <div>Convidado</div>
          <div>Grupo</div>
          <div>Contato</div>
          <div>Presença (RSVP)</div>
          <div className="w-16" />
        </div>

        {renderContent()}
      </div>

      <NewGuestDialog
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        onSave={handleAddGuest}
      />

      <EditGuestDialog
        isOpen={!!editingGuest}
        onClose={() => setEditingGuest(null)}
        guest={editingGuest}
        onSave={handleUpdateGuest}
      />

      <ImportGuestsDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportSuccess={handleImportSuccess}
      />
    </div>
  );
};