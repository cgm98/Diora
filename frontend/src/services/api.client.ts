export const currentUserId = {
  get: () => localStorage.getItem('diora_user_id') || 'u1',
  set: (id: string) => localStorage.setItem('diora_user_id', id)
};

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (!headers.has('X-User-Id')) {
    headers.set('X-User-Id', currentUserId.get());
  }

  const res = await fetch(endpoint, {
    ...options,
    headers
  });

  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      const err = await res.json();
      if (err.error) {
        if (typeof err.error === 'string') {
          msg = err.error;
        } else if (typeof err.error === 'object') {
          msg = err.error.message || msg;
          if (Array.isArray(err.error.details) && err.error.details.length) {
            const detailMsg = err.error.details
              .map((d: { field?: string; message?: string }) => d.field ? `${d.field}: ${d.message}` : d.message)
              .filter(Boolean)
              .join('; ');
            if (detailMsg) msg = `${msg} (${detailMsg})`;
          }
        }
      }
    } catch {}
    throw new Error(msg);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}
