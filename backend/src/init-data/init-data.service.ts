import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class InitDataService {
  constructor(private readonly prisma: PrismaService) {}

  async getInitData() {
    const [ref_approval_status, ref_equipment_status, ref_criticality, user] = await Promise.all([
      this.prisma.refApprovalStatus.findMany({ orderBy: { id: 'asc' } }),
      this.prisma.refEquipmentStatus.findMany({ orderBy: { id: 'asc' } }),
      this.prisma.refCriticality.findMany({ orderBy: { id: 'asc' } }),
      this.prisma.appUser.findMany({
        include: { role: true },
        orderBy: { id: 'asc' },
      }),
    ]);

    return { ref_approval_status, ref_equipment_status, ref_criticality, user };
  }
}
