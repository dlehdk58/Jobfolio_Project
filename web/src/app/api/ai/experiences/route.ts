import { bad, clip, readJson } from "../../_util";
import { extractExperiences } from "@/server/tasks";

const MAX_PDF_B64 = 6 * 1024 * 1024; // ~4.5MB 원본

export async function POST(req: Request) {
  const b = await readJson<{ sourceLabel?: string; text?: string; pdfBase64?: string }>(req);
  if (!b || (!b.text?.trim() && !b.pdfBase64)) return bad("경험을 추출할 문서 내용이 없어요.");
  if (b.pdfBase64 && b.pdfBase64.length > MAX_PDF_B64) return bad("PDF가 너무 커요. 4MB 이하 파일을 사용해주세요.");
  const r = await extractExperiences({
    sourceLabel: clip(b.sourceLabel, 200) || "업로드 문서",
    text: b.text ? clip(b.text, 60000) : undefined,
    pdfBase64: b.pdfBase64,
  });
  return Response.json(r);
}
