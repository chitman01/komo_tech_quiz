import type { CreateDeferralRequestDto, DeferralRequest, Equipment } from '../types';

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

export function approveRequest(id: number): Promise<DeferralRequest> {
  return request<DeferralRequest>(`/deferral-requests/${id}/approve`, { method: 'PATCH' });
}

export function rejectRequest(id: number): Promise<DeferralRequest> {
  return request<DeferralRequest>(`/deferral-requests/${id}/reject`, { method: 'PATCH' });
}
