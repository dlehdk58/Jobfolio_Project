import "server-only";

/**
 * 토스페이먼츠 서버 API 호출. 시크릿 키는 서버 환경변수 TOSS_SECRET_KEY 로만 읽는다.
 * 없으면 토스 문서용 공개 테스트 시크릿 키(문서 예제와 짝인 키)를 쓴다 — 실제 돈이 오가지 않는다.
 */
const DOCS_TEST_SECRET_KEY = "test_gsk_docs_OaPz8L5KdmQXkzRz3y47BMw6";

export type TossPayment = {
  paymentKey: string;
  orderId: string;
  orderName: string;
  status: string;
  method?: string;
  totalAmount: number;
  balanceAmount?: number;
  approvedAt?: string;
  receipt?: { url?: string } | null;
  cancels?: { canceledAt?: string; cancelAmount?: number }[] | null;
};

export type TossResult<T> = { ok: true; data: T } | { ok: false; status: number; code: string; message: string };

export async function toss<T>(path: string, init: { method?: "GET" | "POST"; body?: unknown; idempotencyKey?: string } = {}): Promise<TossResult<T>> {
  const secret = process.env.TOSS_SECRET_KEY || DOCS_TEST_SECRET_KEY;
  const headers: Record<string, string> = {
    Authorization: `Basic ${Buffer.from(`${secret}:`).toString("base64")}`,
    "Content-Type": "application/json",
  };
  if (init.idempotencyKey) headers["Idempotency-Key"] = init.idempotencyKey;
  try {
    const res = await fetch(`https://api.tosspayments.com${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return { ok: false, status: res.status, code: String(json.code ?? "TOSS_ERROR"), message: String(json.message ?? "결제사 요청에 실패했어요.") };
    }
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, status: 502, code: "TOSS_UNREACHABLE", message: "결제사에 연결하지 못했어요. 잠시 후 다시 시도해주세요." };
  }
}

/** 화면에 돌려줄 결제 요약 (카드번호 등 불필요한 정보는 빼고 보낸다) */
export function summarize(p: TossPayment) {
  const cancel = p.cancels?.[p.cancels.length - 1];
  return {
    paymentKey: p.paymentKey,
    orderId: p.orderId,
    orderName: p.orderName,
    status: p.status,
    method: p.method ?? "",
    amount: p.totalAmount,
    approvedAt: p.approvedAt ?? new Date().toISOString(),
    receiptUrl: p.receipt?.url ?? null,
    canceledAt: cancel?.canceledAt ?? null,
  };
}
