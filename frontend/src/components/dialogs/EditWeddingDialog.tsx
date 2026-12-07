import React, { useState, useEffect } from 'react';
import { X, Calendar, Heart, MapPin, DollarSign } from 'lucide-react';
import { api } from '../../services/api';

interface EditWeddingDialogProps {
  children: React.ReactNode;
  onSave?: (data: any) => void;
  initialData?: {
    bride: string;
    groom: string;
    date: string;
    venue: string;
    budget: number;
  } | null;
}

export const EditWeddingDialog: React.FC<EditWeddingDialogProps> = ({ children, onSave, initialData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [bride, setBride] = useState('');
  const [groom, setGroom] = useState('');
  const [date, setDate] = useState('');
  const [venue, setVenue] = useState('');
  const [budget, setBudget] = useState('');

  useEffect(() => {
    if (initialData) {
      setBride(initialData.bride || '');
      setGroom(initialData.groom || '');
      setDate(initialData.date ? initialData.date.split('T')[0] : '');
      setVenue(initialData.venue || '');
      setBudget(initialData.budget ? initialData.budget.toString() : '');
    } else {
      setBride('');
      setGroom('');
      setDate('');
      setVenue('');
      setBudget('');
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    try {
      const response = await api.put('/api/wedding', {
        bride,
        groom,
        date,
        venue,
        budget: Number.parseFloat(budget) || 0,
      });

      if (onSave) {
        onSave(response.data);
      }
      setIsOpen(false);
    } catch (error) {
      console.error('Erro ao salvar dados do casamento:', error);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex w-full cursor-pointer items-center justify-center border-none bg-transparent p-0 text-left sm:inline-block sm:w-auto"
      >
        {children}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm sm:p-4 animate-fade-in">
          <div className="my-auto max-h-[90dvh] w-full max-w-md min-w-0 space-y-4 overflow-y-auto rounded-3xl border border-slate-100 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:space-y-6 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white sm:text-xl">
                Editar Dados do Casamento
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fechar modal"
                className="shrink-0 cursor-pointer rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="edit-bride-input"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Noiva
                  </label>
                  <div className="relative">
                    <Heart
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      size={16}
                    />
                    <input
                      id="edit-bride-input"
                      type="text"
                      required
                      value={bride}
                      onChange={(e) => setBride(e.target.value)}
                      className="w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-800 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="edit-groom-input"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Noivo
                  </label>
                  <div className="relative">
                    <Heart
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      size={16}
                    />
                    <input
                      id="edit-groom-input"
                      type="text"
                      required
                      value={groom}
                      onChange={(e) => setGroom(e.target.value)}
                      className="w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-800 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="edit-date-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Data do Casamento
                </label>
                <div className="relative">
                  <Calendar
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <input
                    id="edit-date-input"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-800 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="edit-venue-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Local / Cidade
                </label>
                <div className="relative">
                  <MapPin
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <input
                    id="edit-venue-input"
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-800 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="edit-budget-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Orçamento Total (R$)
                </label>
                <div className="relative">
                  <DollarSign
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <input
                    id="edit-budget-input"
                    type="number"
                    step="0.01"
                    required
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-800 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-full cursor-pointer rounded-2xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:w-auto"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-2xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 transition-all hover:bg-rose-700 sm:w-auto"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};