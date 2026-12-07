import React, { useState, useEffect } from 'react';
import { X, Users, Tag, Phone, Mail, DollarSign } from 'lucide-react';
import { api } from '../../services/api';
import type { Vendor } from '../../types';

interface NewVendorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vendor: Omit<Vendor, 'id'>) => void;
}

type VendorStatus = 'Contratado' | 'Orçamento' | 'Pesquisando';

export const NewVendorDialog: React.FC<NewVendorDialogProps> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cost, setCost] = useState('');
  const [status, setStatus] = useState<VendorStatus>('Orçamento');

  useEffect(() => {
    if (isOpen) {
      api
        .get('/api/categories')
        .then((res) => {
          const list: string[] = res.data || [];
          setCategories(list);
          setCategory((current) => current || list[0] || '');
        })
        .catch((err) => console.error('Erro ao carregar categorias:', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSave({
      name,
      category,
      phone,
      email,
      cost: Number.parseFloat(cost) || 0,
      status,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm sm:p-4 animate-fade-in">
      <div className="my-auto max-h-[90dvh] w-full max-w-md min-w-0 space-y-4 overflow-y-auto rounded-3xl border border-border bg-card p-4 shadow-2xl sm:space-y-6 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-foreground sm:text-xl">
            Novo Fornecedor
          </h3>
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
              htmlFor="new-vendor-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Nome da Empresa / Profissional
            </label>
            <div className="relative">
              <Users
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={18}
              />
              <input
                id="new-vendor-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Boulevard Eventos"
                className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 py-2.5 pl-11 pr-4 text-sm text-foreground focus:border-ring focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="new-vendor-category"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Categoria
              </label>
              <div className="relative">
                <Tag
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={18}
                />
                <select
                  id="new-vendor-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-w-0 cursor-pointer appearance-none rounded-2xl border border-border bg-muted/50 py-2.5 pl-11 pr-4 text-sm text-foreground focus:border-ring focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-card text-foreground">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="new-vendor-cost"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Custo Estimado
              </label>
              <div className="relative">
                <DollarSign
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={18}
                />
                <input
                  id="new-vendor-cost"
                  type="number"
                  step="0.01"
                  required
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="0,00"
                  className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 py-2.5 pl-11 pr-4 text-sm text-foreground focus:border-ring focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="new-vendor-phone"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Telefone
              </label>
              <div className="relative">
                <Phone
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={18}
                />
                <input
                  id="new-vendor-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(47) 99999-9999"
                  className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 py-2.5 pl-11 pr-4 text-sm text-foreground focus:border-ring focus:outline-none"
                />
              </div>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="new-vendor-status"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Status
              </label>
              <select
                id="new-vendor-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as VendorStatus)}
                className="w-full min-w-0 cursor-pointer rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none sm:px-4"
              >
                <option value="Orçamento" className="bg-card text-foreground">
                  Orçamento
                </option>
                <option value="Contratado" className="bg-card text-foreground">
                  Contratado
                </option>
                <option value="Pesquisando" className="bg-card text-foreground">
                  Pesquisando
                </option>
              </select>
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="new-vendor-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              E-mail
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={18}
              />
              <input
                id="new-vendor-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contato@fornecedor.com"
                className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 py-2.5 pl-11 pr-4 text-sm text-foreground focus:border-ring focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-4 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full cursor-pointer rounded-2xl border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:w-auto"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="w-full cursor-pointer rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 sm:w-auto"
            >
              Salvar Fornecedor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};