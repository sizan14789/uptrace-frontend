export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface FetchOptions extends RequestInit {
  skipAuthRedirect?: boolean;
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object") return fallback;
  const detail = (data as { detail?: unknown }).detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string; loc?: unknown[] };
    if (first?.msg) return first.msg;
  }
  return fallback;
}

/**
 * Wrapper around fetch for the uptrace API (proxied under /api).
 * Automatically includes HttpOnly session cookies and redirects to /login on 401.
 */
export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const { skipAuthRedirect, headers, ...rest } = options;

  const res = await fetch(`/api${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      ...(rest.body ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
  });

  if (res.status === 401) {
    if (!skipAuthRedirect && typeof window !== "undefined") {
      window.location.replace("/login");
    }
    let msg = "Not authenticated";
    try {
      msg = extractErrorMessage(await res.json(), msg);
    } catch {
      // ignore parse failure
    }
    throw new ApiError(msg, 401);
  }

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      msg = extractErrorMessage(await res.json(), msg);
    } catch {
      // ignore parse failure
    }
    throw new ApiError(msg, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}
