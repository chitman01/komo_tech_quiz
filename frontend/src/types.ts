export interface RefUserRole {
  id: number;
  code: 'requester' | 'supervisor' | 'department_manager';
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

export interface Equipment {
  id: number;
  tagNo: string;
  name: string;
  location: string;
  criticality: 'A' | 'B' | 'C';
  nextDueDate: string; // ISO date string
}

export interface RefApprovalStatus {
  id: number;
  code: 'pending' | 'approved' | 'rejected';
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
  createdAt: string;
}

export interface CreateDeferralRequestDto {
  equipmentId: number;
  requestedDate: string;
  reason: string;
}
