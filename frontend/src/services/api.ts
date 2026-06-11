import type { ApiErrorResponse } from "../types/api";

const baseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

type ApiFetchOptions = RequestInit & {
  _retried?: boolean;
};

export class HttpError extends Error {
  code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "HttpError";
    this.code = code;
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof HttpError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong";
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${baseUrl}/users/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((response) => {
        refreshPromise = null;
        return response.ok;
      })
      .catch(() => {
        refreshPromise = null;
        return false;
      });
  }

  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));

  if (
    response.status === 401 &&
    !options._retried &&
    path !== "/users/refresh" &&
    path !== "/users/me"
  ) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return apiFetch<T>(path, { ...options, _retried: true });
    }
  }

  if (!response.ok) {
    const err = data as ApiErrorResponse;
    throw new HttpError(err.error ?? "Request failed", err.code);
  }

  return data as T;
}
