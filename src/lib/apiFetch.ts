export class ApiError extends Error {
  constructor(public status: number, url: string) {
    super(`Request failed with status ${status}: ${url}`);
    this.name = 'ApiError';
  }
}

// fetch() only rejects on network errors, so 4xx/5xx must be turned into errors here.
export async function apiFetch<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new ApiError(res.status, url);
  return res.json() as Promise<T>;
}
