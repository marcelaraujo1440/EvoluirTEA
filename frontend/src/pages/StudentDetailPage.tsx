import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Edit, Calendar, Target, FileText, Clock, TrendingUp,
  User, MapPin, Phone, AlertCircle
} from 'lucide-react';
import api from '../services/api';
import type { Student, Session, Goal } from '../types';
import { AUTISM_LEVEL_LABELS, AGE_GROUP_LABELS, GOAL_STATUS_LABELS, SESSION_STATUS_LABELS } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'info' | 'sessions' | 'goals'>('info');

  useEffect(() => {
    if (id) {
      fetchStudent();
      fetchSessions();
      fetchGoals();
    }
  }, [id]);

  const fetchStudent = async () => {
    try {
      const response = await api.get(`/students/${id}`);
      setStudent(response.data.data);
    } catch (error) {
      console.error('Error fetching student:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async () => {
    try {
      const response = await api.get('/sessions', { params: { studentId: id, limit: '10' } });
      setSessions(response.data.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchGoals = async () => {
    try {
      const response = await api.get('/goals', { params: { studentId: id } });
      setGoals(response.data.data);
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-ocean-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="card text-center py-12">
        <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="font-heading font-semibold text-gray-600">Aluno não encontrado</h3>
        <Link to="/students" className="btn-primary mt-4 inline-block">Voltar</Link>
      </div>
    );
  }

  const tabs = [
    { key: 'info' as const, label: 'Informações', icon: User },
    { key: 'sessions' as const, label: 'Sessões', icon: Calendar },
    { key: 'goals' as const, label: 'Metas', icon: Target },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/students')} className="btn-secondary p-2" aria-label="Voltar">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="font-heading text-2xl font-bold text-gray-800">
            {student.firstName} {student.lastName}
          </h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="badge bg-ocean-100 text-ocean-700">
              {AUTISM_LEVEL_LABELS[student.autismLevel]}
            </span>
            <span className="badge bg-mint-100 text-mint-700">
              {AGE_GROUP_LABELS[student.ageGroup]}
            </span>
            {!student.isActive && (
              <span className="badge bg-gray-100 text-gray-500">Inativo</span>
            )}
          </div>
        </div>
        <Link to={`/students/${id}/edit`} className="btn-secondary flex items-center gap-2">
          <Edit className="w-4 h-4" />
          Editar
        </Link>
      </div>

      {/* Tabs */}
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

      {/* Tab Content */}
      {activeTab === 'info' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-heading font-semibold text-gray-700 mb-4">Dados Pessoais</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Data de Nascimento</dt>
                <dd className="font-medium">
                  {student.dateOfBirth
                    ? format(new Date(student.dateOfBirth), 'dd/MM/yyyy')
                    : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Responsável</dt>
                <dd className="font-medium">{student.guardianName || '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Telefone</dt>
                <dd className="font-medium">{student.guardianPhone || '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Email</dt>
                <dd className="font-medium">{student.guardianEmail || '—'}</dd>
              </div>
            </dl>
          </div>

          <div className="card">
            <h3 className="font-heading font-semibold text-gray-700 mb-4">Informações Clínicas</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Nível TEA</dt>
                <dd className="font-medium">{AUTISM_LEVEL_LABELS[student.autismLevel]}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Faixa Etária</dt>
                <dd className="font-medium">{AGE_GROUP_LABELS[student.ageGroup]}</dd>
              </div>
            </dl>
            {student.characteristics && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h4 className="text-sm text-gray-500 mb-2">Características</h4>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{student.characteristics}</p>
              </div>
            )}
          </div>

          {student.preferences && (
            <div className="card md:col-span-2">
              <h3 className="font-heading font-semibold text-gray-700 mb-4">Preferências & Interesses</h3>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{student.preferences}</p>
            </div>
          )}

          {student.notes && (
            <div className="card md:col-span-2">
              <h3 className="font-heading font-semibold text-gray-700 mb-4">Observações</h3>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{student.notes}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-heading font-semibold text-gray-700">Sessões Recentes</h3>
            <Link to={`/sessions/new?studentId=${id}`} className="btn-primary text-sm">
              Nova Sessão
            </Link>
          </div>
          {sessions.length === 0 ? (
            <div className="card text-center py-8 text-gray-400">Nenhuma sessão registrada</div>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <Link key={session.id} to={`/sessions/${session.id}`} className="card hover:shadow-medium block">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-700">
                        {format(new Date(session.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">{session.type}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`badge ${
                        session.status === 'COMPLETED' ? 'badge-success' :
                        session.status === 'CANCELLED' ? 'badge-danger' : 'badge-warning'
                      }`}>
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
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'goals' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-heading font-semibold text-gray-700">Metas</h3>
            <Link to={`/goals/new?studentId=${id}`} className="btn-primary text-sm">
              Nova Meta
            </Link>
          </div>
          {goals.length === 0 ? (
            <div className="card text-center py-8 text-gray-400">Nenhuma meta cadastrada</div>
          ) : (
            <div className="space-y-3">
              {goals.map((goal) => (
                <div key={goal.id} className="card">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-700">{goal.title}</h4>
                      <p className="text-sm text-gray-500 mt-1">{goal.description}</p>
                    </div>
                    <span className={`badge ${
                      goal.status === 'COMPLETED' ? 'badge-success' :
                      goal.status === 'IN_PROGRESS' ? 'badge-warning' :
                      goal.status === 'NOT_STARTED' ? 'bg-gray-100 text-gray-500' : 'badge-danger'
                    }`}>
                      {GOAL_STATUS_LABELS[goal.status]}
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Progresso</span>
                      <span>{goal.currentProgress}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-ocean-500 rounded-full transition-all duration-300"
                        style={{ width: `${goal.currentProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
