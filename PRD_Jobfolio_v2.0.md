# PRD | Jobfolio — 취업 준비 통합 관리 서비스

> **Tagline: Your Career, Organized.**
>
> 흩어진 채용공고부터 기업별 지원 문서까지, 취업 준비의 모든 과정을 한곳에서 관리하는 서비스

| 항목 | 내용 |
|---|---|
| 서비스명 | Jobfolio (가칭) |
| 문서 버전 | v2.0 |
| 상태 | Draft |
| 작성일 | 2026.12.16 |
| 담당 | Product Manager |
| 플랫폼 | Responsive Web + Chrome Extension |
| 핵심 타겟 | 취업 준비생 및 이직 준비자 |
| 비즈니스 모델 | Freemium + Premium 구독 |
| 핵심 기술 | Next.js, Supabase, LLM API, Toss Payments, Chrome Extension |

---

# 0. Product Overview

## 0.1 서비스 개요

Jobfolio는 여러 채용 플랫폼에 분산된 채용공고와 기업별 지원 문서를 통합 관리하는 취업 준비 관리 서비스다.

사용자는 채용공고 URL을 입력하면 공고 정보를 자동으로 불러올 수 있으며, AI가 기업 형태와 산업 도메인을 분류해 공고를 체계적으로 관리할 수 있다.

또한 이력서, 자기소개서, 포트폴리오를 업로드하면 문서 내 경험과 역량을 추출해 개인별 경험 데이터베이스를 구축한다. 이를 기반으로 AI가 채용공고의 JD와 사용자 경험을 연결하고, 기업별 맞춤형 지원 자료 작성을 보조한다.

## 0.2 해결하고자 하는 핵심 문제

| 문제 | 기존 불편함 | Jobfolio의 해결 방식 |
|---|---|---|
| 채용공고 파편화 | 여러 사이트에 저장된 공고를 개별적으로 확인 | URL 기반 통합 공고 관리 |
| 공고 정보 관리 | 기업명, 직무, 마감일 등을 별도로 기록 | URL 입력 후 정보 자동 추출 |
| 공고 분류 | 기업 규모 및 산업별로 직접 구분 | AI 자동 분류 및 라벨링 |
| 문서 버전 관리 | 기업마다 다른 이력서와 포트폴리오 관리 | 문서 라이브러리 및 버전 관리 |
| 지원 이력 관리 | 어떤 기업에 어떤 문서를 제출했는지 추적 어려움 | 공고별 제출 문서 연결 |
| 지원 준비 | 기존 경험을 새로운 공고에 맞게 재구성해야 함 | AI 기반 JD와 경험 매칭 |

## 0.3 핵심 가치 제안

**① Job Collection**
- 여러 채용 플랫폼의 공고를 URL로 등록
- 공고 정보 자동 추출 및 AI 분류
- 공고 검색, 필터링, 마감일 관리

**② Application Management**
- 기업별 지원 현황 관리
- 지원 일정 및 결과 기록
- 공고별 제출 문서 연결

**③ Document Management**
- 이력서, 자기소개서, 포트폴리오 통합 관리
- 문서 버전 관리
- 과거 제출 자료 조회

**④ AI Career Assistant**
- JD 핵심 역량 분석
- 사용자 경험 및 역량 매칭
- 자기소개서 작성 보조

## 0.4 제품 개발 범위

| 단계 | 목표 | 핵심 기능 |
|---|---|---|
| MVP | 취업 준비 데이터 통합 | 공고 등록, 공고 관리, 문서 관리 |
| V2 | 사용자 편의성 및 AI 도입 | 브라우저 확장 프로그램, JD 분석, 경험 매칭 |
| V3 | 수익화 | 유료 구독 및 결제 API |

---

# 1. Discover — 문제 및 사용자 정의

## 1.1 문제 정의

### Problem 1. 채용공고의 파편화

- 사람인, 잡코리아, 원티드, 링커리어 등 여러 채용 플랫폼을 동시에 이용한다.
- 플랫폼마다 등록된 공고가 다르다.
- 관심 공고를 저장해도 개별 사이트에 방문해야 확인할 수 있다.
- 공고별 마감일과 지원 여부를 별도로 기록해야 한다.

### Problem 2. 지원 문서의 버전 관리 어려움

- 기업과 직무에 따라 이력서와 포트폴리오를 다르게 구성한다.
- 문서를 수정할 때마다 새로운 파일이 생성된다.
- 어떤 버전의 문서를 어떤 기업에 제출했는지 추적하기 어렵다.
- 과거에 작성한 자기소개서와 프로젝트 경험을 재활용하기 어렵다.

### Problem 3. 지원 준비 과정의 반복 작업

- 새로운 공고를 발견할 때마다 JD를 읽고 핵심 역량을 파악한다.
- 기존 경험 중 어떤 것을 활용할지 직접 판단해야 한다.
- 기업별로 지원 문서를 수정하는 과정이 반복된다.

## 1.2 기존 해결 방식

| 서비스 | 핵심 기능 | 개선 기회 |
|---|---|---|
| 사람인 | 채용공고 탐색 | 외부 공고 통합 |
| 잡코리아 | 채용공고 및 이력서 | 기업별 제출 문서 통합 |
| 원티드 | 채용공고 및 지원 | 타 플랫폼 지원 이력 관리 |
| 링커리어 | 채용공고 및 대외활동 | 공고별 문서 연결 |
| 자소설닷컴 | 공고 및 자기소개서 작성 | 포트폴리오와 지원 이력 통합 |
| 노션 / 엑셀 | 자유로운 데이터 관리 | 수동 입력 및 유지보수 자동화 |

## 1.3 타겟 사용자

### Primary User: 취업 준비생

- 여러 기업의 신입 및 인턴 공고에 동시 지원
- 다양한 채용 플랫폼 이용
- 직무와 기업에 맞춰 지원 문서 수정
- 지원 현황 및 마감일 관리 필요

### Secondary User: 이직 준비자

- 여러 기업에 경력기술서 및 포트폴리오 제출
- 직무별 경력과 프로젝트 경험 관리
- 기업별 지원 문서 및 면접 이력 관리

## 1.4 핵심 사용자 시나리오

사용자가 원티드에서 관심 있는 채용공고를 발견한다.

1. Jobfolio에 공고 URL을 입력한다.
2. 시스템이 URL에 접속해 기업명, 직무명, 공고명, 마감일, JD를 추출한다.
3. AI가 기업 형태와 산업 도메인을 분류해 라벨을 부여한다.
4. 사용자는 공고별 메모를 작성하고 공고를 저장한다.
5. 기존에 보유한 이력서, 자기소개서, 포트폴리오를 업로드한다.
6. 시스템은 문서에서 프로젝트 경험, 역량, 성과 등을 추출해 개인 경험 DB에 저장한다.
7. 사용자가 특정 공고를 선택하면 AI가 JD와 기존 경험을 매칭한다.
8. 사용자는 추천받은 경험을 바탕으로 지원 문서를 준비한다.
9. 최종 제출한 문서 버전을 해당 공고에 연결한다.
10. 지원 상태와 면접 결과를 Jobfolio에서 관리한다.

---

# 2. Define — 제품 가치 및 성공 기준

## 2.1 제품 가치 가설

**가설 1. 공고 통합 관리**

여러 플랫폼의 공고를 URL만으로 통합 관리할 수 있다면, 사용자는 공고 탐색 및 관리에 소요되는 시간을 줄일 것이다.

**가설 2. 문서 통합 관리**

기업별 제출 문서를 공고와 연결해 관리할 수 있다면, 사용자는 문서 검색 및 버전 관리에 소요되는 시간을 줄일 것이다.

**가설 3. AI 지원 보조**

사용자의 기존 경험을 데이터베이스화하고 JD와 연결한다면, 사용자는 새로운 기업에 지원할 때 기존 경험을 효율적으로 재활용할 수 있을 것이다.

## 2.2 비즈니스 목표

- 공고 및 지원 문서 통합 관리 기능을 통한 초기 사용자 확보
- 반복적인 공고 등록 및 문서 관리로 재방문 유도
- AI 기반 지원 보조 기능을 통한 유료 구독 전환
- 장기적으로 개인별 커리어 데이터 플랫폼으로 확장

## 2.3 성공 지표 (User KPI)

| 지표 | 측정 기준 | 초기 목표 |
|---|---|---|
| 공고 등록률 | 가입자 중 공고 등록 사용자 | 60% |
| 문서 업로드율 | 가입자 중 문서 업로드 사용자 | 40% |
| 문서 연결률 | 공고에 문서를 연결한 사용자 | 40% |
| AI 기능 이용률 | 활성 사용자 중 AI 이용 사용자 | 30% |
| 7일 재방문율 | 가입 후 7일 내 재방문 | 30% |

## 2.4 성공 지표 (Business KPI)

- 무료 → 유료 전환율
- 월간 반복 매출(MRR)
- 유료 구독 유지율
- AI 기능 사용량
- 결제 성공률

※ 목표 수치는 초기 가설이며 사용자 테스트 후 조정한다.

---

# 3. Develop — 기능 요구사항

## 3.1 서비스 IA

```mermaid
flowchart TD
    A[Jobfolio] --> B[Dashboard]
    A --> C[채용공고 관리]
    A --> D[문서 라이브러리]
    A --> E[지원 현황]
    A --> F[AI 지원 도우미]
    A --> G[마이페이지]

    B --> B1[전체 지원 현황]
    B --> B2[마감 임박 공고]
    B --> B3[최근 활동]

    C --> C1[공고 등록]
    C --> C2[공고 리스트]
    C --> C3[공고 상세]
    C --> C4[공고 필터링]

    D --> D1[이력서]
    D --> D2[자기소개서]
    D --> D3[포트폴리오]
    D --> D4[버전 관리]
    D --> D5[경험 DB]

    E --> E1[지원 예정]
    E --> E2[지원 완료]
    E --> E3[면접 진행]
    E --> E4[합격 및 불합격]

    F --> F1[JD 분석]
    F --> F2[경험 매칭]
    F --> F3[자소서 작성 보조]

    G --> G1[프로필]
    G --> G2[구독 및 결제]
    G --> G3[설정]
```

## 3.2 F-01. 채용공고 URL 등록 및 통합 관리

**목적:** 여러 채용 플랫폼의 공고를 URL 기반으로 통합 관리한다.

### 주요 기능

| 기능 | 상세 설명 | 우선순위 |
|---|---|---|
| URL 등록 | 사용자가 채용공고 URL 직접 입력 | P0 |
| 정보 자동 추출 | URL 접속 후 공고 정보 추출 | P0 |
| 공고 정보 수정 | 자동 추출 정보 사용자 수정 | P0 |
| 공고별 메모 | 사용자 직접 입력 | P0 |
| AI 기업 분류 | 대기업, 중견기업, 중소기업, 스타트업 등 | P0 |
| AI 산업 분류 | 제조업, 판매·유통업, IT·플랫폼 등 | P0 |
| 공고 검색 | 기업명, 직무명, 공고명 검색 | P0 |
| 공고 필터링 | 기업 형태, 산업, 플랫폼, 지원 상태 필터 | P0 |
| 마감일 정렬 | 마감일 임박순 및 최신순 정렬 | P0 |
| 중복 확인 | 동일 URL 등록 여부 확인 | P0 |
| 공고 수정 및 삭제 | 등록한 공고 수정 및 삭제 | P0 |

### 공고 정보 자동 추출 항목

사용자가 입력하는 데이터:

- 채용공고 URL
- 공고별 메모

시스템이 자동으로 추출하는 데이터:

- 기업명
- 직무명
- 채용공고명
- 지원 마감일
- JD 원문
- 공고 출처 플랫폼

AI가 추가로 분류하는 데이터:

**기업 형태**
- 대기업
- 중견기업
- 중소기업
- 스타트업
- 공공기관
- 기타 / 미확인

**산업 도메인**
- 제조업
- 판매·유통업
- IT·플랫폼
- 금융·핀테크
- 식품·바이오
- 물류·운송
- 콘텐츠·미디어
- 기타 / 미확인

※ 기업 형태는 기업명과 공개된 기업정보를 바탕으로 분류한다. 기업 규모를 확인할 수 없는 경우 임의 추정하지 않고 '미확인'으로 표시한다.

### 공고 등록 처리 정책

1. 사용자가 URL 입력
2. URL 형식 및 중복 여부 확인
3. 허용된 접근 방식으로 원본 페이지 정보 추출
4. 추출 데이터 검증
5. 누락 항목 확인
6. AI 기업 형태 및 산업 분류
7. 사용자에게 등록 전 미리보기 제공
8. 사용자가 확인한 후 DB 저장

자동 추출이 실패하면 수동으로 입력할 수 있도록 한다.

**중요한 제약사항**

- 플랫폼별 이용약관 및 데이터 수집 정책을 확인한다.
- 공식 API 또는 허용된 공개 데이터 접근 방식을 우선한다.
- 자동 접속이 차단되거나 허용되지 않는 사이트는 수동 입력으로 전환한다.
- 공고 원문을 무단으로 재배포하지 않고 원본 URL로 이동할 수 있도록 한다.

### 공고 상세 화면 데이터

| 항목 | 데이터 출처 | 수정 가능 여부 |
|---|---|---|
| 기업명 | 자동 추출 | 가능 |
| 직무명 | 자동 추출 | 가능 |
| 공고명 | 자동 추출 | 가능 |
| 마감일 | 자동 추출 | 가능 |
| JD 원문 | 자동 추출 | 가능 |
| 공고 출처 | URL 기반 식별 | 가능 |
| 기업 형태 | AI 분류 | 가능 |
| 산업 도메인 | AI 분류 | 가능 |
| 사용자 메모 | 직접 입력 | 가능 |
| 지원 상태 | 사용자 선택 | 가능 |

## 3.3 F-02. 지원 현황 관리

**목적:** 기업별 지원 진행 상황을 통합 관리한다.

### 지원 상태

1. 관심 공고
2. 지원 예정
3. 지원 완료
4. 서류 합격
5. 면접 진행
6. 최종 합격
7. 불합격
8. 지원 포기

### 주요 기능

- 공고별 지원 상태 변경
- 지원 날짜 기록
- 면접 일정 기록
- 기업별 메모
- 결과 기록
- 상태별 Kanban Board
- 마감일 및 면접 일정 확인

## 3.4 F-03. 문서 라이브러리 및 버전 관리

**목적:** 이력서, 자기소개서, 포트폴리오를 통합 관리하고 제출 당시 버전을 보존한다.

### 주요 기능

- PDF, DOCX 등 지원 파일 업로드
- 문서 유형별 분류
- 문서명 및 버전 관리
- 문서 수정 이력
- 파일 다운로드 및 미리보기
- 공고별 제출 문서 연결
- 제출 당시 문서 Snapshot 보존

### 문서 버전 관리 구조

```mermaid
flowchart TD
    A[문서 라이브러리] --> B[이력서]
    A --> C[자기소개서]
    A --> D[포트폴리오]

    B --> B1[v1]
    B --> B2[v2]
    B --> B3[v3]

    C --> C1[v1]
    C --> C2[v2]

    D --> D1[v1]
    D --> D2[v2]

    E[기업별 채용공고] --> F[제출 문서 연결]
    F --> B2
    F --> C2
    F --> D1
```

### 문서 버전 관리 정책

- 기존 파일을 수정하면 새로운 버전을 생성한다.
- 기존 버전은 삭제하지 않는 한 보존한다.
- 한 문서를 여러 기업의 공고에 연결할 수 있다.
- 제출 완료 시점의 문서 버전을 별도로 기록한다.
- 이후 원본 문서를 수정해도 기존 제출 문서에는 영향을 주지 않는다.

## 3.5 F-04. 개인 경험 데이터베이스 (Career Profile)

**목적:** 업로드한 문서에 포함된 사용자의 경험과 역량을 구조화해 향후 지원에 재사용할 수 있도록 한다.

### 입력 데이터

- 이력서
- 자기소개서
- 포트폴리오

### 내부 처리 과정

1. 파일 업로드 및 저장
2. 문서 형식 판별
3. PDF, DOCX 등에서 텍스트 추출
4. LLM을 통한 경험 및 역량 추출
5. 프로젝트, 직무, 역할, 사용 기술, 성과 등 구조화
6. 중복 경험 확인
7. 사용자 검토 및 수정
8. 개인 경험 DB 저장

### 경험 데이터 구조

| 필드 | 설명 | 예시 |
|---|---|---|
| experience_name | 경험명 | 코오롱 AI 챗봇 프로젝트 |
| category | 경험 유형 | 프로젝트 |
| role | 담당 역할 | PM |
| task | 수행 업무 | 요구사항 정의 및 일정 관리 |
| skills | 보유 역량 | RAG, PM, 데이터 분석 |
| achievement | 성과 | 초기 상담 시간 66.7% 단축 |
| source_document | 원본 문서 | 포트폴리오 v2 |
| evidence | 근거 내용 | 원본 문서의 해당 문장 |

### 사용자에게 제공하는 가치

- 과거에 작성한 자기소개서와 프로젝트 경험을 통합 관리
- 새로운 공고에 적합한 경험을 빠르게 검색
- 기존 경험을 다양한 직무에 맞춰 재활용
- AI가 실제 경험을 근거로 지원 자료 작성 보조

**중요:** AI가 추출한 경험은 자동으로 확정하지 않는다. 사용자가 검토하고 수정한 데이터만 지원 자료 생성의 기준으로 사용한다.

## 3.6 F-05. AI 기반 지원 보조

**목적:** 채용공고의 JD와 사용자 경험 데이터를 연결해 기업별 지원 준비를 보조한다.

### 기능 1. JD 분석

Input:
- 채용공고 JD 원문

AI 처리:
- 핵심 업무 추출
- 필수 역량 추출
- 우대 역량 추출
- 직무 키워드 분류

Output:

```json
{
  "job_title": "AI 서비스 기획자",
  "required_skills": [
    "AI 서비스 기획",
    "프로젝트 관리",
    "데이터 분석"
  ],
  "preferred_skills": [
    "RAG",
    "LLM API",
    "서비스 운영"
  ]
}
```

### 기능 2. 사용자 경험 매칭

Input:
- JD 분석 결과
- 사용자 경험 DB

AI 처리:
- 요구 역량과 사용자 경험 비교
- 관련 프로젝트 검색
- 경험별 적합 근거 추출
- 부족한 역량 식별

Output:
- 직무 적합 경험 추천
- 추천 이유
- 근거 문장
- 추가 어필 요소

### 기능 3. 자기소개서 작성 보조

Input:
- 채용공고 JD
- 자기소개서 문항
- 사용자 경험 DB

AI 처리:
- 문항 의도 분석
- 적합 경험 추천
- 작성 방향 제안
- 초안 생성

Output:
- 문항별 작성 방향
- 추천 경험
- 자기소개서 초안

### AI 사용 원칙

- 사용자의 실제 경험과 업로드 문서를 기반으로 생성한다.
- 근거가 없는 경험과 수치를 만들어내지 않는다.
- 생성 결과를 사용자가 직접 수정할 수 있도록 한다.
- 문서 원본과 AI 생성 결과를 구분한다.
- AI 결과는 참고 자료이며 최종 제출 책임은 사용자에게 있다.

## 3.7 F-06. 대시보드

**목적:** 취업 준비 전체 현황을 한 화면에서 확인한다.

주요 기능:

- 전체 등록 공고 수
- 지원 예정 및 완료 건수
- 서류 합격 및 면접 진행 현황
- 마감 임박 공고
- 최근 등록 공고
- 최근 수정 문서
- 이번 주 예정 일정

## 3.8 F-07. 브라우저 확장 프로그램 (Chrome Extension)

**목적:** 사용자가 채용공고를 발견한 순간 Jobfolio에 쉽게 저장할 수 있도록 한다.

### 주요 기능

- Chrome 브라우저 툴바에 Jobfolio 아이콘 제공
- 현재 탭의 URL 가져오기
- URL을 Jobfolio API로 전달
- 공고 등록 결과 안내
- 로그인 사용자 계정과 연결

### 사용자 플로우

1. 사용자가 사람인, 잡코리아, 원티드 등에서 공고 탐색
2. 브라우저 툴바에서 Jobfolio 클릭
3. 현재 페이지 URL 자동 입력
4. Jobfolio에 로그인되지 않았다면 로그인 유도
5. 공고 정보 자동 추출
6. 저장 결과 안내
7. Jobfolio 웹 대시보드에서 확인

### 개발 방식

- Chrome Extension Manifest V3
- Extension Popup UI
- Chrome Tabs API
- Backend API 연동
- Supabase 인증 연동

### 개발 및 배포 정책

- 확장 프로그램과 웹 서비스는 별도 빌드
- 백엔드 API는 Vercel에서 운영
- 확장 프로그램은 Chrome Web Store 등록 또는 개발자 모드 설치
- 최소 권한 원칙 적용
- 확장 프로그램에서 LLM API Key를 직접 보관하지 않는다.

MVP에서는 웹 URL 직접 입력 기능을 먼저 완성하고, 브라우저 확장 프로그램은 별도 모듈로 개발한다.

## 3.9 F-08. 결제 및 구독 관리

**목적:** AI 기능을 중심으로 유료 구독 모델을 구현한다.

### 요금제 구성

| 기능 | Free | Premium |
|---|---|---|
| 채용공고 관리 | 제공 | 제공 |
| 지원 현황 관리 | 제공 | 제공 |
| 기본 문서 관리 | 제공 | 제공 |
| AI JD 분석 | 제한 | 확대 |
| AI 경험 매칭 | 제한 | 확대 |
| AI 자기소개서 보조 | 제한 | 확대 |
| 저장 용량 | 제한 | 확대 |

### 주요 기능

- 요금제 확인
- Premium 구독 신청
- Toss Payments 테스트 결제
- 결제 승인 검증
- 구독 상태 업데이트
- 결제 내역 확인
- 구독 취소 및 만료 처리

### 결제 처리 흐름

```mermaid
flowchart TD
    A[사용자 요금제 선택] --> B[결제 요청]
    B --> C[Toss Payments]
    C --> D[결제 승인 요청]
    D --> E[Backend 결제 검증]
    E --> F{검증 결과}
    F -->|성공| G[DB 구독 상태 변경]
    F -->|실패| H[결제 실패 처리]
    G --> I[Premium 기능 활성화]
    H --> J[오류 안내]
```

결제 기능은 테스트 환경에서 먼저 구현한다. 실제 유료 서비스 전환 시 결제 승인 검증, 중복 결제 방지, 결제 취소 및 환불 처리 등을 추가한다.

---

# 4. User Flow — 사용자 흐름 설계

## 4.1 회원가입 및 온보딩

```mermaid
flowchart TD
    A[서비스 접속] --> B[회원가입]
    B --> C[로그인]
    C --> D[기본 프로필 설정]
    D --> E[희망 직무 설정]
    E --> F[대시보드 진입]
    F --> G[공고 등록]
    F --> H[기존 문서 업로드]
```

## 4.2 채용공고 등록 플로우

```mermaid
flowchart TD
    A[채용공고 발견] --> B[URL 복사]
    B --> C[Jobfolio URL 입력]
    C --> D[URL 형식 검사]
    D --> E{중복 URL인가?}
    E -->|예| F[기존 공고 안내]
    E -->|아니오| G[공고 정보 추출]
    G --> H{추출 성공?}
    H -->|예| I[공고 정보 미리보기]
    H -->|아니오| J[수동 입력 화면]
    J --> I
    I --> K[AI 기업 및 산업 분류]
    K --> L[사용자 정보 확인 및 수정]
    L --> M[공고별 메모 입력]
    M --> N[공고 저장]
    N --> O[대시보드 반영]
```

## 4.3 문서 업로드 및 경험 DB 구축

```mermaid
flowchart TD
    A[문서 라이브러리] --> B[파일 업로드]
    B --> C[파일 형식 검증]
    C --> D[Storage 저장]
    D --> E[텍스트 추출]
    E --> F{추출 성공?}
    F -->|예| G[LLM 경험 분석]
    F -->|아니오| H[추출 실패 안내]
    G --> I[프로젝트 및 역량 구조화]
    I --> J[경험 DB 저장]
    J --> K[사용자 검토]
    K --> L[경험 정보 수정 및 확정]
    L --> M[개인 경험 프로필 완성]
```

## 4.4 AI 기반 지원 준비

```mermaid
flowchart TD
    A[채용공고 선택] --> B[JD 불러오기]
    B --> C[JD 핵심 역량 분석]
    C --> D[개인 경험 DB 검색]
    D --> E[JD와 경험 매칭]
    E --> F[관련 경험 추천]
    F --> G[자기소개서 문항 입력]
    G --> H[LLM 초안 생성]
    H --> I[사용자 검토 및 수정]
    I --> J[문서 저장]
    J --> K[공고별 문서 연결]
```

## 4.5 지원 완료 및 문서 연결

```mermaid
flowchart TD
    A[기업별 공고 선택] --> B[지원 문서 선택]
    B --> C[이력서 버전 선택]
    C --> D[자기소개서 버전 선택]
    D --> E[포트폴리오 버전 선택]
    E --> F[제출 문서 확정]
    F --> G[지원 완료 상태 변경]
    G --> H[제출 문서 Snapshot 저장]
    H --> I[지원 이력 관리]
```

## 4.6 브라우저 확장 프로그램

```mermaid
flowchart TD
    A[채용 사이트 방문] --> B[Jobfolio Extension 클릭]
    B --> C[현재 탭 URL 가져오기]
    C --> D[로그인 확인]
    D --> E{로그인 상태}
    E -->|아니오| F[웹 로그인]
    E -->|예| G[Backend API 전달]
    F --> G
    G --> H[공고 정보 추출]
    H --> I[중복 여부 확인]
    I --> J[공고 저장]
    J --> K[저장 완료 알림]
```

---

# 5. 데이터 및 내부 처리 로직

## 5.1 핵심 데이터 엔티티

| Entity | 주요 필드 | 설명 |
|---|---|---|
| User | user_id, email, plan | 사용자 계정 |
| JobPosting | job_id, user_id, url, company, title, deadline, JD | 채용공고 |
| JobClassification | job_id, company_type, industry | AI 분류 결과 |
| Application | application_id, job_id, status, applied_at | 지원 이력 |
| Document | document_id, user_id, type, title | 문서 기본 정보 |
| DocumentVersion | version_id, document_id, file_url, version | 문서 버전 |
| Experience | experience_id, user_id, role, skills, achievement | 개인 경험 데이터 |
| ApplicationDocument | application_id, version_id | 제출 문서 연결 |
| AIAnalysis | analysis_id, job_id, result | AI 분석 결과 |
| Schedule | schedule_id, application_id, date | 면접 일정 |
| Subscription | subscription_id, user_id, plan, status | 구독 정보 |
| Payment | payment_id, user_id, amount, status | 결제 내역 |

## 5.2 공고 URL 데이터 처리 내부 로직

```mermaid
flowchart TD
    A[URL 입력] --> B[URL Validation]
    B --> C[중복 URL 확인]
    C --> D[플랫폼 및 도메인 식별]
    D --> E[허용된 방식으로 페이지 접근]
    E --> F[HTML 및 메타데이터 추출]
    F --> G[공고 텍스트 파싱]
    G --> H[기업명 직무 마감일 JD 추출]
    H --> I[데이터 정규화]
    I --> J[LLM 기업 및 산업 분류]
    J --> K[사용자 확인]
    K --> L[DB 저장]
    E -->|접근 실패| M[수동 입력 전환]
    F -->|추출 실패| M
    M --> K
```

### 내부 처리 정책

- URL 형식 검증
- 허용된 도메인 및 수집 방식 확인
- HTML 메타태그 및 공개 정보 추출
- 공고 텍스트 정리 및 정규화
- 추출 결과에 대한 사용자 확인
- 중복 공고 방지

※ URL 자동 접속은 서버 측에서 수행하며, 임의의 외부 주소를 무제한으로 가져오지 않는다. 허용 도메인 관리, 내부 IP 접근 차단, 요청 시간 제한 등을 적용해 SSRF 위험을 방지한다.

## 5.3 AI 기업 및 산업 분류 로직

```mermaid
flowchart TD
    A[공고 정보] --> B[기업명 및 JD 추출]
    B --> C[기업 형태 분석]
    B --> D[산업 도메인 분석]
    C --> E[분류 결과 통합]
    D --> E
    E --> F{분류 신뢰도 확인}
    F -->|충분| G[자동 라벨 생성]
    F -->|부족| H[미확인 표시]
    G --> I[사용자 검토]
    H --> I
    I --> J[최종 라벨 저장]
```

기업 형태는 기업 정보와 공개된 기업 규모 정보를 참고한다. JD만으로 기업 규모를 확정하지 않는다.

## 5.4 문서 업로드 및 경험 데이터 추출 로직

```mermaid
flowchart TD
    A[파일 업로드] --> B[파일 형식 및 크기 확인]
    B --> C[Storage 저장]
    C --> D[텍스트 추출]
    D --> E[텍스트 정제]
    E --> F[LLM 구조화]
    F --> G[경험 데이터 생성]
    G --> H[중복 경험 확인]
    H --> I[사용자 검토]
    I --> J[Experience DB 저장]
    J --> K[AI 검색 대상에 포함]
```

### 경험 DB 구조 예시

```json
{
  "experience_name": "AI 챗봇 구축 프로젝트",
  "category": "산학 프로젝트",
  "role": "PM",
  "tasks": [
    "요구사항 정의",
    "프로젝트 일정 관리",
    "PoC 기획 및 사용자 테스트"
  ],
  "skills": [
    "AI 서비스 기획",
    "RAG",
    "프로젝트 관리"
  ],
  "achievements": [
    "초기 상담 시간 66.7% 단축"
  ],
  "source": "portfolio_v2.pdf",
  "verified": true
}
```

※ 실제 데이터는 원본 문서에서 확인 가능한 내용만 저장한다. 성과 수치와 근거 문장을 함께 보존한다.

## 5.5 AI 경험 매칭 내부 로직

```mermaid
flowchart TD
    A[JD 입력] --> B[JD 역량 추출]
    B --> C[경험 DB 검색]
    C --> D[관련 경험 후보 선정]
    D --> E[LLM 관련성 분석]
    E --> F[매칭 근거 생성]
    F --> G[경험 추천 결과]
    G --> H[사용자 선택]
    H --> I[자기소개서 작성 보조]
```

초기 MVP에서는 복잡한 RAG 파이프라인을 구축하지 않고, 구조화된 경험 데이터를 DB에서 검색한 후 LLM에 전달하는 방식으로 시작한다. 데이터가 많아지면 벡터 검색을 추가한다.

## 5.6 ERD

```mermaid
erDiagram
    USER ||--o{ JOB_POSTING : owns
    USER ||--o{ DOCUMENT : owns
    USER ||--o{ APPLICATION : owns
    USER ||--o{ EXPERIENCE : owns
    JOB_POSTING ||--o| APPLICATION : linked
    JOB_POSTING ||--o{ JOB_CLASSIFICATION : classified
    DOCUMENT ||--|{ DOCUMENT_VERSION : has
    DOCUMENT_VERSION ||--o{ APPLICATION_DOCUMENT : linked
    APPLICATION ||--o{ APPLICATION_DOCUMENT : contains
    APPLICATION ||--o{ SCHEDULE : has
    JOB_POSTING ||--o{ AI_ANALYSIS : analyzed
    USER ||--o{ SUBSCRIPTION : has
    USER ||--o{ PAYMENT : makes

    USER {
        uuid user_id PK
        string email
        string plan
    }

    JOB_POSTING {
        uuid job_id PK
        uuid user_id FK
        string url
        string company
        string title
        date deadline
        text JD
        string status
    }

    JOB_CLASSIFICATION {
        uuid classification_id PK
        uuid job_id FK
        string company_type
        string industry
    }

    APPLICATION {
        uuid application_id PK
        uuid user_id FK
        uuid job_id FK
        string status
        date applied_at
    }

    DOCUMENT {
        uuid document_id PK
        uuid user_id FK
        string type
        string title
    }

    DOCUMENT_VERSION {
        uuid version_id PK
        uuid document_id FK
        string version
        string file_url
    }

    EXPERIENCE {
        uuid experience_id PK
        uuid user_id FK
        string role
        json skills
        json achievements
    }

    APPLICATION_DOCUMENT {
        uuid application_id FK
        uuid version_id FK
    }

    SCHEDULE {
        uuid schedule_id PK
        uuid application_id FK
        datetime date
        string type
    }

    AI_ANALYSIS {
        uuid analysis_id PK
        uuid job_id FK
        json result
    }

    SUBSCRIPTION {
        uuid subscription_id PK
        uuid user_id FK
        string plan
        string status
    }

    PAYMENT {
        uuid payment_id PK
        uuid user_id FK
        integer amount
        string status
    }
```

---

# 6. AI 및 시스템 설계

## 6.1 AI 기능 구성

| 기능 | Input | 처리 | Output |
|---|---|---|---|
| 기업 분류 | 기업명, 공개 기업정보 | LLM 분류 | 기업 형태 |
| 산업 분류 | 기업명, JD | LLM 분류 | 산업 라벨 |
| JD 분석 | 채용공고 원문 | LLM 분석 | 핵심 역량 |
| 경험 추출 | 이력서, 자소서, 포트폴리오 | 문서 파싱 + LLM | 구조화된 경험 |
| 경험 매칭 | JD + 경험 DB | 검색 + LLM | 관련 경험 추천 |
| 자소서 보조 | JD + 문항 + 경험 | LLM 생성 | 초안 및 작성 방향 |

## 6.2 AI 기술 구현 방향

**MVP 수준 구현**

- LLM API 1개 연동
- Prompt 기반 JD 분석
- JSON 구조화 출력
- 파일 텍스트 추출
- 사용자 경험 DB 검색
- AI 생성 결과 저장

**후속 확장**

- Embedding 생성
- Vector DB 구축
- RAG 기반 경험 검색
- 문서 간 유사 경험 검색
- AI 평가 및 품질 개선

## 6.3 AI 가드레일

- 사용자의 실제 문서에 없는 성과를 생성하지 않는다.
- 불확실한 기업 형태는 미확인으로 처리한다.
- 개인정보 및 문서 외부 전송 사실을 안내한다.
- AI가 추출한 데이터는 사용자가 검토할 수 있도록 한다.
- API Key는 클라이언트에 노출하지 않는다.
- 사용자의 파일과 AI 분석 결과를 삭제할 수 있도록 한다.

## 6.4 시스템 아키텍처

```mermaid
flowchart TD
    A[User] --> B[Next.js Web]
    X[Chrome Extension] --> B

    B --> C[Backend API - Vercel]

    C --> D[(Supabase PostgreSQL)]
    C --> E[Supabase Storage]
    C --> F[LLM API]
    C --> G[Job Parser]
    C --> H[Toss Payments]

    G --> I[URL Validation]
    I --> J[Allowed Source Fetch]
    J --> K[HTML / Text Extraction]

    F --> L[JD Analysis]
    F --> M[Experience Extraction]
    F --> N[Experience Matching]

    H --> O[Payment Verification]
    O --> D

    E --> P[Document Parsing]
    P --> M

    D --> Q[Dashboard]
    Q --> B
```

## 6.5 추천 기술 스택

| 영역 | 기술 | 목적 |
|---|---|---|
| Frontend | Next.js / React | 웹 UI |
| Styling | Tailwind CSS | 디자인 및 반응형 |
| Backend | Next.js API Routes | 서버 로직 |
| Database | Supabase PostgreSQL | 데이터 관리 |
| Authentication | Supabase Auth | 회원가입 및 로그인 |
| Storage | Supabase Storage | 문서 업로드 |
| AI | Claude API | JD 분석 및 경험 매칭 |
| Payment | Toss Payments | 테스트 결제 |
| Extension | Chrome Manifest V3 | 공고 저장 |
| Deployment | Vercel | 웹 및 API 배포 |
| Analytics | PostHog | 사용자 행동 분석 |

---

# 7. Deploy — 출시 및 수익화 전략

## 7.1 MVP 개발 범위

| 기능 | 우선순위 | 개발 여부 |
|---|---|---|
| 회원가입 및 로그인 | P0 | 포함 |
| 공고 URL 등록 | P0 | 포함 |
| 공고 정보 자동 추출 | P0 | 허용된 방식에 한해 |
| 공고 정보 수정 및 삭제 | P0 | 포함 |
| AI 기업 및 산업 분류 | P0 | 포함 |
| 공고 검색 및 필터링 | P0 | 포함 |
| 지원 현황 관리 | P0 | 포함 |
| 문서 업로드 | P0 | 포함 |
| 문서 버전 관리 | P0 | 포함 |
| 공고별 문서 연결 | P0 | 포함 |
| 경험 DB 구축 | P1 | 포함 |
| AI JD 분석 | P1 | 포함 |
| AI 경험 매칭 | P1 | 포함 |
| AI 자기소개서 보조 | P2 | 간단한 초안 생성 |
| Chrome Extension | P1 | 별도 모듈 |
| 결제 API | P2 | 테스트 결제 |

## 7.2 단계별 개발 로드맵

### Phase 1. Core MVP

- 회원가입 및 로그인
- 공고 URL 등록 및 정보 추출
- 공고 검색 및 필터링
- AI 기업 및 산업 분류
- 지원 상태 관리
- 문서 업로드
- 문서 버전 관리
- 공고별 제출 문서 연결

목표: 핵심 취업 관리 기능 완성

### Phase 2. AI 기능

- 문서 텍스트 추출
- 개인 경험 DB 구축
- JD 핵심 역량 분석
- 사용자 경험 매칭
- 자기소개서 작성 보조

목표: 사용자 데이터 기반 AI 기능 구현

### Phase 3. Extension 및 Payment

- Chrome Extension 개발
- URL 원클릭 저장
- 무료 및 유료 플랜 구분
- Toss Payments API 연동
- 결제 및 구독 상태 관리

목표: 사용자 편의성 향상 및 수익화 기능 구현

## 7.3 수익 모델

### Free Plan
- 공고 등록 및 관리
- 지원 현황 관리
- 기본 문서 관리
- 제한된 AI 이용량

### Premium Plan
- AI JD 분석
- AI 경험 매칭
- 자기소개서 작성 보조
- 문서 저장 용량 확대
- AI 이용량 확대

※ 가격은 초기 사용자 인터뷰 및 결제 의향 검증 이후 결정한다.

---

# 8. Monitor — 운영 및 개선

## 8.1 사용자 피드백

- 공고 URL 등록 편의성
- 자동 정보 추출 정확도
- AI 기업 분류 정확도
- 문서 버전 관리 만족도
- 경험 매칭 유용성
- 유료 구독 의향

## 8.2 이벤트 로그

| 이벤트 | 측정 목적 |
|---|---|
| signup_completed | 회원가입 |
| job_url_submitted | 공고 등록 시도 |
| job_extraction_completed | 공고 추출 성공 |
| job_created | 공고 저장 |
| job_classified | AI 분류 |
| document_uploaded | 문서 업로드 |
| experience_extracted | 경험 데이터 추출 |
| experience_verified | 사용자 검토 완료 |
| application_document_linked | 제출 문서 연결 |
| ai_analysis_requested | AI 사용량 |
| payment_started | 결제 시도 |
| payment_completed | 결제 완료 |

## 8.3 개선 계획

- 공고 자동 추출 지원 플랫폼 확대
- 브라우저 확장 프로그램 개선
- 문서 버전 비교 기능
- 개인 경험 DB 검색 정확도 개선
- AI 프롬프트 개선
- 캘린더 연동
- 모바일 사용성 개선

---

# 9. MVP 사용자 테스트

## 9.1 테스트 시나리오

| 순서 | 테스트 과제 | 검증 목적 |
|---|---|---|
| 1 | 회원가입 | 가입 편의성 |
| 2 | 채용공고 URL 3개 등록 | 공고 통합 관리 |
| 3 | AI 라벨 확인 | 분류 정확도 |
| 4 | 공고 검색 및 필터링 | 탐색 편의성 |
| 5 | 이력서 및 포트폴리오 업로드 | 문서 관리 |
| 6 | 경험 DB 검토 | 데이터 추출 정확성 |
| 7 | 공고별 문서 연결 | 지원 문서 관리 |
| 8 | JD 분석 및 경험 매칭 | AI 효용성 |
| 9 | 결제 테스트 | 결제 프로세스 |

## 9.2 핵심 검증 질문

1. 기존 채용공고 관리 방식보다 편리한가?
2. 공고 URL 등록만으로 필요한 정보가 충분히 입력되는가?
3. 기업 및 산업 라벨링이 공고 탐색에 도움이 되는가?
4. 기업별 문서 버전 관리가 편리한가?
5. 기존 경험을 AI가 찾아주는 기능이 유용한가?
6. AI 기능에 비용을 지불할 의향이 있는가?

---

# 10. 향후 확장 아이디어

| 기능 | 설명 |
|---|---|
| 브라우저 확장 프로그램 | 채용 사이트에서 원클릭 공고 저장 |
| 공고 자동 업데이트 | 원본 페이지의 마감일 및 상태 변경 확인 |
| 기업 정보 연동 | 공개 기업정보 기반 기업 분석 |
| AI 면접 준비 | JD와 사용자 경험 기반 예상 질문 생성 |
| AI 면접 기록 | 면접 질문 및 답변 기록 |
| 지원 결과 분석 | 기업 및 직무별 지원 결과 통계 |
| 커리어 히스토리 | 프로젝트 및 경험 장기 관리 |

---

# Appendix. 제품 핵심 원칙

1. 공고는 URL을 기준으로 관리하고 원본 플랫폼을 존중한다.
2. 공고 정보는 자동 추출 후 사용자가 검토할 수 있어야 한다.
3. 기업 형태와 산업 분류는 불확실한 경우 미확인으로 표시한다.
4. 문서는 버전 단위로 관리하고 과거 제출본을 보존한다.
5. 사용자 경험 데이터는 원본 문서의 근거를 함께 저장한다.
6. AI는 사용자의 실제 경험을 기반으로 지원 준비를 보조한다.
7. 개인정보와 문서는 사용자별 접근 권한을 분리한다.
8. 결제 및 구독 권한은 서버에서 검증한다.

---

# Reference

- Chrome Extension 개발: https://developer.chrome.com/docs/extensions/develop/
- Chrome Extension 권한: https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions
- Chrome Extension 배포: https://developer.chrome.com/docs/extensions/how-to/distribute
- Claude Code 공식 문서: https://code.claude.com/docs/en/overview
- Supabase: https://supabase.com/docs
- Vercel: https://vercel.com/docs
- Toss Payments: https://docs.tosspayments.com/
