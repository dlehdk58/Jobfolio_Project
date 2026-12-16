import "server-only";
import { lookup } from "node:dns/promises";
import net from "node:net";

/**
 * 채용공고 페이지 안전 수집기.
 * - http(s)만 허용, 기본 포트만 허용
 * - DNS 해석 결과가 사설/루프백/링크로컬 IP면 차단 (SSRF 방지)
 * - 리다이렉트는 매 단계 재검증, 최대 3회
 * - 8초 타임아웃, 2MB 응답 제한
 * - JOB_FETCH_BLOCKED_HOSTS 에 있는 도메인은 수집하지 않고 수동 입력으로 전환
 */
const TIMEOUT_MS = 8000;
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 3;

export class FetchBlockedError extends Error {}

function isPrivateIp(ip: string) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    );
  }
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return isPrivateIp(v.slice(7));
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80");
}

function blockedHosts() {
  return (process.env.JOB_FETCH_BLOCKED_HOSTS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

async function assertSafe(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new FetchBlockedError("http/https 주소만 등록할 수 있어요.");
  if (url.port && url.port !== "80" && url.port !== "443") throw new FetchBlockedError("허용되지 않는 포트예요.");
  if (url.username || url.password) throw new FetchBlockedError("허용되지 않는 주소 형식이에요.");
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new FetchBlockedError("내부 주소는 가져올 수 없어요.");
  if (blockedHosts().some((b) => host === b || host.endsWith("." + b))) throw new FetchBlockedError("이 사이트는 자동 수집을 지원하지 않아요.");
  const addrs = net.isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addrs.length === 0 || addrs.some((a) => isPrivateIp(a.address))) throw new FetchBlockedError("내부 네트워크 주소는 가져올 수 없어요.");
}

export async function fetchPage(raw: string): Promise<{ finalUrl: string; html: string }> {
  let url = new URL(raw);
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    await assertSafe(url);
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; JobfolioBot/0.1; +personal job bookmark)",
        accept: "text/html,application/xhtml+xml",
        "accept-language": "ko-KR,ko;q=0.9",
      },
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) throw new Error("리다이렉트 주소가 없어요.");
      url = new URL(loc, url);
      continue;
    }
    if (!res.ok) throw new Error(`페이지 응답 오류 (${res.status})`);
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("html")) throw new Error("HTML 페이지가 아니에요.");

    const reader = res.body?.getReader();
    if (!reader) throw new Error("빈 응답이에요.");
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
    const buf = Buffer.concat(chunks);
    const charset = /charset=([\w-]+)/i.exec(type)?.[1] ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(buf.toString("latin1"))?.[1] ?? "utf-8";
    let html: string;
    try {
      html = new TextDecoder(charset).decode(buf);
    } catch {
      html = buf.toString("utf-8");
    }
    return { finalUrl: url.toString(), html };
  }
  throw new Error("리다이렉트가 너무 많아요.");
}

/* ------------------------- HTML 파싱 ------------------------- */

function decodeEntities(s: string) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function meta(html: string, key: string) {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*>`, "i");
  const tag = re.exec(html)?.[0];
  const content = tag ? /content=["']([^"']*)["']/i.exec(tag)?.[1] : undefined;
  return content ? decodeEntities(content).trim() : undefined;
}

type JsonLdJob = {
  title?: string;
  description?: string;
  validThrough?: string;
  hiringOrganization?: { name?: string } | string;
};

function findJobPosting(node: unknown): JsonLdJob | null {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const n of node) {
      const f = findJobPosting(n);
      if (f) return f;
    }
    return null;
  }
  const o = node as Record<string, unknown>;
  const t = o["@type"];
  if (t === "JobPosting" || (Array.isArray(t) && t.includes("JobPosting"))) return o as JsonLdJob;
  if (o["@graph"]) return findJobPosting(o["@graph"]);
  return null;
}

export function htmlToText(html: string) {
  return decodeEntities(
    html
      .replace(/<(script|style|noscript|svg|iframe)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h[1-6]|tr|section|article)>/gi, "\n")
      .replace(/<li[^>]*>/gi, "- ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n\n")
    .trim();
}

export function parseJobHtml(html: string) {
  let ld: JsonLdJob | null = null;
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      ld = findJobPosting(JSON.parse(m[1]));
      if (ld) break;
    } catch {
      /* ignore */
    }
  }
  const ogTitle = meta(html, "og:title") ?? /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim();
  const ogDesc = meta(html, "og:description") ?? meta(html, "description");
  const siteName = meta(html, "og:site_name");
  const org = typeof ld?.hiringOrganization === "string" ? ld.hiringOrganization : ld?.hiringOrganization?.name;

  const hints = {
    title: ld?.title ?? (ogTitle ? decodeEntities(ogTitle) : undefined),
    company: org,
    deadline: ld?.validThrough ? ld.validThrough.slice(0, 10) : undefined,
    jd: ld?.description ? htmlToText(ld.description) : undefined,
  };
  const bodyText = htmlToText(html);
  const pageText = [hints.title, ogDesc, siteName && `사이트: ${siteName}`, hints.jd, bodyText]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 24000);

  return { hints, pageText, hasContent: Boolean(hints.jd) || bodyText.length > 200 };
}
