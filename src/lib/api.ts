import type { ContentKey, ContentMap } from "@/content/types";

const BASE = "/api";

export class ApiError extends Error {
  status: number;
  issues?: string[];
  constructor(status: number, message: string, issues?: string[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.issues = issues;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE + path, {
    credentials: "include",
    ...init,
    headers: {
      Accept: "application/json",
      // Custom header required by the server's CSRF guard on mutations.
      "X-Requested-With": "fetch",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers ?? {}),
    },
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const payload = data as { error?: string; issues?: string[] } | null;
    throw new ApiError(res.status, payload?.error ?? res.statusText, payload?.issues);
  }
  return data as T;
}

export const api = {
  getContent: () => request<{ content: Partial<ContentMap> }>("/content"),

  me: () => request<{ authenticated: boolean }>("/auth/me", { cache: "no-store" }),

  login: (password: string) =>
    request<{ ok: true }>("/auth/login", { method: "POST", body: JSON.stringify({ password }) }),

  logout: () => request<{ ok: true }>("/auth/logout", { method: "POST" }),

  saveContent: <K extends ContentKey>(key: K, value: ContentMap[K]) =>
    request<{ ok: true; key: K }>(`/admin/content/${key}`, {
      method: "PUT",
      body: JSON.stringify(value),
    }),

  uploadMedia: (input: { filename: string; mime: string; dataBase64: string }) =>
    request<{ ok: true; id: string; url: string; mime: string; size: number }>("/admin/media", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  sendContact: (input: { name: string; email: string; message: string; company?: string }) =>
    request<{ ok: true; emailed: boolean }>("/contact", {
      method: "POST",
      body: JSON.stringify(input),
    }),
};

/** Read a File into base64 (without the data: prefix). */
export async function fileToBase64(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  let binary = "";
  const bytes = new Uint8Array(buf);
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}
