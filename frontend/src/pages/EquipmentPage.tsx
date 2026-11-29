import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cancelDeferral, createRequest, deleteEquipment, getEquipment, updateEquipment } from '../api/client';
import { CriticalityBadge } from '../components/CriticalityBadge';
import { EquipmentStatusCode } from '../enums';
import { useToast } from '../components/Toast';
import type { Equipment, RefEquipmentStatus } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('th-TH', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function isOverdue(iso: string) {
  return new Date(iso) < new Date(new Date().toDateString());
}

function toInputDate(iso: string) {
  return iso.slice(0, 10);
}

interface EditForm {
  name: string;
  location: string;
  nextDueDate: string;
  statusId: number;
}

function DeferralModal({ equipment, onClose, onSuccess, onToast }: { equipment: Equipment; onClose: () => void; onSuccess: () => void; onToast: (msg: string) => void }) {
  const [requestedDate, setRequestedDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().slice(0, 10);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');
    try {
      await createRequest({ equipmentId: equipment.id, requestedDate, reason });
      onToast('ส่งคำขอเลื่อนกำหนดเรียบร้อย');
      onSuccess();
      onClose();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>ขอเลื่อนกำหนดตรวจสอบ</h2>

        <div className="equipment-card">
          <div className="equipment-card-row">
            <span className="label">Tag No</span>
            <code>{equipment.tagNo}</code>
          </div>
          <div className="equipment-card-row">
            <span className="label">ชื่ออุปกรณ์</span>
            <span>{equipment.name}</span>
          </div>
          <div className="equipment-card-row">
            <span className="label">ตำแหน่ง</span>
            <span>{equipment.location}</span>
          </div>
          <div className="equipment-card-row">
            <span className="label">Criticality</span>
            <CriticalityBadge value={equipment.criticality.code} />
          </div>
          <div className="equipment-card-row">
            <span className="label">กำหนดเดิม</span>
            <span>{new Date(equipment.nextDueDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
          </div>
        </div>

        <form className="deferral-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label>วันที่ขอเลื่อน <span className="required-mark">*</span></label>
            <input
              type="date"
              min={minDateStr}
              value={requestedDate}
              onChange={(e) => setRequestedDate(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label>เหตุผล <span className="required-mark">*</span></label>
            <textarea
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
          {formError && <p className="form-error">{formError}</p>}
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>ยกเลิก</button>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? 'กำลังส่ง...' : 'ส่งคำขอ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EquipmentPage() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [editItem, setEditItem] = useState<Equipment | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({ name: '', location: '', nextDueDate: '', statusId: 1 });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');

  const [deferralEquipment, setDeferralEquipment] = useState<Equipment | null>(null);
  const toast = useToast();
  const location = useLocation();

  function load() {
    setLoading(true);
    getEquipment()
      .then(setItems)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, [location.key]);

  function openEdit(eq: Equipment) {
    setEditItem(eq);
    setEditForm({
      name: eq.name,
      location: eq.location,
      nextDueDate: toInputDate(eq.nextDueDate),
      statusId: eq.statusId,
    });
    setEditError('');
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editItem) return;
    setEditSubmitting(true);
    setEditError('');
    try {
      const updated = await updateEquipment(editItem.id, editForm);
      setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
      setEditItem(null);
      toast('แก้ไขอุปกรณ์เรียบร้อย');
    } catch (err) {
      setEditError((err as Error).message);
    } finally {
      setEditSubmitting(false);
    }
  }

  async function handleCancelDeferral(eq: Equipment) {
    if (!window.confirm(`ยืนยันการยกเลิกคำขอเลื่อนกำหนดของ "${eq.tagNo} – ${eq.name}" ?`)) return;
    try {
      const updated = await cancelDeferral(eq.id);
      setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
      toast('ยกเลิกคำขอเรียบร้อย');
    } catch (err) {
      alert((err as Error).message);
    }
  }

  async function handleDelete(eq: Equipment) {
    if (!window.confirm(`ยืนยันการลบอุปกรณ์ "${eq.tagNo} – ${eq.name}" ?`)) return;
    try {
      await deleteEquipment(eq.id);
      setItems((prev) => prev.filter((it) => it.id !== eq.id));
      toast('ลบอุปกรณ์เรียบร้อย');
    } catch (err) {
      alert((err as Error).message);
    }
  }

  // Collect distinct status options from loaded items for edit select
  const statusOptions: RefEquipmentStatus[] = Array.from(
    new Map(items.map((it) => [it.status.id, it.status])).values(),
  ).sort((a, b) => a.id - b.id);

  if (loading) return <p className="page-status">กำลังโหลด...</p>;
  if (error) return <p className="page-status error">{error}</p>;

  return (
    <div>
      <h1>รายการอุปกรณ์</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tag No</th>
              <th>ชื่อ</th>
              <th>ตำแหน่ง</th>
              <th>Criticality</th>
              <th>กำหนดตรวจสอบ</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr className="table-empty-row">
                <td colSpan={7} className="page-status">ยังไม่พบรายการอุปกรณ์</td>
              </tr>
            )}
            {items.map((eq) => (
              <tr key={eq.id}>
                <td data-label="Tag No"><code>{eq.tagNo}</code></td>
                <td data-label="ชื่อ">{eq.name}</td>
                <td data-label="ตำแหน่ง">{eq.location}</td>
                <td data-label="Criticality"><CriticalityBadge value={eq.criticality.code} /></td>
                <td data-label="กำหนดตรวจสอบ" className={isOverdue(eq.nextDueDate) ? 'overdue' : ''}>
                  {formatDate(eq.nextDueDate)}
                </td>
                <td data-label="สถานะ">
                  <span className={`badge badge-eq-status-${eq.status.code}`}>
                    {eq.status.nameTh}
                  </span>
                </td>
                <td data-label="">
                  <div className="action-buttons">
                    <button
                      className="icon-btn"
                      title={eq.status.code === EquipmentStatusCode.Deferring ? 'มีคำขอเลื่อนกำหนดอยู่แล้ว' : 'ขอเลื่อนกำหนด'}
                      onClick={() => setDeferralEquipment(eq)}
                      disabled={eq.status.code === EquipmentStatusCode.Deferring}
                    >
                      📅
                    </button>
                    <button
                      className="icon-btn"
                      title={eq.status.code === EquipmentStatusCode.Deferring ? 'ไม่สามารถแก้ไขได้ระหว่างเลื่อนกำหนด' : 'แก้ไข'}
                      onClick={() => openEdit(eq)}
                      disabled={eq.status.code === EquipmentStatusCode.Deferring}
                    >
                      ✏️
                    </button>
                    {eq.status.code === EquipmentStatusCode.Deferring && (
                      <button
                        className="icon-btn icon-btn-danger"
                        title="ยกเลิกการยื่นคำขอ"
                        onClick={() => handleCancelDeferral(eq)}
                      >
                        🚫
                      </button>
                    )}
                    <button
                      className="icon-btn icon-btn-danger"
                      title={eq.status.code === EquipmentStatusCode.Deferring ? 'ไม่สามารถลบได้ระหว่างเลื่อนกำหนด' : 'ลบ'}
                      onClick={() => handleDelete(eq)}
                      disabled={eq.status.code === EquipmentStatusCode.Deferring}
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {editItem && (
        <div className="modal-overlay" onClick={() => setEditItem(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>แก้ไขอุปกรณ์ — {editItem.tagNo}</h2>
            <form className="deferral-form" onSubmit={handleEditSubmit}>
              <div className="form-field">
                <label>ชื่ออุปกรณ์</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-field">
                <label>ตำแหน่ง</label>
                <input
                  type="text"
                  value={editForm.location}
                  onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                  required
                />
              </div>
              <div className="form-field">
                <label>กำหนดตรวจสอบ</label>
                <input
                  type="date"
                  value={editForm.nextDueDate}
                  onChange={(e) => setEditForm((f) => ({ ...f, nextDueDate: e.target.value }))}
                  required
                />
              </div>
              <div className="form-field">
                <label>สถานะ</label>
                <select
                  value={editForm.statusId}
                  onChange={(e) => setEditForm((f) => ({ ...f, statusId: Number(e.target.value) }))}
                >
                  {statusOptions.map((s) => (
                    <option key={s.id} value={s.id}>{s.nameTh}</option>
                  ))}
                </select>
              </div>
              {editError && <p className="form-error">{editError}</p>}
              <div className="form-actions">
                <button type="submit" className="btn" disabled={editSubmitting}>
                  {editSubmitting ? 'กำลังบันทึก...' : 'บันทึก'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditItem(null)}>
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deferral modal */}
      {deferralEquipment !== null && (
        <DeferralModal
          equipment={deferralEquipment}
          onClose={() => setDeferralEquipment(null)}
          onSuccess={load}
          onToast={toast}
        />
      )}
    </div>
  );
}
