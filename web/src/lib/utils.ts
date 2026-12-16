import type { Job, Source } from "./types";

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function nowISO() {
  return new Date().toISOString();
}

export function todayStr() {
  const d = new Date();
  return toDateStr(d);
}

export function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(base: Date, days: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

/** 마감까지 남은 일수. 상시채용이면 null */
export function daysLeft(deadline: string | null): number | null {
  if (!deadline) return null;
  const today = new Date(todayStr() + "T00:00:00");
  const end = new Date(deadline + "T00:00:00");
  return Math.round((end.getTime() - today.getTime()) / 86400000);
}

export function ddayLabel(deadline: string | null) {
  const d = daysLeft(deadline);
  if (d === null) return "상시채용";
  if (d < 0) return "마감";
  if (d === 0) return "D-Day";
  return `D-${d}`;
}

export function formatDate(iso: string | null | undefined, withTime = false) {
  if (!iso) return "-";
  const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
  if (Number.isNaN(d.getTime())) return iso;
  const base = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  if (!withTime) return base;
  return `${base} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function normalizeUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    u.hash = "";
    // 추적 파라미터 제거
    for (const k of [...u.searchParams.keys()]) {
      if (/^utm_|^ref$|^fbclid$|^gclid$/.test(k)) u.searchParams.delete(k);
    }
    return u.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export function detectSource(url: string): Source {
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    return "기타";
  }
  if (host.includes("saramin")) return "사람인";
  if (host.includes("jobkorea")) return "잡코리아";
  if (host.includes("wanted.co.kr")) return "원티드";
  if (host.includes("linkareer")) return "링커리어";
  if (host.includes("jasoseol")) return "자소설닷컴";
  if (host.includes("rememberapp") || host.includes("remember")) return "리멤버";
  if (/career|recruit|jobs|greetinghr|ninehire|lever\.co|greenhouse/.test(host)) return "기업 채용 페이지";
  return "기타";
}

export function cn(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

export function isActiveStatus(job: Job) {
  return !["최종 합격", "불합격", "지원 포기"].includes(job.status);
}

/** 기업명 기반 썸네일 틴트 (절제된 파스텔) */
const TINTS = [
  ["#eef4ff", "#3a6fd8"],
  ["#eefaf5", "#1f8a5b"],
  ["#fff5ec", "#c06a1b"],
  ["#f4f0ff", "#6b4fd1"],
  ["#eff8fb", "#1f7f9c"],
  ["#fbf0f3", "#b2456a"],
  ["#f3f5f7", "#4a5563"],
];
export function tintFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
}
