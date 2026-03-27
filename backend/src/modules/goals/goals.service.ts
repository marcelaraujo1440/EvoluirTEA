import { db } from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { paginate, buildPaginationMeta } from '../../shared/utils';
import { createAuditLog } from '../../shared/auditLog';
import type { CreateGoalInput, CreateMilestoneInput } from './goals.schema';

export class GoalsService {
  async createGoal(data: CreateGoalInput, professionalId: string) {
    const studentAccess = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === data.studentId && sp.professionalId === professionalId
    );

    if (!studentAccess) {
      throw new AppError('Acesso não autorizado a este aluno', 403);
    }

    const now = new Date().toISOString();

    const goal = db.goals.create({
      studentId: data.studentId,
      professionalId,
      title: data.title,
      description: data.description,
      category: data.category,
      status: 'NOT_STARTED',
      timeframe: data.timeframe,
      targetDate: data.targetDate,
      startDate: now,
      currentProgress: 0,
      targetValue: data.targetValue,
      unit: data.unit,
      successCriteria: data.successCriteria,
      baselineData: data.baselineData,
      createdAt: now,
      updatedAt: now,
    });

    await createAuditLog({
      professionalId,
      action: 'CREATE',
      entity: 'goals',
      entityId: goal.id,
    });

    return this.enrichGoal(goal);
  }

  async findGoals(query: {
    page?: string;
    limit?: string;
    studentId?: string;
    status?: string;
    category?: string;
  }, professionalId: string) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);

    let goals = db.goals.findMany((g) => g.professionalId === professionalId);

    if (query.studentId) {
      goals = goals.filter((g) => g.studentId === query.studentId);
    }
    if (query.status) {
      goals = goals.filter((g) => g.status === query.status);
    }
    if (query.category) {
      goals = goals.filter((g) => g.category === query.category);
    }

    // Sort by newest first
    goals.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const total = goals.length;
    const start = (page - 1) * limit;
    const paginatedGoals = goals.slice(start, start + limit);

    const enrichedGoals = paginatedGoals.map((g) => {
      const student = db.students.findById(g.studentId);
      const milestones = db.milestones.findMany((m) => m.goalId === g.id);
      milestones.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const sessionGoals = db.sessionGoals.findMany((sg) => sg.goalId === g.id);

      return {
        ...g,
        student: student
          ? { id: student.id, firstName: student.firstName, lastName: student.lastName }
          : null,
        milestones: milestones.slice(0, 5),
        _count: { sessionGoals: sessionGoals.length, milestones: milestones.length },
      };
    });

    return { goals: enrichedGoals, pagination: buildPaginationMeta(total, page, limit) };
  }

  async findGoalById(id: string, professionalId: string) {
    const goal = db.goals.findFirst(
      (g) => g.id === id && g.professionalId === professionalId
    );

    if (!goal) {
      throw new AppError('Meta não encontrada', 404);
    }

    const student = db.students.findById(goal.studentId);
    const professional = db.professionals.findById(goal.professionalId);
    const milestones = db.milestones.findMany((m) => m.goalId === goal.id);
    milestones.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const sessionGoals = db.sessionGoals.findMany((sg) => sg.goalId === goal.id);
    const enrichedSessionGoals = sessionGoals.map((sg) => {
      const session = db.sessions.findById(sg.sessionId);
      return {
        ...sg,
        session: session ? { id: session.id, title: session.title, date: session.date } : null,
      };
    });
    enrichedSessionGoals.sort((a, b) => {
      const dateA = a.session?.date || '';
      const dateB = b.session?.date || '';
      return dateB.localeCompare(dateA);
    });

    return {
      ...goal,
      student: student
        ? { id: student.id, firstName: student.firstName, lastName: student.lastName, autismLevel: student.autismLevel }
        : null,
      professional: professional
        ? { id: professional.id, firstName: professional.firstName, lastName: professional.lastName }
        : null,
      milestones,
      sessionGoals: enrichedSessionGoals,
    };
  }

  async updateGoal(id: string, data: Record<string, unknown>, professionalId: string) {
    await this.findGoalById(id, professionalId);

    const updateData: any = { ...data, updatedAt: new Date().toISOString() };
    if (data.status === 'ACHIEVED') updateData.completedDate = new Date().toISOString();

    const goal = db.goals.update(id, updateData);
    if (!goal) {
      throw new AppError('Meta não encontrada', 404);
    }

    await createAuditLog({
      professionalId,
      action: 'UPDATE',
      entity: 'goals',
      entityId: id,
    });

    return this.enrichGoal(goal);
  }

  async deleteGoal(id: string, professionalId: string) {
    await this.findGoalById(id, professionalId);

    // Delete related milestones and session goals
    db.milestones.deleteMany((m) => m.goalId === id);
    db.sessionGoals.deleteMany((sg) => sg.goalId === id);
    db.goals.delete(id);

    await createAuditLog({
      professionalId,
      action: 'DELETE',
      entity: 'goals',
      entityId: id,
    });
  }

  async createMilestone(data: CreateMilestoneInput, professionalId: string) {
    const studentAccess = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === data.studentId && sp.professionalId === professionalId
    );

    if (!studentAccess) {
      throw new AppError('Acesso não autorizado', 403);
    }

    const now = new Date().toISOString();

    const milestone = db.milestones.create({
      studentId: data.studentId,
      goalId: data.goalId,
      title: data.title,
      description: data.description,
      category: data.category,
      achieved: false,
      expectedDate: data.expectedDate,
      createdAt: now,
      updatedAt: now,
    });

    // Enrich with goal info
    const goal = data.goalId ? db.goals.findById(data.goalId) : null;

    return {
      ...milestone,
      goal: goal ? { id: goal.id, title: goal.title } : null,
    };
  }

  async achieveMilestone(id: string, evidence: string | undefined, professionalId: string) {
    const milestone = db.milestones.findById(id);

    if (!milestone) {
      throw new AppError('Marco não encontrado', 404);
    }

    // Check access
    const hasAccess = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === milestone.studentId && sp.professionalId === professionalId
    );
    if (!hasAccess) {
      throw new AppError('Acesso não autorizado', 403);
    }

    const updated = db.milestones.update(id, {
      achieved: true,
      isCompleted: true,
      achievedDate: new Date().toISOString(),
      evidence,
      updatedAt: new Date().toISOString(),
    });

    return updated;
  }

  async getStudentGoalsSummary(studentId: string, professionalId: string) {
    // Verify access
    const hasAccess = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === studentId && sp.professionalId === professionalId
    );
    if (!hasAccess) {
      throw new AppError('Acesso não autorizado', 403);
    }

    const goals = db.goals.findMany((g) => g.studentId === studentId);

    const summary = {
      total: goals.length,
      byStatus: {
        notStarted: goals.filter((g) => g.status === 'NOT_STARTED').length,
        inProgress: goals.filter((g) => g.status === 'IN_PROGRESS').length,
        achieved: goals.filter((g) => g.status === 'ACHIEVED').length,
        onHold: goals.filter((g) => g.status === 'ON_HOLD').length,
        discontinued: goals.filter((g) => g.status === 'DISCONTINUED').length,
      },
      avgProgress:
        goals.length > 0
          ? Math.round(goals.reduce((sum, g) => sum + g.currentProgress, 0) / goals.length)
          : 0,
      progressOverTime: goals.map((g) => {
        const sessionGoals = db.sessionGoals.findMany((sg) => sg.goalId === g.id);
        const dataPoints = sessionGoals.map((sg) => {
          const session = db.sessions.findById(sg.sessionId);
          return {
            date: session?.date || '',
            progress: sg.progress,
          };
        });
        dataPoints.sort((a, b) => a.date.localeCompare(b.date));

        return {
          id: g.id,
          title: g.title,
          category: g.category,
          progress: g.currentProgress,
          status: g.status,
          dataPoints,
        };
      }),
    };

    return summary;
  }

  private enrichGoal(goal: any) {
    const student = db.students.findById(goal.studentId);
    const professional = db.professionals.findById(goal.professionalId);
    const milestones = db.milestones.findMany((m) => m.goalId === goal.id);

    return {
      ...goal,
      student: student
        ? { id: student.id, firstName: student.firstName, lastName: student.lastName }
        : null,
      professional: professional
        ? { id: professional.id, firstName: professional.firstName, lastName: professional.lastName }
        : null,
      milestones,
    };
  }
}

export const goalsService = new GoalsService();
