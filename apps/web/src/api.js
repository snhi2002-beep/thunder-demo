const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message ?? "The request could not be completed.");
  }

  return data;
}

export function getPosts() {
  return request("/api/posts");
}

export function getCurrentUser() {
  return request("/api/auth/me");
}

export function createPost(payload) {
  return request("/api/posts", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export const signInUrl = `${API_URL}/login`;
export const signOutUrl = `${API_URL}/logout`;
