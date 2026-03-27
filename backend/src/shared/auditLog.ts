import { db } from '../config/database';

interface AuditLogParams {
  professionalId?: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

export const createAuditLog = async (params: AuditLogParams): Promise<void> => {
  try {
    db.auditLogs.create({
      professionalId: params.professionalId,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      details: params.details as any,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
};
