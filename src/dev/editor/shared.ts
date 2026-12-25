import css from './client.css?inline';

export class ApiError extends Error {
  constructor(message: string, readonly status = 0) {
    super(message);
  }
}

export async function api<T>(method: string, path: string, query: Record<string, string | number>, data?: Blob | string): Promise<T> {
  const params = new URLSearchParams(Object.entries(query).map(([key, value]) => [key, String(value)]));
  let response: Response;
  try {
    response = await fetch(`/__editor/${path}?${params}`, { method, headers: { 'X-Editor': '1' }, body: data });
  } catch {
    throw new ApiError('개발 서버에 닿지 않아요. yarn dev 가 켜져 있는지 봐 주세요');
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(result.message ?? '알 수 없는 오류예요', response.status);
  return result;
}

export const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

export function shadowed(html: string) {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${css}</style>${html}`;
  return { host, pick: <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)! };
}
