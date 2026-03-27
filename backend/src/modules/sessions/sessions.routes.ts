import { Router, Response } from 'express';
import { sessionsService } from './sessions.service';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createSessionSchema, updateSessionSchema, listSessionsSchema } from './sessions.schema';
import logger from '../../config/logger';

const router = Router();

// POST /api/sessions
router.post('/', authenticate, validate(createSessionSchema), async (req: AuthRequest, res: Response) => {
  try {
    const session = await sessionsService.create(req.body, req.professional!.id);
    res.status(201).json({
      message: 'Sessão registrada com sucesso',
      data: session,
    });
  } catch (error: any) {
    logger.error('Create session error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao registrar sessão' });
  }
});

// GET /api/sessions
router.get('/', authenticate, validate(listSessionsSchema), async (req: AuthRequest, res: Response) => {
  try {
    const result = await sessionsService.findAll(req.query as any, req.professional!.id);
    res.json({ data: result.sessions, pagination: result.pagination });
  } catch (error: any) {
    logger.error('List sessions error:', error);
    res.status(500).json({ error: 'Erro ao listar sessões' });
  }
});

// GET /api/sessions/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const session = await sessionsService.findById(req.params.id as string, req.professional!.id);
    res.json({ data: session });
  } catch (error: any) {
    logger.error('Get session error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao buscar sessão' });
  }
});

// PUT /api/sessions/:id
router.put('/:id', authenticate, validate(updateSessionSchema), async (req: AuthRequest, res: Response) => {
  try {
    const session = await sessionsService.update(req.params.id as string, req.body, req.professional!.id);
    res.json({
      message: 'Sessão atualizada com sucesso',
      data: session,
    });
  } catch (error: any) {
    logger.error('Update session error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao atualizar sessão' });
  }
});

// DELETE /api/sessions/:id
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await sessionsService.delete(req.params.id as string, req.professional!.id);
    res.json({ message: 'Sessão removida com sucesso' });
  } catch (error: any) {
    logger.error('Delete session error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao remover sessão' });
  }
});

// GET /api/sessions/stats/:studentId
router.get('/stats/:studentId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const stats = await sessionsService.getStudentSessionStats(
      req.params.studentId as string,
      req.professional!.id
    );
    res.json({ data: stats });
  } catch (error: any) {
    logger.error('Session stats error:', error);
    res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
});

export default router;
