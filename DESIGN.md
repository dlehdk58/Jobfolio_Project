# Jobfolio Design Guide (MVP)

채용 플랫폼형 데스크탑 웹 스타일을 기준으로 한 Jobfolio 프론트 디자인 토큰과 규칙이다.
구현은 `web/src/app/globals.css`의 `@theme` 토큰과 `web/src/components/ui.tsx`에 있다.

## 원칙

1. **정보가 장식보다 먼저.** 직무명, 기업명, 마감일이 위계를 만든다. 색은 행동(버튼, 선택)에만 쓴다.
2. **조용하고 밀도 있는 화면.** 흰 캔버스, 얇은 경계선, 평평한 카드. 그림자는 메뉴/모달에만.
3. **데스크탑 웹 기준.** 1200px 컨텐츠 폭, 60px 고정 헤더, 4열 카드 그리드, 2단(본문+사이드바) 상세 레이아웃. 앱 크기의 단일 컬럼 레이아웃을 쓰지 않는다.
4. **포커스는 항상 보인다.** 키보드 포커스는 `#0066ff` 2px 아웃라인.

## Colors

| 토큰 | 값 | 용도 |
|---|---|---|
| primary | `#0066ff` | 주요 행동, 선택 상태, 링크 |
| canvas | `#ffffff` | 페이지, 카드, 모달 |
| heading | `#171719` | 제목, 직무명, 컨트롤 라벨 |
| body | `#333333` | 본문 |
| secondary | `#858688` | 메타데이터 (기업명·산업·날짜) |
| subtle-surface | `#f8f8f8` | 보조 배경, 썸네일 바탕, 입력 영역 |
| hairline | `#e8e9ea` | 구분선 |
| line | `rgba(112,115,124,0.16)` | 컨트롤 경계 (inset box-shadow 1px) |

상태 색(마감 임박 등)은 꼭 필요한 곳에만 아주 절제해서 쓴다: 마감 D-3 이내는 `#ff4242` 텍스트만.

## Typography — Pretendard Variable

| 역할 | 크기 / 굵기 / 행간 / 자간 |
|---|---|
| Page title | 28px / 700 / 1.36 / -0.6px |
| Section heading | 22px / 600 / 1.36 / -0.4268px |
| Card title (직무명) | 16px / 600 / 1.5 / 0.0912px |
| Nav / supporting title | 15px / 600 / 22px / 0.144px |
| Body | 14px / 400 / 1.43 |
| Caption (메타데이터) | 12px / 500 / 1.33 / 0.3024px |

## Radius & Spacing

- control 8px · tag-chip 10px · card/media/CTA 12px · menu/modal 16px · full 9999px
- spacing scale: 4 · 8 · 14 · 20 · 40

## Components

- **Header**: 흰 배경, 60px, 하단 hairline. 로고 + nav-link(15px/600, `#171719`, 선택 시 하단 2px primary 바) + 우측 header-action(투명, primary 텍스트, 32px, 8px radius, inset 경계).
- **Button**
  - primary (explore-cta): `#0066ff` 배경, 흰 글자 16px/600, 48px(lg) / 40px(md), 12px radius
  - outline: 투명 배경, inset 경계, `#171719` 라벨
  - hover/pressed는 `#171719` 오버레이 레이어 (outline 0.0375 / 0.09, filled 0.075 / 0.18)
- **Filter button**: 36px, 8px radius, 15px/500, inset 경계. 선택 시 primary 텍스트 + primary 경계.
- **Tag chip**: 36px, 10px radius. 카드 내부 라벨은 24px 소형 칩(`#f8f8f8` 배경, 12px/500 secondary).
- **Job card**: 평평한 카드. 12px radius 썸네일(기업 이니셜 + 은은한 틴트 배경) → 직무명 16px/600 → 기업명·산업 캡션 → D-day. hover 시 썸네일만 `scale(1.025)`, 북마크 버튼 노출.
- **Menu / Modal**: 16px radius, `0 2px 4px -2px rgba(23,23,23,.06), 0 4px 6px -1px rgba(23,23,23,.06)` 그림자.

## Do / Don't

- Do: primary 색은 행동과 선택에만. 카드 본문은 평평하게.
- Don't: 모든 블록을 그림자 있는 카드로 만들지 않는다. 임의의 상태 색 팔레트를 만들지 않는다. 특정 플랫폼의 로고·브랜드명을 쓰지 않는다.
