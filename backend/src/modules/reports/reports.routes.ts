import { Router, Response } from 'express';
import { db } from '../../config/database';
import { authenticate, AuthRequest } from '../../middleware/auth';
import logger from '../../config/logger';

const router = Router();

// GET /api/reports/student/:studentId
router.get('/student/:studentId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.params.studentId as string;
    const professionalId = req.professional!.id;

    // Verify access
    const hasAccess = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === studentId && sp.professionalId === professionalId
    );
    if (!hasAccess) {
      res.status(403).json({ error: 'Acesso não autorizado' });
      return;
    }

    const reports = db.reports.findMany((r) => r.studentId === studentId);
    reports.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const enrichedReports = reports.map((r) => {
      const prof = db.professionals.findById(r.professionalId);
      return {
        ...r,
        professional: prof
          ? { firstName: prof.firstName, lastName: prof.lastName, specialization: prof.specialization }
          : null,
      };
    });

    res.json({ data: enrichedReports });
  } catch (error: any) {
    logger.error('List reports error:', error);
    res.status(500).json({ error: 'Erro ao listar relatórios' });
  }
});

// POST /api/reports
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, title, type, periodStart, periodEnd, content, aiAnalysis } = req.body;
    const now = new Date().toISOString();

    const report = db.reports.create({
      studentId,
      professionalId: req.professional!.id,
      title,
      type,
      periodStart,
      periodEnd,
      content,
      aiAnalysis,
      createdAt: now,
      updatedAt: now,
    });

    const student = db.students.findById(studentId);
    const professional = db.professionals.findById(req.professional!.id);

    res.status(201).json({
      message: 'Relatório criado com sucesso',
      data: {
        ...report,
        student: student ? { firstName: student.firstName, lastName: student.lastName } : null,
        professional: professional ? { firstName: professional.firstName, lastName: professional.lastName } : null,
      },
    });
  } catch (error: any) {
    logger.error('Create report error:', error);
    res.status(500).json({ error: 'Erro ao criar relatório' });
  }
});

// GET /api/reports/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const reportId = req.params.id as string;
    const professionalId = req.professional!.id;

    const report = db.reports.findById(reportId);

    if (!report) {
      res.status(404).json({ error: 'Relatório não encontrado' });
      return;
    }

    // Verify access: either the report creator or assigned to the student
    const isCreator = report.professionalId === professionalId;
    const hasAccess = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === report.studentId && sp.professionalId === professionalId
    );

    if (!isCreator && !hasAccess) {
      res.status(404).json({ error: 'Relatório não encontrado' });
      return;
    }

    const student = db.students.findById(report.studentId);
    const professional = db.professionals.findById(report.professionalId);

    res.json({
      data: {
        ...report,
        student: student || null,
        professional: professional
          ? { firstName: professional.firstName, lastName: professional.lastName, specialization: professional.specialization }
          : null,
      },
    });
  } catch (error: any) {
    logger.error('Get report error:', error);
    res.status(500).json({ error: 'Erro ao buscar relatório' });
  }
});

export default router;
