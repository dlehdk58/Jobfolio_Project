import { bad, readJson } from "../../_util";
import { FetchBlockedError, fetchPage, parseJobHtml } from "@/server/fetch-page";
import { extractJob } from "@/server/tasks";
import { detectSource, normalizeUrl } from "@/lib/utils";

export async function POST(req: Request) {
  const body = await readJson<{ url?: string }>(req);
  const url = normalizeUrl(body?.url ?? "");
  if (!url) return bad("올바른 채용공고 URL을 입력해주세요.");

  const source = detectSource(url);
  let page: { finalUrl: string; html: string };
  try {
    page = await fetchPage(url);
  } catch (err) {
    const message =
      err instanceof FetchBlockedError
        ? err.message
        : err instanceof Error && err.name === "TimeoutError"
          ? "페이지 응답이 늦어 정보를 가져오지 못했어요."
          : "페이지에 접근하지 못했어요.";
    return Response.json({ ok: false, url, source, message });
  }

  const parsed = parseJobHtml(page.html);
  if (!parsed.hasContent) {
    return Response.json({
      ok: false,
      url,
      source,
      message: "페이지에서 공고 내용을 찾지 못했어요. 로그인이 필요하거나 자동 수집을 막아둔 사이트일 수 있어요.",
      partial: parsed.hints,
    });
  }

  const result = await extractJob({ url, pageText: parsed.pageText, hints: parsed.hints });
  return Response.json({ ok: true, url, source, mode: result.mode, reason: result.reason, data: result.data });
}
