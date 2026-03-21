const BASE = process.env.REACT_APP_BACKEND_URL;

async function req(path, options = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json();
}

export const api = {
  projects: {
    list: () => req('/projects'),
    create: (data) => req('/projects', { method: 'POST', body: JSON.stringify(data) }),
    get: (id) => req(`/projects/${id}`),
    update: (id, data) => req(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => req(`/projects/${id}`, { method: 'DELETE' }),
  },
  zones: {
    list: (pid) => req(`/projects/${pid}/zones`),
    create: (pid, data) => req(`/projects/${pid}/zones`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => req(`/zones/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => req(`/zones/${id}`, { method: 'DELETE' }),
  },
  structures: {
    list: (pid) => req(`/projects/${pid}/structures`),
    create: (pid, data) => req(`/projects/${pid}/structures`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => req(`/structures/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => req(`/structures/${id}`, { method: 'DELETE' }),
  },
  assessment: {
    get: (pid) => req(`/projects/${pid}/assessment`),
    refresh: (pid) => req(`/projects/${pid}/assessment`, { method: 'DELETE' }),
  },
  economic: {
    get: (pid) => req(`/projects/${pid}/economic`),
    update: (pid, data) => req(`/projects/${pid}/economic`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  phases: {
    get: (pid) => req(`/projects/${pid}/phases`),
    update: (pid, data) => req(`/projects/${pid}/phases`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  hotspots: {
    list: (pid) => req(`/projects/${pid}/hotspots`),
    create: (pid, data) => req(`/projects/${pid}/hotspots`, { method: 'POST', body: JSON.stringify(data) }),
  },
  ai: {
    chat: (data) => req('/ai/chat', { method: 'POST', body: JSON.stringify(data) }),
    history: (sessionId) => req(`/ai/history/${sessionId}`),
  },
  seed: () => req('/seed', { method: 'POST' }),
};
