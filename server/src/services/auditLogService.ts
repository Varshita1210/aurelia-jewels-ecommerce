import { prisma } from '../lib/prisma.js';

export const auditLogService = {
  async log(params: {
    adminId: string;
    action: string;
    entityType: string;
    entityId: string;
    metadata?: any;
  }) {
    try {
      return await prisma.adminAuditLog.create({
        data: {
          adminId: params.adminId,
          action: params.action,
          entityType: params.entityType,
          entityId: params.entityId,
          metadata: params.metadata || {},
        },
      });
    } catch (err) {
      console.error('Audit log error:', err);
    }
  },
};
