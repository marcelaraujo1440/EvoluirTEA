import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../../config/database';
import { config } from '../../config';
import { AppError } from '../../middleware/errorHandler';
import { createAuditLog } from '../../shared/auditLog';
import type { RegisterInput, LoginInput } from './auth.schema';

export class AuthService {
  async register(data: RegisterInput) {
    const existing = db.professionals.findFirst((p) => p.email === data.email);

    if (existing) {
      throw new AppError('Email já cadastrado', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const now = new Date().toISOString();

    const professional = db.professionals.create({
      email: data.email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: 'PROFESSIONAL',
      specialization: data.specialization,
      licenseNumber: data.licenseNumber,
      phone: data.phone,
      organization: data.organization,
      isActive: true,
      is2FAEnabled: false,
      createdAt: now,
      updatedAt: now,
    });

    await createAuditLog({
      professionalId: professional.id,
      action: 'CREATE',
      entity: 'professionals',
      entityId: professional.id,
      details: { action: 'register' },
    });

    const tokens = await this.generateTokens(professional.id, professional.email, professional.role);

    return {
      professional: {
        id: professional.id,
        email: professional.email,
        firstName: professional.firstName,
        lastName: professional.lastName,
        role: professional.role,
        specialization: professional.specialization,
        createdAt: professional.createdAt,
      },
      ...tokens,
    };
  }

  async login(data: LoginInput, ipAddress?: string, userAgent?: string) {
    const professional = db.professionals.findFirst((p) => p.email === data.email);

    if (!professional) {
      throw new AppError('Credenciais inválidas', 401);
    }

    if (!professional.isActive) {
      throw new AppError('Conta desativada', 403);
    }

    const isPasswordValid = await bcrypt.compare(data.password, professional.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Credenciais inválidas', 401);
    }

    // Update last login
    db.professionals.update(professional.id, { lastLoginAt: new Date().toISOString() });

    await createAuditLog({
      professionalId: professional.id,
      action: 'LOGIN',
      entity: 'professionals',
      entityId: professional.id,
      ipAddress,
      userAgent,
    });

    const tokens = await this.generateTokens(professional.id, professional.email, professional.role);

    return {
      professional: {
        id: professional.id,
        email: professional.email,
        firstName: professional.firstName,
        lastName: professional.lastName,
        role: professional.role,
        specialization: professional.specialization,
        avatarUrl: professional.avatarUrl,
        organization: professional.organization,
      },
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    const storedToken = db.refreshTokens.findFirst((t) => t.token === refreshToken);

    if (!storedToken) {
      throw new AppError('Refresh token inválido', 401);
    }

    if (new Date(storedToken.expiresAt) < new Date()) {
      db.refreshTokens.delete(storedToken.id);
      throw new AppError('Refresh token expirado', 401);
    }

    const professional = db.professionals.findById(storedToken.professionalId);
    if (!professional) {
      throw new AppError('Profissional não encontrado', 401);
    }

    // Delete old token
    db.refreshTokens.delete(storedToken.id);

    const tokens = await this.generateTokens(
      professional.id,
      professional.email,
      professional.role
    );

    return tokens;
  }

  async logout(professionalId: string, refreshToken?: string) {
    if (refreshToken) {
      db.refreshTokens.deleteMany((t) => t.token === refreshToken);
    } else {
      db.refreshTokens.deleteMany((t) => t.professionalId === professionalId);
    }

    await createAuditLog({
      professionalId,
      action: 'LOGOUT',
      entity: 'professionals',
      entityId: professionalId,
    });
  }

  async getProfile(professionalId: string) {
    const professional = db.professionals.findById(professionalId);

    if (!professional) {
      throw new AppError('Profissional não encontrado', 404);
    }

    const sessionsCount = db.sessions.count((s) => s.professionalId === professionalId);
    const goalsCount = db.goals.count((g) => g.professionalId === professionalId);
    const studentAssignments = db.studentProfessionals.count((sp) => sp.professionalId === professionalId);

    const { passwordHash, twoFactorSecret, ...safeProfile } = professional;

    return {
      ...safeProfile,
      _count: {
        sessions: sessionsCount,
        goals: goalsCount,
        studentAssignments,
      },
    };
  }

  async updateProfile(professionalId: string, data: Record<string, unknown>) {
    const updated = db.professionals.update(professionalId, {
      ...data,
      updatedAt: new Date().toISOString(),
    } as any);

    if (!updated) {
      throw new AppError('Profissional não encontrado', 404);
    }

    const { passwordHash, twoFactorSecret, ...safeProfile } = updated;
    return safeProfile;
  }

  private async generateTokens(id: string, email: string, role: string) {
    const accessToken = jwt.sign({ id, email, role }, config.jwt.secret, {
      expiresIn: config.jwt.expiration,
    } as jwt.SignOptions);

    const refreshToken = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    db.refreshTokens.create({
      token: refreshToken,
      professionalId: id,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    });

    return { accessToken, refreshToken };
  }
}

export const authService = new AuthService();
