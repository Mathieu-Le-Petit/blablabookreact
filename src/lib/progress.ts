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
