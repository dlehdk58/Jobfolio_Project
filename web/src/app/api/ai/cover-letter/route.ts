import { bad, clip, readJson } from "../../_util";
import { draftCoverLetter } from "@/server/tasks";

type Exp = { id: string; name: string; role: string; tasks: string[]; skills: string[]; achievements: string[]; evidence: string };

export async function POST(req: Request) {
  const b = await readJson<{ company?: string; position?: string; jd?: string; question?: string; charLimit?: number; experiences?: Exp[] }>(req);
  if (!b?.question?.trim()) return bad("자기소개서 문항을 입력해주세요.");
  if (!b.experiences?.length) return bad("초안에 사용할 경험을 하나 이상 선택해주세요.");
  const r = await draftCoverLetter({
    company: clip(b.company, 200),
    position: clip(b.position, 200),
    jd: clip(b.jd, 20000),
    question: clip(b.question, 1000),
    charLimit: Math.min(Math.max(Number(b.charLimit) || 800, 200), 3000),
    experiences: b.experiences.slice(0, 10),
  });
  return Response.json(r);
}
