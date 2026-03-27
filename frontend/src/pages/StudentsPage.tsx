import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, Users as UsersIcon } from 'lucide-react';
import api from '../services/api';
import type { Student, Pagination } from '../types';
import { AUTISM_LEVEL_LABELS, AGE_GROUP_LABELS } from '../types';

export default function StudentsPage() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ ageGroup: '', autismLevel: '' });

  useEffect(() => {
    fetchStudents();
  }, [filters]);

  const fetchStudents = async (page = 1) => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(page) };
      if (search) params.search = search;
      if (filters.ageGroup) params.ageGroup = filters.ageGroup;
      if (filters.autismLevel) params.autismLevel = filters.autismLevel;

      const response = await api.get('/students', { params });
      setStudents(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStudents();
  };

  const getLevelBadgeClass = (level: string) => {
    switch (level) {
      case 'LEVEL_1': return 'badge-level1';
      case 'LEVEL_2': return 'badge-level2';
      case 'LEVEL_3': return 'badge-level3';
      default: return 'badge';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Alunos</h1>
          <p className="text-gray-500 mt-1">Gerenciar perfis de alunos</p>
        </div>
        <Link to="/students/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Novo Aluno
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome..."
              className="input pl-10"
            />
          </form>
          <div className="flex gap-3">
            <select
              value={filters.ageGroup}
              onChange={(e) => setFilters((f) => ({ ...f, ageGroup: e.target.value }))}
              className="input w-auto"
              aria-label="Filtrar por faixa etária"
            >
              <option value="">Todas as idades</option>
              {Object.entries(AGE_GROUP_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <select
              value={filters.autismLevel}
              onChange={(e) => setFilters((f) => ({ ...f, autismLevel: e.target.value }))}
              className="input w-auto"
              aria-label="Filtrar por nível"
            >
              <option value="">Todos os níveis</option>
              {Object.entries(AUTISM_LEVEL_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Students List */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-3 border-ocean-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : students.length === 0 ? (
        <div className="card text-center py-12">
          <UsersIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-heading font-semibold text-gray-600 mb-2">Nenhum aluno encontrado</h3>
          <p className="text-gray-400 text-sm mb-4">Comece cadastrando seu primeiro aluno</p>
          <Link to="/students/new" className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Cadastrar Aluno
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => (
            <Link
              key={student.id}
              to={`/students/${student.id}`}
              className="card hover:shadow-medium group cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-ocean-100 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-ocean-200 transition-colors">
                  <span className="text-ocean-600 font-heading font-bold text-lg">
                    {student.firstName[0]}{student.lastName[0]}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-800 truncate">
                    {student.firstName} {student.lastName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {AGE_GROUP_LABELS[student.ageGroup]}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={getLevelBadgeClass(student.autismLevel)}>
                      {AUTISM_LEVEL_LABELS[student.autismLevel]}
                    </span>
                    {!student.isActive && (
                      <span className="badge bg-gray-100 text-gray-500">Inativo</span>
                    )}
                  </div>
                </div>
              </div>
              {student._count && (
                <div className="flex gap-4 mt-4 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-400">
                    {student._count.sessions} sessões
                  </span>
                  <span className="text-xs text-gray-400">
                    {student._count.goals} metas
                  </span>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => fetchStudents(pagination.page - 1)}
            disabled={!pagination.hasPrev}
            className="btn-secondary text-sm px-4 py-2"
          >
            Anterior
          </button>
          <span className="flex items-center px-4 text-sm text-gray-500">
            Página {pagination.page} de {pagination.totalPages}
          </span>
          <button
            onClick={() => fetchStudents(pagination.page + 1)}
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
