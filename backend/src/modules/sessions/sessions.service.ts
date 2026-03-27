import { db } from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { paginate, buildPaginationMeta } from '../../shared/utils';
import { createAuditLog } from '../../shared/auditLog';
import type { CreateSessionInput } from './sessions.schema';

export class SessionsService {
  async create(data: CreateSessionInput, professionalId: string) {
    // Verify student access
    const studentAccess = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === data.studentId && sp.professionalId === professionalId
    );

    if (!studentAccess) {
      throw new AppError('Acesso não autorizado a este aluno', 403);
    }

    const { goalProgress, ...sessionData } = data;
    const now = new Date().toISOString();

    const session = db.sessions.create({
      studentId: data.studentId,
      professionalId,
      title: data.title,
      description: data.description,
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      duration: data.duration,
      status: data.status || 'COMPLETED',
      location: data.location,
      activitiesPerformed: data.activitiesPerformed,
      targetSkills: data.targetSkills || [],
      methodsUsed: data.methodsUsed || [],
      materialsUsed: data.materialsUsed || [],
      performanceRating: data.performanceRating,
      engagementLevel: data.engagementLevel,
      behaviorNotes: data.behaviorNotes,
      progressNotes: data.progressNotes,
      observations: data.observations,
      challenges: data.challenges,
      createdAt: now,
      updatedAt: now,
    } as any);

    // Create session-goal links
    if (goalProgress) {
      for (const gp of goalProgress) {
        db.sessionGoals.create({
          sessionId: session.id,
          goalId: gp.goalId,
          progress: gp.progress,
          notes: gp.notes,
        });

        // Update goal progress
        db.goals.update(gp.goalId, { currentProgress: gp.progress });
      }
    }

    await createAuditLog({
      professionalId,
      action: 'CREATE',
      entity: 'sessions',
      entityId: session.id,
    });

    return this.enrichSession(session);
  }

  async findAll(query: {
    page?: string;
    limit?: string;
    studentId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }, professionalId: string) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);

    let sessions = db.sessions.findMany((s) => s.professionalId === professionalId);

    if (query.studentId) {
      sessions = sessions.filter((s) => s.studentId === query.studentId);
    }

    if (query.status) {
      sessions = sessions.filter((s) => s.status === query.status);
    }

    if (query.startDate) {
      sessions = sessions.filter((s) => s.date >= query.startDate!);
    }

    if (query.endDate) {
      sessions = sessions.filter((s) => s.date <= query.endDate!);
    }

    // Sort by date descending
    sessions.sort((a, b) => b.date.localeCompare(a.date));

    const total = sessions.length;
    const start = (page - 1) * limit;
    const paginatedSessions = sessions.slice(start, start + limit);

    const enrichedSessions = paginatedSessions.map((s) => {
      const student = db.students.findById(s.studentId);
      const sessionGoals = db.sessionGoals.findMany((sg) => sg.sessionId === s.id);
      const goals = sessionGoals.map((sg) => {
        const goal = db.goals.findById(sg.goalId);
        return {
          ...sg,
          goal: goal ? { id: goal.id, title: goal.title } : null,
        };
      });

      return {
        ...s,
        student: student
          ? { id: student.id, firstName: student.firstName, lastName: student.lastName, autismLevel: student.autismLevel }
          : null,
        goals,
      };
    });

    return {
      sessions: enrichedSessions,
      pagination: buildPaginationMeta(total, page, limit),
    };
  }

  async findById(id: string, professionalId: string) {
    const session = db.sessions.findFirst(
      (s) => s.id === id && s.professionalId === professionalId
    );

    if (!session) {
      throw new AppError('Sessão não encontrada', 404);
    }

    return this.enrichSession(session);
  }

  async update(id: string, data: Partial<CreateSessionInput>, professionalId: string) {
    await this.findById(id, professionalId);

    const { goalProgress, ...sessionData } = data;
    const updateData: any = { ...sessionData, updatedAt: new Date().toISOString() };

    const session = db.sessions.update(id, updateData);
    if (!session) {
      throw new AppError('Sessão não encontrada', 404);
    }

    if (goalProgress) {
      for (const gp of goalProgress) {
        // Upsert session goal
        const existing = db.sessionGoals.findFirst(
          (sg) => sg.sessionId === id && sg.goalId === gp.goalId
        );

        if (existing) {
          db.sessionGoals.update(existing.id, {
            progress: gp.progress,
            notes: gp.notes,
          });
        } else {
          db.sessionGoals.create({
            sessionId: id,
            goalId: gp.goalId,
            progress: gp.progress,
            notes: gp.notes,
          });
        }

        db.goals.update(gp.goalId, { currentProgress: gp.progress });
      }
    }

    await createAuditLog({
      professionalId,
      action: 'UPDATE',
      entity: 'sessions',
      entityId: id,
    });

    return this.enrichSession(session);
  }

  async delete(id: string, professionalId: string) {
    await this.findById(id, professionalId);

    // Delete related session goals
    db.sessionGoals.deleteMany((sg) => sg.sessionId === id);
    db.sessions.delete(id);

    await createAuditLog({
      professionalId,
      action: 'DELETE',
      entity: 'sessions',
      entityId: id,
    });
  }

  async getStudentSessionStats(studentId: string, professionalId: string) {
    // Verify access
    const hasAccess = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === studentId && sp.professionalId === professionalId
    );
    if (!hasAccess) {
      throw new AppError('Acesso não autorizado', 403);
    }

    const sessions = db.sessions.findMany(
      (s) => s.studentId === studentId && s.status === 'COMPLETED'
    );

    sessions.sort((a, b) => a.date.localeCompare(b.date));

    const totalSessions = sessions.length;
    const avgPerformance =
      totalSessions > 0
        ? sessions.reduce((sum, s) => sum + (s.performanceRating || 0), 0) / totalSessions
        : 0;
    const avgEngagement =
      totalSessions > 0
        ? sessions.reduce((sum, s) => sum + (s.engagementLevel || 0), 0) / totalSessions
        : 0;

    return {
      totalSessions,
      avgPerformance: Math.round(avgPerformance * 10) / 10,
      avgEngagement: Math.round(avgEngagement * 10) / 10,
      performanceOverTime: sessions.map((s) => ({
        date: s.date,
        performance: s.performanceRating,
        engagement: s.engagementLevel,
      })),
    };
  }

  private enrichSession(session: any) {
    const student = db.students.findById(session.studentId);
    const professional = db.professionals.findById(session.professionalId);
    const sessionGoals = db.sessionGoals.findMany((sg) => sg.sessionId === session.id);
    const goals = sessionGoals.map((sg) => {
      const goal = db.goals.findById(sg.goalId);
      return {
        ...sg,
        goal: goal || null,
      };
    });

    return {
      ...session,
      student: student
        ? {
            id: student.id,
            firstName: student.firstName,
            lastName: student.lastName,
            autismLevel: student.autismLevel,
            ageGroup: student.ageGroup,
          }
        : null,
      professional: professional
        ? {
            id: professional.id,
            firstName: professional.firstName,
            lastName: professional.lastName,
            specialization: professional.specialization,
          }
        : null,
      goals,
    };
  }
}

export const sessionsService = new SessionsService();
