export interface PolicyInput {
  criticality: string;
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
 * Criticality A:
 *   - เลื่อนได้ไม่เกิน 30 วันจากกำหนดเดิม
 *   - เลื่อนซ้ำได้ไม่เกิน 1 ครั้งต่อรอบ
 *   - หากเกินเงื่อนไขใดข้อ → ต้องผ่าน department_manager
 *
 * Criticality B / C:
 *   - supervisor หรือ department_manager อนุมัติได้
 */
export function checkApprovalPolicy(input: PolicyInput): PolicyResult {
  const { criticality, originalDueDate, requestedDate, approvedCountInCycle, reviewerRole } = input;

  const canReview = reviewerRole === 'supervisor' || reviewerRole === 'department_manager';
  if (!canReview) {
    return { allowed: false, reason: 'ต้องเป็น supervisor หรือ department_manager' };
  }

  if (criticality !== 'A') {
    return { allowed: true };
  }

  // — Criticality A: บังคับใช้นโยบาย 4.2 —
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysDiff = Math.ceil((requestedDate.getTime() - originalDueDate.getTime()) / msPerDay);

  const exceedsMaxDays = daysDiff > 30;
  const exceedsMaxDeferrals = approvedCountInCycle >= 1;

  if (exceedsMaxDays || exceedsMaxDeferrals) {
    if (reviewerRole !== 'department_manager') {
      const reasons: string[] = [];
      if (exceedsMaxDays) reasons.push(`วันที่ขอเกิน 30 วัน (${daysDiff} วัน)`);
      if (exceedsMaxDeferrals) reasons.push('เลื่อนซ้ำในรอบการตรวจสอบเดิมแล้ว');
      return {
        allowed: false,
        reason: `ต้องได้รับการอนุมัติจากผู้จัดการฝ่าย: ${reasons.join(', ')}`,
      };
    }
  }

  return { allowed: true };
}
