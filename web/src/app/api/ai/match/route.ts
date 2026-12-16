import { bad, clip, readJson } from "../../_util";
import { matchExperiences } from "@/server/tasks";

type Exp = { id: string; name: string; role: string; tasks: string[]; skills: string[]; achievements: string[]; evidence: string };

export async function POST(req: Request) {
  const b = await readJson<{ jd?: string; analysis?: unknown; experiences?: Exp[] }>(req);
  if (!b?.jd) return bad("JD가 필요해요.");
  if (!b.experiences?.length) return bad("검토 완료된 경험이 없어요. 경험 DB에서 경험을 확정해주세요.");
  const r = await matchExperiences({ jd: clip(b.jd, 20000), analysis: b.analysis ?? null, experiences: b.experiences.slice(0, 80) });
  return Response.json(r);
}
