import React from 'react';
import { Home, DollarSign, Users, CheckSquare, UserCheck, Armchair, LogOut } from 'lucide-react';
import logoBrideHub from '../../assets/logo.png';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onTabChange, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'financeiro', label: 'Financeiro', icon: DollarSign },
    { id: 'fornecedores', label: 'Fornecedores', icon: Users },
    { id: 'tarefas', label: 'Tarefas', icon: CheckSquare },
    { id: 'convidados', label: 'Convidados', icon: UserCheck },
    { id: 'mesas', label: 'Mesas', icon: Armchair },
  ];

  return (
    <div className="flex h-full w-full flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 p-4 sm:p-6">
        <img
          src={logoBrideHub}
          alt="BrideHub Logo"
          className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
        />
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold leading-none tracking-tight text-slate-900">
            BrideHub
          </h1>
          <p className="mt-1 truncate text-xs text-slate-500">Planejamento Inteligente</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3 sm:p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors sm:px-4 sm:py-3 ${
                isActive
                  ? 'bg-rose-50 font-semibold text-rose-600'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon size={18} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-3 sm:p-4">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 sm:px-4 sm:py-3"
        >
          <LogOut size={18} className="shrink-0" />
          <span className="truncate">Sair</span>
        </button>
      </div>
    </div>
  );
};