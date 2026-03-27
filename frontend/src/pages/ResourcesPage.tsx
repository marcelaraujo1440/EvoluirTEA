import { useEffect, useState } from 'react';
import { BookOpen, ExternalLink, Star, Search, Filter } from 'lucide-react';
import api from '../services/api';
import { CATEGORY_LABELS } from '../types';

interface Resource {
  id: string;
  title: string;
  description: string;
  category: string;
  type: string;
  ageGroup: string;
  difficulty: string;
  url?: string;
  content?: string;
  averageRating: number;
  totalRatings: number;
}

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    fetchResources();
  }, [category]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (category) params.category = category;
      const res = await api.get('/resources', { params });
      setResources(res.data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResources();
  };

  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      COMMUNICATION: 'bg-ocean-100 text-ocean-700',
      SOCIAL_SKILLS: 'bg-sky-100 text-sky-700',
      SENSORY: 'bg-mint-100 text-mint-700',
      MOTOR: 'bg-coral-100 text-coral-700',
      COGNITIVE: 'bg-lavender-100 text-lavender-700',
      DAILY_LIVING: 'bg-sage-100 text-sage-700',
      BEHAVIOR: 'bg-peach-100 text-peach-700',
      ACADEMIC: 'bg-yellow-100 text-yellow-700',
    };
    return colors[cat] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-800">Recursos</h1>
        <p className="text-gray-500 mt-1">Biblioteca de materiais e atividades terapêuticas</p>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar recursos..."
              className="input pl-10"
            />
          </form>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input w-auto"
            aria-label="Filtrar por categoria"
          >
            <option value="">Todas as categorias</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-3 border-ocean-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : resources.length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-heading font-semibold text-gray-600 mb-2">Nenhum recurso encontrado</h3>
          <p className="text-gray-400 text-sm">Tente ajustar os filtros de busca</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((resource) => (
            <div key={resource.id} className="card hover:shadow-medium flex flex-col">
              <div className="flex items-start justify-between mb-2">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${getCategoryColor(resource.category)}`}>
                  {CATEGORY_LABELS[resource.category as keyof typeof CATEGORY_LABELS] || resource.category}
                </span>
                {resource.averageRating > 0 && (
                  <div className="flex items-center gap-1 text-xs text-yellow-600">
                    <Star className="w-3 h-3 fill-current" />
                    {resource.averageRating.toFixed(1)}
                  </div>
                )}
              </div>
              <h3 className="font-medium text-gray-700 mb-1">{resource.title}</h3>
              <p className="text-sm text-gray-500 flex-1 line-clamp-3">{resource.description}</p>
              {resource.url && (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 text-sm text-ocean-600 hover:text-ocean-700 flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Acessar recurso
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
