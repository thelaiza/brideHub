import React, { useState, useEffect } from 'react';
import { Plus, CheckSquare, Clock, AlertCircle, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { NewTaskDialog } from '../components/dialogs/NewTaskDialog';
import { EditTaskDialog } from '../components/dialogs/EditTaskDialog';
import type { Task } from '../types';
import { api } from '../services/api';

type TaskStatus = 'todo' | 'doing' | 'done';

const getStatusColorClass = (status: Task['status']): string => {
  if (status === 'done') return 'text-emerald-600 font-medium';
  if (status === 'doing') return 'text-blue-600 font-medium';
  return 'text-amber-600 font-medium';
};

export const TarefasPage: React.FC = () => {
  const [isTaskOpen, setIsTaskOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/api/tasks');
      setTasks(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar tarefas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchTasks();
  }, []);

  useEffect(() => {
    const handleClickOutside = () => setActiveMenuId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleAddTask = async (newTask: Omit<Task, 'id'>) => {
    try {
      const response = await api.post('/api/tasks', {
        title: newTask.title,
        category: newTask.category,
        dueDate: newTask.dueDate || null,
        status: newTask.status || 'todo',
      });

      setTasks([response.data, ...tasks]);
      setIsTaskOpen(false);
    } catch (error) {
      console.error('Erro ao criar tarefa:', error);
    }
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    setEditingTask(null);
  };

  const handleDeleteTask = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Tem certeza que deseja excluir esta tarefa?')) return;

    try {
      await api.delete(`/api/tasks/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
      setActiveMenuId(null);
    } catch (error) {
      console.error('Erro ao deletar tarefa:', error);
    }
  };

  const updateTaskStatus = async (taskId: string, targetStatus: TaskStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetStatus) return;

    const isCompleted = targetStatus === 'done';

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: targetStatus, completed: isCompleted } : t))
    );

    try {
      await api.patch(`/api/tasks/${taskId}`, {
        status: targetStatus,
        completed: isCompleted,
      });
    } catch (error) {
      console.error('Erro ao atualizar status da tarefa:', error);
      void fetchTasks();
    }
  };

  const handleDropTask = async (targetStatus: TaskStatus, e: React.DragEvent) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;
    await updateTaskStatus(taskId, targetStatus);
  };

  const renderTaskCard = (task: Task) => {
    const isMenuOpen = activeMenuId === task.id;
    const statusColorClass = getStatusColorClass(task.status);

    return (
      <div
        key={task.id}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', task.id);
        }}
        className="relative min-w-0 cursor-grab space-y-2 rounded-2xl border border-border bg-card p-3.5 shadow-sm transition-colors hover:border-ring active:cursor-grabbing sm:p-4"
      >
        <div className="flex items-start justify-between gap-2">
          <span className="truncate rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
            {task.category || 'Geral'}
          </span>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveMenuId(isMenuOpen ? null : task.id);
              }}
              aria-label="Ações da tarefa"
              className="cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <MoreVertical size={16} />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 top-7 z-20 w-36 rounded-xl border border-border bg-card py-1.5 shadow-xl animate-fade-in">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingTask(task);
                    setActiveMenuId(null);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <Edit2 size={14} className="text-muted-foreground" />
                  Editar tarefa
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    void handleDeleteTask(task.id, e);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
                >
                  <Trash2 size={14} />
                  Excluir tarefa
                </button>
              </div>
            )}
          </div>
        </div>

        <p
          className={`break-words text-sm font-semibold text-foreground ${
            task.status === 'done' ? 'text-muted-foreground line-through' : ''
          }`}
        >
          {task.title}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-xs text-muted-foreground">
          <span>
            Vencimento:{' '}
            {task.dueDate
              ? new Date(`${task.dueDate.split('T')[0]}T00:00:00`).toLocaleDateString('pt-BR')
              : 'Sem data'}
          </span>
          <select
            aria-label={`Status da tarefa ${task.title}`}
            value={task.status}
            onChange={(e) => {
              void updateTaskStatus(task.id, e.target.value as TaskStatus);
            }}
            onClick={(e) => e.stopPropagation()}
            className={`cursor-pointer rounded-lg border border-border bg-muted/60 px-2 py-1 text-xs focus:border-ring focus:outline-none ${statusColorClass}`}
          >
            <option value="todo" className="bg-card text-amber-600">
              Pendente
            </option>
            <option value="doing" className="bg-card text-blue-600">
              Em andamento
            </option>
            <option value="done" className="bg-card text-emerald-600">
              Concluído
            </option>
          </select>
        </div>
      </div>
    );
  };

  return (
    <div className="min-w-0 space-y-5 sm:space-y-8 animate-fade-in">
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Quadro de Tarefas
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Organize o fluxo de preparativos do casamento por etapas e prioridades.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsTaskOpen(true)}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 sm:w-auto"
        >
          <Plus size={18} /> Nova Tarefa
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Carregando tarefas...</div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 items-start gap-4 sm:gap-6 md:grid-cols-3">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              void handleDropTask('todo', e);
            }}
            className="min-h-[260px] min-w-0 space-y-4 rounded-3xl border border-border bg-muted/70 p-3.5 sm:min-h-[350px] sm:p-4"
          >
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <Clock size={18} className="shrink-0 text-amber-500" />
                <h4 className="text-sm font-bold text-foreground">Pendentes</h4>
              </div>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-foreground">
                {tasks.filter((t) => t.status === 'todo').length}
              </span>
            </div>
            <div className="space-y-3">
              {tasks.filter((t) => t.status === 'todo').length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  Nenhuma tarefa pendente.
                </p>
              ) : (
                tasks.filter((t) => t.status === 'todo').map(renderTaskCard)
              )}
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              void handleDropTask('doing', e);
            }}
            className="min-h-[260px] min-w-0 space-y-4 rounded-3xl border border-border bg-muted/70 p-3.5 sm:min-h-[350px] sm:p-4"
          >
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} className="shrink-0 text-rose-500" />
                <h4 className="text-sm font-bold text-foreground">Em Andamento</h4>
              </div>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-foreground">
                {tasks.filter((t) => t.status === 'doing').length}
              </span>
            </div>
            <div className="space-y-3">
              {tasks.filter((t) => t.status === 'doing').length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  Nenhuma tarefa em andamento.
                </p>
              ) : (
                tasks.filter((t) => t.status === 'doing').map(renderTaskCard)
              )}
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              void handleDropTask('done', e);
            }}
            className="min-h-[260px] min-w-0 space-y-4 rounded-3xl border border-border bg-muted/70 p-3.5 sm:min-h-[350px] sm:p-4"
          >
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <CheckSquare size={18} className="shrink-0 text-emerald-500" />
                <h4 className="text-sm font-bold text-foreground">Concluído</h4>
              </div>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-foreground">
                {tasks.filter((t) => t.status === 'done').length}
              </span>
            </div>
            <div className="space-y-3">
              {tasks.filter((t) => t.status === 'done').length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  Nenhuma tarefa concluída.
                </p>
              ) : (
                tasks.filter((t) => t.status === 'done').map(renderTaskCard)
              )}
            </div>
          </div>
        </div>
      )}

      <NewTaskDialog
        isOpen={isTaskOpen}
        onClose={() => setIsTaskOpen(false)}
        onSave={handleAddTask}
      />

      <EditTaskDialog
        isOpen={!!editingTask}
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={handleUpdateTask}
      />
    </div>
  );
};