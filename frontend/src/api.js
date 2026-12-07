
const API_BASE_URL =
  "http://localhost:8080/it304-3e-callo-wilford/api";

async function request(path, options = {}) {
 const res = await fetch(`${API_BASE_URL}/${path}`, {
  credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data.success === false) {
    throw new Error(
      data.message || data.error || `Request failed (${res.status})`
    );
  }

  return data;
}

export const api = {
  get: (path) => request(path),

  post: (path, body) =>
    request(path, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  put: (path, body) =>
    request(path, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  del: (path) =>
    request(path, {
      method: "DELETE",
    }),
};
