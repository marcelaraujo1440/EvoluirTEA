import { config } from '../../config';
import logger from '../../config/logger';
import { db } from '../../config/database';

// AI Service - Uses OpenAI API for generating insights
export class AIService {
  private apiKey: string;
  private model: string;

  constructor() {
    this.apiKey = config.openai.apiKey;
    this.model = config.openai.model;
  }

  private async callOpenAI(systemPrompt: string, userPrompt: string): Promise<string> {
    if (!this.apiKey || this.apiKey === 'sk-your-openai-api-key') {
      // Return a helpful placeholder when API key is not configured
      return 'O assistente de IA está indisponível no momento. Configure a chave da API OpenAI para ativar este recurso.';
    }

    try {
      const { default: OpenAI } = await import('openai');
      const openai = new OpenAI({ apiKey: this.apiKey });

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 2000,
        temperature: 0.7,
      });

      return response.choices[0]?.message?.content || 'Sem resposta da IA.';
    } catch (error) {
      logger.error('OpenAI API error:', error);
      throw new Error('Falha ao processar solicitação de IA');
    }
  }

  async generateSessionSummary(sessionId: string): Promise<string> {
    const session = db.sessions.findById(sessionId);

    if (!session) throw new Error('Sessão não encontrada');

    const student = db.students.findById(session.studentId);
    const sessionGoals = db.sessionGoals.findMany((sg) => sg.sessionId === sessionId);
    const goals = sessionGoals.map((sg) => {
      const goal = db.goals.findById(sg.goalId);
      return { ...sg, goal };
    });

    const systemPrompt = `Você é um assistente especializado em terapia para autismo. 
Gere um resumo profissional e conciso da sessão terapêutica descrita.
Use linguagem técnica apropriada mas acessível.
O resumo deve incluir: objetivos trabalhados, atividades realizadas, progresso observado, e recomendações.
Responda em português brasileiro.
IMPORTANTE: Este é um resumo gerado por IA e deve ser revisado pelo profissional responsável.`;

    const userPrompt = `Sessão de terapia:
- Aluno: ${student?.firstName || 'N/A'} ${student?.lastName || ''}
- Nível de suporte: ${student?.autismLevel || 'N/A'}
- Faixa etária: ${student?.ageGroup || 'N/A'}
- Título da sessão: ${session.title}
- Descrição: ${session.description || 'N/A'}
- Atividades realizadas: ${session.activitiesPerformed || 'N/A'}
- Habilidades trabalhadas: ${session.targetSkills.join(', ') || 'N/A'}
- Métodos utilizados: ${session.methodsUsed.join(', ') || 'N/A'}
- Avaliação de desempenho: ${session.performanceRating || 'N/A'}/5
- Nível de engajamento: ${session.engagementLevel || 'N/A'}/5
- Notas de comportamento: ${session.behaviorNotes || 'N/A'}
- Notas de progresso: ${session.progressNotes || 'N/A'}
- Desafios: ${session.challenges || 'N/A'}
- Observações: ${session.observations || 'N/A'}
- Metas trabalhadas: ${goals.map((g) => `${g.goal?.title || 'Meta'} (progresso: ${g.progress}%)`).join(', ') || 'N/A'}`;

    const summary = await this.callOpenAI(systemPrompt, userPrompt);

    // Save the summary
    db.sessions.update(sessionId, { aiSummary: summary });

    return summary;
  }

  async generateProgressReport(studentId: string, periodStart: Date, periodEnd: Date): Promise<string> {
    const student = db.students.findById(studentId);
    if (!student) throw new Error('Aluno não encontrado');

    const periodStartISO = periodStart.toISOString();
    const periodEndISO = periodEnd.toISOString();

    const sessions = db.sessions.findMany(
      (s) => s.studentId === studentId && s.date >= periodStartISO && s.date <= periodEndISO && s.status === 'COMPLETED'
    );
    sessions.sort((a, b) => a.date.localeCompare(b.date));

    const goals = db.goals.findMany((g) => g.studentId === studentId);

    const milestones = db.milestones.findMany(
      (m) => m.studentId === studentId && m.achievedDate && m.achievedDate >= periodStartISO && m.achievedDate <= periodEndISO
    );

    const systemPrompt = `Você é um especialista em análise de desenvolvimento de crianças e adolescentes autistas.
Gere um relatório de progresso profissional e detalhado baseado nos dados fornecidos.
O relatório deve incluir:
1. Resumo executivo
2. Análise de progresso por área de desenvolvimento
3. Marcos alcançados
4. Padrões observados
5. Áreas de força e áreas que necessitam mais atenção
6. Recomendações para o próximo período
Responda em português brasileiro.
IMPORTANTE: Este relatório é gerado por IA e deve ser revisado e validado pelo profissional responsável.`;

    const userPrompt = `Dados do aluno:
- Nome: ${student.firstName} ${student.lastName}
- Nível de suporte: ${student.autismLevel}
- Faixa etária: ${student.ageGroup}
- Forças: ${student.strengths.join(', ') || 'N/A'}
- Desafios: ${student.challenges.join(', ') || 'N/A'}
- Interesses: ${student.interests.join(', ') || 'N/A'}

Período: ${periodStart.toLocaleDateString('pt-BR')} a ${periodEnd.toLocaleDateString('pt-BR')}

Total de sessões no período: ${sessions.length}
Média de desempenho: ${sessions.length > 0 ? (sessions.reduce((s: number, sess) => s + (sess.performanceRating || 0), 0) / sessions.length).toFixed(1) : 'N/A'}
Média de engajamento: ${sessions.length > 0 ? (sessions.reduce((s: number, sess) => s + (sess.engagementLevel || 0), 0) / sessions.length).toFixed(1) : 'N/A'}

Metas:
${goals.map((g) => `- ${g.title} (${g.category}): ${g.status} - Progresso: ${g.currentProgress}%`).join('\n')}

Marcos alcançados no período:
${milestones.map((m) => `- ${m.title}: Alcançado em ${m.achievedDate}`).join('\n') || 'Nenhum marco alcançado no período'}

Sessões realizadas:
${sessions.map((s) => `- ${s.date}: ${s.title} | Desempenho: ${s.performanceRating}/5 | Engajamento: ${s.engagementLevel}/5`).join('\n')}`;

    return await this.callOpenAI(systemPrompt, userPrompt);
  }

  async chatAssistant(message: string, context?: {
    studentId?: string;
    professionalSpecialization?: string;
  }): Promise<string> {
    let contextInfo = '';

    if (context?.studentId) {
      const student = db.students.findById(context.studentId);

      if (student) {
        contextInfo = `\nContexto do aluno:
- Nome: ${student.firstName}
- Nível de suporte: ${student.autismLevel}
- Faixa etária: ${student.ageGroup}
- Forças: ${student.strengths.join(', ')}
- Desafios: ${student.challenges.join(', ')}
- Interesses: ${student.interests.join(', ')}`;
      }
    }

    const systemPrompt = `Você é o EvoluirTEA Assistant, um assistente virtual especializado em apoio a profissionais que trabalham com crianças e adolescentes autistas.

Suas capacidades incluem:
- Responder perguntas sobre práticas baseadas em evidências para autismo
- Sugerir atividades terapêuticas e educacionais
- Oferecer orientações sobre estratégias de intervenção
- Ajudar no planejamento de sessões

Regras importantes:
1. Sempre responda em português brasileiro
2. Use linguagem profissional mas acessível
3. Baseie suas sugestões em práticas baseadas em evidências
4. SEMPRE indique que suas sugestões devem ser adaptadas pelo profissional
5. NUNCA substitua o julgamento clínico profissional
6. Inclua referências a abordagens reconhecidas quando relevante (ABA, TEACCH, PECS, etc.)
7. Seja sensível e use linguagem respeitosa sobre o autismo${contextInfo}`;

    return await this.callOpenAI(systemPrompt, message);
  }

  async suggestActivities(params: {
    ageGroup: string;
    autismLevel: string;
    targetSkills: string[];
    interests: string[];
  }): Promise<string> {
    const systemPrompt = `Você é um especialista em criar atividades terapêuticas e educacionais para crianças autistas.
Crie sugestões de atividades detalhadas e práticas.
Cada atividade deve incluir: nome, objetivo, materiais necessários, passo a passo, adaptações possíveis, e indicadores de sucesso.
Responda em português brasileiro.
IMPORTANTE: Estas são sugestões geradas por IA e devem ser adaptadas pelo profissional responsável.`;

    const userPrompt = `Crie 3 atividades para:
- Faixa etária: ${params.ageGroup}
- Nível de suporte: ${params.autismLevel}
- Habilidades alvo: ${params.targetSkills.join(', ')}
- Interesses do aluno: ${params.interests.join(', ')}`;

    return await this.callOpenAI(systemPrompt, userPrompt);
  }
}

export const aiService = new AIService();
