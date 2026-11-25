import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AppUserWithRole } from '../common/user-request.interface.js';
import { checkApprovalPolicy } from './deferral-policy.js';

const PENDING_ID  = 1;
const APPROVED_ID = 2;
const REJECTED_ID = 3;

const EQ_STATUS_ACTIVE    = 1;
const EQ_STATUS_DEFERRING = 3;

const REQUEST_INCLUDE = {
  equipment: { include: { status: true, criticality: true } },
  requester: true,
  reviewer: true,
  approvalStatus: true,
} as const;

@Injectable()
export class DeferralRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(user: AppUserWithRole) {
    const where = user.role.code === 'requester' ? { requesterId: user.id } : {};
    return this.prisma.deferralRequest.findMany({
      where,
      include: REQUEST_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    requester: AppUserWithRole,
    dto: { equipmentId: number; requestedDate: string; reason: string },
  ) {
    if (requester.role.code !== 'requester') {
      throw new ForbiddenException('เฉพาะ requester เท่านั้นที่ยื่นคำขอได้');
    }

    const equipment = await this.prisma.equipment.findUnique({
      where: { id: dto.equipmentId },
    });
    if (!equipment) throw new NotFoundException(`Equipment ${dto.equipmentId} not found`);

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.deferralRequest.create({
        data: {
          equipmentId: dto.equipmentId,
          requesterId: requester.id,
          requestedDate: new Date(dto.requestedDate),
          originalDueDate: equipment.nextDueDate,
          reason: dto.reason,
          approvalStatusId: PENDING_ID,
        },
        include: REQUEST_INCLUDE,
      });

      await tx.equipment.update({
        where: { id: dto.equipmentId },
        data: { statusId: EQ_STATUS_DEFERRING },
      });

      return created;
    });
  }

  async approve(id: number, reviewer: AppUserWithRole, note?: string) {
    const req = await this.prisma.deferralRequest.findUnique({
      where: { id },
      include: { equipment: { include: { criticality: true } } },
    });
    if (!req) throw new NotFoundException(`DeferralRequest ${id} not found`);
    if (req.approvalStatusId !== PENDING_ID) {
      throw new ForbiddenException('คำขอนี้ไม่ได้อยู่ในสถานะ pending');
    }

    const approvedCountInCycle = await this.prisma.deferralRequest.count({
      where: {
        equipmentId: req.equipmentId,
        approvalStatusId: APPROVED_ID,
        originalDueDate: req.originalDueDate,
        id: { not: id },
      },
    });

    const policy = checkApprovalPolicy({
      maxDeferDays: req.equipment.criticality.maxDeferDays,
      originalDueDate: req.originalDueDate,
      requestedDate: req.requestedDate,
      approvedCountInCycle,
      reviewerRole: reviewer.role.code,
    });

    if (!policy.allowed) {
      throw new ForbiddenException(policy.reason);
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.deferralRequest.update({
        where: { id, approvalStatusId: PENDING_ID },
        data: { approvalStatusId: APPROVED_ID, reviewerId: reviewer.id, reviewedAt: new Date(), reviewNote: note ?? null },
        include: REQUEST_INCLUDE,
      });

      await tx.equipment.update({
        where: { id: req.equipmentId },
        data: { nextDueDate: req.requestedDate, statusId: EQ_STATUS_ACTIVE },
      });

      return updated;
    });
  }

  async reject(id: number, reviewer: AppUserWithRole, note?: string) {
    if (reviewer.role.code !== 'supervisor' && reviewer.role.code !== 'department_manager') {
      throw new ForbiddenException('ต้องเป็น supervisor หรือ department_manager');
    }

    const req = await this.prisma.deferralRequest.findUnique({ where: { id } });
    if (!req) throw new NotFoundException(`DeferralRequest ${id} not found`);
    if (req.approvalStatusId !== PENDING_ID) {
      throw new ForbiddenException('คำขอนี้ไม่ได้อยู่ในสถานะ pending');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.deferralRequest.update({
        where: { id },
        data: { approvalStatusId: REJECTED_ID, reviewerId: reviewer.id, reviewedAt: new Date(), reviewNote: note ?? null },
        include: REQUEST_INCLUDE,
      });

      await tx.equipment.update({
        where: { id: req.equipmentId },
        data: { statusId: EQ_STATUS_ACTIVE },
      });

      return updated;
    });
  }
}
