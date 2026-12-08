interface Props {
  percent: number;
  label: string;
}

export function ProgressBar({ percent, label }: Props) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-1.5 w-full overflow-hidden rounded-full bg-line"
    >
      <div className="h-full bg-ochre" style={{ width: `${percent}%` }} />
    </div>
  );
}
