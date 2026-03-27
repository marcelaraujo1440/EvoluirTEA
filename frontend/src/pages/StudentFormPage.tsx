import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function StudentFormPage() {
  const navigate = useNavigate();
  const { id: editId } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    autismLevel: 'LEVEL_1',
    ageGroup: 'CHILD_4_7',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    characteristics: '',
    preferences: '',
    notes: '',
  });

  useEffect(() => {
    if (editId) {
      api.get(`/students/${editId}`).then((res) => {
        const s = res.data.data;
        setForm({
          firstName: s.firstName || '',
          lastName: s.lastName || '',
          dateOfBirth: s.dateOfBirth ? new Date(s.dateOfBirth).toISOString().split('T')[0] : '',
          autismLevel: s.autismLevel || 'LEVEL_1',
          ageGroup: s.ageGroup || 'CHILD_4_7',
          guardianName: s.guardianName || '',
          guardianPhone: s.guardianPhone || '',
          guardianEmail: s.guardianEmail || '',
          characteristics: s.characteristics || '',
          preferences: s.preferences || '',
          notes: s.notes || '',
        });
      });
    }
  }, [editId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/students/${editId}`, form);
        toast.success('Aluno atualizado com sucesso!');
      } else {
        await api.post('/students', form);
        toast.success('Aluno cadastrado com sucesso!');
      }
      navigate('/students');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao salvar aluno');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="btn-secondary p-2" aria-label="Voltar">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-heading text-2xl font-bold text-gray-800">
          {editId ? 'Editar Aluno' : 'Novo Aluno'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Nome *</label>
            <input name="firstName" value={form.firstName} onChange={handleChange} required className="input" />
          </div>
          <div>
            <label className="label">Sobrenome *</label>
            <input name="lastName" value={form.lastName} onChange={handleChange} required className="input" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="label">Data de Nascimento</label>
            <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} className="input" />
          </div>
          <div>
            <label className="label">Nível TEA *</label>
            <select name="autismLevel" value={form.autismLevel} onChange={handleChange} className="input">
              <option value="LEVEL_1">Nível 1</option>
              <option value="LEVEL_2">Nível 2</option>
              <option value="LEVEL_3">Nível 3</option>
              <option value="NOT_SPECIFIED">Não especificado</option>
            </select>
          </div>
          <div>
            <label className="label">Faixa Etária *</label>
            <select name="ageGroup" value={form.ageGroup} onChange={handleChange} className="input">
              <option value="TODDLER">0–3 anos</option>
              <option value="CHILD_4_7">4–7 anos</option>
              <option value="CHILD_8_12">8–12 anos</option>
              <option value="TEEN">13–17 anos</option>
              <option value="ADULT">18+ anos</option>
            </select>
          </div>
        </div>

        <hr className="border-gray-100" />
        <h3 className="font-heading font-semibold text-gray-700">Responsável</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Nome do Responsável</label>
            <input name="guardianName" value={form.guardianName} onChange={handleChange} className="input" />
          </div>
          <div>
            <label className="label">Telefone</label>
            <input name="guardianPhone" value={form.guardianPhone} onChange={handleChange} className="input" placeholder="(00) 00000-0000" />
          </div>
        </div>
        <div>
          <label className="label">Email do Responsável</label>
          <input type="email" name="guardianEmail" value={form.guardianEmail} onChange={handleChange} className="input" />
        </div>

        <hr className="border-gray-100" />
        <h3 className="font-heading font-semibold text-gray-700">Informações Adicionais</h3>

        <div>
          <label className="label">Características</label>
          <textarea name="characteristics" value={form.characteristics} onChange={handleChange} className="input min-h-[100px]" placeholder="Características comportamentais, sensoriais, comunicação..." />
        </div>
        <div>
          <label className="label">Preferências & Interesses</label>
          <textarea name="preferences" value={form.preferences} onChange={handleChange} className="input min-h-[80px]" placeholder="Brinquedos favoritos, atividades, estímulos preferidos..." />
        </div>
        <div>
          <label className="label">Observações</label>
          <textarea name="notes" value={form.notes} onChange={handleChange} className="input min-h-[80px]" placeholder="Outras informações relevantes..." />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancelar
          </button>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" />
            {loading ? 'Salvando...' : 'Salvar Aluno'}
          </button>
        </div>
      </form>
    </div>
  );
}
