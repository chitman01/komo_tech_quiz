import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

const EQUIPMENT_INCLUDE = { status: true, criticality: true } as const;

@Injectable()
export class EquipmentService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.equipment.findMany({
      include: EQUIPMENT_INCLUDE,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id },
      include: EQUIPMENT_INCLUDE,
    });
    if (!equipment) throw new NotFoundException(`Equipment ${id} not found`);
    return equipment;
  }

  async update(id: number, dto: { name?: string; location?: string; nextDueDate?: string; statusId?: number }) {
    const equipment = await this.prisma.equipment.findUnique({ where: { id } });
    if (!equipment) throw new NotFoundException(`Equipment ${id} not found`);

    return this.prisma.equipment.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.location !== undefined && { location: dto.location }),
        ...(dto.nextDueDate !== undefined && { nextDueDate: new Date(dto.nextDueDate) }),
        ...(dto.statusId !== undefined && { statusId: dto.statusId }),
      },
      include: EQUIPMENT_INCLUDE,
    });
  }

  async remove(id: number) {
    const equipment = await this.prisma.equipment.findUnique({ where: { id } });
    if (!equipment) throw new NotFoundException(`Equipment ${id} not found`);

    await this.prisma.equipment.update({
      where: { id },
      data: { isActive: false, statusId: 2 },
    });
  }

  async cancelDeferral(id: number) {
    const equipment = await this.prisma.equipment.findUnique({ where: { id } });
    if (!equipment) throw new NotFoundException(`Equipment ${id} not found`);

    const pendingRequest = await this.prisma.deferralRequest.findFirst({
      where: { equipmentId: id, approvalStatusId: 1 },
    });
    if (!pendingRequest) throw new NotFoundException('ไม่พบคำขอที่รอพิจารณาสำหรับอุปกรณ์นี้');

    return this.prisma.$transaction(async (tx) => {
      await tx.deferralRequest.update({
        where: { id: pendingRequest.id },
        data: { approvalStatusId: 4 },
      });
      return tx.equipment.update({
        where: { id },
        data: { statusId: 1 },
        include: EQUIPMENT_INCLUDE,
      });
    });
  }
}
