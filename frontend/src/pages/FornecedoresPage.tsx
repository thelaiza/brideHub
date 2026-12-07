import React, { useState, useEffect } from 'react';
import { Plus, Search, Phone, Mail, MapPin, CheckCircle2, Clock, Trash2, Pencil, Filter, Receipt } from 'lucide-react';
import { NewVendorDialog } from '../components/dialogs/NewVendorDialog';
import { EditVendorDialog } from '../components/dialogs/EditVendorDialog';
import type { Vendor } from '../types';
import { api } from '../services/api';

const isPaidExpense = (status: string): boolean => {
  const normalized = status.toLowerCase();
  return normalized === 'paid' || normalized === 'pago';
};

export const FornecedoresPage: React.FC = () => {
  const [isVendorOpen, setIsVendorOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [categories, setCategories] = useState<string[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/categories');
      setCategories(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await api.get('/api/vendors');
      setVendors(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar fornecedores:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchCategories();
    void fetchVendors();
  }, []);

  const handleAddVendor = async (newVendor: Omit<Vendor, 'id'>) => {
    try {
      const response = await api.post('/api/vendors', {
        name: newVendor.name,
        category: newVendor.category,
        phone: newVendor.phone,
        email: newVendor.email,
        status: newVendor.status,
        cost: Number(newVendor.cost || 0),
      });

      setVendors([response.data, ...vendors]);
      setIsVendorOpen(false);
    } catch (error) {
      console.error('Erro ao criar fornecedor:', error);
    }
  };

  const handleUpdateVendor = (updatedVendor: Vendor) => {
    setVendors(vendors.map((v) => (v.id === updatedVendor.id ? updatedVendor : v)));
  };

  const handleDeleteVendor = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este fornecedor?')) return;
    try {
      await api.delete(`/api/vendors/${id}`);
      setVendors(vendors.filter((v) => v.id !== id));
    } catch (error) {
      console.error('Erro ao deletar fornecedor:', error);
    }
  };

  const filteredVendors = vendors.filter((vendor) => {
    const matchesSearch =
      vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'Todas' || vendor.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const renderVendorListContent = () => {
    if (loading) {
      return <div className="py-12 text-center text-sm text-muted-foreground">Carregando fornecedores...</div>;
    }

    if (filteredVendors.length === 0) {
      return <div className="py-12 text-center text-sm text-muted-foreground">Nenhum fornecedor encontrado.</div>;
    }

    return (
      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredVendors.map((vendor) => {
          const linkedExpenses = vendor.expenses || [];
          const totalExpenses = linkedExpenses.length;
          const paidExpenses = linkedExpenses.filter((exp) => isPaidExpense(exp.status)).length;
          const expensesLabel = totalExpenses === 1 ? '1 despesa' : `${totalExpenses} despesas`;
          const paidLabel = paidExpenses === 1 ? '1 paga' : `${paidExpenses} pagas`;

          return (
            <div
              key={vendor.id}
              className="flex min-w-0 flex-col justify-between rounded-3xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-6"
            >
              <div className="min-w-0">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-semibold uppercase tracking-wider text-primary">
                      {vendor.category}
                    </span>
                    <h4 className="mt-0.5 break-words text-lg font-bold text-foreground">{vendor.name}</h4>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      vendor.status === 'Contratado'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {vendor.status === 'Contratado' ? <CheckCircle2 size={12} /> : <Clock size={12} />}{' '}
                    {vendor.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <div className="flex min-w-0 items-center gap-2">
                    <Phone size={14} className="shrink-0 text-muted-foreground" />
                    <span className="truncate">{vendor.phone || 'Não informado'}</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2">
                    <Mail size={14} className="shrink-0 text-muted-foreground" />
                    <span className="truncate">{vendor.email || 'E-mail não informado'}</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2">
                    <MapPin size={14} className="shrink-0 text-muted-foreground" />
                    <span className="truncate">Joinville, SC</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2 pt-1 text-xs font-medium text-foreground/80">
                    <Receipt size={14} className="shrink-0 text-primary" />
                    <span className="truncate">
                      {totalExpenses === 0
                        ? 'Nenhuma despesa vinculada'
                        : `${expensesLabel} · ${paidLabel}`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
                <div className="min-w-0">
                  <span className="block text-xs text-muted-foreground">
                    {vendor.status === 'Contratado' ? 'Custo Total' : 'Custo Previsto'}
                  </span>
                  <span className="truncate text-base font-bold text-foreground">
                    R$ {Number(vendor.cost || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingVendor(vendor)}
                    className="cursor-pointer rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                    title="Editar fornecedor"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteVendor(vendor.id)}
                    className="cursor-pointer rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
                    title="Excluir fornecedor"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-w-0 space-y-5 sm:space-y-8 animate-fade-in">
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Gestão de Fornecedores
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Acompanhe contratos, orçamentos e meios de contato dos parceiros do casamento.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsVendorOpen(true)}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 sm:w-auto"
        >
          <Plus size={18} /> Novo Fornecedor
        </button>
      </div>

      <div className="flex min-w-0 flex-col items-stretch gap-3 rounded-3xl border border-border bg-card p-3.5 shadow-sm sm:gap-4 sm:p-4 md:flex-row md:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome do fornecedor ou categoria (ex: Buffet, Fotógrafo)..."
            className="w-full rounded-2xl border border-border bg-muted/50 py-2.5 pl-11 pr-4 text-sm text-foreground transition-colors focus:border-ring focus:outline-none"
          />
        </div>

        <div className="relative w-full shrink-0 md:w-72">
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
      </div>

      {renderVendorListContent()}

      <NewVendorDialog
        isOpen={isVendorOpen}
        onClose={() => setIsVendorOpen(false)}
        onSave={handleAddVendor}
      />

      <EditVendorDialog
        isOpen={!!editingVendor}
        onClose={() => setEditingVendor(null)}
        vendor={editingVendor}
        onSave={handleUpdateVendor}
      />
    </div>
  );
};