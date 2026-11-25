interface Props {
  value: string;
}

export function CriticalityBadge({ value }: Props) {
  return <span className={`badge badge-criticality-${value}`}>{value}</span>;
}
