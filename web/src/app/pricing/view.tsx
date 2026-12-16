"use client";

import { Check, Minus } from "lucide-react";
import { useStore } from "@/lib/store";
import { FREE_AI_LIMIT, PREMIUM_AI_LIMIT } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button, Notice, PageHeader } from "@/components/ui";

const ROWS: [string, string | boolean, string | boolean][] = [
  ["채용공고 등록 · 관리", "무제한", "무제한"],
  ["지원 현황 보드", true, true],
  ["문서 라이브러리 · 버전 관리", true, true],
  ["AI 공고 분류 · JD 분석", `월 ${FREE_AI_LIMIT}회`, `월 ${PREMIUM_AI_LIMIT}회`],
  ["AI 경험 추출 · 매칭", `월 ${FREE_AI_LIMIT}회 (공유)`, `월 ${PREMIUM_AI_LIMIT}회 (공유)`],
  ["AI 자기소개서 작성 보조", "제한", "확대"],
  ["문서 저장 용량", "100MB", "5GB"],
];

export default function PricingPage() {
  const { state, setPlan, aiRemaining } = useStore();
  const plans = [
    { id: "free" as const, name: "Free", price: "0원", desc: "공고와 문서를 한곳에서 관리하고 싶은 분" },
    { id: "premium" as const, name: "Premium", price: "가격 검증 중", desc: "AI로 지원 준비 시간을 줄이고 싶은 분" },
  ];

  return (
    <div>
      <PageHeader title="요금제" description="공고·문서 관리는 무료로, AI 지원 기능은 필요한 만큼 확장하세요." />

      <div className="mb-6">
        <Notice tone="warn">
          결제 기능은 테스트 단계예요. 아직 실제 결제는 이뤄지지 않으며, 아래 버튼은 이 브라우저에서 Premium 기능을 미리 체험하는 용도예요. 이번 달 남은 AI 이용량: <b>{aiRemaining()}회</b>
        </Notice>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {plans.map((p) => {
          const current = state.plan === p.id;
          return (
            <div key={p.id} className={cn("flex flex-col rounded-menu p-8", p.id === "premium" ? "shadow-line-primary" : "shadow-line")}>
              <div className="flex items-center gap-2">
                <h2 className="t-heading">{p.name}</h2>
                {current && <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[12px] font-semibold text-primary">이용 중</span>}
              </div>
              <p className="mt-1 text-[15px] text-secondary">{p.desc}</p>
              <p className="mt-6 text-[30px] font-bold tracking-[-0.6px] text-heading">{p.price}</p>
              <ul className="mt-6 flex flex-col gap-3 text-[15px]">
                {ROWS.map(([label, free, prem]) => {
                  const v = p.id === "free" ? free : prem;
                  return (
                    <li key={label} className="flex items-center gap-3">
                      {v === false ? <Minus size={18} className="text-[#b4b5b8]" /> : <Check size={18} className="text-primary" />}
                      <span className="flex-1 text-body">{label}</span>
                      {typeof v === "string" && <span className="font-semibold text-heading">{v}</span>}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-8">
                {current ? (
                  <Button size="lg" className="w-full" disabled>
                    현재 요금제
                  </Button>
                ) : (
                  <Button size="lg" variant={p.id === "premium" ? "primary" : "outline"} className="w-full" onClick={() => setPlan(p.id)}>
                    {p.id === "premium" ? "Premium 체험하기 (테스트)" : "Free로 변경"}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
