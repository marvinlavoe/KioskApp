export function normalizeAuthToken(rawToken: string): string {
  const trimmed = (rawToken || '').trim();
  return trimmed.replace(/^Bearer\s+/i, '').trim();
}

export function createAuthHeaders(rawToken: string): Record<string, string> {
  const token = normalizeAuthToken(rawToken);
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

