export async function cmsApi<T = unknown>(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  url: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function cmsGetCollection<T>(collection: string): Promise<T> {
  const res = await cmsApi<{ success: boolean; data: T }>(
    'GET',
    `/api/admin/cms?collection=${encodeURIComponent(collection)}`
  );
  return res.data;
}

export async function cmsCreate(
  collection: string,
  data: Record<string, unknown>,
  id?: string
): Promise<string> {
  const res = await cmsApi<{ success: boolean; id: string }>(
    'POST',
    '/api/admin/cms',
    { collection, data, id }
  );
  return res.id;
}

export async function cmsUpdate(
  collection: string,
  id: string,
  data: Record<string, unknown>
): Promise<void> {
  await cmsApi('PATCH', '/api/admin/cms', { collection, id, data });
}

export async function cmsDelete(collection: string, id: string): Promise<void> {
  await cmsApi('DELETE', '/api/admin/cms', { collection, id });
}
