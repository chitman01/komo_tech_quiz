import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createRequest, getEquipmentById } from '../api/client';
import { CriticalityBadge } from '../components/CriticalityBadge';
import type { Equipment } from '../types';

function tomorrowString() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function maxDeferDateString(nextDueDate: string, maxDeferDays: number | null): string | undefined {
  if (maxDeferDays === null) return undefined;
  const d = new Date(nextDueDate);
  d.setUTCDate(d.getUTCDate() + maxDeferDays);
  return d.toISOString().slice(0, 10);
}

export function DeferralFormPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const equipmentId = Number(params.get('equipmentId'));

  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [loadError, setLoadError] = useState('');
  const [requestedDate, setRequestedDate] = useState(tomorrowString());
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!equipmentId) {
      setLoadError('ไม่พบรหัสอุปกรณ์');
      return;
    }
    getEquipmentById(equipmentId)
      .then(setEquipment)
      .catch((e: Error) => setLoadError(e.message));
  }, [equipmentId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
      await createRequest({ equipmentId, requestedDate, reason });
      navigate('/requests');
    } catch (err) {
      setSubmitError((err as Error).message);
      setSubmitting(false);
    }
  }

  if (loadError) return <p className="page-status error">{loadError}</p>;
  if (!equipment) return <p className="page-status">กำลังโหลด...</p>;

  return (
    <div className="form-page">
      <h1>ยื่นคำขอเลื่อนกำหนดตรวจสอบ</h1>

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

      {equipment.criticality.maxDeferDays !== null && (
        <div className="policy-note">
          <strong>นโยบาย 4.2 — Criticality {equipment.criticality.code}:</strong>{' '}
          เลื่อนได้ไม่เกิน {equipment.criticality.maxDeferDays} วันจากกำหนดเดิม และเลื่อนซ้ำได้ไม่เกิน 1 ครั้งต่อรอบ
          กรณีเกินเงื่อนไขต้องผ่านผู้จัดการฝ่าย
        </div>
      )}

      <form onSubmit={handleSubmit} className="deferral-form">
        <div className="form-field">
          <label htmlFor="requestedDate">วันที่ใหม่ที่ขอเลื่อน</label>
          <input
            id="requestedDate"
            type="date"
            min={tomorrowString()}
            max={maxDeferDateString(equipment.nextDueDate, equipment.criticality.maxDeferDays)}
            value={requestedDate}
            onChange={(e) => setRequestedDate(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="reason">เหตุผล</label>
          <textarea
            id="reason"
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            placeholder="ระบุเหตุผลที่ต้องการเลื่อนกำหนด..."
          />
        </div>

        {submitError && <p className="form-error">{submitError}</p>}

        <div className="form-actions">
          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'กำลังส่ง...' : 'ยื่นคำขอ'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/')}>
            ยกเลิก
          </button>
        </div>
      </form>
    </div>
  );
}
