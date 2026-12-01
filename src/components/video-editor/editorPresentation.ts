export function formatEditorTime(seconds: number): string {
  // Round the whole timestamp before splitting it into minutes and seconds.
  // Rounding only the remainder can incorrectly display "00:60.0".
  const rounded = Number((Number.isFinite(seconds) ? Math.max(0, seconds) : 0).toFixed(1));
  const mins = Math.floor(rounded / 60);
  const remainder = rounded - mins * 60;
  return `${mins.toString().padStart(2, '0')}:${remainder.toFixed(1).padStart(4, '0')}`;
}

export function normalizeProcessingProgress(progress: number): number {
  const normalized = progress > 1 ? progress / 100 : progress;
  return Math.min(0.99, Math.max(0, normalized));
}

export function calculateBatchProgress(
  clipIndex: number,
  totalClips: number,
  clipProgress: number,
): number {
  if (totalClips <= 0) return 0;
  const normalized = Math.min(1, Math.max(0, clipProgress > 1 ? clipProgress / 100 : clipProgress));
  return (clipIndex + normalized) / totalClips;
}

export function calculateOpenTrimDuration(currentTime: number, startTime: number): number {
  return Math.max(0, currentTime - startTime);
}
