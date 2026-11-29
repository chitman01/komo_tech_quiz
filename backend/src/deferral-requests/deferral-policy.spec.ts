import { describe, expect, it } from 'vitest';
import { checkApprovalPolicy } from './deferral-policy.js';

const BASE = new Date('2024-06-01T00:00:00.000Z');
const days = (n: number) => new Date(BASE.getTime() + n * 86_400_000);

describe('checkApprovalPolicy — Criticality B/C (maxDeferDays = null)', () => {
  it('supervisor can approve', () => {
    expect(checkApprovalPolicy({
      maxDeferDays: null, originalDueDate: BASE, requestedDate: days(60),
      approvedCountInCycle: 0, reviewerRole: 'supervisor',
    }).allowed).toBe(true);
  });

  it('department_manager can approve', () => {
    expect(checkApprovalPolicy({
      maxDeferDays: null, originalDueDate: BASE, requestedDate: days(90),
      approvedCountInCycle: 5, reviewerRole: 'department_manager',
    }).allowed).toBe(true);
  });

  it('requester cannot approve', () => {
    const r = checkApprovalPolicy({
      maxDeferDays: null, originalDueDate: BASE, requestedDate: days(10),
      approvedCountInCycle: 0, reviewerRole: 'requester',
    });
    expect(r.allowed).toBe(false);
    expect(r.reason).toBeTruthy();
  });
});

describe('checkApprovalPolicy — Criticality A (maxDeferDays = 30), within limit, first deferral', () => {
  it('supervisor can approve', () => {
    expect(checkApprovalPolicy({
      maxDeferDays: 30, originalDueDate: BASE, requestedDate: days(29),
      approvedCountInCycle: 0, reviewerRole: 'supervisor',
    }).allowed).toBe(true);
  });

  it('department_manager can approve', () => {
    expect(checkApprovalPolicy({
      maxDeferDays: 30, originalDueDate: BASE, requestedDate: days(30),
      approvedCountInCycle: 0, reviewerRole: 'department_manager',
    }).allowed).toBe(true);
  });

  it('exactly 30 days is still within limit', () => {
    expect(checkApprovalPolicy({
      maxDeferDays: 30, originalDueDate: BASE, requestedDate: days(30),
      approvedCountInCycle: 0, reviewerRole: 'supervisor',
    }).allowed).toBe(true);
  });
});

describe('checkApprovalPolicy — Criticality A (maxDeferDays = 30), exceeds 30 days', () => {
  it('supervisor is denied — 31 days', () => {
    const r = checkApprovalPolicy({
      maxDeferDays: 30, originalDueDate: BASE, requestedDate: days(31),
      approvedCountInCycle: 0, reviewerRole: 'supervisor',
    });
    expect(r.allowed).toBe(false);
    expect(r.reason).toContain('31 วัน');
  });

  it('department_manager is allowed even when > 30 days', () => {
    expect(checkApprovalPolicy({
      maxDeferDays: 30, originalDueDate: BASE, requestedDate: days(31),
      approvedCountInCycle: 0, reviewerRole: 'department_manager',
    }).allowed).toBe(true);
  });
});

describe('checkApprovalPolicy — Criticality A (maxDeferDays = 30), repeat deferral (เลื่อนซ้ำ)', () => {
  it('supervisor is denied when already has 1 approved deferral in cycle', () => {
    const r = checkApprovalPolicy({
      maxDeferDays: 30, originalDueDate: BASE, requestedDate: days(15),
      approvedCountInCycle: 1, reviewerRole: 'supervisor',
    });
    expect(r.allowed).toBe(false);
    expect(r.reason).toContain('เลื่อนซ้ำ');
  });

  it('department_manager can approve a repeat deferral', () => {
    expect(checkApprovalPolicy({
      maxDeferDays: 30, originalDueDate: BASE, requestedDate: days(15),
      approvedCountInCycle: 1, reviewerRole: 'department_manager',
    }).allowed).toBe(true);
  });

  it('denied when both > 30 days AND repeat — reason mentions both', () => {
    const r = checkApprovalPolicy({
      maxDeferDays: 30, originalDueDate: BASE, requestedDate: days(45),
      approvedCountInCycle: 1, reviewerRole: 'supervisor',
    });
    expect(r.allowed).toBe(false);
    expect(r.reason).toContain('45 วัน');
    expect(r.reason).toContain('เลื่อนซ้ำ');
  });
});
