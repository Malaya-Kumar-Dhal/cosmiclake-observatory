import { useQuery } from '@tanstack/react-query';

export type Value = string | number | boolean | null;
export type Row = Record<string, Value>;
export type Listing = { items: Row[]; total: number; page: number; limit: number; mode: string };
export type QueryValues = Record<string, string | number | boolean | undefined>;
export type Overview = { metrics: Row; coverage: Row[]; records: number; payloads: number; manifests: number; pending_tasks: number; mode: string };
export type Status = { status: 'connected' | 'snapshot'; mode: string; snapshot_at: string | null; last_ingested_at: string | null };

export function queryString(values: QueryValues) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== '' && value !== undefined) params.set(key, String(value));
  }
  return params.size ? '?' + params.toString() : '';
}

export async function api<T>(path: string, signal?: AbortSignal): Promise<T> {
  const result = await fetch('/api/' + path, { signal, headers: { Accept: 'application/json' } });
  if (!result.ok) {
    const body = await result.json().catch(() => ({}));
    throw new Error(typeof body.detail === 'string' ? body.detail : 'The requested data could not be loaded.');
  }
  return result.json() as Promise<T>;
}

export function useApi<T>(path: string, enabled = true) {
  return useQuery({ queryKey: [path], queryFn: ({ signal }) => api<T>(path, signal),
    enabled, staleTime: 90_000, retry: false, refetchOnWindowFocus: false });
}

export const num = (value: Value | undefined) => value == null || value === '' ? null :
  Number.isFinite(Number(value)) ? Number(value) : null;
export const numberText = (value: Value | undefined, unit = '') => {
  const n = num(value);
  return n === null ? '—' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(n) + (unit ? ' ' + unit : '');
};
export const dayText = (value: Value | undefined) => value ? String(value).slice(0, 10) : '—';
export const text = (value: Value | undefined) => value == null || value === '' ? '—' : String(value);
export function celest(ra: number, dec: number): [number, number, number] {
  const r = ra*Math.PI/180, d = dec*Math.PI/180;
  return [Math.cos(d)*Math.cos(r), Math.sin(d), Math.cos(d)*Math.sin(r)];
}
