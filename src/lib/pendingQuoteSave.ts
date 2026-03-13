// Persists a quote result in sessionStorage so it can be auto-saved
// after the user creates an account and returns to the quote page.

export interface PendingQuoteSaveData {
  fileName: string;
  material: string;
  color: string;
  infill: number;
  layerHeight: number;
  enableSupports: boolean;
  printTimeHours: number;
  materialGrams: number;
  estimatedCost: number;
  modelInfo: { width: number; height: number; depth: number; volume: number };
}

const KEY = "tcn_pending_quote";

export function savePendingQuote(data: PendingQuoteSaveData): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
}

export function consumePendingQuote(): PendingQuoteSaveData | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    return JSON.parse(raw) as PendingQuoteSaveData;
  } catch {
    return null;
  }
}
