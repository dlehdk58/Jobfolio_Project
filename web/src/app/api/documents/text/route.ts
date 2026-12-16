import { bad } from "../../_util";
import mammoth from "mammoth";

const MAX = 10 * 1024 * 1024;

/** 업로드 문서에서 텍스트를 추출한다. PDF는 AI 추출 시 원본을 그대로 전달하므로 여기서는 처리하지 않는다. */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return bad("파일이 없어요.");
  if (file.size > MAX) return bad("10MB 이하 파일만 업로드할 수 있어요.");
  const name = file.name.toLowerCase();
  try {
    if (name.endsWith(".docx")) {
      const { value } = await mammoth.extractRawText({ buffer: Buffer.from(await file.arrayBuffer()) });
      return Response.json({ text: value.trim() });
    }
    if (name.endsWith(".txt") || name.endsWith(".md")) {
      return Response.json({ text: (await file.text()).trim() });
    }
    return Response.json({ text: "" });
  } catch {
    return bad("텍스트를 추출하지 못했어요.", 422);
  }
}
