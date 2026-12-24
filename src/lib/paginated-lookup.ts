import api from "@/service/api.service";

export type LookupRecord = Record<string, unknown>;

export interface PaginatedLookupResult {
  items: LookupRecord[];
  currentPage: number;
  lastPage: number;
  total: number;
  perPage: number;
}

function asRecord(value: unknown): LookupRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as LookupRecord)
    : null;
}

function asNumber(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function extractLookupItems(payload: unknown): LookupRecord[] {
  const root = asRecord(payload);
  const body = root && "body" in root ? root.body : payload;
  if (Array.isArray(body)) {
    return body.map(asRecord).filter((item): item is LookupRecord => item !== null);
  }

  const result = asRecord(body);
  if (!result) return [];

  const candidates = [result.items, result.data, result.item];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate.map(asRecord).filter((item): item is LookupRecord => item !== null);
    }
    const nested = asRecord(candidate);
    if (nested && Array.isArray(nested.data)) {
      return nested.data.map(asRecord).filter((item): item is LookupRecord => item !== null);
    }
    if (nested && Array.isArray(nested.items)) {
      return nested.items.map(asRecord).filter((item): item is LookupRecord => item !== null);
    }
  }

  return [];
}

export function extractLookupPagination(
  payload: unknown,
  fallbackPage: number,
  fallbackPerPage: number,
  itemCount: number
): Omit<PaginatedLookupResult, "items"> {
  const root = asRecord(payload);
  const body = asRecord(root && "body" in root ? root.body : payload);
  const nested = asRecord(body?.data) ?? body;

  const currentPage = asNumber(nested?.current_page, fallbackPage);
  const perPage = asNumber(nested?.per_page, fallbackPerPage);
  const total = asNumber(nested?.total, itemCount);
  const lastPage = asNumber(
    nested?.last_page,
    Math.max(1, Math.ceil(total / Math.max(perPage, 1)))
  );

  return { currentPage, lastPage, total, perPage };
}

export function extractLookupItem(payload: unknown): LookupRecord | null {
  const root = asRecord(payload);
  const body = root && "body" in root ? root.body : payload;
  const result = asRecord(body);
  if (!result) return asRecord(body);

  if (asRecord(result.item)) return asRecord(result.item);
  if (result.id != null) return result;
  return null;
}

export async function fetchPaginatedLookup(
  route: string,
  params: Record<string, string | number | boolean | undefined>,
  signal?: AbortSignal
): Promise<PaginatedLookupResult> {
  const page = asNumber(params.page, 1);
  const perPage = asNumber(params.per_page, 20);
  const response = await api.get(route, { params, signal });
  const items = extractLookupItems(response.data);
  const pagination = extractLookupPagination(response.data, page, perPage, items.length);

  return { items, ...pagination };
}

export async function fetchLookupItem(
  route: string,
  signal?: AbortSignal
): Promise<LookupRecord | null> {
  const response = await api.get(route, { signal });
  return extractLookupItem(response.data);
}

export function readString(record: LookupRecord, keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}
