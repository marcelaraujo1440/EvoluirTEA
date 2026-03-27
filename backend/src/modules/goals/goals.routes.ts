import { Router, Response } from 'express';
import { goalsService } from './goals.service';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createGoalSchema, updateGoalSchema, createMilestoneSchema } from './goals.schema';
import logger from '../../config/logger';

const router = Router();

// POST /api/goals
router.post('/', authenticate, validate(createGoalSchema), async (req: AuthRequest, res: Response) => {
  try {
    const goal = await goalsService.createGoal(req.body, req.professional!.id);
    res.status(201).json({ message: 'Meta criada com sucesso', data: goal });
  } catch (error: any) {
    logger.error('Create goal error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao criar meta' });
  }
});

// GET /api/goals
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const result = await goalsService.findGoals(req.query as any, req.professional!.id);
    res.json({ data: result.goals, pagination: result.pagination });
  } catch (error: any) {
    logger.error('List goals error:', error);
    res.status(500).json({ error: 'Erro ao listar metas' });
  }
});

// GET /api/goals/summary/:studentId
router.get('/summary/:studentId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const summary = await goalsService.getStudentGoalsSummary(req.params.studentId as string, req.professional!.id);
    res.json({ data: summary });
  } catch (error: any) {
    logger.error('Goals summary error:', error);
    res.status(500).json({ error: 'Erro ao buscar resumo de metas' });
  }
});

// GET /api/goals/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const goal = await goalsService.findGoalById(req.params.id as string, req.professional!.id);
    res.json({ data: goal });
  } catch (error: any) {
    logger.error('Get goal error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao buscar meta' });
  }
});

// PUT /api/goals/:id
router.put('/:id', authenticate, validate(updateGoalSchema), async (req: AuthRequest, res: Response) => {
  try {
    const goal = await goalsService.updateGoal(req.params.id as string, req.body, req.professional!.id);
    res.json({ message: 'Meta atualizada com sucesso', data: goal });
  } catch (error: any) {
    logger.error('Update goal error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao atualizar meta' });
  }
});

// DELETE /api/goals/:id
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await goalsService.deleteGoal(req.params.id as string, req.professional!.id);
    res.json({ message: 'Meta removida com sucesso' });
  } catch (error: any) {
    logger.error('Delete goal error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao remover meta' });
  }
});

// POST /api/goals/milestones
router.post('/milestones', authenticate, validate(createMilestoneSchema), async (req: AuthRequest, res: Response) => {
  try {
    const milestone = await goalsService.createMilestone(req.body, req.professional!.id);
    res.status(201).json({ message: 'Marco criado com sucesso', data: milestone });
  } catch (error: any) {
    logger.error('Create milestone error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao criar marco' });
  }
});

// PUT /api/goals/milestones/:id/achieve
router.put('/milestones/:id/achieve', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const milestone = await goalsService.achieveMilestone(
      req.params.id as string,
      req.body.evidence,
      req.professional!.id
    );
    res.json({ message: 'Marco alcançado', data: milestone });
  } catch (error: any) {
    logger.error('Achieve milestone error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao marcar marco' });
  }
});

export default router;
