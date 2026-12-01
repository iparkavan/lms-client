import { cookies } from "next/headers";

export async function safeFetch<T>(
  url: string,
  options: RequestInit = {},
  fallback: T,
): Promise<{ data: T; error: string | null }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    let cookieHeader = "";
    try {
      const cookieStore = await cookies();
      cookieHeader = cookieStore.getAll().map(({ name, value }) => `${name}=${value}`).join("; ");
    } catch {
      // Client-side requests use browser-managed credentials.
    }

    const headers = new Headers(options.headers);
    if (cookieHeader && !headers.has("Cookie")) headers.set("Cookie", cookieHeader);

    const response = await fetch(url, {
      ...options,
      headers,
      signal: options.signal ?? controller.signal,
    });

    if (!response.ok) return { data: fallback, error: `Request failed (${response.status})` };
    if (response.status === 204) return { data: fallback, error: null };

    return { data: (await response.json()) as T, error: null };
  } catch (error: unknown) {
    const message = error instanceof Error
      ? error.name === "AbortError" ? "Request timed out" : error.message
      : "Unknown request error";
    return { data: fallback, error: message };
  } finally {
    clearTimeout(timeout);
  }
}
