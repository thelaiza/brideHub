import React, { useState, useEffect } from 'react';
import { X, CheckSquare, Calendar, Tag, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import type { Task } from '../../types';

interface NewTaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id'>) => void;
}

type TaskPriority = 'Baixa' | 'Média' | 'Alta';

export const NewTaskDialog: React.FC<NewTaskDialogProps> = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [priority, setPriority] = useState<TaskPriority>('Média');
  const [dueDate, setDueDate] = useState('');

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
      title,
      category,
      dueDate,
      status: 'todo',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm sm:p-4 animate-fade-in">
      <div className="my-auto max-h-[90dvh] w-full max-w-md min-w-0 space-y-4 overflow-y-auto rounded-3xl border border-slate-100 bg-white p-4 shadow-2xl dark:border-slate-800 sm:space-y-6 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-800 sm:text-xl">Nova Tarefa</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="shrink-0 cursor-pointer rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="min-w-0">
            <label
              htmlFor="new-task-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Título da Tarefa
            </label>
            <div className="relative">
              <CheckSquare
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                id="new-task-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Definir paleta de cores"
                className="w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="new-task-category"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Categoria
              </label>
              <div className="relative">
                <Tag
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <select
                  id="new-task-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-w-0 cursor-pointer appearance-none rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 focus:border-rose-500 focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-white text-slate-800">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="new-task-priority"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Prioridade
              </label>
              <div className="relative">
                <AlertCircle
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <select
                  id="new-task-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full min-w-0 cursor-pointer appearance-none rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 focus:border-rose-500 focus:outline-none"
                >
                  <option value="Baixa" className="bg-white text-slate-800">
                    Baixa
                  </option>
                  <option value="Média" className="bg-white text-slate-800">
                    Média
                  </option>
                  <option value="Alta" className="bg-white text-slate-800">
                    Alta
                  </option>
                </select>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="new-task-due-date"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Vencimento
            </label>
            <div className="relative">
              <Calendar
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                id="new-task-due-date"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-4 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full cursor-pointer rounded-2xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 sm:w-auto"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="w-full cursor-pointer rounded-2xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 transition-all hover:bg-rose-700 sm:w-auto"
            >
              Adicionar Tarefa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};