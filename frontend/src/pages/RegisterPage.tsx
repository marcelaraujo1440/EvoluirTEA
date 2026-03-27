import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Puzzle } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';
import { SPECIALIZATION_LABELS, type Specialization } from '../types';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    specialization: 'ABA' as Specialization,
    licenseNumber: '',
    phone: '',
    organization: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error('As senhas não coincidem');
      return;
    }

    try {
      const { confirmPassword, ...data } = form;
      await register(data);
      toast.success('Cadastro realizado com sucesso!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao cadastrar');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean-50 via-sky-50 to-mint-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-ocean-500 rounded-2xl mb-4 shadow-medium">
            <Puzzle className="w-9 h-9 text-white" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-ocean-700">EvoluirTEA</h1>
          <p className="text-gray-500 mt-1">Criar conta profissional</p>
        </div>

        <div className="bg-white rounded-2xl shadow-large p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="label">Nome</label>
                <input
                  id="firstName"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>
              <div>
                <label htmlFor="lastName" className="label">Sobrenome</label>
                <input
                  id="lastName"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="input"
                required
              />
            </div>

            <div>
              <label htmlFor="specialization" className="label">Especialização</label>
              <select
                id="specialization"
                name="specialization"
                value={form.specialization}
                onChange={handleChange}
                className="input"
              >
                {Object.entries(SPECIALIZATION_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="licenseNumber" className="label">Registro profissional</label>
                <input
                  id="licenseNumber"
                  name="licenseNumber"
                  value={form.licenseNumber}
                  onChange={handleChange}
                  className="input"
                  placeholder="CRP, CRFa, etc."
                />
              </div>
              <div>
                <label htmlFor="phone" className="label">Telefone</label>
                <input
                  id="phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="input"
                  placeholder="(11) 99999-0000"
                />
              </div>
            </div>

            <div>
              <label htmlFor="organization" className="label">Organização</label>
              <input
                id="organization"
                name="organization"
                value={form.organization}
                onChange={handleChange}
                className="input"
                placeholder="Clínica, escola, etc."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="label">Senha</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input"
                  required
                  minLength={8}
                />
                <p className="text-xs text-gray-400 mt-1">Mín. 8 caracteres, maiúsculas, números e especiais</p>
              </div>
              <div>
                <label htmlFor="confirmPassword" className="label">Confirmar senha</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full">
              {isLoading ? 'Cadastrando...' : 'Criar conta'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Já tem conta?{' '}
              <Link to="/login" className="text-ocean-600 hover:text-ocean-700 font-medium">
                Entrar
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
