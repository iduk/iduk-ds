# 적용 방법

사람과 AI 에이전트가 같은 규칙을 읽는다. 값은 토큰이 갖고, 규칙 문서는 토큰 이름 · 역할 · 규칙을 다룬다. 이 문서는 어디를 어떤 순서로 읽고 무엇을 하는지만 적는다. 색 · 크기 · 문구를 규칙 문서에 없이 새로 만들지 않는다. 없으면 멈추고 결정을 요청한다.

## 0. 먼저 읽는다

1. [rules.md](rules.md): 토큰 · 글자 · 크기 · 반경 · 상태 · 포커스 · 경계 · 그림자 · 컴포넌트 선택.
2. 만들려는 컴포넌트의 `components/*.md`. 색은 [brand.md](brand.md), 법 규정은 [compliance.md](compliance.md).

문서 전체 색인은 [llms.txt](llms.txt).

## 1. 필수 설치

- 대상: React 19, Tailwind CSS v4, Node.js 22 이상의 프로젝트
- 실행: 프로젝트마다 한 번

```bash
npx shadcn@latest init iduk/iduk-ds/setup     # components.json 이 없는 프로젝트
npx shadcn@latest add iduk/iduk-ds/setup      # shadcn/ui 를 이미 쓰는 프로젝트
```

- 설치 항목: 테마 패키지(`@iduk-ds/theme`) · `tw-animate-css`, 앱 CSS의 불러오기 줄과 shadcn 색 이름 연결, 가이드 폴더 `iduk-ds/`
- `@iduk-ds` 레지스트리 등록: `init`은 자동, `add`는 「2. 컴포넌트」의 설정을 직접 추가
- shadcn/ui를 이미 쓰던 프로젝트: 앱 CSS의 `--radius` 줄과 `@theme inline` 블록 삭제 필수(남아 있으면 테마의 반경 · 글꼴 대신 적용, 색 값은 설치가 교체)
- 기본 글꼴 파일: 프로젝트에서 연결([foundations.md](foundations.md) 「기본 글꼴 연결」)

### 테마 값

- 바꾸는 값: `primary` · `neutral` · `radius` · `font`, 선택 `palette` · `brandDark`(새 입력 추가 불가)
- 입력색의 명도 · 채도를 대비를 맞추려고 보정하지 않는다. 대비는 그 위의 글자색을 골라 맞춘다(`brandDark`).
- 생성기가 `알림:`을 내면 [brand.md](brand.md) 5절과 비교해 사용자에게 알린다.

### AI 도구

- 추가할 곳: `CLAUDE.md` 같은 프로젝트 지침 파일
- 설치는 이 파일을 만들거나 고치지 않음

```text
화면을 만들 때는 iduk-ds/start.md를 먼저 읽고 따라 주세요.
```

## 2. 컴포넌트

- 순서: 필수 설치 뒤에 전체 또는 골라 받기
- 방식: shadcn CLI로 소스 복사(자체 CLI 없음)
- 만들 화면이 [llms.txt](llms.txt)의 「화면」에 있으면 그 화면을 먼저 설치하고 내용 변경(쓰는 컴포넌트도 함께 설치)

```bash
# 화면 (예: 로그인)
npx shadcn@latest add iduk/iduk-ds/login-screen

# 전체
npx shadcn@latest add iduk/iduk-ds/all

# 골라서 (예: 상단 바, 입력 화면, 하단 버튼)
npx shadcn@latest add \
  iduk/iduk-ds/app-bar \
  iduk/iduk-ds/field \
  iduk/iduk-ds/input \
  iduk/iduk-ds/action-bar \
  iduk/iduk-ds/button
```

- 레지스트리 이름(`@iduk-ds/button`)으로 받기 가능. `components.json`에 아래 설정 필요

```json
{ "registries": { "@iduk-ds": "https://iduk-ds.vercel.app/r/{name}.json" } }
```

| 목적 | 레지스트리 이름 | 문서 |
|---|---|---|
| 상단 바 · 푸터 · 사이드 메뉴 · 옆 패널 · 브레드크럼 | `app-bar` `footer` `side-nav` `side-panel` `breadcrumb` | [components/layout.md](components/layout.md) |
| 버튼 | `button` | [components/button.md](components/button.md) |
| 고르기 · 가격 · 목록 카드 | `radio-group` `stepper` `price` `action-bar` `summary-button` `split-picker` `media-card` | [components/choose.md](components/choose.md) |
| 검색 · 동의 · 범위 | `search-field` `agreement` `slider` `segmented-control` | [components/form.md](components/form.md) |
| 폼 기본 | `label` `separator` `field` `input` `textarea` `input-group` `checkbox` `radio-group` `switch` `select` `popover` `calendar` `date-picker` `combobox` | [components/form.md](components/form.md) |
| 생년월일 · 휴대폰 번호 · 카드 번호 · 인증번호 · 주소 · 간편 로그인 | `format-input` `split-input` `code-field` `address-field` `social-button` | [components/korean-input.md](components/korean-input.md) |
| 모달 | `dialog` `alert-dialog` | [components/dialog.md](components/dialog.md) |
| 하단 시트 | `bottom-sheet` | [components/bottom-sheet.md](components/bottom-sheet.md) |
| 알림 | `toast` | [components/toast.md](components/toast.md) |
| 탭 | `tabs` | [components/tabs.md](components/tabs.md) |
| 로딩 | `spinner` `skeleton` (+ `button`의 `loading`) | [components/loading.md](components/loading.md) |
| 화면 안 안내 · 빈 화면 · 툴팁 | `alert` `empty` `tooltip` | [components/feedback.md](components/feedback.md) |
| 진행 막대 · 단계 표시 · 결과 화면 · 진행 내역 | `progress` `result` `timeline` | [components/progress.md](components/progress.md) |
| 캐러셀 · 별점과 후기 · 알림 배지 · 지표 · 사진과 파일 첨부 | `carousel` `rating` `count-badge` `stat` `attachment` | [components/content.md](components/content.md) |
| 목록 | `dropdown-menu` `pagination` `list-row` `accordion` `avatar` `chip` | [components/list.md](components/list.md) |
| 표시 | `badge` `card` `table` | [components/badge.md](components/badge.md) · [card.md](components/card.md) · [table.md](components/table.md) |
| 공통 | `cn` `scroll-row` (자동 설치) | `lib/ds.ts`, 옆으로 넘기는 탭 · 칩 줄 |

- 노치 · 화면 키보드 처리는 컴포넌트가 한다. 프로젝트에서 할 일은 세 가지다.
  - viewport에 `viewport-fit=cover, interactive-widget=resizes-content`를 넣는다.
  - 직접 만든 아래 고정 바(메시지 입력창 등)에는 `data-ds-bottom-bar`를 붙이고 `bottom-[var(--ds-keyboard,0px)] pb-[calc(--spacing(4)+var(--ds-safe-bottom,0px))]`를 준다.
  - 구글 로그인은 앱 안 브라우저에서 막히므로 외부 브라우저로 여는 안내를 둔다.
- 무엇을 쓸지는 [rules.md](rules.md) 9절 표로 고른다. 목록에 없는 컴포넌트(휴대폰 하단 탭 막대 · 차트 등)는 아직 없다. 임의로 만들지 말고 알린다.
- 복사해 간 컴포넌트는 프로젝트의 파일이다. 모양을 고쳐도 되지만 토큰 이름과 접근성 속성(`aria-*`, 포커스 표시)은 지킨다. 첫 줄 주석 `// @iduk-ds <이름> v<버전>`을 지우지 않는다(어떤 판을 가져왔는지 알려 준다).
- 입력 항목을 만들면 빈 칸에 보이는 힌트(`placeholder`)를 함께 넣는다. 종류별 문구는 [components/form.md](components/form.md) 「입력 힌트」에 있고, 빠진 곳을 알려 주는 ESLint 규칙도 거기 있다.
- 문구는 props · children에 넣는다.

## 3. 만든 뒤 확인한다

1. [review-checklist.md](review-checklist.md)를 위에서부터 확인한다. 어긋난 항목은 고치고, 고칠 수 없으면 이유와 함께 알린다.
2. 법 규정과 닿는 화면(동의 · 해지 · 결제 · 알림)은 [compliance.md](compliance.md) 2절 표를 본다.

## 4. 멈추고 묻는 경우

- 규칙 문서에 없는 색 · 크기 · 상태 · 문구가 필요할 때.
- 색 원칙([brand.md](brand.md) 1절)과 부딪히는 요청일 때.
- 해지 · 거절 · 취소 선택지의 위계를 낮추게 되는 설계일 때(다크 패턴).
- `[확인 필요]`로 표시된 규칙에 기대야 할 때.
