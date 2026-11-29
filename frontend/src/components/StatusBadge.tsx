interface Props {
  value: 'pending' | 'approved' | 'rejected' | 'cancelled';
}

const labels: Record<Props['value'], string> = {
  pending: 'รออนุมัติ',
  approved: 'อนุมัติแล้ว',
  rejected: 'ปฏิเสธ',
  cancelled: 'ยกเลิก',
};

export function StatusBadge({ value }: Props) {
  return <span className={`badge badge-status-${value}`}>{labels[value]}</span>;
}
