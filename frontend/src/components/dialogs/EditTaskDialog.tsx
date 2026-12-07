import React, { useState, useEffect } from 'react';
import { X, Calendar, Tag, FileText } from 'lucide-react';
import { api } from '../../services/api';
import type { Task } from '../../types';

interface EditTaskDialogProps {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
  onSave: (updatedTask: Task) => void;
}

export const EditTaskDialog: React.FC<EditTaskDialogProps> = ({ isOpen, task, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<'todo' | 'doing' | 'done'>('todo');
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setCategory(task.category || '');
      setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
      setStatus(task.status || 'todo');
    }
  }, [task]);

  if (!isOpen || !task) return null;

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.patch(`/api/tasks/${task.id}`, {
        title,
        description,
        category,
        dueDate: dueDate || null,
        status,
      });

      onSave(response.data);
      onClose();
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm sm:p-4 animate-fade-in">
      <div className="my-auto max-h-[90dvh] w-full max-w-md min-w-0 space-y-4 overflow-y-auto rounded-3xl border border-border bg-card p-4 shadow-2xl sm:space-y-6 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-foreground sm:text-xl">Editar Tarefa</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="shrink-0 cursor-pointer rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="min-w-0">
            <label
              htmlFor="edit-task-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Título da Tarefa
            </label>
            <div className="relative">
              <FileText
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={18}
              />
              <input
                id="edit-task-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 py-3 pl-11 pr-4 text-sm text-foreground focus:border-ring focus:outline-none"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="edit-task-description"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Descrição
            </label>
            <textarea
              id="edit-task-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full min-w-0 resize-none rounded-2xl border border-border bg-muted/50 px-4 py-3 text-sm text-foreground focus:border-ring focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="edit-task-category"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Categoria
              </label>
              <div className="relative">
                <Tag
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={18}
                />
                <select
                  id="edit-task-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-w-0 cursor-pointer appearance-none rounded-2xl border border-border bg-muted/50 py-3 pl-11 pr-4 text-sm text-foreground focus:border-ring focus:outline-none"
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
                htmlFor="edit-task-status"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Status
              </label>
              <select
                id="edit-task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'todo' | 'doing' | 'done')}
                className="w-full min-w-0 cursor-pointer rounded-2xl border border-border bg-muted/50 px-4 py-3 text-sm text-foreground focus:border-ring focus:outline-none"
              >
                <option value="todo" className="bg-card text-foreground">
                  Pendentes
                </option>
                <option value="doing" className="bg-card text-foreground">
                  Em Andamento
                </option>
                <option value="done" className="bg-card text-foreground">
                  Concluído
                </option>
              </select>
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="edit-task-due-date"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Vencimento
            </label>
            <div className="relative">
              <Calendar
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={18}
              />
              <input
                id="edit-task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-w-0 rounded-2xl border border-border bg-muted/50 py-3 pl-11 pr-4 text-sm text-foreground focus:border-ring focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-4 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full cursor-pointer rounded-2xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:w-auto"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 disabled:opacity-50 sm:w-auto"
            >
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};