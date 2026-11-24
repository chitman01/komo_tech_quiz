import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AppUser } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { checkApprovalPolicy } from './deferral-policy.js';

const REQUEST_INCLUDE = {
  equipment: true,
  requester: true,
  reviewer: true,
} as const;

@Injectable()
export class DeferralRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.deferralRequest.findMany({
      include: REQUEST_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    requester: AppUser,
    dto: { equipmentId: number; requestedDate: string; reason: string },
  ) {
    if (requester.role !== 'requester') {
      throw new ForbiddenException('เฉพาะ requester เท่านั้นที่ยื่นคำขอได้');
    }

    const equipment = await this.prisma.equipment.findUnique({
      where: { id: dto.equipmentId },
    });
    if (!equipment) throw new NotFoundException(`Equipment ${dto.equipmentId} not found`);

    return this.prisma.deferralRequest.create({
      data: {
        equipmentId: dto.equipmentId,
        requesterId: requester.id,
        requestedDate: new Date(dto.requestedDate),
        originalDueDate: equipment.nextDueDate,
        reason: dto.reason,
      },
      include: REQUEST_INCLUDE,
    });
  }

  async approve(id: number, reviewer: AppUser) {
    const req = await this.prisma.deferralRequest.findUnique({
      where: { id },
      include: { equipment: true },
    });
    if (!req) throw new NotFoundException(`DeferralRequest ${id} not found`);
    if (req.status !== 'pending') {
      throw new ForbiddenException('คำขอนี้ไม่ได้อยู่ในสถานะ pending');
    }

    const approvedCountInCycle = await this.prisma.deferralRequest.count({
      where: {
        equipmentId: req.equipmentId,
        status: 'approved',
        originalDueDate: req.originalDueDate,
        id: { not: id },
      },
    });

    const policy = checkApprovalPolicy({
      criticality: req.equipment.criticality,
      originalDueDate: req.originalDueDate,
      requestedDate: req.requestedDate,
      approvedCountInCycle,
      reviewerRole: reviewer.role,
    });

    if (!policy.allowed) {
      throw new ForbiddenException(policy.reason);
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.deferralRequest.update({
        where: { id, status: 'pending' },
        data: { status: 'approved', reviewerId: reviewer.id, reviewedAt: new Date() },
        include: REQUEST_INCLUDE,
      });

      await tx.equipment.update({
        where: { id: req.equipmentId },
        data: { nextDueDate: req.requestedDate },
      });

      return updated;
    });
  }

  async reject(id: number, reviewer: AppUser) {
    if (reviewer.role !== 'supervisor' && reviewer.role !== 'department_manager') {
      throw new ForbiddenException('ต้องเป็น supervisor หรือ department_manager');
    }

    const req = await this.prisma.deferralRequest.findUnique({ where: { id } });
    if (!req) throw new NotFoundException(`DeferralRequest ${id} not found`);
    if (req.status !== 'pending') {
      throw new ForbiddenException('คำขอนี้ไม่ได้อยู่ในสถานะ pending');
    }

    return this.prisma.deferralRequest.update({
      where: { id },
      data: { status: 'rejected', reviewerId: reviewer.id, reviewedAt: new Date() },
      include: REQUEST_INCLUDE,
    });
  }
}
