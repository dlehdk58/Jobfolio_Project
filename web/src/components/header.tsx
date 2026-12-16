"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "대시보드" },
  { href: "/jobs", label: "채용공고" },
  { href: "/applications", label: "지원 현황" },
  { href: "/documents", label: "문서 라이브러리" },
  { href: "/experiences", label: "경험 DB" },
  { href: "/assistant", label: "AI 지원 도우미" },
];

export function Header() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[60px] border-b border-hairline bg-white">
      <div className="mx-auto flex h-full w-[1200px] items-center">
        <Link href="/" className="mr-10 flex items-center gap-1.5" aria-label="Jobfolio 홈">
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-primary text-[15px] font-bold text-white">J</span>
          <span className="text-[19px] font-bold tracking-[-0.4px] text-heading">Jobfolio</span>
        </Link>
        <nav className="flex h-full items-center gap-7">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "relative flex h-full items-center text-[15px] font-semibold tracking-[0.144px] transition-colors",
                isActive(n.href) ? "text-heading" : "text-[#5a5b5e] hover:text-heading",
              )}
            >
              {n.label}
              {isActive(n.href) && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-heading" />}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/pricing"
            className={cn(
              "state-layer inline-flex h-8 items-center rounded-control px-3.5 text-[14px] text-heading shadow-line",
              pathname.startsWith("/pricing") && "shadow-line-primary text-primary",
            )}
          >
            요금제
          </Link>
          <Link href="/jobs/new" className="state-layer inline-flex h-8 items-center gap-1 rounded-control px-3.5 text-[14px] font-medium text-primary shadow-line">
            <Plus size={16} strokeWidth={2.2} />
            공고 등록
          </Link>
          <Link
            href="/settings"
            aria-label="마이페이지"
            className={cn("state-layer ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-subtle text-secondary", pathname.startsWith("/settings") && "text-primary")}
          >
            <UserRound size={18} />
          </Link>
        </div>
      </div>
    </header>
  );
}
