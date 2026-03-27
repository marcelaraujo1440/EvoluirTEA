import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../services/api';
import type { Student } from '../types';
import { CATEGORY_LABELS } from '../types';
import toast from 'react-hot-toast';

export default function GoalFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const preselectedStudentId = searchParams.get('studentId') || '';
  const isEditing = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEditing);
  const [students, setStudents] = useState<Student[]>([]);

  const [form, setForm] = useState({
    studentId: preselectedStudentId,
    title: '',
    description: '',
    category: 'COMMUNICATION' as string,
    timeframe: 'SHORT_TERM' as string,
    targetDate: '',
    targetValue: '',
    unit: '',
    successCriteria: '',
    baselineData: '',
  });

  useEffect(() => {
    fetchStudents();
    if (isEditing) fetchGoal();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students', { params: { limit: '100' } });
      setStudents(res.data.data);
    } catch (e) { /* ignore */ }
  };

  const fetchGoal = async () => {
    try {
      const res = await api.get(`/goals/${id}`);
      const goal = res.data.data;
      setForm({
        studentId: goal.studentId || '',
        title: goal.title || '',
        description: goal.description || '',
        category: goal.category || 'COMMUNICATION',
        timeframe: goal.timeframe || 'SHORT_TERM',
        targetDate: goal.targetDate ? goal.targetDate.split('T')[0] : '',
        targetValue: goal.targetValue?.toString() || '',
        unit: goal.unit || '',
        successCriteria: goal.successCriteria || '',
        baselineData: goal.baselineData || '',
      });
    } catch (error: any) {
      toast.error('Erro ao carregar meta');
      navigate('/goals');
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: Record<string, any> = {
        studentId: form.studentId,
        title: form.title,
        category: form.category,
        timeframe: form.timeframe,
      };
      if (form.description) payload.description = form.description;
      if (form.targetDate) payload.targetDate = form.targetDate;
      if (form.targetValue) payload.targetValue = Number(form.targetValue);
      if (form.unit) payload.unit = form.unit;
      if (form.successCriteria) payload.successCriteria = form.successCriteria;
      if (form.baselineData) payload.baselineData = form.baselineData;

      if (isEditing) {
        await api.put(`/goals/${id}`, payload);
        toast.success('Meta atualizada com sucesso!');
      } else {
        await api.post('/goals', payload);
        toast.success('Meta criada com sucesso!');
      }
      navigate('/goals');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao salvar meta');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="w-8 h-8 border-3 border-ocean-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="btn-secondary p-2" aria-label="Voltar">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-heading text-2xl font-bold text-gray-800">
          {isEditing ? 'Editar Meta' : 'Nova Meta'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informações Básicas */}
        <div className="card space-y-4">
          <h3 className="font-heading font-semibold text-gray-700">Informações da Meta</h3>

          <div>
            <label className="label">Aluno *</label>
            <select
              name="studentId"
              value={form.studentId}
              onChange={handleChange}
              required
              className="input"
              disabled={isEditing}
            >
              <option value="">Selecione um aluno</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Título da Meta *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              minLength={3}
              className="input"
              placeholder="Ex: Melhorar comunicação verbal em contextos sociais"
            />
          </div>

          <div>
            <label className="label">Descrição</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="input min-h-[100px]"
              placeholder="Descreva o objetivo detalhadamente, incluindo estratégias e critérios..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Categoria *</label>
              <select name="category" value={form.category} onChange={handleChange} required className="input">
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Prazo *</label>
              <select name="timeframe" value={form.timeframe} onChange={handleChange} required className="input">
                <option value="SHORT_TERM">Curto prazo (1-3 meses)</option>
                <option value="MEDIUM_TERM">Médio prazo (3-6 meses)</option>
                <option value="LONG_TERM">Longo prazo (6+ meses)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Data alvo</label>
            <input
              type="date"
              name="targetDate"
              value={form.targetDate}
              onChange={handleChange}
              className="input w-auto"
            />
          </div>
        </div>

        {/* Métricas */}
        <div className="card space-y-4">
          <h3 className="font-heading font-semibold text-gray-700">Métricas e Critérios</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Valor alvo</label>
              <input
                type="number"
                name="targetValue"
                value={form.targetValue}
                onChange={handleChange}
                className="input"
                placeholder="Ex: 80"
                min="0"
              />
            </div>
            <div>
              <label className="label">Unidade de medida</label>
              <input
                type="text"
                name="unit"
                value={form.unit}
                onChange={handleChange}
                className="input"
                placeholder="Ex: % de acertos, tentativas, minutos"
              />
            </div>
          </div>

          <div>
            <label className="label">Critério de sucesso</label>
            <textarea
              name="successCriteria"
              value={form.successCriteria}
              onChange={handleChange}
              className="input min-h-[80px]"
              placeholder="Quando esta meta será considerada alcançada? Ex: 80% de acertos em 3 sessões consecutivas"
            />
          </div>

          <div>
            <label className="label">Dados de linha de base</label>
            <textarea
              name="baselineData"
              value={form.baselineData}
              onChange={handleChange}
              className="input min-h-[80px]"
              placeholder="Nível atual do aluno antes da intervenção. Ex: 20% de acertos, 2 de 10 tentativas"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary px-6">
            Cancelar
          </button>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 px-6">
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isEditing ? 'Salvar Alterações' : 'Criar Meta'}
          </button>
        </div>
      </form>
    </div>
  );
}
