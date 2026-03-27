import { useEffect, useState } from 'react';
import { FileText, Download, Plus } from 'lucide-react';
import api from '../services/api';
import type { Student } from '../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function ReportsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [period, setPeriod] = useState('MONTHLY');

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedStudent) fetchReports();
  }, [selectedStudent]);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students', { params: { limit: '100' } });
      setStudents(res.data.data);
    } catch (e) { /* ignore */ }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports', { params: { studentId: selectedStudent } });
      setReports(res.data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    if (!selectedStudent) {
      toast.error('Selecione um aluno primeiro');
      return;
    }
    setGenerating(true);
    try {
      await api.post('/reports', { studentId: selectedStudent, period, type: 'PROGRESS' });
      toast.success('Relatório gerado com sucesso!');
      fetchReports();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao gerar relatório');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Relatórios</h1>
          <p className="text-gray-500 mt-1">Gerar e visualizar relatórios de progresso</p>
        </div>
      </div>

      {/* Generator */}
      <div className="card">
        <h3 className="font-heading font-semibold text-gray-700 mb-4">Gerar Novo Relatório</h3>
        <div className="flex flex-col md:flex-row gap-4">
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            className="input flex-1"
            aria-label="Selecionar aluno"
          >
            <option value="">Selecione um aluno</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
            ))}
          </select>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="input w-auto"
            aria-label="Período"
          >
            <option value="WEEKLY">Semanal</option>
            <option value="MONTHLY">Mensal</option>
            <option value="QUARTERLY">Trimestral</option>
            <option value="SEMESTER">Semestral</option>
          </select>
          <button
            onClick={generateReport}
            disabled={!selectedStudent || generating}
            className="btn-primary flex items-center gap-2"
          >
            {generating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Gerar Relatório
              </>
            )}
          </button>
        </div>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-3 border-ocean-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : reports.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-heading font-semibold text-gray-600 mb-2">Nenhum relatório gerado</h3>
          <p className="text-gray-400 text-sm">Selecione um aluno e gere seu primeiro relatório</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div key={report.id} className="card hover:shadow-medium">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-sage-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-sage-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">{report.title || 'Relatório de Progresso'}</h4>
                    <p className="text-sm text-gray-500">
                      Gerado em {format(new Date(report.createdAt), 'dd/MM/yyyy HH:mm')}
                    </p>
                  </div>
                </div>
                <span className="badge bg-sage-100 text-sage-700">{report.period}</span>
              </div>
              {report.content && (
                <p className="text-sm text-gray-500 mt-3 line-clamp-3">{report.content}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
