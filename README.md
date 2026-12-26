# iduk/ds

**브랜드 컬러 하나로, 국내 서비스 화면을 AI와 함께.**

컬러를 넣으면 테마가 완성됩니다. 인증번호, 주소 검색, 간편 로그인처럼 국내 서비스에 필요한 컴포넌트를 골라 쓰고, AI 코딩 도구에는 가이드 주소 하나만 알려 주세요.

iduk/ds 디자인 시스템. 테마는 npm 패키지로, 컴포넌트는 shadcn CLI로 복사해 간다.

**[문서 사이트](https://iduk-ds.vercel.app)** · [컴포넌트](https://iduk-ds.vercel.app/components/) · [화면 예시](https://iduk-ds.vercel.app/examples/)

![홈, 멤버 관리, AI 도우미, 설정 화면 예시](images/screens.png)

![넓은 화면의 멤버 관리 예시](images/wide.png)

AI 코딩 도구로 화면을 만들 때는 `https://iduk-ds.vercel.app/llms.txt`를 먼저 읽고 따르라고 지시한다.

## 구성

| 경로 | 내용 | 받는 방법 |
|---|---|---|
| `packages/theme` | 입력 4개와 선택 입력 2개로 `theme.css`를 만드는 생성기 (`@iduk-ds/theme`) | npm |
| `registry` | 컴포넌트 원본 | shadcn CLI |
| `guide` | 적용 방법, 사용 규칙, 컴포넌트 규격, `llms.txt` | 저장소 |
| `examples` | 컴포넌트를 조합한 화면 예시 | 저장소 |

## 입력 4개와 선택 입력 2개

| 입력 | 예시 | 설명 |
|---|---|---|
| `primary` | `'#0068B7'` | 브랜드 주요색. 50~950 단계를 만든다 |
| `neutral` | `'auto'` | 회색. 기본은 primary 색조를 따른다 |
| `radius` | `'sm'` | 모서리 단계. 기본 4px |
| `font` | `'Pretendard Variable', …` | 서체. 기본은 Pretendard |

선택 입력은 `palette`(칩 · 태그 · 타일용 보조색)와 `brandDark`(본문 글자와 밝은 면 위 글자, 진한 강조 면)다. 나머지(Semantic 토큰, 버튼 위계, shadcn 이름 매핑)는 생성기가 고정 규칙으로 만든다.

## 쓰는 법

```bash
# 테마: 브랜드 값으로 theme.css 를 만든다
pnpm add @iduk-ds/theme
npx ds-theme --primary '#0068B7' --out src/theme.css
```

```css
@import "tailwindcss";
@import "./theme.css";
```

컴포넌트는 `components.json`에 레지스트리를 등록한 뒤 shadcn CLI로 복사한다.

```json
{ "registries": { "@iduk-ds": "https://iduk-ds.vercel.app/r/{name}.json" } }
```

```bash
npx shadcn@latest add @iduk-ds/button
```

자세한 순서는 [guide/start.md](guide/start.md)에 있다.

## 기술 기준

- Tailwind CSS v4 (`@theme inline`), shadcn/ui 최신 버전 (현재 shadcn CLI 4.24.1)
- 색은 OKLCH로 계산, 밝은 · 어두운 모드는 `light-dark()`

## 라이선스

[MIT](LICENSE) © 2026 iduk. 테마, 컴포넌트, 가이드를 상업적으로도 쓰고 고칠 수 있다. 복사한 코드의 저작권 고지는 지우지 않는다.

아래는 iduk/ds의 것이 아니며 각자의 조건을 따른다.

| 무엇 | 조건 | 쓰인 곳 |
|---|---|---|
| shadcn/ui | MIT, Copyright (c) 2023 shadcn | 컴포넌트의 바탕 코드. 고지는 `registry/lib/ds.ts` |
| Lucide · Feather 아이콘 | ISC · MIT | 아이콘 도형. 고지는 `registry/lib/ds-icons.tsx` |
| Pretendard | SIL Open Font License 1.1 | 글꼴 이름만 지정한다. 문서 사이트는 CDN에서 불러온다 |
| 카카오 · 애플 · 구글의 로그인 버튼 | 각 회사의 브랜드 규정. 상표는 MIT로 쓸 수 없다 | 규정에 적힌 색과 치수를 따른다. 로고 파일은 각 회사에서 받아 쓴다 |
| React · Radix UI 등 npm 의존성 | 각 패키지의 라이선스 | 문서 사이트의 묶음 파일 |
