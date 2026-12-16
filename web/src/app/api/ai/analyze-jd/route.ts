import { bad, clip, readJson } from "../../_util";
import { analyzeJD } from "@/server/tasks";

export async function POST(req: Request) {
  const b = await readJson<{ position?: string; jd?: string }>(req);
  if (!b?.jd || b.jd.trim().length < 20) return bad("분석할 JD 내용이 부족해요. 공고 상세에서 JD를 입력해주세요.");
  const r = await analyzeJD({ position: clip(b.position, 200), jd: clip(b.jd, 20000) });
  return Response.json(r);
}
