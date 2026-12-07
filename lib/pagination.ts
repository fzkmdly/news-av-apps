export const PAGE_SIZE = 9;

export function parsePage(value?: string) {
  const n = parseInt(value ?? "1", 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, 1000);
}
