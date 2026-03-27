import { db } from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { getAgeGroup, paginate, buildPaginationMeta } from '../../shared/utils';
import { createAuditLog } from '../../shared/auditLog';
import type { CreateStudentInput } from './students.schema';

export class StudentsService {
  async create(data: CreateStudentInput, professionalId: string) {
    const dateOfBirth = data.dateOfBirth;
    const ageGroup = getAgeGroup(new Date(dateOfBirth));
    const now = new Date().toISOString();

    const student = db.students.create({
      firstName: data.firstName,
      lastName: data.lastName,
      dateOfBirth,
      ageGroup,
      autismLevel: data.autismLevel,
      gender: data.gender,
      guardianName: data.guardianName,
      guardianPhone: data.guardianPhone,
      guardianEmail: data.guardianEmail,
      address: data.address,
      enrollmentDate: now,
      isActive: true,
      diagnosisDate: data.diagnosisDate,
      diagnosisDetails: data.diagnosisDetails,
      medications: data.medications,
      allergies: data.allergies,
      emergencyContact: data.emergencyContact,
      emergencyPhone: data.emergencyPhone,
      sensoryProfile: data.sensoryProfile as any,
      communicationProfile: data.communicationProfile as any,
      behavioralProfile: data.behavioralProfile as any,
      strengths: data.strengths || [],
      challenges: data.challenges || [],
      interests: data.interests || [],
      createdAt: now,
      updatedAt: now,
    });

    // Create professional assignment
    db.studentProfessionals.create({
      studentId: student.id,
      professionalId,
      isPrimary: true,
      assignedAt: now,
    });

    await createAuditLog({
      professionalId,
      action: 'CREATE',
      entity: 'students',
      entityId: student.id,
    });

    return this.enrichStudent(student, professionalId);
  }

  async findAll(query: {
    page?: string;
    limit?: string;
    search?: string;
    ageGroup?: string;
    autismLevel?: string;
    isActive?: string;
  }, professionalId: string) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);

    // Get student IDs assigned to this professional
    const assignments = db.studentProfessionals.findMany(
      (sp) => sp.professionalId === professionalId
    );
    const assignedStudentIds = new Set(assignments.map((a) => a.studentId));

    let students = db.students.findMany((s) => assignedStudentIds.has(s.id));

    // Apply filters
    if (query.search) {
      const search = query.search.toLowerCase();
      students = students.filter(
        (s) =>
          s.firstName.toLowerCase().includes(search) ||
          s.lastName.toLowerCase().includes(search)
      );
    }

    if (query.ageGroup) {
      students = students.filter((s) => s.ageGroup === query.ageGroup);
    }

    if (query.autismLevel) {
      students = students.filter((s) => s.autismLevel === query.autismLevel);
    }

    if (query.isActive !== undefined) {
      const isActive = query.isActive === 'true';
      students = students.filter((s) => s.isActive === isActive);
    }

    // Sort by name
    students.sort((a, b) => a.firstName.localeCompare(b.firstName));

    const total = students.length;
    const start = (page - 1) * limit;
    const paginatedStudents = students.slice(start, start + limit);

    // Enrich each student
    const enrichedStudents = paginatedStudents.map((s) => {
      const profs = db.studentProfessionals.findMany((sp) => sp.studentId === s.id);
      const professionals = profs.map((sp) => {
        const prof = db.professionals.findById(sp.professionalId);
        return {
          professionalId: sp.professionalId,
          isPrimary: sp.isPrimary,
          professional: prof
            ? {
                id: prof.id,
                firstName: prof.firstName,
                lastName: prof.lastName,
                specialization: prof.specialization,
              }
            : null,
        };
      });

      const sessionsCount = db.sessions.count((sess) => sess.studentId === s.id);
      const goalsCount = db.goals.count((g) => g.studentId === s.id);

      return {
        ...s,
        professionals,
        _count: { sessions: sessionsCount, goals: goalsCount },
      };
    });

    return {
      students: enrichedStudents,
      pagination: buildPaginationMeta(total, page, limit),
    };
  }

  async findById(id: string, professionalId: string) {
    const student = db.students.findById(id);
    if (!student) {
      throw new AppError('Aluno não encontrado', 404);
    }

    // Check access
    const hasAccess = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === id && sp.professionalId === professionalId
    );
    if (!hasAccess) {
      throw new AppError('Aluno não encontrado', 404);
    }

    return this.enrichStudent(student, professionalId);
  }

  async update(id: string, data: Partial<CreateStudentInput>, professionalId: string) {
    // Verify access
    await this.findById(id, professionalId);

    const updateData: any = { ...data, updatedAt: new Date().toISOString() };

    if (data.dateOfBirth) {
      updateData.ageGroup = getAgeGroup(new Date(data.dateOfBirth));
    }

    const student = db.students.update(id, updateData);
    if (!student) {
      throw new AppError('Aluno não encontrado', 404);
    }

    await createAuditLog({
      professionalId,
      action: 'UPDATE',
      entity: 'students',
      entityId: id,
    });

    return this.enrichStudent(student, professionalId);
  }

  async deactivate(id: string, professionalId: string) {
    await this.findById(id, professionalId);

    db.students.update(id, { isActive: false, updatedAt: new Date().toISOString() });

    await createAuditLog({
      professionalId,
      action: 'UPDATE',
      entity: 'students',
      entityId: id,
      details: { action: 'deactivate' },
    });
  }

  async assignProfessional(studentId: string, targetProfessionalId: string, professionalId: string) {
    await this.findById(studentId, professionalId);

    // Check if already assigned
    const existing = db.studentProfessionals.findFirst(
      (sp) => sp.studentId === studentId && sp.professionalId === targetProfessionalId
    );

    if (!existing) {
      db.studentProfessionals.create({
        studentId,
        professionalId: targetProfessionalId,
        isPrimary: false,
        assignedAt: new Date().toISOString(),
      });
    }

    await createAuditLog({
      professionalId,
      action: 'CREATE',
      entity: 'student_professionals',
      details: { studentId, targetProfessionalId },
    });
  }

  private enrichStudent(student: any, _professionalId: string) {
    const profs = db.studentProfessionals.findMany((sp) => sp.studentId === student.id);
    const professionals = profs.map((sp) => {
      const prof = db.professionals.findById(sp.professionalId);
      return {
        professionalId: sp.professionalId,
        isPrimary: sp.isPrimary,
        professional: prof
          ? {
              id: prof.id,
              firstName: prof.firstName,
              lastName: prof.lastName,
              specialization: prof.specialization,
              email: prof.email,
            }
          : null,
      };
    });

    const sessionsCount = db.sessions.count((s) => s.studentId === student.id);
    const goalsCount = db.goals.count((g) => g.studentId === student.id);
    const milestonesCount = db.milestones.count((m) => m.studentId === student.id);
    const reportsCount = db.reports.count((r) => r.studentId === student.id);

    return {
      ...student,
      professionals,
      _count: {
        sessions: sessionsCount,
        goals: goalsCount,
        milestones: milestonesCount,
        notes: 0,
        reports: reportsCount,
      },
    };
  }
}

export const studentsService = new StudentsService();
