import { Router, Response } from 'express';
import { studentsService } from './students.service';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createStudentSchema, updateStudentSchema, listStudentsSchema } from './students.schema';
import logger from '../../config/logger';

const router = Router();

// POST /api/students
router.post('/', authenticate, validate(createStudentSchema), async (req: AuthRequest, res: Response) => {
  try {
    const student = await studentsService.create(req.body, req.professional!.id);
    res.status(201).json({
      message: 'Aluno cadastrado com sucesso',
      data: student,
    });
  } catch (error: any) {
    logger.error('Create student error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao cadastrar aluno' });
  }
});

// GET /api/students
router.get('/', authenticate, validate(listStudentsSchema), async (req: AuthRequest, res: Response) => {
  try {
    const result = await studentsService.findAll(req.query as any, req.professional!.id);
    res.json({ data: result.students, pagination: result.pagination });
  } catch (error: any) {
    logger.error('List students error:', error);
    res.status(500).json({ error: 'Erro ao listar alunos' });
  }
});

// GET /api/students/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const student = await studentsService.findById(req.params.id as string, req.professional!.id);
    res.json({ data: student });
  } catch (error: any) {
    logger.error('Get student error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao buscar aluno' });
  }
});

// PUT /api/students/:id
router.put('/:id', authenticate, validate(updateStudentSchema), async (req: AuthRequest, res: Response) => {
  try {
    const student = await studentsService.update(req.params.id as string, req.body, req.professional!.id);
    res.json({
      message: 'Aluno atualizado com sucesso',
      data: student,
    });
  } catch (error: any) {
    logger.error('Update student error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao atualizar aluno' });
  }
});

// DELETE /api/students/:id (soft delete)
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await studentsService.deactivate(req.params.id as string, req.professional!.id);
    res.json({ message: 'Aluno desativado com sucesso' });
  } catch (error: any) {
    logger.error('Deactivate student error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao desativar aluno' });
  }
});

// POST /api/students/:id/assign
router.post('/:id/assign', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await studentsService.assignProfessional(req.params.id as string, req.body.professionalId, req.professional!.id);
    res.json({ message: 'Profissional vinculado com sucesso' });
  } catch (error: any) {
    logger.error('Assign professional error:', error);
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Erro ao vincular profissional' });
  }
});

export default router;
