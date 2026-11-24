import { useEffect, useState } from 'react';
import { approveRequest, createRequest, getEquipment, getRequests, rejectRequest } from '../api/client';
import { CriticalityBadge } from '../components/CriticalityBadge';
import { StatusBadge } from '../components/StatusBadge';
import { ApprovalStatusCode, UserRoleCode } from '../enums';
import { useToast } from '../components/Toast';
import type { AppUser, DeferralRequest, Equipment } from '../types';

interface Props {
  currentUser: AppUser | null;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('th-TH', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

const canReview = (roleCode?: string) =>
  roleCode === UserRoleCode.Supervisor || roleCode === UserRoleCode.DepartmentManager;

function tomorrowString() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function RequestsPage({ currentUser }: Props) {
  const [requests, setRequests] = useState<DeferralRequest[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const toast = useToast();

  // modal state
  const [showModal, setShowModal] = useState(false);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState('');
  const [requestedDate, setRequestedDate] = useState(tomorrowString());
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  function load() {
    setLoading(true);
    getRequests()
      .then(setRequests)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleApprove(id: number) {
    setActionError('');
    try {
      await approveRequest(id);
      toast('อนุมัติคำขอเรียบร้อย');
      load();
    } catch (e) {
      setActionError((e as Error).message);
    }
  }

  async function handleReject(id: number) {
    setActionError('');
    try {
      await rejectRequest(id);
      toast('ปฏิเสธคำขอเรียบร้อย');
      load();
    } catch (e) {
      setActionError((e as Error).message);
    }
  }

  function openModal() {
    setShowModal(true);
    setSelectedEquipmentId('');
    setRequestedDate(tomorrowString());
    setReason('');
    setFormError('');
    if (equipmentList.length === 0) {
      getEquipment().then(setEquipmentList).catch(() => {});
    }
  }

  function closeModal() {
    setShowModal(false);
  }

  async function handleModalSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEquipmentId) return;
    setSubmitting(true);
    setFormError('');
    try {
      await createRequest({
        equipmentId: Number(selectedEquipmentId),
        requestedDate,
        reason,
      });
      toast('ส่งคำขอเลื่อนกำหนดเรียบร้อย');
      closeModal();
      load();
    } catch (err) {
      setFormError((err as Error).message);
      setSubmitting(false);
    }
  }

  const selectedEquipment = equipmentList.find(
    (eq) => eq.id === Number(selectedEquipmentId),
  );

  if (loading) return <p className="page-status">กำลังโหลด...</p>;
  if (error) return <p className="page-status error">{error}</p>;

  return (
    <div>
      <div className="page-header">
        <h1>รายการคำขอเลื่อนกำหนด</h1>
        {currentUser?.role.code === UserRoleCode.Requester && (
          <button className="btn" onClick={openModal}>+ สร้างคำขอ</button>
        )}
      </div>

      {actionError && <p className="page-status error">{actionError}</p>}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>สร้างคำขอเลื่อนกำหนด</h2>
            <form onSubmit={handleModalSubmit} className="deferral-form">
              <div className="form-field">
                <label htmlFor="modal-equipment">อุปกรณ์</label>
                <select
                  id="modal-equipment"
                  value={selectedEquipmentId}
                  onChange={(e) => setSelectedEquipmentId(e.target.value)}
                  required
                >
                  <option value="">— เลือกอุปกรณ์ —</option>
                  {equipmentList.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.tagNo} – {eq.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedEquipment && (
                <div className="equipment-card">
                  <div className="equipment-card-row">
                    <span className="label">ตำแหน่ง</span>
                    <span>{selectedEquipment.location}</span>
                  </div>
                  <div className="equipment-card-row">
                    <span className="label">Criticality</span>
                    <CriticalityBadge value={selectedEquipment.criticality} />
                  </div>
                  <div className="equipment-card-row">
                    <span className="label">กำหนดเดิม</span>
                    <span>
                      {new Date(selectedEquipment.nextDueDate).toLocaleDateString('th-TH', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              )}

              {selectedEquipment?.criticality === 'A' && (
                <div className="policy-note">
                  <strong>นโยบาย 4.2 — Criticality A:</strong>{' '}
                  เลื่อนได้ไม่เกิน 30 วัน และเลื่อนซ้ำได้ไม่เกิน 1 ครั้งต่อรอบ กรณีเกินเงื่อนไขต้องผ่านผู้จัดการฝ่าย
                </div>
              )}

              <div className="form-field">
                <label htmlFor="modal-date">วันที่ใหม่ที่ขอเลื่อน</label>
                <input
                  id="modal-date"
                  type="date"
                  min={tomorrowString()}
                  value={requestedDate}
                  onChange={(e) => setRequestedDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="modal-reason">เหตุผล</label>
                <textarea
                  id="modal-reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  placeholder="ระบุเหตุผลที่ต้องการเลื่อนกำหนด..."
                />
              </div>

              {formError && <p className="form-error">{formError}</p>}

              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={closeModal}>
                  ยกเลิก
                </button>
                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? 'กำลังส่ง...' : 'ส่งคำขอ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>อุปกรณ์</th>
              <th>ผู้ยื่น</th>
              <th>กำหนดเดิม</th>
              <th>วันที่ขอเลื่อน</th>
              <th>เหตุผล</th>
              <th>สถานะ</th>
              {canReview(currentUser?.role.code) && <th>การดำเนินการ</th>}
            </tr>
          </thead>
          <tbody>
            {requests.length === 0 && (
              <tr className="table-empty-row">
                <td colSpan={canReview(currentUser?.role.code) ? 7 : 6} className="page-status">
                  ยังไม่พบรายการคำขอ
                </td>
              </tr>
            )}
            {requests.map((req) => (
                <tr key={req.id}>
                  <td data-label="อุปกรณ์">
                    <code>{req.equipment.tagNo}</code>
                    <div className="text-sm">{req.equipment.name}</div>
                  </td>
                  <td data-label="ผู้ยื่น">{req.requester.fullName}</td>
                  <td data-label="กำหนดเดิม">{formatDate(req.originalDueDate)}</td>
                  <td data-label="วันที่ขอเลื่อน">{formatDate(req.requestedDate)}</td>
                  <td data-label="เหตุผล" className="reason-cell">{req.reason}</td>
                  <td data-label="สถานะ"><StatusBadge value={req.approvalStatus.code} /></td>
                  {canReview(currentUser?.role.code) && (
                    <td data-label="">
                      {req.approvalStatus.code === ApprovalStatusCode.Pending && (
                        <div className="action-buttons">
                          <button
                            className="btn btn-sm btn-approve"
                            onClick={() => handleApprove(req.id)}
                          >
                            อนุมัติ
                          </button>
                          <button
                            className="btn btn-sm btn-reject"
                            onClick={() => handleReject(req.id)}
                          >
                            ปฏิเสธ
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
