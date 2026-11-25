export interface PolicyInput {
  maxDeferDays: number | null;
  originalDueDate: Date;
  requestedDate: Date;
  /** จำนวนคำขอที่ approved แล้ว ในรอบเดียวกัน (originalDueDate เดิม) */
  approvedCountInCycle: number;
  reviewerRole: string;
}

export interface PolicyResult {
  allowed: boolean;
  reason?: string;
}

/**
 * ตรวจสอบนโยบาย 4.2 — ผู้ใดมีสิทธิ์อนุมัติคำขอเลื่อนกำหนด
 *
 * maxDeferDays = null (B/C): supervisor หรือ department_manager อนุมัติได้ทันที
 * maxDeferDays = 30 (A):
 *   - เลื่อนได้ไม่เกิน 30 วันจากกำหนดเดิม
 *   - เลื่อนซ้ำได้ไม่เกิน 1 ครั้งต่อรอบ
 *   - หากเกินเงื่อนไขใดข้อ → ต้องผ่าน department_manager
 */
export function checkApprovalPolicy(input: PolicyInput): PolicyResult {
  const { maxDeferDays, originalDueDate, requestedDate, approvedCountInCycle, reviewerRole } = input;

  const canReview = reviewerRole === 'supervisor' || reviewerRole === 'department_manager';
  if (!canReview) {
    return { allowed: false, reason: 'ต้องเป็น supervisor หรือ department_manager' };
  }

  if (maxDeferDays === null) {
    return { allowed: true };
  }

  // มี limit → บังคับใช้นโยบาย
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysDiff = Math.ceil((requestedDate.getTime() - originalDueDate.getTime()) / msPerDay);

  const exceedsMaxDays = daysDiff > maxDeferDays;
  const exceedsMaxDeferrals = approvedCountInCycle >= 1;

  if (exceedsMaxDays || exceedsMaxDeferrals) {
    if (reviewerRole !== 'department_manager') {
      const reasons: string[] = [];
      if (exceedsMaxDays) reasons.push(`วันที่ขอเกิน ${maxDeferDays} วัน (${daysDiff} วัน)`);
      if (exceedsMaxDeferrals) reasons.push('เลื่อนซ้ำในรอบการตรวจสอบเดิมแล้ว');
      return {
        allowed: false,
        reason: `ต้องได้รับการอนุมัติจากผู้จัดการฝ่าย: ${reasons.join(', ')}`,
      };
    }
  }

  return { allowed: true };
}
