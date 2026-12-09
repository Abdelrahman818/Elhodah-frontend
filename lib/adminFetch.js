import { clearAccessToken, getAccessToken } from "@/lib/authToken";

export async function adminFetch(url, options = {}) {
  const token = getAccessToken();
  if (!token) throw new Error("Admin authentication is required");

  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(url, { ...options, headers });
  if (response.status === 401) clearAccessToken();
  return response;
}
