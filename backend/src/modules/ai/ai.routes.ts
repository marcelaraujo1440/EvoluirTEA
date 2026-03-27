import { Router, Response } from 'express';
import { aiService } from './ai.service';
import { authenticate, AuthRequest } from '../../middleware/auth';
import logger from '../../config/logger';

const router = Router();

// POST /api/ai/session-summary/:sessionId
router.post('/session-summary/:sessionId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const summary = await aiService.generateSessionSummary(req.params.sessionId as string);
    res.json({
      message: 'Resumo gerado com sucesso',
      data: { summary },
      disclaimer: 'Este resumo foi gerado por IA e deve ser revisado pelo profissional responsável.',
    });
  } catch (error: any) {
    logger.error('AI session summary error:', error);
    res.status(500).json({ error: error.message || 'Erro ao gerar resumo' });
  }
});

// POST /api/ai/progress-report
router.post('/progress-report', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, periodStart, periodEnd } = req.body;
    const report = await aiService.generateProgressReport(
      studentId,
      new Date(periodStart),
      new Date(periodEnd)
    );
    res.json({
      message: 'Relatório gerado com sucesso',
      data: { report },
      disclaimer: 'Este relatório foi gerado por IA e deve ser revisado e validado pelo profissional responsável.',
    });
  } catch (error: any) {
    logger.error('AI progress report error:', error);
    res.status(500).json({ error: error.message || 'Erro ao gerar relatório' });
  }
});

// POST /api/ai/chat
router.post('/chat', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { message, studentId } = req.body;
    const response = await aiService.chatAssistant(message, {
      studentId,
      professionalSpecialization: req.professional?.role,
    });
    res.json({
      data: { response },
      disclaimer: 'Resposta gerada por IA. Não substitui o julgamento clínico profissional.',
    });
  } catch (error: any) {
    logger.error('AI chat error:', error);
    res.status(500).json({ error: error.message || 'Erro ao processar mensagem' });
  }
});

// POST /api/ai/suggest-activities
router.post('/suggest-activities', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const suggestions = await aiService.suggestActivities(req.body);
    res.json({
      data: { suggestions },
      disclaimer: 'Atividades sugeridas por IA. Devem ser adaptadas pelo profissional responsável.',
    });
  } catch (error: any) {
    logger.error('AI suggest activities error:', error);
    res.status(500).json({ error: error.message || 'Erro ao sugerir atividades' });
  }
});

export default router;
