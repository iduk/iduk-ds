# iduk-ds

**브랜드 컬러 하나로, 국내 서비스 화면을 AI와 함께.**

컬러를 넣으면 테마가 완성됩니다. 인증번호, 주소 검색, 간편 로그인처럼 국내 서비스에 필요한 컴포넌트를 골라 쓰고, AI 코딩 도구에는 가이드 주소 하나만 알려 주세요.

iduk-ds는 디자인 시스템입니다. 테마는 npm 패키지로 설치하고, 컴포넌트는 shadcn CLI로 소스 코드를 프로젝트에 추가해 사용합니다.

**[문서 사이트](https://iduk-ds.vercel.app)** · [컴포넌트](https://iduk-ds.vercel.app/components/) · [화면 예시](https://iduk-ds.vercel.app/examples/)

![홈, 멤버 관리, AI 도우미, 설정 화면 예시](images/screens.png)

![넓은 화면의 멤버 관리 예시](images/wide.png)

설치하지 않고 AI 코딩 도구에 규칙만 알려 줄 때는 `https://iduk-ds.vercel.app/llms.txt`를 읽고 따르도록 요청하세요.

## 구성

| 경로 | 내용 | 제공 방식 |
|---|---|---|
| `packages/theme` | 설정값 4개와 선택값 2개로 `theme.css`를 만드는 테마 생성기 (`@iduk-ds/theme`) | npm |
| `registry` | 컴포넌트 소스 코드 | shadcn CLI(GitHub 주소 또는 `@iduk-ds` 레지스트리) |
| `guide` | 적용 방법, 사용 규칙, 컴포넌트 규격, `llms.txt` | GitHub 저장소 |
| `registry/screens` | 로그인 · 결제 등 상황별 화면 9개 | shadcn CLI(GitHub 주소 또는 `@iduk-ds` 레지스트리) |

## 테마 설정

| 설정값 | 예시 | 설명 |
|---|---|---|
| `primary` | `'#0068B7'` | 브랜드 컬러. 50~950 단계 컬러를 자동으로 생성 |
| `neutral` | `'auto'` | 회색 계열 컬러. 기본값은 `primary`의 색조를 따름 |
| `radius` | `'sm'` | 모서리 반경. 기본값은 4px |
| `font` | `'Pretendard Variable', …` | 글꼴. 기본값은 Pretendard |

선택값으로 `palette`(칩, 태그, 타일에 사용하는 보조 컬러)와 `brandDark`(본문 텍스트, 밝은 배경 위의 텍스트, 어두운 강조 영역에 사용하는 컬러)를 추가할 수 있습니다. 시맨틱 토큰, 버튼 위계, shadcn 이름 매핑 등 나머지는 생성기가 정해진 규칙에 따라 자동으로 만듭니다.

## 사용법

React 19, Tailwind CSS v4, Node.js 22 이상의 프로젝트에서 GitHub 저장소 `iduk/iduk-ds`로 바로 설치합니다.

### 1. 필수 설치

```bash
npx shadcn@latest init iduk/iduk-ds/setup   # components.json이 없는 프로젝트
npx shadcn@latest add iduk/iduk-ds/setup    # shadcn/ui를 이미 쓰는 프로젝트
```

테마 패키지, shadcn 색 연결, AI 도구가 읽는 가이드 폴더(`iduk-ds/`)를 설치합니다. shadcn/ui를 이미 쓰던 프로젝트는 앱 CSS의 `--radius` 줄과 `@theme inline` 블록을 지워 주세요.

### 2. 화면과 컴포넌트

로그인, 홈, 둘러보기, 상세, 신청, 결제, 목록 관리, AI 챗봇, 설정 화면을 골라 설치하고 내용만 바꿔 사용합니다. 화면에 쓰인 컴포넌트도 함께 설치됩니다.

```bash
# 화면 (예: 로그인)
npx shadcn@latest add iduk/iduk-ds/login-screen

# 컴포넌트 전체
npx shadcn@latest add iduk/iduk-ds/all

# 컴포넌트를 골라서 (예: 상단 바, 입력 화면, 하단 버튼)
npx shadcn@latest add \
  iduk/iduk-ds/app-bar \
  iduk/iduk-ds/field \
  iduk/iduk-ds/input \
  iduk/iduk-ds/action-bar \
  iduk/iduk-ds/button
```

`npx shadcn@latest add @iduk-ds/button`처럼 레지스트리 이름으로도 받을 수 있습니다. `init`으로 설치했다면 이미 등록되어 있고, `add`로 설치했다면 `npx shadcn@latest registry add '@iduk-ds=https://iduk-ds.vercel.app/r/{name}.json'`을 한 번 실행합니다.

### 3. AI와 함께 사용하기

`CLAUDE.md` 같은 프로젝트 지침 파일에 아래 내용을 추가합니다.

```text
화면을 만들 때는 iduk-ds/start.md를 먼저 읽고 따라 주세요.
```

자세한 적용 순서는 [guide/start.md](guide/start.md)에서 확인할 수 있습니다.

## 기술 스택

- Tailwind CSS v4 (`@theme inline`), shadcn/ui 최신 버전 (현재 shadcn CLI 4.24.1)
- 컬러 계산은 OKLCH, 라이트 모드와 다크 모드는 `light-dark()` 사용

## 라이선스

[MIT](LICENSE) © 2026 iduk. 테마, 컴포넌트, 가이드는 상업적 용도로도 사용하고 수정할 수 있습니다. 복사한 코드에 포함된 저작권 고지는 유지해야 합니다.

아래 항목은 iduk-ds의 저작물이 아니며, 각각의 이용 조건을 따릅니다.

| 항목 | 이용 조건 | 사용 위치 |
|---|---|---|
| shadcn/ui | MIT, Copyright (c) 2023 shadcn | 컴포넌트의 기반 코드. 저작권 고지는 `registry/lib/ds.ts`에 포함 |
| Lucide, Feather 아이콘 | ISC, MIT | 아이콘 모양. 저작권 고지는 `registry/lib/ds-icons.tsx`에 포함 |
| Pretendard | SIL Open Font License 1.1 | 글꼴 이름만 지정. 문서 사이트는 CDN에서 불러옴 |
| 카카오, 애플, 구글 로그인 버튼 | 각 회사의 브랜드 가이드라인. 상표에는 MIT 라이선스가 적용되지 않음 | 가이드라인에 명시된 컬러와 크기를 적용. 로고 파일은 각 회사에서 내려받아 사용 |
| React, Radix UI 등 npm 의존성 | 각 패키지의 라이선스 | 문서 사이트의 번들 파일 |
