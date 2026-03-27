import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Calendar, Clock, Search, Filter } from 'lucide-react';
import api from '../services/api';
import type { Session, Student, Pagination } from '../types';
import { SESSION_STATUS_LABELS } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function SessionsPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ studentId: '', status: '' });

  useEffect(() => {
    fetchSessions();
    fetchStudents();
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [filters]);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students', { params: { limit: '100' } });
      setStudents(res.data.data);
    } catch (e) { /* ignore */ }
  };

  const fetchSessions = async (page = 1) => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(page) };
      if (filters.studentId) params.studentId = filters.studentId;
      if (filters.status) params.status = filters.status;
      const res = await api.get('/sessions', { params });
      setSessions(res.data.data);
      setPagination(res.data.pagination);
    } catch (e) {
      console.error('Error fetching sessions:', e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'badge-success';
      case 'CANCELLED': return 'badge-danger';
      case 'SCHEDULED': return 'bg-sky-100 text-sky-700';
      case 'IN_PROGRESS': return 'badge-warning';
      default: return 'badge';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Sessões</h1>
          <p className="text-gray-500 mt-1">Registrar e acompanhar sessões terapêuticas</p>
        </div>
        <Link to="/sessions/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Nova Sessão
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
            {Object.entries(SESSION_STATUS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Sessions List */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-3 border-ocean-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-heading font-semibold text-gray-600 mb-2">Nenhuma sessão encontrada</h3>
          <p className="text-gray-400 text-sm mb-4">Registre sua primeira sessão</p>
          <Link to="/sessions/new" className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nova Sessão
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <Link key={session.id} to={`/sessions/${session.id}`} className="card hover:shadow-medium block">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-sky-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-sky-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">
                      {session.student && `${session.student.firstName} ${session.student.lastName}`}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(session.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      {session.startTime && ` · ${session.startTime}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={getStatusColor(session.status)}>
                    {SESSION_STATUS_LABELS[session.status]}
                  </span>
                  {session.duration && (
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {session.duration} min
                    </span>
                  )}
                </div>
              </div>
              {session.activities && (
                <p className="text-sm text-gray-500 mt-3 truncate">{session.activities}</p>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => fetchSessions(pagination.page - 1)}
            disabled={!pagination.hasPrev}
            className="btn-secondary text-sm px-4 py-2"
          >
            Anterior
          </button>
          <span className="flex items-center px-4 text-sm text-gray-500">
            Página {pagination.page} de {pagination.totalPages}
          </span>
          <button
            onClick={() => fetchSessions(pagination.page + 1)}
            disabled={!pagination.hasNext}
            className="btn-secondary text-sm px-4 py-2"
          >
            Próxima
          </button>
        </div>
      )}
    </div>
  );
}
