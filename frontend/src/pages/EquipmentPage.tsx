import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEquipment } from '../api/client';
import { CriticalityBadge } from '../components/CriticalityBadge';
import type { Equipment } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('th-TH', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function isOverdue(iso: string) {
  return new Date(iso) < new Date(new Date().toDateString());
}

export function EquipmentPage() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getEquipment()
      .then(setItems)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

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
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr><td colSpan={6} className="page-status">ยังไม่พบรายการอุปกรณ์</td></tr>
            )}
            {items.map((eq) => (
              <tr key={eq.id}>
                <td><code>{eq.tagNo}</code></td>
                <td>{eq.name}</td>
                <td>{eq.location}</td>
                <td><CriticalityBadge value={eq.criticality} /></td>
                <td className={isOverdue(eq.nextDueDate) ? 'overdue' : ''}>
                  {formatDate(eq.nextDueDate)}
                </td>
                <td>
                  <Link to={`/request/new?equipmentId=${eq.id}`} className="btn btn-sm">
                    ขอเลื่อน
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
