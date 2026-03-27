import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Target,
  BookOpen,
  FileText,
  MessageCircle,
  Settings,
  Puzzle,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/students', icon: Users, label: 'Alunos' },
  { to: '/sessions', icon: Calendar, label: 'Sessões' },
  { to: '/goals', icon: Target, label: 'Metas' },
  { to: '/resources', icon: BookOpen, label: 'Recursos' },
  { to: '/reports', icon: FileText, label: 'Relatórios' },
  { to: '/assistant', icon: MessageCircle, label: 'Assistente IA' },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full shadow-soft">
      {/* Logo */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-ocean-500 rounded-xl flex items-center justify-center">
            <Puzzle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold text-ocean-600">
              EvoluirTEA
            </h1>
            <p className="text-xs text-gray-400">Plataforma de Apoio</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Menu principal">
        {navItems.map((item) => {
          const isActive =
            item.to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.to);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={
                isActive ? 'sidebar-link-active' : 'sidebar-link'
              }
              aria-current={isActive ? 'page' : undefined}
            >
              <item.icon className="w-5 h-5" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-4 border-t border-gray-100">
        <NavLink
          to="/settings"
          className={
            location.pathname === '/settings' ? 'sidebar-link-active' : 'sidebar-link'
          }
        >
          <Settings className="w-5 h-5" aria-hidden="true" />
          <span>Configurações</span>
        </NavLink>
      </div>
    </aside>
  );
}
