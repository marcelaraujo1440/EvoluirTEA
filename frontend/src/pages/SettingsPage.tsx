import { useState, useEffect } from 'react';
import { Save, User, Lock, Shield } from 'lucide-react';
import api from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { SPECIALIZATION_LABELS } from '../types';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { professional, loadProfile } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    specialization: '',
    registrationNumber: '',
    phone: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');

  useEffect(() => {
    if (professional) {
      setForm({
        firstName: professional.firstName || '',
        lastName: professional.lastName || '',
        specialization: professional.specialization || '',
        registrationNumber: professional.licenseNumber || '',
        phone: professional.phone || '',
      });
    }
  }, [professional]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/auth/profile', form);
      await loadProfile();
      toast.success('Perfil atualizado com sucesso!');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao atualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('As senhas não coincidem');
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error('A nova senha deve ter pelo menos 8 caracteres');
      return;
    }
    setLoading(true);
    try {
      await api.put('/auth/profile', { password: passwordForm.newPassword });
      toast.success('Senha atualizada com sucesso!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao atualizar senha');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { key: 'profile' as const, label: 'Perfil', icon: User },
    { key: 'security' as const, label: 'Segurança', icon: Shield },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-800">Configurações</h1>
        <p className="text-gray-500 mt-1">Gerenciar sua conta e preferências</p>
      </div>

      <div className="border-b border-gray-200">
        <nav className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 py-3 border-b-2 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-ocean-500 text-ocean-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'profile' && (
        <form onSubmit={handleUpdateProfile} className="card space-y-4">
          <h3 className="font-heading font-semibold text-gray-700">Dados do Perfil</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Nome</label>
              <input name="firstName" value={form.firstName} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Sobrenome</label>
              <input name="lastName" value={form.lastName} onChange={handleChange} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={professional?.email || ''} disabled className="input bg-gray-50 text-gray-400" />
            <p className="text-xs text-gray-400 mt-1">O email não pode ser alterado</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Especialização</label>
              <select name="specialization" value={form.specialization} onChange={handleChange} className="input">
                <option value="">Selecione</option>
                {Object.entries(SPECIALIZATION_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Registro Profissional</label>
              <input name="registrationNumber" value={form.registrationNumber} onChange={handleChange} className="input" placeholder="CRP, CRFa, etc." />
            </div>
          </div>
          <div>
            <label className="label">Telefone</label>
            <input name="phone" value={form.phone} onChange={handleChange} className="input" placeholder="(00) 00000-0000" />
          </div>
          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              <Save className="w-4 h-4" />
              {loading ? 'Salvando...' : 'Salvar Perfil'}
            </button>
          </div>
        </form>
      )}

      {activeTab === 'security' && (
        <form onSubmit={handleUpdatePassword} className="card space-y-4">
          <h3 className="font-heading font-semibold text-gray-700">Alterar Senha</h3>
          <div>
            <label className="label">Senha atual</label>
            <input type="password" name="currentPassword" value={passwordForm.currentPassword} onChange={handlePasswordChange} className="input" />
          </div>
          <div>
            <label className="label">Nova senha</label>
            <input type="password" name="newPassword" value={passwordForm.newPassword} onChange={handlePasswordChange} className="input" />
            <p className="text-xs text-gray-400 mt-1">Mínimo de 8 caracteres, com letras maiúsculas, minúsculas e números</p>
          </div>
          <div>
            <label className="label">Confirmar nova senha</label>
            <input type="password" name="confirmPassword" value={passwordForm.confirmPassword} onChange={handlePasswordChange} className="input" />
          </div>
          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              <Lock className="w-4 h-4" />
              {loading ? 'Atualizando...' : 'Atualizar Senha'}
            </button>
          </div>
        </form>
      )}

      {/* LGPD Info */}
      <div className="card bg-gray-50 border-gray-200">
        <h3 className="font-heading font-semibold text-gray-700 mb-2">Privacidade & LGPD</h3>
        <p className="text-sm text-gray-500">
          Seus dados são protegidos conforme a Lei Geral de Proteção de Dados (LGPD). 
          Utilizamos criptografia de ponta a ponta e armazenamos apenas os dados necessários 
          para o funcionamento da plataforma. Para solicitar exclusão de dados ou exportação, 
          entre em contato com o suporte.
        </p>
      </div>
    </div>
  );
}
