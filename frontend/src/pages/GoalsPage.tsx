import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Target, TrendingUp, Filter } from 'lucide-react';
import api from '../services/api';
import type { Goal, Student, Pagination } from '../types';
import { GOAL_STATUS_LABELS } from '../types';

export default function GoalsPage() {
  const [searchParams] = useSearchParams();
  const preStudentId = searchParams.get('studentId') || '';
  const [goals, setGoals] = useState<Goal[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ studentId: preStudentId, status: '' });

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    fetchGoals();
  }, [filters]);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students', { params: { limit: '100' } });
      setStudents(res.data.data);
    } catch (e) { /* ignore */ }
  };

  const fetchGoals = async (page = 1) => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(page) };
      if (filters.studentId) params.studentId = filters.studentId;
      if (filters.status) params.status = filters.status;
      const res = await api.get('/goals', { params });
      setGoals(res.data.data);
      setPagination(res.data.pagination);
    } catch (e) {
      console.error('Error fetching goals:', e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'badge-success';
      case 'IN_PROGRESS': return 'badge-warning';
      case 'NOT_STARTED': return 'bg-gray-100 text-gray-500';
      case 'PAUSED': return 'bg-lavender-100 text-lavender-700';
      case 'CANCELLED': return 'badge-danger';
      default: return 'badge';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-ocean-500';
    if (progress >= 25) return 'bg-yellow-500';
    return 'bg-gray-300';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Metas</h1>
          <p className="text-gray-500 mt-1">Acompanhar objetivos terapêuticos</p>
        </div>
        <Link to="/goals/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Nova Meta
        </Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <select
            value={filters.studentId}
            onChange={(e) => setFilters((f) => ({ ...f, studentId: e.target.value }))}
            className="input flex-1"
            aria-label="Filtrar por aluno"
          >
            <option value="">Todos os alunos</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="input w-auto"
            aria-label="Filtrar por status"
          >
            <option value="">Todos os status</option>
            {Object.entries(GOAL_STATUS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Goals */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-3 border-ocean-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : goals.length === 0 ? (
        <div className="card text-center py-12">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-heading font-semibold text-gray-600 mb-2">Nenhuma meta encontrada</h3>
          <p className="text-gray-400 text-sm mb-4">Comece criando uma nova meta</p>
          <Link to="/goals/new" className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Criar Meta
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {goals.map((goal) => (
            <div key={goal.id} className="card hover:shadow-medium">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-gray-700 truncate">{goal.title}</h3>
                    <span className={getStatusBadge(goal.status)}>
                      {GOAL_STATUS_LABELS[goal.status]}
                    </span>
                  </div>
                  {goal.student && (
                    <p className="text-sm text-gray-500">
                      {goal.student.firstName} {goal.student.lastName}
                    </p>
                  )}
                  {goal.description && (
                    <p className="text-sm text-gray-400 mt-1 line-clamp-2">{goal.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-medium text-gray-600">{goal.currentProgress}%</span>
                </div>
              </div>
              <div className="mt-3">
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${getProgressColor(goal.currentProgress)}`}
                    style={{ width: `${goal.currentProgress}%` }}
                  />
                </div>
              </div>
              {goal.milestones && goal.milestones.length > 0 && (
                <div className="mt-3 flex gap-1">
                  {goal.milestones.map((m, i) => (
                    <div
                      key={m.id || i}
                      className={`h-1.5 flex-1 rounded-full ${m.isCompleted ? 'bg-green-400' : 'bg-gray-200'}`}
                      title={m.title}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => fetchGoals(pagination.page - 1)} disabled={!pagination.hasPrev} className="btn-secondary text-sm px-4 py-2">Anterior</button>
          <span className="flex items-center px-4 text-sm text-gray-500">Página {pagination.page} de {pagination.totalPages}</span>
          <button onClick={() => fetchGoals(pagination.page + 1)} disabled={!pagination.hasNext} className="btn-secondary text-sm px-4 py-2">Próxima</button>
        </div>
      )}
    </div>
  );
}
