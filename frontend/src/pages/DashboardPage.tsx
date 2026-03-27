import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  Target,
  TrendingUp,
  Clock,
  ChevronRight,
  Activity,
} from 'lucide-react';
import api from '../services/api';
import type { DashboardData, Session } from '../types';
import {
  AUTISM_LEVEL_LABELS,
  SESSION_STATUS_LABELS,
  GOAL_STATUS_LABELS,
} from '../types';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/dashboard');
        setData(response.data.data);
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-ocean-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Erro ao carregar dashboard</p>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Alunos Ativos',
      value: data.overview.activeStudents,
      total: data.overview.totalStudents,
      icon: Users,
      color: 'ocean',
      bgColor: 'bg-ocean-50',
      textColor: 'text-ocean-600',
      link: '/students',
    },
    {
      label: 'Sessões este Mês',
      value: data.overview.sessionsThisMonth,
      total: data.overview.totalSessions,
      icon: Calendar,
      color: 'mint',
      bgColor: 'bg-mint-50',
      textColor: 'text-mint-600',
      link: '/sessions',
    },
    {
      label: 'Metas em Progresso',
      value: data.goals.inProgress,
      total: data.goals.inProgress + data.goals.notStarted + data.goals.achieved,
      icon: Target,
      color: 'lavender',
      bgColor: 'bg-lavender-50',
      textColor: 'text-lavender-600',
      link: '/goals',
    },
    {
      label: 'Metas Alcançadas',
      value: data.goals.achieved,
      icon: TrendingUp,
      color: 'sage',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      link: '/goals',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-800">
          Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          Visão geral do seu trabalho e progresso dos alunos
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Link key={stat.label} to={stat.link} className="card hover:shadow-medium group">
            <div className="flex items-start justify-between w-full">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-3xl font-heading font-bold text-gray-800 mt-1">
                  {stat.value}
                </p>
                {stat.total !== undefined && (
                  <p className="text-xs text-gray-400 mt-1">
                    de {stat.total} no total
                  </p>
                )}
              </div>
              <div className={`w-11 h-11 ${stat.bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <stat.icon className={`w-5 h-5 ${stat.textColor}`} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Sessions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-gray-800 flex items-center gap-2">
              <Clock className="w-5 h-5 text-ocean-500" />
              Próximas Sessões
            </h3>
            <Link to="/sessions" className="text-sm text-ocean-600 hover:text-ocean-700 font-medium flex items-center gap-1">
              Ver todas <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          
          {data.upcomingSessions.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              Nenhuma sessão agendada
            </p>
          ) : (
            <div className="space-y-3">
              {data.upcomingSessions.map((session: Session) => (
                <div key={session.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-ocean-50 transition-colors">
                  <div className="w-10 h-10 bg-ocean-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-ocean-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">
                      {session.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {session.student?.firstName} {session.student?.lastName} •{' '}
                      {new Date(session.date).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <span className="badge-info">
                    {SESSION_STATUS_LABELS[session.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Sessions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-gray-800 flex items-center gap-2">
              <Activity className="w-5 h-5 text-mint-500" />
              Sessões Recentes
            </h3>
            <Link to="/sessions" className="text-sm text-ocean-600 hover:text-ocean-700 font-medium flex items-center gap-1">
              Ver todas <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {data.recentSessions.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              Nenhuma sessão recente
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentSessions.map((session: Session) => (
                <div key={session.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-mint-50 transition-colors">
                  <div className="w-10 h-10 bg-mint-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Activity className="w-5 h-5 text-mint-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">
                      {session.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {session.student?.firstName} {session.student?.lastName} •{' '}
                      {new Date(session.date).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  {session.performanceRating && (
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-medium text-gray-600">
                        {session.performanceRating}/5
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Goals Summary */}
      <div className="card">
        <h3 className="font-heading font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-lavender-500" />
          Resumo de Metas
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(data.goals).map(([key, value]) => {
            const statusKey = key === 'notStarted' ? 'NOT_STARTED'
              : key === 'inProgress' ? 'IN_PROGRESS'
              : key === 'achieved' ? 'ACHIEVED'
              : key === 'onHold' ? 'ON_HOLD'
              : 'DISCONTINUED';
            
            const colors: Record<string, string> = {
              notStarted: 'bg-gray-100 text-gray-600',
              inProgress: 'bg-blue-100 text-blue-600',
              achieved: 'bg-green-100 text-green-600',
              onHold: 'bg-amber-100 text-amber-600',
              discontinued: 'bg-red-100 text-red-600',
            };

            return (
              <div key={key} className="text-center p-3 rounded-xl bg-gray-50">
                <p className={`text-2xl font-heading font-bold`}>{value}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {GOAL_STATUS_LABELS[statusKey]}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
