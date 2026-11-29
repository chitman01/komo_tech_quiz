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

function requiresDepartmentManager(req: DeferralRequest): boolean {
  const { maxDeferDays } = req.equipment.criticality;
  if (maxDeferDays === null) return false;
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysDiff = Math.ceil(
    (new Date(req.requestedDate).getTime() - new Date(req.originalDueDate).getTime()) / msPerDay,
  );
  return daysDiff > maxDeferDays;
}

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
  const [detailRequest, setDetailRequest] = useState<DeferralRequest | null>(null);
  const [actionRequest, setActionRequest] = useState<DeferralRequest | null>(null);
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const toast = useToast();

  // create modal state
  const [showModal, setShowModal] = useState(false);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState('');
  const [requestedDate, setRequestedDate] = useState(tomorrowString());
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  function load(showLoader = true) {
    if (showLoader) setLoading(true);
    getRequests()
      .then(setRequests)
      .catch((e: Error) => setError(e.message))
      .finally(() => { if (showLoader) setLoading(false); });
  }

  useEffect(() => load(true), []);

  async function handleApprove(req: DeferralRequest) {
    if (!window.confirm(`ยืนยันการอนุมัติคำขอ "${req.equipment.tagNo} – ${req.equipment.name}" ?`)) return;
    setActionSubmitting(true);
    setActionError('');
    try {
      await approveRequest(req.id);
      toast('อนุมัติคำขอเรียบร้อย');
      setActionRequest(null);
      load(false);
    } catch (e) {
      setActionError((e as Error).message);
    } finally {
      setActionSubmitting(false);
    }
  }

  async function handleReject(req: DeferralRequest) {
    if (!window.confirm(`ยืนยันการไม่อนุมัติคำขอ "${req.equipment.tagNo} – ${req.equipment.name}" ?`)) return;
    setActionSubmitting(true);
    setActionError('');
    try {
      await rejectRequest(req.id);
      toast('ปฏิเสธคำขอเรียบร้อย');
      setActionRequest(null);
      load(false);
    } catch (e) {
      setActionError((e as Error).message);
    } finally {
      setActionSubmitting(false);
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
      load(false);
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

      {/* Detail modal */}
      {detailRequest && (
        <div className="modal-overlay" onClick={() => setDetailRequest(null)}>
          <div className="modal modal-detail" onClick={(e) => e.stopPropagation()}>
            <h2>รายละเอียดคำขอ</h2>

            <div className="detail-section">
              <h3>ข้อมูลอุปกรณ์</h3>
              <div className="detail-grid">
                <span className="detail-label">Tag No</span>
                <span><code>{detailRequest.equipment.tagNo}</code></span>
                <span className="detail-label">ชื่ออุปกรณ์</span>
                <span>{detailRequest.equipment.name}</span>
                <span className="detail-label">ตำแหน่ง</span>
                <span>{detailRequest.equipment.location}</span>
                <span className="detail-label">Criticality</span>
                <span><CriticalityBadge value={detailRequest.equipment.criticality.code} /></span>
                <span className="detail-label">สถานะอุปกรณ์</span>
                <span>
                  <span className={`badge badge-eq-status-${detailRequest.equipment.status.code}`}>
                    {detailRequest.equipment.status.nameTh}
                  </span>
                </span>
              </div>
            </div>

            <div className="detail-section">
              <h3>ข้อมูลคำขอ</h3>
              <div className="detail-grid">
                <span className="detail-label">ผู้ยื่น</span>
                <span>{detailRequest.requester.fullName}</span>
                <span className="detail-label">กำหนดเดิม</span>
                <span>{formatDate(detailRequest.originalDueDate)}</span>
                <span className="detail-label">วันที่ขอเลื่อน</span>
                <span>{formatDate(detailRequest.requestedDate)}</span>
                <span className="detail-label">เหตุผล</span>
                <span>{detailRequest.reason}</span>
                <span className="detail-label">สถานะคำขอ</span>
                <span><StatusBadge value={detailRequest.approvalStatus.code} /></span>
                {detailRequest.reviewer && (
                  <>
                    <span className="detail-label">ผู้พิจารณา</span>
                    <span>{detailRequest.reviewer.fullName}</span>
                  </>
                )}
                {detailRequest.reviewedAt && (
                  <>
                    <span className="detail-label">วันที่พิจารณา</span>
                    <span>{formatDate(detailRequest.reviewedAt)}</span>
                  </>
                )}
                {detailRequest.reviewNote && (
                  <>
                    <span className="detail-label">หมายเหตุ</span>
                    <span>{detailRequest.reviewNote}</span>
                  </>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setDetailRequest(null)}
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action modal (approve / reject) */}
      {actionRequest && (
        <div className="modal-overlay" onClick={() => setActionRequest(null)}>
          <div className="modal modal-detail" onClick={(e) => e.stopPropagation()}>
            <h2>พิจารณาคำขอ</h2>

            <div className="detail-section">
              <h3>ข้อมูลอุปกรณ์</h3>
              <div className="detail-grid">
                <span className="detail-label">Tag No</span>
                <span><code>{actionRequest.equipment.tagNo}</code></span>
                <span className="detail-label">ชื่ออุปกรณ์</span>
                <span>{actionRequest.equipment.name}</span>
                <span className="detail-label">ตำแหน่ง</span>
                <span>{actionRequest.equipment.location}</span>
                <span className="detail-label">Criticality</span>
                <span><CriticalityBadge value={actionRequest.equipment.criticality.code} /></span>
                <span className="detail-label">สถานะอุปกรณ์</span>
                <span>
                  <span className={`badge badge-eq-status-${actionRequest.equipment.status.code}`}>
                    {actionRequest.equipment.status.nameTh}
                  </span>
                </span>
              </div>
            </div>

            <div className="detail-section">
              <h3>ข้อมูลคำขอ</h3>
              <div className="detail-grid">
                <span className="detail-label">ผู้ยื่น</span>
                <span>{actionRequest.requester.fullName}</span>
                <span className="detail-label">กำหนดเดิม</span>
                <span>{formatDate(actionRequest.originalDueDate)}</span>
                <span className="detail-label">วันที่ขอเลื่อน</span>
                <span>{formatDate(actionRequest.requestedDate)}</span>
                <span className="detail-label">เหตุผล</span>
                <span>{actionRequest.reason}</span>
                <span className="detail-label">สถานะคำขอ</span>
                <span><StatusBadge value={actionRequest.approvalStatus.code} /></span>
              </div>
            </div>
            {(() => {
              const needsDM = requiresDepartmentManager(actionRequest);
              const isSupervisor = currentUser?.role.code === UserRoleCode.Supervisor;
              const approveBlocked = needsDM && isSupervisor;
              return (
                <>
                  {approveBlocked && (
                    <div className="policy-note policy-note-warn">
                      คำขอนี้เกินเงื่อนไข Criticality {actionRequest.equipment.criticality.code} ({actionRequest.equipment.criticality.maxDeferDays} วัน) — ต้องได้รับการอนุมัติจาก<strong>ผู้จัดการฝ่าย</strong>เท่านั้น
                    </div>
                  )}
                  {actionError && <p className="form-error">{actionError}</p>}
                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setActionRequest(null)}
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="button"
                      className="btn btn-reject"
                      onClick={() => handleReject(actionRequest)}
                      disabled={actionRequest.approvalStatus.code !== ApprovalStatusCode.Pending || actionSubmitting}
                    >
                      ไม่อนุมัติ
                    </button>
                    <button
                      type="button"
                      className="btn btn-approve"
                      onClick={() => handleApprove(actionRequest)}
                      disabled={actionRequest.approvalStatus.code !== ApprovalStatusCode.Pending || actionSubmitting || approveBlocked}
                      title={approveBlocked ? 'ต้องได้รับการอนุมัติจากผู้จัดการฝ่าย' : undefined}
                    >
                      อนุมัติ
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Create request modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>สร้างคำขอเลื่อนกำหนด</h2>
            <form onSubmit={handleModalSubmit} className="deferral-form">
              <div className="form-field">
                <label htmlFor="modal-equipment">อุปกรณ์ <span className="required-mark">*</span></label>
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
                    <CriticalityBadge value={selectedEquipment.criticality.code} />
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

              {selectedEquipment?.criticality.maxDeferDays !== null && selectedEquipment?.criticality.maxDeferDays !== undefined && (
                <div className="policy-note">
                  <strong>นโยบาย 4.2 — Criticality {selectedEquipment.criticality.code}:</strong>{' '}
                  เลื่อนได้ไม่เกิน {selectedEquipment.criticality.maxDeferDays} วัน และเลื่อนซ้ำได้ไม่เกิน 1 ครั้งต่อรอบ กรณีเกินเงื่อนไขต้องผ่านผู้จัดการฝ่าย
                </div>
              )}

              <div className="form-field">
                <label htmlFor="modal-date">วันที่ใหม่ที่ขอเลื่อน <span className="required-mark">*</span></label>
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
                <label htmlFor="modal-reason">เหตุผล <span className="required-mark">*</span></label>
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
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {requests.length === 0 && (
              <tr className="table-empty-row">
                <td colSpan={7} className="page-status">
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
                <td data-label="จัดการ">
                  <div className="action-buttons">
                    <button
                      className="icon-btn"
                      title="ดูรายละเอียด"
                      onClick={() => setDetailRequest(req)}
                    >
                      🔍
                    </button>
                    {canReview(currentUser?.role.code) && (() => {
                      const isPending = req.approvalStatus.code === ApprovalStatusCode.Pending;
                      const needsDM = requiresDepartmentManager(req);
                      const isSupervisor = currentUser?.role.code === UserRoleCode.Supervisor;
                      const blocked = needsDM && isSupervisor;
                      return (
                        <button
                          className="icon-btn"
                          title={
                            !isPending ? 'คำขอนี้ดำเนินการแล้ว'
                            : blocked ? 'ต้องได้รับการอนุมัติจากผู้จัดการฝ่ายเท่านั้น'
                            : 'พิจารณาคำขอ'
                          }
                          onClick={() => setActionRequest(req)}
                          disabled={!isPending || blocked}
                        >
                          ⚙️
                        </button>
                      );
                    })()}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
