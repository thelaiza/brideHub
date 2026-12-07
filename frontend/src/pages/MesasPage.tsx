import React, { useState, useEffect } from 'react';
import { Plus, Armchair, Users, UserPlus, Trash2, X, RefreshCw } from 'lucide-react';
import { NewTableDialog } from '../components/dialogs/NewTableDialog';
import { AddGuestToTableDialog } from '../components/dialogs/AddGuestToTableDialog';
import type { Guest, WeddingTable } from '../types';
import { api } from '../services/api';

const getNextDefaultTableName = (existingTables: WeddingTable[]): string => {
  const existingNames = new Set(existingTables.map((t) => t.name.trim().toLowerCase()));
  let candidate = 1;
  while (existingNames.has(`mesa ${candidate}`)) {
    candidate += 1;
  }
  return `Mesa ${candidate}`;
};

export const MesasPage: React.FC = () => {
  const [tables, setTables] = useState<WeddingTable[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isNewTableOpen, setIsNewTableOpen] = useState(false);
  const [selectedTableForGuest, setSelectedTableForGuest] = useState<WeddingTable | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  const showAlert = (message: string) => {
    setAlertMessage(message);
    setTimeout(() => setAlertMessage(null), 5000);
  };

  const fetchData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [tablesRes, guestsRes] = await Promise.all([
        api.get('/api/tables'),
        api.get('/api/guests'),
      ]);
      setTables(tablesRes.data || []);
      setGuests(guestsRes.data || []);
    } catch (error) {
      console.error('Erro ao carregar mapa de mesas:', error);
      setLoadError('Não foi possível carregar o mapa de mesas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const unseatedGuests = guests.filter((g) => !g.tableId);
  const seatedCount = guests.length - unseatedGuests.length;
  const nextDefaultName = getNextDefaultTableName(tables);

  const handleCreateTable = async (name: string) => {
    const response = await api.post('/api/tables', { name });
    setTables((prev) => [...prev, response.data]);
  };

  const handleDeleteTable = async (table: WeddingTable) => {
    if (
      !window.confirm(
        `Tem certeza que deseja excluir a "${table.name}"? Os convidados dela voltarão para "Sem mesa".`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/api/tables/${table.id}`);
      setTables((prev) => prev.filter((t) => t.id !== table.id));
      setGuests((prev) =>
        prev.map((g) => (g.tableId === table.id ? { ...g, tableId: null } : g))
      );
    } catch (error: any) {
      console.error('Erro ao excluir mesa:', error);
      showAlert(error?.response?.data?.error || 'Erro ao excluir mesa.');
    }
  };

  const handleAssignGuest = async (tableId: string, guestId: string) => {
    const response = await api.post(`/api/tables/${tableId}/guests`, { guestId });
    const updatedGuest: Guest = response.data;

    setGuests((prev) => prev.map((g) => (g.id === guestId ? updatedGuest : g)));
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? { ...t, guests: [...t.guests, updatedGuest] }
          : t
      )
    );
  };

  const handleRemoveGuestFromTable = async (tableId: string, guestId: string) => {
    try {
      const response = await api.delete(`/api/tables/${tableId}/guests/${guestId}`);
      const updatedGuest: Guest = response.data;

      setGuests((prev) => prev.map((g) => (g.id === guestId ? updatedGuest : g)));
      setTables((prev) =>
        prev.map((t) =>
          t.id === tableId
            ? { ...t, guests: t.guests.filter((g) => g.id !== guestId) }
            : t
        )
      );
    } catch (error: any) {
      console.error('Erro ao remover convidado da mesa:', error);
      showAlert(error?.response?.data?.error || 'Erro ao remover convidado da mesa.');
    }
  };

  const renderTablesContent = () => {
    if (loading) {
      return <div className="py-12 text-center text-sm text-muted-foreground">Carregando mesas...</div>;
    }

    if (loadError) {
      return (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-3xl border border-red-200 bg-card p-6 text-center shadow-sm sm:p-10"
        >
          <p className="text-sm font-semibold text-red-700">{loadError}</p>
          <button
            type="button"
            onClick={() => void fetchData()}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-border bg-muted/50 px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      );
    }

    if (tables.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card p-6 text-center shadow-sm sm:p-12">
          <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Armchair size={22} />
          </div>
          <h4 className="font-display text-xl font-bold text-foreground">Comece o mapa de mesas</h4>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Crie sua primeira mesa e depois escolha os convidados cadastrados que ficarão nela. Não há limite de pessoas por mesa.
          </p>
          <button
            type="button"
            onClick={() => setIsNewTableOpen(true)}
            className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 sm:w-auto"
          >
            <Plus size={16} /> Criar primeira mesa
          </button>
        </div>
      );
    }

    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            Cada convidado pode participar de apenas uma mesa.
          </span>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Sem limite de lugares
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tables.map((table) => (
            <div
              key={table.id}
              className="flex min-w-0 flex-col justify-between gap-5 rounded-3xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-6"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                      <Armchair size={18} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="truncate text-lg font-bold text-foreground">{table.name}</h4>
                      <span className="text-xs text-muted-foreground">
                        {table.guests.length}{' '}
                        {table.guests.length === 1 ? 'convidado' : 'convidados'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleDeleteTable(table)}
                    className="shrink-0 cursor-pointer rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
                    title="Excluir mesa"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {table.guests.length === 0 ? (
                  <div className="mt-5 rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center">
                    <Users size={20} className="mx-auto mb-1.5 text-muted-foreground" />
                    <div className="text-xs font-semibold text-foreground">Mesa vazia</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      Adicione o primeiro convidado
                    </div>
                  </div>
                ) : (
                  <ul className="mt-5 space-y-2">
                    {table.guests.map((guest) => (
                      <li
                        key={guest.id}
                        className="flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-border/60 bg-muted/40 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-foreground">
                            {guest.name}
                          </div>
                          <div className="truncate text-xs text-muted-foreground">
                            {guest.group}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleRemoveGuestFromTable(table.id, guest.id)}
                          title={`Remover ${guest.name} da ${table.name}`}
                          className="shrink-0 cursor-pointer rounded-xl p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
                        >
                          <X size={15} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedTableForGuest(table)}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
              >
                <UserPlus size={15} /> Adicionar convidado
              </button>
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="min-w-0 space-y-5 sm:space-y-8 animate-fade-in">
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-bold tracking-tight text-foreground">Mesas</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Monte o mapa de assentos e saiba exatamente onde cada convidado ficará.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsNewTableOpen(true)}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 sm:w-auto"
        >
          <Plus size={18} /> Nova mesa
        </button>
      </div>

      {alertMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {alertMessage}
        </div>
      )}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="min-w-0 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Armchair size={14} /> Mesas
          </div>
          <div className="mt-2 font-display text-2xl tabular-nums text-foreground sm:text-3xl">
            {tables.length}
          </div>
        </div>

        <div className="min-w-0 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Users size={14} /> Alocados
          </div>
          <div className="mt-2 font-display text-2xl tabular-nums text-foreground sm:text-3xl">
            {seatedCount}
          </div>
        </div>

        <div className="min-w-0 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <UserPlus size={14} /> Sem mesa
          </div>
          <div className="mt-2 font-display text-2xl tabular-nums text-foreground sm:text-3xl">
            {unseatedGuests.length}
          </div>
        </div>
      </section>

      {renderTablesContent()}

      {!loading && !loadError && guests.length > 0 && (
        <section className="min-w-0 space-y-4 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-base font-bold text-foreground">
              Convidados sem mesa
            </h4>
            <span className="text-xs text-muted-foreground">
              Retire alguém de uma mesa para mover essa pessoa.
            </span>
          </div>

          {unseatedGuests.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Todos os convidados cadastrados já estão alocados em uma mesa.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {unseatedGuests.map((guest) => (
                <span
                  key={guest.id}
                  className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3.5 py-1.5 text-xs text-foreground"
                >
                  <span className="truncate font-semibold">{guest.name}</span>
                  <span className="shrink-0 text-muted-foreground">· {guest.group}</span>
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      <NewTableDialog
        isOpen={isNewTableOpen}
        onClose={() => setIsNewTableOpen(false)}
        onSave={handleCreateTable}
        defaultName={nextDefaultName}
      />

      <AddGuestToTableDialog
        isOpen={!!selectedTableForGuest}
        onClose={() => setSelectedTableForGuest(null)}
        table={selectedTableForGuest}
        availableGuests={unseatedGuests}
        onAssign={handleAssignGuest}
      />
    </div>
  );
};