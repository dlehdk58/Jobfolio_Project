# Jobfolio Web (MVP)

> Your Career, Organized. — 채용공고·지원 현황·지원 문서·경험 DB를 한곳에서 관리하는 데스크탑 웹 서비스

기획 문서: [`../PRD_Jobfolio_v2.0.md`](../PRD_Jobfolio_v2.0.md) · 디자인 가이드: [`../DESIGN.md`](../DESIGN.md)

## 실행

```bash
npm install
cp .env.example .env.local   # ANTHROPIC_API_KEY 입력 (선택)
npm run dev                  # http://localhost:3000
```

API 키가 없어도 모든 화면이 동작합니다. 이때 AI 기능은 규칙 기반 결과로 대체되고 화면에 그 사실이 표시됩니다.

## 화면

| 경로 | 기능 (PRD) |
|---|---|
| `/` | 대시보드 — 빠른 URL 등록, KPI, 마감 임박, 이번 주 일정, 파이프라인 (F-06) |
| `/jobs` | 공고 리스트 — 검색, 기업 형태·산업·플랫폼·상태 필터, 마감순 정렬, 카드/목록 보기 (F-01) |
| `/jobs/new` | URL 등록 → 자동 추출 → 미리보기·수정 → 저장, 실패 시 수동 입력, 중복 URL 안내 (F-01) |
| `/jobs/[id]` | 공고 상세 — JD, 정보 수정, AI 분석·경험 매칭, 제출 문서 연결·제출 확정(Snapshot), 일정, 메모 (F-01~05) |
| `/applications` | 지원 현황 칸반 보드 (드래그로 상태 변경) (F-02) |
| `/documents` | 문서 라이브러리 — 업로드, 버전 관리, 미리보기·다운로드, 제출 이력, 경험 추출 (F-03) |
| `/experiences` | 경험 DB — AI 추출 결과 검토·확정, 직접 추가·수정 (F-04) |
| `/assistant` | AI 지원 도우미 — JD 분석, 경험 매칭, 자기소개서 초안 (F-05) |
| `/pricing`, `/settings` | 요금제·토스 테스트 결제, 마이페이지·결제 내역·환불·데이터 관리 (F-08) |

## 구조

- `src/lib/store.tsx` — 데이터 계층. MVP는 브라우저 localStorage에 저장 (파일 원본은 IndexedDB, `src/lib/file-store.ts`). Supabase 연동 시 이 파일의 액션을 API 호출로 교체합니다.
- `src/app/api/*` — 서버 라우트. Claude API 키는 서버에서만 사용합니다.
  - `jobs/extract` — 공고 페이지 수집(`src/server/fetch-page.ts`: http(s)·기본 포트만, 사설 IP 차단, 리다이렉트 재검증, 8초·2MB 제한) + Claude 구조화 추출·분류
  - `ai/classify`, `ai/analyze-jd`, `ai/experiences`, `ai/match`, `ai/cover-letter` — `src/server/tasks.ts`
  - `documents/text` — DOCX/TXT 텍스트 추출 (PDF는 Claude에 원본 전달)
- `src/server/claude.ts` — Claude 호출 공통 (구조화 출력 + 실패 시 규칙 기반 대체)

## 아직 하지 않은 것 (다음 단계)

- Supabase Auth / PostgreSQL / Storage 연동 (현재는 브라우저 단일 저장)
- Toss Payments 테스트 결제 (요금제 화면은 체험용 전환만 제공)
- Chrome Extension (F-07), PostHog 이벤트 로그
