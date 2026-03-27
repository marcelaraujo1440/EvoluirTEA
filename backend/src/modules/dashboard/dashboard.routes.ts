import { Router, Response } from 'express';
import { db } from '../../config/database';
import { authenticate, AuthRequest } from '../../middleware/auth';
import logger from '../../config/logger';

const router = Router();

// GET /api/dashboard
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const professionalId = req.professional!.id;

    // Total students assigned
    const assignments = db.studentProfessionals.findMany(
      (sp) => sp.professionalId === professionalId
    );
    const assignedStudentIds = new Set(assignments.map((a) => a.studentId));
    const totalStudents = assignedStudentIds.size;

    // Active students
    const activeStudents = db.students.count(
      (s) => assignedStudentIds.has(s.id) && s.isActive
    );

    // Total completed sessions
    const totalSessions = db.sessions.count(
      (s) => s.professionalId === professionalId && s.status === 'COMPLETED'
    );

    // Recent sessions (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    let recentSessions = db.sessions.findMany(
      (s) => s.professionalId === professionalId && s.date >= sevenDaysAgo
    );
    recentSessions.sort((a, b) => b.date.localeCompare(a.date));
    recentSessions = recentSessions.slice(0, 5).map((s) => {
      const student = db.students.findById(s.studentId);
      return {
        ...s,
        student: student
          ? { firstName: student.firstName, lastName: student.lastName, autismLevel: student.autismLevel }
          : null,
      };
    });

    // Upcoming sessions
    const now = new Date().toISOString();
    let upcomingSessions = db.sessions.findMany(
      (s) => s.professionalId === professionalId && s.date >= now && s.status === 'SCHEDULED'
    );
    upcomingSessions.sort((a, b) => a.date.localeCompare(b.date));
    upcomingSessions = upcomingSessions.slice(0, 5).map((s) => {
      const student = db.students.findById(s.studentId);
      return {
        ...s,
        student: student
          ? { firstName: student.firstName, lastName: student.lastName }
          : null,
      };
    });

    // Goals stats
    const allGoals = db.goals.findMany((g) => g.professionalId === professionalId);
    const goalsBreakdown: Record<string, number> = {};
    for (const g of allGoals) {
      goalsBreakdown[g.status] = (goalsBreakdown[g.status] || 0) + 1;
    }

    // Recent unread notifications
    let recentNotifications = db.notifications.findMany(
      (n) => n.professionalId === professionalId && !n.isRead
    );
    recentNotifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    recentNotifications = recentNotifications.slice(0, 10);

    // Sessions this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const startOfMonthISO = startOfMonth.toISOString();

    const sessionsThisMonth = db.sessions.count(
      (s) => s.professionalId === professionalId && s.date >= startOfMonthISO && s.status === 'COMPLETED'
    );

    res.json({
      data: {
        overview: {
          totalStudents,
          activeStudents,
          totalSessions,
          sessionsThisMonth,
          unreadNotifications: recentNotifications.length,
        },
        goals: {
          notStarted: goalsBreakdown['NOT_STARTED'] || 0,
          inProgress: goalsBreakdown['IN_PROGRESS'] || 0,
          achieved: goalsBreakdown['ACHIEVED'] || 0,
          onHold: goalsBreakdown['ON_HOLD'] || 0,
          discontinued: goalsBreakdown['DISCONTINUED'] || 0,
        },
        recentSessions,
        upcomingSessions,
        notifications: recentNotifications,
      },
    });
  } catch (error: any) {
    logger.error('Dashboard error:', error);
    res.status(500).json({ error: 'Erro ao carregar dashboard' });
  }
});

export default router;
