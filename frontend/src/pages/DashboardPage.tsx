import React, { useState, useEffect } from 'react';
import { CalendarHeart, TrendingUp, Users, Wallet, CheckSquare, ArrowUpRight, Pencil } from 'lucide-react';
import type { Expense, Vendor, Task } from '../types';
import { EditWeddingDialog } from '../components/dialogs/EditWeddingDialog';
import { api } from '../services/api';

interface DashboardPageProps {
  onNavigate?: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const [wedding, setWedding] = useState<{
    bride: string;
    groom: string;
    date: string;
    venue: string;
    budget: number;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/api/dashboard');
        if (response.data) {
          if (response.data.wedding) {
            setWedding(response.data.wedding);
          }
          setTasks(response.data.tasks || []);
          setVendors(response.data.vendors || []);
          setExpenses(response.data.expenses || []);
        }
      } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    void fetchDashboardData();
  }, []);

  const targetDate = wedding?.date ? new Date(wedding.date.split('T')[0] + 'T00:00:00') : null;
  const today = new Date();
  const diffTime = targetDate ? targetDate.getTime() - today.getTime() : 0;
  const days = Math.max(Math.ceil(diffTime / (1000 * 60 * 60 * 24)), 0);

  const formattedDate = targetDate
    ? targetDate.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';
  const capitalizedDate = formattedDate ? formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1) : '';

  const spent = expenses
    .filter((e: any) => e.status === 'paid' || e.status === 'Pago')
    .reduce((a, b) => a + b.amount, 0);
  const committed = expenses.reduce((a, b) => a + b.amount, 0);
  const budgetValue = wedding?.budget || 0;
  const budgetPct = budgetValue > 0 ? Math.min(Math.round((committed / budgetValue) * 100), 100) : 0;

  const doneTasks = tasks.filter((t: any) => t.completed).length;
  const taskPct = tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const contractedVendors = vendors.filter((v: any) => v.status === 'contracted' || v.status === 'Contratado').length;
  const vendorPct = vendors.length > 0 ? Math.round((contractedVendors / vendors.length) * 100) : 0;

  const upcomingTasks = tasks.filter((t: any) => !t.completed).slice(0, 4);

  const budgetByCategory = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>);

  const budgetEntries = Object.entries(budgetByCategory);
  const maxCategoryValue = Math.max(...Object.values(budgetByCategory), 1);

  return (
    <div className="mx-auto w-full max-w-7xl min-w-0 space-y-5 pb-10 sm:space-y-8 sm:pb-12 animate-fade-in">
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Olá, {wedding?.bride || 'Convidado(a)'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {wedding ? `Faltam ${days} dias para o seu casamento.` : 'Cadastre os dados do seu casamento para começar.'}
          </p>
        </div>
        <EditWeddingDialog initialData={wedding || undefined} onSave={(updated) => setWedding(updated)}>
          <span className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-xs font-semibold text-foreground shadow-sm transition hover:bg-muted/60 sm:w-auto">
            <Pencil size={14} /> {wedding ? 'Editar casamento' : 'Adicionar casamento'}
          </span>
        </EditWeddingDialog>
      </div>

      <div
        className="relative overflow-hidden rounded-3xl p-5 text-white shadow-xl sm:p-8"
        style={{
          background: 'linear-gradient(120deg, oklch(0.55 0.09 15), oklch(0.45 0.06 350))',
        }}
      >
        <div className="absolute -right-10 -top-10 size-60 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute bottom-0 right-4 opacity-20 sm:right-12">
          <CalendarHeart className="size-28 sm:size-44" />
        </div>
        <div className="relative min-w-0">
          <div className="font-sans text-xs font-semibold uppercase tracking-widest text-rose-100 sm:text-sm">
            {wedding ? `${wedding.bride.toUpperCase()} & ${wedding.groom.toUpperCase()}` : 'MEU CASAMENTO'}
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-3 sm:gap-4">
            <span className="font-display text-5xl font-extrabold tracking-tight sm:text-7xl">
              {wedding ? days : '--'}
            </span>
            <span className="text-sm font-medium text-rose-100 sm:text-base">dias para o sim</span>
          </div>
          <div className="mt-3 font-display text-sm capitalize text-rose-50 sm:text-base">
            {wedding ? `${capitalizedDate} · ${wedding.venue}` : 'Clique em "Adicionar casamento" para configurar.'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate?.('financeiro')}
          className="group w-full min-w-0 cursor-pointer rounded-3xl border border-border bg-card p-4 text-left shadow-sm transition hover:shadow-md sm:p-6"
        >
          <div className="flex items-center justify-between">
            <div className="grid size-10 place-items-center rounded-2xl bg-rose-50 text-rose-600">
              <Wallet size={20} />
            </div>
            <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:text-foreground" />
          </div>
          <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Orçamento Comprometido
          </div>
          <div className="mt-1 font-display text-xl font-bold text-foreground sm:text-2xl">
            {loading ? '...' : `R$ ${committed.toLocaleString('pt-BR')}`}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">De R$ {budgetValue.toLocaleString('pt-BR')} planejados</div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${budgetPct}%` }} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('tarefas')}
          className="group w-full min-w-0 cursor-pointer rounded-3xl border border-border bg-card p-4 text-left shadow-sm transition hover:shadow-md sm:p-6"
        >
          <div className="flex items-center justify-between">
            <div className="grid size-10 place-items-center rounded-2xl bg-purple-50 text-purple-600">
              <CheckSquare size={20} />
            </div>
            <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:text-foreground" />
          </div>
          <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tarefas</div>
          <div className="mt-1 font-display text-xl font-bold text-foreground sm:text-2xl">
            {loading ? '...' : `${doneTasks}/${tasks.length}`}
          </div>
          <div className="mt-1 text-xs font-medium text-purple-600">{taskPct}% concluídas no Kanban</div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-purple-600" style={{ width: `${taskPct}%` }} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('fornecedores')}
          className="group w-full min-w-0 cursor-pointer rounded-3xl border border-border bg-card p-4 text-left shadow-sm transition hover:shadow-md sm:p-6"
        >
          <div className="flex items-center justify-between">
            <div className="grid size-10 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Users size={20} />
            </div>
            <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:text-foreground" />
          </div>
          <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Fornecedores</div>
          <div className="mt-1 font-display text-xl font-bold text-foreground sm:text-2xl">
            {loading ? '...' : `${contractedVendors} / ${vendors.length}`}
          </div>
          <div className="mt-1 text-xs font-medium text-indigo-600">{vendorPct}% contratos fechados</div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-indigo-600" style={{ width: `${vendorPct}%` }} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('financeiro')}
          className="group w-full min-w-0 cursor-pointer rounded-3xl border border-border bg-card p-4 text-left shadow-sm transition hover:shadow-md sm:p-6"
        >
          <div className="flex items-center justify-between">
            <div className="grid size-10 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
              <TrendingUp size={20} />
            </div>
            <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:text-foreground" />
          </div>
          <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Pago</div>
          <div className="mt-1 font-display text-xl font-bold text-foreground sm:text-2xl">
            {loading ? '...' : `R$ ${spent.toLocaleString('pt-BR')}`}
          </div>
          <div className="mt-1 text-xs font-medium text-emerald-600">Baixas realizadas</div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-600"
              style={{ width: `${budgetValue > 0 ? Math.min(Math.round((spent / budgetValue) * 100), 100) : 0}%` }}
            />
          </div>
        </button>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-foreground">Próximas tarefas</h3>
            <button
              type="button"
              onClick={() => onNavigate?.('tarefas')}
              className="flex shrink-0 cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Ver todas <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="space-y-3">
            {upcomingTasks.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">Nenhuma tarefa pendente no momento.</p>
            ) : (
              upcomingTasks.map((t: any) => (
                <div
                  key={t.id}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-border bg-muted/50 p-3.5 sm:p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="size-2 shrink-0 rounded-full bg-primary" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{t.title}</p>
                      <span className="text-xs text-muted-foreground">
                        {t.dueDate ? new Date(t.dueDate).toLocaleDateString('pt-BR') : 'Sem data'}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground sm:px-3">
                    {t.category || 'Geral'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <h3 className="font-display text-lg font-bold text-foreground">Para onde vai o orçamento</h3>
          <div className="space-y-4 pt-1">
            {budgetEntries.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">Nenhum orçamento lançado ainda.</p>
            ) : (
              budgetEntries.map(([category, value]) => {
                const percentage = Math.min(Math.round((value / maxCategoryValue) * 100), 100);
                return (
                  <div key={category} className="min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-medium text-foreground">{category}</span>
                      <span className="shrink-0 font-bold text-foreground">R$ {value.toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};