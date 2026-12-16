"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { FREE_AI_LIMIT, PREMIUM_AI_LIMIT } from "@/lib/types";
import { Button, Field, Input, Notice, PageHeader, Panel } from "@/components/ui";

export default function SettingsPage() {
  const { state, setProfile, aiRemaining, resetDemo, clearAll } = useStore();
  const [name, setName] = useState(state.profile.name);
  const [role, setRole] = useState(state.profile.desiredRole);
  const [saved, setSaved] = useState(false);
  const limit = state.plan === "premium" ? PREMIUM_AI_LIMIT : FREE_AI_LIMIT;
  const used = limit - aiRemaining();

  return (
    <div>
      <PageHeader title="마이페이지" description="프로필과 이용 현황, 데이터를 관리하세요." />
      <div className="grid grid-cols-[1fr_360px] gap-8">
        <div className="flex flex-col gap-6">
          <Panel>
            <h2 className="t-heading mb-5">프로필</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="이름">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="대시보드에 표시될 이름" />
              </Field>
              <Field label="희망 직무">
                <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="예: 서비스 기획 / PM" />
              </Field>
            </div>
            <div className="mt-5 flex items-center justify-end gap-3">
              {saved && <span className="text-[14px] text-primary">저장했어요</span>}
              <Button
                variant="primary"
                onClick={() => {
                  setProfile({ name: name.trim(), desiredRole: role.trim(), onboarded: true });
                  setSaved(true);
                }}
              >
                저장
              </Button>
            </div>
          </Panel>

          <Panel>
            <h2 className="t-heading mb-2">데이터 관리</h2>
            <p className="mb-5 text-[14px] text-secondary">MVP에서는 모든 데이터가 이 브라우저에만 저장돼요. 다른 기기와 동기화되지 않아요.</p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-card bg-subtle px-5 py-4">
                <div>
                  <p className="text-[15px] font-semibold text-heading">샘플 데이터로 초기화</p>
                  <p className="t-caption mt-0.5">가상의 공고·문서·경험으로 다시 채워요.</p>
                </div>
                <Button onClick={() => confirm("현재 데이터를 지우고 샘플 데이터로 바꿀까요?") && resetDemo()}>초기화</Button>
              </div>
              <div className="flex items-center justify-between rounded-card bg-subtle px-5 py-4">
                <div>
                  <p className="text-[15px] font-semibold text-heading">모든 데이터 삭제</p>
                  <p className="t-caption mt-0.5">공고, 문서, 경험, AI 분석 결과를 모두 삭제해요. 되돌릴 수 없어요.</p>
                </div>
                <Button variant="danger" onClick={() => confirm("모든 공고·문서·경험·초안을 삭제할까요? 되돌릴 수 없어요.") && clearAll()}>
                  전체 삭제
                </Button>
              </div>
            </div>
          </Panel>
        </div>

        <aside className="flex flex-col gap-4">
          <Panel>
            <p className="t-caption">현재 요금제</p>
            <p className="t-heading mt-1">{state.plan === "premium" ? "Premium" : "Free"}</p>
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-[14px]">
                <span className="text-body">이번 달 AI 이용량</span>
                <span className="font-semibold text-heading">
                  {used} / {limit}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-subtle">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
              </div>
            </div>
            <Button href="/pricing" className="mt-5 w-full">
              요금제 보기
            </Button>
          </Panel>
          <Notice>업로드한 문서와 입력한 내용은 AI 분석을 요청할 때만 AI 서비스(Anthropic Claude)로 전송돼요. API 키는 서버에만 보관돼요.</Notice>
        </aside>
      </div>
    </div>
  );
}
