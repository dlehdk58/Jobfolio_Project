import "server-only";

export function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function readJson<T>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export function clip(s: unknown, max: number) {
  return typeof s === "string" ? s.slice(0, max) : "";
}
