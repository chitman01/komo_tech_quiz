interface Props {
  value: 'A' | 'B' | 'C';
}

export function CriticalityBadge({ value }: Props) {
  return <span className={`badge badge-criticality-${value}`}>{value}</span>;
}
