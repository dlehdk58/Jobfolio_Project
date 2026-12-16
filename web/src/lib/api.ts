"use client";

export type ApiOut<T> = { data: T; mode: "ai" | "fallback"; reason?: string };

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as { error?: string }).error ?? "요청에 실패했어요.");
  return json as T;
}

export function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

export async function extractText(file: File): Promise<string> {
  const lower = file.name.toLowerCase();
  if (!/\.(docx|txt|md)$/.test(lower)) return "";
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/documents/text", { method: "POST", body: fd });
  if (!res.ok) return "";
  const json = (await res.json()) as { text?: string };
  return json.text ?? "";
}
