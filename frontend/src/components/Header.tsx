import { useEffect } from 'react';
import { Bell, LogOut, User } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { SPECIALIZATION_LABELS } from '../types';

export default function Header() {
  const { professional, loadProfile, logout } = useAuthStore();

  useEffect(() => {
    if (!professional) {
      loadProfile();
    }
  }, [professional, loadProfile]);

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-soft">
      <div>
        <h2 className="text-lg font-heading font-semibold text-gray-800">
          Bem-vindo(a), {professional?.firstName || 'Profissional'}
        </h2>
        <p className="text-sm text-gray-500">
          {professional?.specialization
            ? SPECIALIZATION_LABELS[professional.specialization]
            : ''}
          {professional?.organization ? ` • ${professional.organization}` : ''}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button
          className="relative p-2 rounded-xl text-gray-500 hover:text-ocean-600 hover:bg-ocean-50 transition-colors"
          aria-label="Notificações"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-coral-300 rounded-full" />
        </button>

        {/* Profile */}
        <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
          <div className="w-9 h-9 bg-ocean-100 rounded-xl flex items-center justify-center">
            <User className="w-5 h-5 text-ocean-600" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-700">
              {professional?.firstName} {professional?.lastName}
            </p>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-xl text-gray-400 hover:text-error hover:bg-red-50 transition-colors"
            aria-label="Sair"
            title="Sair"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
