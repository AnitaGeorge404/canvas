// Minimal GitHub REST helpers (comment, close, label).

const API = 'https://api.github.com';

async function rest(method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'canvas',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok && res.status !== 422) throw new Error(`GitHub API ${method} ${path}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json().catch(() => null);
}

export const comment = (o, r, n, body) => rest('POST', `/repos/${o}/${r}/issues/${n}/comments`, { body });
export const close = (o, r, n, reason = 'completed') => rest('PATCH', `/repos/${o}/${r}/issues/${n}`, { state: 'closed', state_reason: reason });
export const ensureLabel = (o, r) => rest('POST', `/repos/${o}/${r}/labels`, { name: 'canvas', color: 'ff6b6b', description: 'A pixel painted on the wall' });
