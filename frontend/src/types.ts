export interface AppUser {
  id: number;
  username: string;
  fullName: string;
  role: 'requester' | 'supervisor' | 'department_manager';
}

export interface Equipment {
  id: number;
  tagNo: string;
  name: string;
  location: string;
  criticality: 'A' | 'B' | 'C';
  nextDueDate: string; // ISO date string
}

export interface DeferralRequest {
  id: number;
  equipment: Equipment;
  requester: AppUser;
  requestedDate: string;
  originalDueDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewer?: AppUser;
  reviewedAt?: string;
  createdAt: string;
}

export interface CreateDeferralRequestDto {
  equipmentId: number;
  requestedDate: string;
  reason: string;
}
