import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, CheckCircle2, Clock, X, Trash2, Pencil, Store } from 'lucide-react';
import { NewExpenseDialog } from '../components/dialogs/NewExpenseDialog';
import { EditExpenseDialog } from '../components/dialogs/EditExpenseDialog';
import type { Expense } from '../types';
import { api } from '../services/api';

const toUiStatus = (apiStatus?: string): 'Pendente' | 'Pago' => {
  return apiStatus === 'paid' ? 'Pago' : 'Pendente';
};

const toApiStatus = (uiStatus: 'Pendente' | 'Pago'): 'pending' | 'paid' => {
  return uiStatus === 'Pago' ? 'paid' : 'pending';
};

export const FinanceiroPage: React.FC = () => {
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [categories, setCategories] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/categories');
      setCategories(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
    }
  };

  const fetchExpenses = async () => {
    try {
      const response = await api.get('/api/expenses');
      const mappedExpenses = (response.data || []).map((exp: any) => ({
        ...exp,
        status: toUiStatus(exp.status),
      }));
      setExpenses(mappedExpenses);
    } catch (error) {
      console.error('Erro ao carregar despesas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchCategories();
    void fetchExpenses();
  }, []);

  const handleAddExpense = async (newExpense: Omit<Expense, 'id'>) => {
    try {
      const response = await api.post('/api/expenses', {
        title: newExpense.title,
        category: newExpense.category,
        amount: Number(newExpense.amount),
        dueDate: newExpense.dueDate || null,
        status: toApiStatus(newExpense.status),
        vendorId: newExpense.vendorId || null,
      });

      const createdExpense = {
        ...response.data,
        status: toUiStatus(response.data.status),
      };

      setExpenses([createdExpense, ...expenses]);
      setIsExpenseOpen(false);
    } catch (error) {
      console.error('Erro ao criar despesa:', error);
    }
  };

  const handleUpdateExpense = (updatedExpense: Expense) => {
    const mappedUpdated = {
      ...updatedExpense,
      status: toUiStatus(updatedExpense.status),
    };
    setExpenses(expenses.map((exp) => (exp.id === mappedUpdated.id ? mappedUpdated : exp)));
  };

  const handleToggleStatus = async (id: string, currentStatus: 'Pendente' | 'Pago') => {
    const nextUiStatus = currentStatus === 'Pago' ? 'Pendente' : 'Pago';
    const nextApiStatus = toApiStatus(nextUiStatus);

    try {
      await api.patch(`/api/expenses/${id}`, { status: nextApiStatus });
      setExpenses(expenses.map((exp) => (exp.id === id ? { ...exp, status: nextUiStatus } : exp)));
    } catch (error) {
      console.error('Erro ao atualizar status da despesa:', error);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir esta despesa?')) return;
    try {
      await api.delete(`/api/expenses/${id}`);
      setExpenses(expenses.filter((exp) => exp.id !== id));
    } catch (error) {
      console.error('Erro ao deletar despesa:', error);
    }
  };

  const filteredExpenses = expenses.filter((expense) => {
    const normalizedSearch = searchTerm.toLowerCase();
    const matchesSearch =
      expense.title.toLowerCase().includes(normalizedSearch) ||
      expense.category.toLowerCase().includes(normalizedSearch) ||
      (expense.vendor?.name || '').toLowerCase().includes(normalizedSearch);
    const matchesCategory = selectedCategory === 'Todas' || expense.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const renderExpensesTableBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground sm:px-6">
            Carregando despesas...
          </td>
        </tr>
      );
    }

    if (filteredExpenses.length === 0) {
      return (
        <tr>
          <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground sm:px-6">
            Nenhuma despesa encontrada.
          </td>
        </tr>
      );
    }

    return filteredExpenses.map((expense) => (
      <tr key={expense.id} className="transition-colors hover:bg-muted/30">
        <td className="min-w-[160px] px-3.5 py-3.5 sm:px-6 sm:py-4">
          <div className="font-semibold text-foreground">{expense.title}</div>
          {expense.vendor?.name && (
            <div className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Store size={12} className="shrink-0 text-primary" />
              <span className="truncate">{expense.vendor.name}</span>
            </div>
          )}
        </td>
        <td className="whitespace-nowrap px-3.5 py-3.5 sm:px-6 sm:py-4">
          <span className="inline-block rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
            {expense.category}
          </span>
        </td>
        <td className="whitespace-nowrap px-3.5 py-3.5 font-bold text-foreground sm:px-6 sm:py-4">
          R$ {Number(expense.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </td>
        <td className="whitespace-nowrap px-3.5 py-3.5 text-muted-foreground sm:px-6 sm:py-4">
          {expense.dueDate
            ? new Date(`${expense.dueDate.split('T')[0]}T00:00:00`).toLocaleDateString('pt-BR')
            : 'Sem data'}
        </td>
        <td className="whitespace-nowrap px-3.5 py-3.5 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={() => handleToggleStatus(expense.id, expense.status)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-transform hover:scale-105 ${
              expense.status === 'Pago' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
            title="Clique para alternar o status"
          >
            {expense.status === 'Pago' ? <CheckCircle2 size={14} /> : <Clock size={14} />}{' '}
            {expense.status}
          </button>
        </td>
        <td className="whitespace-nowrap px-3.5 py-3.5 text-right sm:px-6 sm:py-4">
          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setEditingExpense(expense)}
              className="cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors hover:text-primary"
              title="Editar despesa"
            >
              <Pencil size={16} />
            </button>
            <button
              type="button"
              onClick={() => handleDeleteExpense(expense.id)}
              className="cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors hover:text-red-500"
              title="Excluir despesa"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </td>
      </tr>
    ));
  };

  return (
    <div className="min-w-0 space-y-5 sm:space-y-8 animate-fade-in">
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Controle Financeiro
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie despesas, custos e acompanhe o que falta pagar do casamento.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsExpenseOpen(true)}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 sm:w-auto"
        >
          <Plus size={18} /> Nova Despesa
        </button>
      </div>

      <div className="flex min-w-0 flex-col items-stretch gap-3 rounded-3xl border border-border bg-card p-3.5 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:p-4">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar despesa, fornecedor ou categoria..."
            className="w-full rounded-2xl border border-border bg-muted/50 py-2.5 pl-11 pr-4 text-sm text-foreground transition-colors focus:border-ring focus:outline-none"
          />
        </div>

        <div className="relative w-full shrink-0 sm:w-72">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full cursor-pointer appearance-none rounded-2xl border border-border bg-muted/50 py-2.5 pl-11 pr-4 text-sm text-foreground transition-colors focus:border-ring focus:outline-none"
          >
            <option value="Todas" className="bg-card text-foreground">
              Todas as Categorias
            </option>
            {categories.map((cat) => (
              <option key={cat} value={cat} className="bg-card text-foreground">
                {cat}
              </option>
            ))}
          </select>
        </div>

        {selectedCategory !== 'Todas' && (
          <button
            type="button"
            onClick={() => setSelectedCategory('Todas')}
            className="flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl p-2 text-xs text-muted-foreground hover:text-foreground"
            title="Limpar filtro"
          >
            <X size={16} /> Limpar
          </button>
        )}
      </div>

      <div className="min-w-0 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-3.5 py-3.5 sm:px-6 sm:py-4">Descrição</th>
                <th className="whitespace-nowrap px-3.5 py-3.5 sm:px-6 sm:py-4">Categoria</th>
                <th className="whitespace-nowrap px-3.5 py-3.5 sm:px-6 sm:py-4">Valor</th>
                <th className="whitespace-nowrap px-3.5 py-3.5 sm:px-6 sm:py-4">Vencimento</th>
                <th className="whitespace-nowrap px-3.5 py-3.5 sm:px-6 sm:py-4">Status</th>
                <th className="whitespace-nowrap px-3.5 py-3.5 text-right sm:px-6 sm:py-4">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">{renderExpensesTableBody()}</tbody>
          </table>
        </div>
      </div>

      <NewExpenseDialog
        isOpen={isExpenseOpen}
        onClose={() => setIsExpenseOpen(false)}
        onSave={handleAddExpense}
      />

      <EditExpenseDialog
        isOpen={!!editingExpense}
        onClose={() => setEditingExpense(null)}
        expense={editingExpense}
        onSave={handleUpdateExpense}
      />
    </div>
  );
};