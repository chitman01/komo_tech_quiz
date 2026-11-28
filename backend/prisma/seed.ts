import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

function daysFromNow(offset: number): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

async function main() {
  // ref_criticality
  await prisma.refCriticality.createMany({
    data: [
      { id: 1, code: 'A', nameTh: 'วิกฤตสูง',       maxDeferDays: 30   },
      { id: 2, code: 'B', nameTh: 'วิกฤตปานกลาง',  maxDeferDays: null },
      { id: 3, code: 'C', nameTh: 'วิกฤตต่ำ',       maxDeferDays: null },
    ],
    skipDuplicates: true,
  });

  // ref_approval_status
  await prisma.refApprovalStatus.createMany({
    data: [
      { id: 1, code: 'pending',   nameTh: 'รอพิจารณา' },
      { id: 2, code: 'approved',  nameTh: 'อนุมัติ'   },
      { id: 3, code: 'rejected',  nameTh: 'ไม่อนุมัติ' },
      { id: 4, code: 'cancelled', nameTh: 'ยกเลิก'    },
    ],
    skipDuplicates: true,
  });

  // ref_equipment_status
  await prisma.refEquipmentStatus.createMany({
    data: [
      { id: 1, code: 'active',    nameTh: 'ใช้งาน' },
      { id: 2, code: 'inactive',  nameTh: 'ยกเลิก' },
      { id: 3, code: 'deferring', nameTh: 'อยู่ระหว่างเลื่อนกำหนด' },
    ],
    skipDuplicates: true,
  });

  // ref_user_role (1=requester, 2=supervisor, 3=department_manager)
  await prisma.refUserRole.createMany({
    data: [
      { id: 1, code: 'requester',          nameTh: 'ผู้ยื่นคำขอ' },
      { id: 2, code: 'supervisor',         nameTh: 'หัวหน้างาน' },
      { id: 3, code: 'department_manager', nameTh: 'ผู้จัดการฝ่าย' },
    ],
    skipDuplicates: true,
  });

  await prisma.appUser.createMany({
    data: [
      { id: 1, username: 'somchai.t', fullName: 'Somchai Thongdee',   roleId: 1 },
      { id: 2, username: 'nattaya.p', fullName: 'Nattaya Pornsawan',  roleId: 1 },
      { id: 3, username: 'wichai.k',  fullName: 'Wichai Kaewsri',     roleId: 2 },
      { id: 4, username: 'pensri.m',  fullName: 'Pensri Maneerat',    roleId: 2 },
      { id: 5, username: 'anan.s',    fullName: 'Anan Siriwat',       roleId: 3 },
    ],
    skipDuplicates: true,
  });

  await prisma.equipment.createMany({
    data: [
      { id: 1,  tagNo: 'PSV-1001', name: 'Pressure Safety Valve - Separator Inlet',  location: 'Platform A - Deck 1', criticalityId: 1, nextDueDate: daysFromNow(-12), statusId: 1 },
      { id: 2,  tagNo: 'PSV-1002', name: 'Pressure Safety Valve - Gas Scrubber',     location: 'Platform A - Deck 1', criticalityId: 1, nextDueDate: daysFromNow(-3),  statusId: 1 },
      { id: 3,  tagNo: 'PSV-1003', name: 'Pressure Safety Valve - Test Separator',   location: 'Platform A - Deck 2', criticalityId: 1, nextDueDate: daysFromNow(5),   statusId: 1 },
      { id: 4,  tagNo: 'PMP-2001', name: 'Main Export Pump',                          location: 'Platform A - Deck 2', criticalityId: 1, nextDueDate: daysFromNow(9),   statusId: 1 },
      { id: 5,  tagNo: 'PMP-2002', name: 'Standby Export Pump',                       location: 'Platform A - Deck 2', criticalityId: 2, nextDueDate: daysFromNow(14),  statusId: 1 },
      { id: 6,  tagNo: 'CMP-3001', name: 'Gas Compressor Train 1',                    location: 'Platform B - Deck 1', criticalityId: 1, nextDueDate: daysFromNow(21),  statusId: 1 },
      { id: 7,  tagNo: 'CMP-3002', name: 'Gas Compressor Train 2',                    location: 'Platform B - Deck 1', criticalityId: 1, nextDueDate: daysFromNow(45),  statusId: 1 },
      { id: 8,  tagNo: 'GEN-4001', name: 'Emergency Diesel Generator',                location: 'Platform B - Deck 3', criticalityId: 1, nextDueDate: daysFromNow(2),   statusId: 1 },
      { id: 9,  tagNo: 'GEN-4002', name: 'Main Turbine Generator',                    location: 'Platform B - Deck 3', criticalityId: 1, nextDueDate: daysFromNow(60),  statusId: 1 },
      { id: 10, tagNo: 'FDT-5001', name: 'Fire Detection Panel - Zone 1',             location: 'Platform A - Deck 1', criticalityId: 1, nextDueDate: daysFromNow(30),  statusId: 1 },
      { id: 11, tagNo: 'FDT-5002', name: 'Fire Detection Panel - Zone 2',             location: 'Platform A - Deck 2', criticalityId: 2, nextDueDate: daysFromNow(33),  statusId: 1 },
      { id: 12, tagNo: 'HVC-6001', name: 'HVAC Unit - Control Room',                  location: 'Platform A - Deck 3', criticalityId: 3, nextDueDate: daysFromNow(7),   statusId: 1 },
      { id: 13, tagNo: 'HVC-6002', name: 'HVAC Unit - Accommodation',                 location: 'Platform B - Deck 4', criticalityId: 3, nextDueDate: daysFromNow(70),  statusId: 1 },
      { id: 14, tagNo: 'CRN-7001', name: 'Pedestal Crane - Port Side',                location: 'Platform A - Deck 4', criticalityId: 2, nextDueDate: daysFromNow(-6),  statusId: 1 },
      { id: 15, tagNo: 'CRN-7002', name: 'Pedestal Crane - Starboard',                location: 'Platform A - Deck 4', criticalityId: 2, nextDueDate: daysFromNow(18),  statusId: 1 },
      { id: 16, tagNo: 'VSL-8001', name: 'Production Separator V-101',                location: 'Platform B - Deck 2', criticalityId: 1, nextDueDate: daysFromNow(11),  statusId: 1 },
      { id: 17, tagNo: 'VSL-8002', name: 'Flare Knockout Drum V-201',                 location: 'Platform B - Deck 2', criticalityId: 2, nextDueDate: daysFromNow(27),  statusId: 1 },
      { id: 18, tagNo: 'INS-9001', name: 'Level Transmitter LT-101',                  location: 'Platform A - Deck 1', criticalityId: 3, nextDueDate: daysFromNow(4),   statusId: 1 },
      { id: 19, tagNo: 'INS-9002', name: 'Flow Meter FT-205',                         location: 'Platform B - Deck 1', criticalityId: 3, nextDueDate: daysFromNow(52),  statusId: 1 },
      { id: 20, tagNo: 'ESD-1101', name: 'Emergency Shutdown Valve SDV-01',           location: 'Platform A - Deck 1', criticalityId: 1, nextDueDate: daysFromNow(1),   statusId: 1 },
    ],
    skipDuplicates: true,
  });

  console.log('Seed completed.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
