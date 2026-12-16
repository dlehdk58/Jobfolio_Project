import { bad, clip, readJson } from "../../_util";
import { classifyJob } from "@/server/tasks";

export async function POST(req: Request) {
  const b = await readJson<{ company?: string; title?: string; jd?: string }>(req);
  if (!b?.company) return bad("기업명이 필요해요.");
  const r = await classifyJob({ company: clip(b.company, 200), title: clip(b.title, 300), jd: clip(b.jd, 12000) });
  return Response.json(r);
}
