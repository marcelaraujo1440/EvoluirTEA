import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';
import api from '../services/api';
import type { Student } from '../types';
import toast from 'react-hot-toast';

interface GoalProgress {
  goalId: string;
  goalTitle: string;
  progress: number;
  notes: string;
}

export default function SessionFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedStudentId = searchParams.get('studentId') || '';
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [goals, setGoals] = useState<{ id: string; title: string; currentProgress: number }[]>([]);
  const [goalProgress, setGoalProgress] = useState<GoalProgress[]>([]);

  const [form, setForm] = useState({
    studentId: preselectedStudentId,
    date: new Date().toISOString().split('T')[0],
    startTime: '',
    endTime: '',
    type: 'INDIVIDUAL',
    status: 'COMPLETED',
    activities: '',
    observations: '',
    behaviors: '',
    mood: '',
    engagement: '',
    notes: '',
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (form.studentId) fetchGoals();
  }, [form.studentId]);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students', { params: { limit: '100' } });
      setStudents(res.data.data);
    } catch (e) { /* ignore */ }
  };

  const fetchGoals = async () => {
    try {
      const res = await api.get('/goals', { params: { studentId: form.studentId, status: 'IN_PROGRESS' } });
      setGoals(res.data.data.map((g: any) => ({ id: g.id, title: g.title, currentProgress: g.currentProgress })));
    } catch (e) { /* ignore */ }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const addGoalProgress = (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal || goalProgress.some((gp) => gp.goalId === goalId)) return;
    setGoalProgress([...goalProgress, { goalId, goalTitle: goal.title, progress: goal.currentProgress, notes: '' }]);
  };

  const updateGoalProgress = (goalId: string, field: string, value: any) => {
    setGoalProgress(goalProgress.map((gp) => gp.goalId === goalId ? { ...gp, [field]: value } : gp));
  };

  const removeGoalProgress = (goalId: string) => {
    setGoalProgress(goalProgress.filter((gp) => gp.goalId !== goalId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/sessions', {
        ...form,
        goalProgress: goalProgress.map((gp) => ({
          goalId: gp.goalId,
          progress: gp.progress,
          notes: gp.notes,
        })),
      });
      toast.success('Sessão registrada com sucesso!');
      navigate('/sessions');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao registrar sessão');
    } finally {
      setLoading(false);
    }
  };

  const availableGoals = goals.filter((g) => !goalProgress.some((gp) => gp.goalId === g.id));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="btn-secondary p-2" aria-label="Voltar">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-heading text-2xl font-bold text-gray-800">Nova Sessão</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card space-y-4">
          <h3 className="font-heading font-semibold text-gray-700">Informações Básicas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Aluno *</label>
              <select name="studentId" value={form.studentId} onChange={handleChange} required className="input">
                <option value="">Selecione um aluno</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Tipo</label>
              <select name="type" value={form.type} onChange={handleChange} className="input">
                <option value="INDIVIDUAL">Individual</option>
                <option value="GROUP">Grupo</option>
                <option value="EVALUATION">Avaliação</option>
                <option value="FAMILY">Família</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Data *</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} required className="input" />
            </div>
            <div>
              <label className="label">Hora início</label>
              <input type="time" name="startTime" value={form.startTime} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Hora fim</label>
              <input type="time" name="endTime" value={form.endTime} onChange={handleChange} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select name="status" value={form.status} onChange={handleChange} className="input w-auto">
              <option value="SCHEDULED">Agendada</option>
              <option value="IN_PROGRESS">Em andamento</option>
              <option value="COMPLETED">Concluída</option>
              <option value="CANCELLED">Cancelada</option>
            </select>
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="font-heading font-semibold text-gray-700">Registro da Sessão</h3>
          <div>
            <label className="label">Atividades realizadas</label>
            <textarea name="activities" value={form.activities} onChange={handleChange} className="input min-h-[100px]" placeholder="Descreva as atividades realizadas durante a sessão..." />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Humor</label>
              <select name="mood" value={form.mood} onChange={handleChange} className="input">
                <option value="">Selecione</option>
                <option value="EXCELLENT">Excelente</option>
                <option value="GOOD">Bom</option>
                <option value="NEUTRAL">Neutro</option>
                <option value="DIFFICULT">Difícil</option>
                <option value="VERY_DIFFICULT">Muito difícil</option>
              </select>
            </div>
            <div>
              <label className="label">Engajamento</label>
              <select name="engagement" value={form.engagement} onChange={handleChange} className="input">
                <option value="">Selecione</option>
                <option value="HIGH">Alto</option>
                <option value="MEDIUM">Médio</option>
                <option value="LOW">Baixo</option>
                <option value="NONE">Nenhum</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Comportamentos observados</label>
            <textarea name="behaviors" value={form.behaviors} onChange={handleChange} className="input min-h-[80px]" placeholder="Comportamentos relevantes observados..." />
          </div>
          <div>
            <label className="label">Observações</label>
            <textarea name="observations" value={form.observations} onChange={handleChange} className="input min-h-[80px]" placeholder="Outras observações relevantes..." />
          </div>
        </div>

        {/* Goal Progress */}
        {form.studentId && (
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-semibold text-gray-700">Progresso nas Metas</h3>
              {availableGoals.length > 0 && (
                <select
                  onChange={(e) => { addGoalProgress(e.target.value); e.target.value = ''; }}
                  className="input w-auto text-sm"
                  defaultValue=""
                >
                  <option value="" disabled>Adicionar meta...</option>
                  {availableGoals.map((g) => (
                    <option key={g.id} value={g.id}>{g.title}</option>
                  ))}
                </select>
              )}
            </div>
            {goalProgress.length === 0 ? (
              <p className="text-sm text-gray-400">Nenhuma meta selecionada. Selecione metas para registrar progresso.</p>
            ) : (
              <div className="space-y-3">
                {goalProgress.map((gp) => (
                  <div key={gp.goalId} className="p-3 bg-gray-50 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm text-gray-700">{gp.goalTitle}</h4>
                      <button type="button" onClick={() => removeGoalProgress(gp.goalId)} className="text-gray-400 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <label className="text-xs text-gray-500 whitespace-nowrap">Progresso: {gp.progress}%</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={gp.progress}
                        onChange={(e) => updateGoalProgress(gp.goalId, 'progress', Number(e.target.value))}
                        className="flex-1 accent-ocean-500"
                      />
                    </div>
                    <input
                      type="text"
                      value={gp.notes}
                      onChange={(e) => updateGoalProgress(gp.goalId, 'notes', e.target.value)}
                      placeholder="Notas sobre o progresso..."
                      className="input text-sm"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancelar
          </button>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" />
            {loading ? 'Salvando...' : 'Registrar Sessão'}
          </button>
        </div>
      </form>
    </div>
  );
}
