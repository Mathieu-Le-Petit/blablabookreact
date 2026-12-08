interface ProgressInput {
  progressPercent: number | null;
  progressPages: number | null;
  pageCount: number | null;
}

export function getProgressPercent({
  progressPercent,
  progressPages,
  pageCount,
}: ProgressInput): number | null {
  if (progressPercent !== null) {
    return progressPercent;
  }
  if (progressPages === null || !pageCount) {
    return null;
  }
  return Math.min(100, Math.round((progressPages / pageCount) * 100));
}

// French typography: a narrow no-break space before the percent sign.
export function formatPercent(percent: number): string {
  return `${percent}\u202F%`;
}
