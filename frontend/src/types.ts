export type { UserRoleCode, EquipmentStatusCode, ApprovalStatusCode } from './enums';
import type { UserRoleCode, EquipmentStatusCode, ApprovalStatusCode } from './enums';

export interface RefUserRole {
  id: number;
  code: UserRoleCode;
  nameTh: string;
}

export interface AppUser {
  id: number;
  username: string;
  fullName: string;
  roleId: number;
  isActive: boolean;
  role: RefUserRole;
}

export interface RefEquipmentStatus {
  id: number;
  code: EquipmentStatusCode;
  nameTh: string;
}

export interface RefCriticality {
  id: number;
  code: 'A' | 'B' | 'C';
  nameTh: string;
  maxDeferDays: number | null;
}

export interface Equipment {
  id: number;
  tagNo: string;
  name: string;
  location: string;
  criticalityId: number;
  criticality: RefCriticality;
  nextDueDate: string; // ISO date string
  isActive: boolean;
  statusId: number;
  status: RefEquipmentStatus;
}

export interface RefApprovalStatus {
  id: number;
  code: ApprovalStatusCode;
  nameTh: string;
}

export interface DeferralRequest {
  id: number;
  equipment: Equipment;
  requester: AppUser;
  requestedDate: string;
  originalDueDate: string;
  reason: string;
  approvalStatusId: number;
  approvalStatus: RefApprovalStatus;
  reviewer?: AppUser;
  reviewedAt?: string;
  reviewNote?: string | null;
  createdAt: string;
}

export interface CreateDeferralRequestDto {
  equipmentId: number;
  requestedDate: string;
  reason: string;
}
