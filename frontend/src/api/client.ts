import type { AppUser, CreateDeferralRequestDto, DeferralRequest, Equipment, RefApprovalStatus, RefCriticality, RefEquipmentStatus } from '../types';

export interface InitData {
  ref_approval_status: RefApprovalStatus[];
  ref_equipment_status: RefEquipmentStatus[];
  ref_criticality: RefCriticality[];
  user: AppUser[];
}

let currentUserId = 1;

export function setCurrentUserId(id: number) {
  currentUserId = id;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': String(currentUserId),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { message?: string }).message ?? `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export function getInitData(): Promise<InitData> {
  return request<InitData>('/init-data');
}

export function getEquipment(): Promise<Equipment[]> {
  return request<Equipment[]>('/equipment');
}

export function getEquipmentById(id: number): Promise<Equipment> {
  return request<Equipment>(`/equipment/${id}`);
}

export function getRequests(): Promise<DeferralRequest[]> {
  return request<DeferralRequest[]>('/deferral-requests');
}

export function createRequest(dto: CreateDeferralRequestDto): Promise<DeferralRequest> {
  return request<DeferralRequest>('/deferral-requests', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function updateEquipment(
  id: number,
  dto: Partial<{ name: string; location: string; nextDueDate: string; statusId: number }>,
): Promise<Equipment> {
  return request<Equipment>(`/equipment/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

export function deleteEquipment(id: number): Promise<void> {
  return request<void>(`/equipment/${id}`, { method: 'DELETE' });
}

export function cancelDeferral(equipmentId: number): Promise<Equipment> {
  return request<Equipment>(`/equipment/${equipmentId}/cancel-deferral`, { method: 'PATCH' });
}

export function approveRequest(id: number, note?: string): Promise<DeferralRequest> {
  return request<DeferralRequest>(`/deferral-requests/${id}/approve`, {
    method: 'PATCH',
    body: JSON.stringify({ note }),
  });
}

export function rejectRequest(id: number, note?: string): Promise<DeferralRequest> {
  return request<DeferralRequest>(`/deferral-requests/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ note }),
  });
}
