export const UserRoleCode = {
  Requester:         'requester',
  Supervisor:        'supervisor',
  DepartmentManager: 'department_manager',
} as const;
export type UserRoleCode = typeof UserRoleCode[keyof typeof UserRoleCode];

export const EquipmentStatusCode = {
  Active:    'active',
  Inactive:  'inactive',
  Deferring: 'deferring',
} as const;
export type EquipmentStatusCode = typeof EquipmentStatusCode[keyof typeof EquipmentStatusCode];

export const ApprovalStatusCode = {
  Pending:   'pending',
  Approved:  'approved',
  Rejected:  'rejected',
  Cancelled: 'cancelled',
} as const;
export type ApprovalStatusCode = typeof ApprovalStatusCode[keyof typeof ApprovalStatusCode];
