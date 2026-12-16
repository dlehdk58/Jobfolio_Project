import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";

/**
 * Claude 호출 공통 헬퍼. API Key는 서버 환경변수(ANTHROPIC_API_KEY)로만 읽고 클라이언트에 노출하지 않는다.
 * 자격 증명이 없거나 호출이 실패하면 null을 반환하고, 각 라우트는 규칙 기반(데모) 결과로 대체한다.
 */
const MODEL = "claude-opus-5-5";

let client: Anthropic | null = null;
function getClient() {
  if (!client) client = new Anthropic();
  return client;
}

export type AIResult<T> = { data: T; mode: "ai" } | { data: null; mode: "fallback"; reason: string };

export async function structured<S extends z.ZodType>(opts: {
  schema: S;
  system: string;
  content: Anthropic.Beta.BetaContentBlockParam[] | string;
  maxTokens?: number;
  effort?: "low" | "medium" | "high";
}): Promise<AIResult<z.infer<S>>> {
  if (process.env.JOBFOLIO_AI_DISABLED === "1") {
    return { data: null, mode: "fallback", reason: "AI 비활성화" };
  }
  try {
    const res = await getClient().beta.messages.parse({
      model: MODEL,
      max_tokens: opts.maxTokens ?? 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: opts.system,
      output_config: { effort: opts.effort ?? "low", format: zodOutputFormat(opts.schema) },
      messages: [{ role: "user", content: opts.content }],
    });
    if (res.stop_reason === "refusal") {
      return { data: null, mode: "fallback", reason: "AI가 요청을 처리하지 않았어요" };
    }
    if (!res.parsed_output) {
      return { data: null, mode: "fallback", reason: "AI 응답을 해석하지 못했어요" };
    }
    return { data: res.parsed_output as z.infer<S>, mode: "ai" };
  } catch (err) {
    let reason = "AI 호출 실패";
    if (err instanceof Anthropic.AuthenticationError) reason = "API 키가 설정되지 않았어요";
    else if (err instanceof Anthropic.RateLimitError) reason = "AI 요청이 많아요. 잠시 후 다시 시도해주세요";
    else if (err instanceof Anthropic.APIConnectionError) reason = "AI 서버에 연결하지 못했어요";
    else if (err instanceof Anthropic.APIError) reason = `AI 오류 (${err.status ?? "unknown"})`;
    else if (err instanceof Error && /credential|api key|apiKey|authToken/i.test(err.message)) reason = "API 키가 설정되지 않았어요";
    console.error("[claude]", reason, err instanceof Error ? err.message : err);
    return { data: null, mode: "fallback", reason };
  }
}

export const GUARDRAIL = `원칙:
- 입력으로 주어진 사실만 사용한다. 근거가 없는 경험, 수치, 회사 정보를 만들어내지 않는다.
- 확인할 수 없는 항목은 비워 두거나 '기타 / 미확인'으로 표시한다.
- 모든 출력은 한국어로 작성한다.`;
