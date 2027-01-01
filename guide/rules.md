# 공통 규칙

컴포넌트 전체에 걸치는 규칙이다. 값은 토큰이 갖고 이 문서는 어떤 토큰을 어디에 쓰는지만 적는다. 글꼴 · 단위 · 반경 기준과 토큰 값은 [foundations.md](foundations.md), 브랜드 색은 [brand.md](brand.md), 법 규정은 [compliance.md](compliance.md)가 정본이다.

## 1. 토큰

- 컴포넌트는 시맨틱 토큰만 쓴다. 단계(`ds-primary-500` 등)와 HEX · rgb 값을 직접 쓰지 않는다.
- 컴포넌트 토큰은 Tailwind 유틸리티 이름으로만 읽는다(`bg-surface`, `text-fg-secondary`, `h-control-md`). 새 값이 필요하면 컴포넌트에 임의 값(`bg-[#fff]`, `w-[13px]`)을 넣지 말고 결정을 요청한다.
- `cn`(`@iduk-ds/cn`)을 쓴다. 기본 tailwind-merge는 `text-body-sm`을 색으로 읽어 `text-fg`를 지운다.

## 2. 글자

- 굵기는 역할로 쓴다: 제목 `font-title`(`text-title-*`가 함께 건다), 라벨 `font-label`(버튼 · 탭 · 배지 · 표 머리 · 필드 라벨), 본문 `font-body`(본문 · 입력값 · 설명). 숫자 굵기(`font-semibold`, `font-bold`)와 700은 쓰지 않는다. 값은 [foundations.md](foundations.md) 7절.
- 크기는 `text-body-sm`(14px)이 컨트롤 기본이다. `text-caption`(12px)은 배지 · xs 버튼 · Combobox 칩이 쓴다. 입력칸 글자는 모바일 16px(`text-body`), md 이상 14px이다([components/form.md](components/form.md)).
- 화면마다 가장 중요한 것 하나를 가장 크게 배치
- 본문 설명은 `fg-tertiary`, 보조 정보는 `fg-secondary`다. 더 옅은 `fg-disabled`는 비활성에만 쓴다.

## 3. 크기 · 간격

토큰 값은 [foundations.md](foundations.md) 8절. 쓰는 규칙만 적는다.

- 같은 줄에 놓이는 컨트롤(Input · Select · Button)은 높이를 맞춘다. 높이 단계를 섞지 않는다.
- 모바일 하단 고정 행동 버튼은 `xl`(52px), 모바일 단독 입력칸은 `h-control-xl`을 권장한다([components/form.md](components/form.md)).
- 카드 안쪽은 `p-card`, 요소 간격은 `gap-stack`, 섹션 간격은 `gap-section`, 페이지 여백은 `px-page`(데스크톱 `px-page-lg`)다.
- 모달은 안쪽 24px, 요소 간격 16px로 카드보다 넓다.

## 4. 반경

| 대상 | 유틸리티 |
|---|---|
| 버튼 · 입력칸 · Select · Combobox · 날짜 선택 트리거 | `rounded-control` |
| 체크박스 | `rounded-[0.25rem]`(4px 고정. 입력 `radius`를 따르지 않는다) |
| 라디오 · 스위치 | `rounded-full` |
| 배지 · 팝오버 · 탭(세그먼트 안) | `rounded-md` |
| Select · Combobox 목록 항목 · Combobox 칩 | `rounded-sm` |
| 카드(`box`) · 모달 | `rounded-xl` |
| 토스트 · 세그먼트 묶음 | `rounded-lg` |

- 새 컴포넌트는 가장 가까운 대상의 값을 따른다. 알약(`rounded-full`)은 라디오 · 스위치처럼 원래 둥근 것만 쓴다. 버튼 · 입력칸의 알약은 입력 `radius: full`이 정한다.

## 5. 상태

| 상태 | 면 | 글자 | 테두리 |
|---|---|---|---|
| Default | 컴포넌트가 정한다 | `fg` | `border`(구분) · `border-control`(컨트롤 경계) |
| Hover | `surface-hover`(버튼 제외) | 그대로 | 그대로 |
| Pressed | `surface-pressed` | 그대로 | 그대로 |
| Focus | 그대로 | 그대로 | 6절 |
| Selected | 체크박스 · 라디오 · 켜진 스위치는 `brand-primary` + `brand-on-primary`, 칩 · 날짜는 `brand-primary` + `brand-on-primary`, 선택 타일은 메인색(`brand-selected`), 목록 행은 `surface-muted`, 탭은 `fg` + `brand-selected` 인디케이터([brand.md](brand.md) 4절) | `fg` | 그대로 |
| Read-only | `surface-subtle` | `fg` | 그대로 |
| Disabled | `surface-muted` | `fg-disabled` | `border`(또는 없음) |
| Invalid | 그대로 | 오류 문구는 `danger-fg` | `border-danger-fg`(선택 칸은 `border-danger-border`), 아이콘 + 글자를 함께 둔다 |

- **색만으로 상태를 알리지 않는다.** Selected는 체크 · 점 · 손잡이 위치 · 인디케이터, Invalid는 아이콘 + 문구가 함께 알린다.
- Disabled 요소는 Tab으로 가지 않는다. 사용자가 이유를 알아야 하면 Disabled 대신 오류 문구로 알린다.
- 기본은 꺼짐 · 선택 안 함이다. 유료 · 동의 항목을 미리 선택해 두지 않는다([compliance.md](compliance.md)).

## 6. 포커스

포커스 표시를 지우지 않는다(`outline-none`을 대체 없이 쓰지 않는다). 포커스 링은 페이지 공통 규칙 하나가 그리고 끈다. 방식은 두 가지다.

| 방식 | 쓰는 곳 | 모양 |
|---|---|---|
| 포커스 링 | 버튼 · 체크박스 · 라디오 · 스위치 · 탭 · 배지 링크 · 트리거 | 공통 규칙이 2px, 간격 2px, `ring` 색(브랜드와 무관)으로 그린다. 컴포넌트에는 아무것도 적지 않는다 |
| 필드 | Input · 검색창 · Textarea · Select · Combobox · 날짜 선택 | 테두리 `fg` + 1px `ring-fg`(합쳐 2px). 오류는 `danger-fg` 2px |

- 모달 · 팝오버는 열리면 안으로 포커스가 들어가고 닫히면 트리거로 돌아간다(Radix). 이 동작을 막지 않는다. 키보드로 열면 첫 요소로, 눌러서 열면 창 자체로 간다(`lib/ds`). 고르지 않은 칸에 테두리가 생기거나 휴대폰 자판이 올라오는 것을 막기 위해서다. 열자마자 입력할 칸에만 `autoFocus`를 준다.
- `focus-visible`만 쓴다. 포인터로 누를 때 링이 남지 않게 한다. 누를 때는 선택 표시(인디케이터 · 글자색 · 면)만 바뀐다.
- 컴포넌트에 `outline-*` 클래스를 따로 적지 않는다. 둘레가 잘리거나 이웃과 붙은 자리(목록 행 · Accordion · Stepper 버튼)에서만 `focus-visible:-outline-offset-2`로 안쪽에 그린다. 포커스 링이 필요한 요소에 `outline-none`을 쓰면 키보드 표시까지 사라진다.
- 누를 때 끄는 일은 `lib/ds`가 맡는다. 마지막 조작이 누름이면 포커스 받은 요소에 `data-press-focus`를 붙이고 공통 규칙이 링을 끈다. 직접 만든 탭 · 메뉴에도 적용된다.
- 휴대폰 브라우저가 누를 때 덮는 회색은 끈다. 눌림은 컴포넌트의 면 색 변화로 보인다.
- 글자를 넣는 칸과 오류가 난 칸(`aria-invalid`)은 누른 뒤에도 표시한다.

## 7. 경계 · 그림자

**상단선.** 묶음은 상자로 감싸지 않고 시작하는 자리에 진한 선 하나를 긋는다. 색은 `fg`, 굵기는 2px이다.

| 대상 | 선을 긋는 자리 |
|---|---|
| Card(`line`) | 위쪽 끝 |
| Table | 머리 위 2px. 머리 아래와 합계 위는 `fg` 1px |
| 폼 구역(`FieldLegend`) | 제목 아래(칸이 시작하는 자리) |

- 상단선은 겹치지 않는다. 카드 안의 표는 위 선이 1px이다. 한 화면에 상단선이 다섯을 넘으면 묶음을 줄이거나 제목만 둔다.
- 행 · 항목 사이는 `border` 1px이다. 진한 선을 쓰지 않는다.
- **면 · 테두리 · 그림자 중 하나로 구분하는 것이 기본.** 선택 상태처럼 눈에 띄어야 하면 면과 테두리를 함께 사용 **가능**. 색 면이 있는 Alert는 테두리를 빼고, 모달은 그림자만 쓰며 제목 아래에도 선을 긋지 않는다. 작은 목록(Popover · Select · Menu)만 테두리와 그림자를 같이 쓴다. 어두운 화면에서는 그림자가 보이지 않기 때문이다.
- 상자(테두리 + 둥근 모서리)는 **누르거나 입력하는 것**에 쓴다: Button · Input · Select · 선택 타일 · Card(`box`). 읽기만 하는 묶음에는 테두리를 두르지 않는다. 상자를 보면 누를 수 있다고 읽힌다. 요약이나 꼭 봐야 할 값(결제 금액, 만료일)은 옅은 면(`Card variant="muted"`)으로 묶는다.
- 입력칸은 상자를 유지한다. 회색 면만 두면 비활성 · 읽기 전용 칸과 구분되지 않는다.

**그림자**

| 층 | 유틸리티 | 쓰는 곳 |
|---|---|---|
| 없음 | (그림자 없음) | Card · Table · Input. 경계는 상단선 · 테두리가 맡는다 |
| 낮음 | `shadow-sm` | 세그먼트 탭의 선택 면 |
| 중간 | `shadow-md` | Popover · Select 목록 · Toast |
| 높음 | `shadow-lg` | 모달 |

- 겹쳐 뜨는 것(모달 · Popover · Select 목록)은 `z-50` 한 층이다. 서로 겹쳐 열면 나중에 열린 것이 위에 온다. 새 `z-*` 값이 필요하면 결정을 요청한다.
- 모달 뒤 배경막은 `overlay`다.
- 모달 · 시트 · 목록을 화면이 아닌 틀 안에 띄울 때는(`container`) 그 틀에 `transform: translate(0)`을 준다. `contain: layout`이나 `contain: paint`는 쓰지 않는다. 페이지를 스크롤한 뒤 열면 아이폰에서 뒤 목록이 모달 위로 그려진다. `body`에 띄우는 기본 방식은 해당하지 않는다.

## 8. 문구 · 아이콘 · 이미지 · 움직임

- 컴포넌트는 문구를 갖지 않는다(`children` · prop으로 받는다). 아이콘만 있는 요소는 접근 가능한 이름(`aria-label`, `closeLabel` 등)을 받고, 없으면 만들지 않는다.
- **모든 입력 항목은 빈 칸에 힌트(`placeholder`)를 보인다.** 형식이 있으면 그 형식(「숫자만 입력해 주세요」, 「예: 19900101」), 고르는 칸은 「~ 선택」, 검색은 무엇으로 찾는지, 그 밖은 「이름을 입력해 주세요」처럼 쓴다. 예시 앞에는 「예: 」를 붙여 적힌 값과 구분한다. 라벨은 그대로 두고, 비밀번호 규칙처럼 적는 동안에도 봐야 하는 조건은 칸 아래에 적는다([components/form.md](components/form.md) 「입력 힌트」).

**아이콘**

도형은 lucide 하나다. 컴포넌트가 쓰는 아이콘 24개는 레지스트리의 `icons` 항목(`lib/ds-icons.tsx`)으로 들어오고, 화면에서도 이 파일을 먼저 쓴다. 이 목록에 없는 아이콘은 `lucide-react`에서 그대로 골라 넣는다. 같은 격자라 함께 놓아도 어긋나지 않는다.

- **어디서 가져오나**: 목록에 있는 이름(`CheckIcon` · `XIcon` · 화살표 · `InfoIcon` · `CircleAlertIcon` · `CircleCheckIcon` · `TriangleAlertIcon` · `OctagonXIcon` · `SearchIcon` · `PlusIcon` · `MinusIcon` · `CalendarIcon` · `MoreHorizontalIcon` · `StarIcon` · `FileIcon` · `ImageIcon` · `TrashIcon` · `RotateCwIcon`)은 `@/lib/ds-icons`에서 가져온다. 안내 · 오류 · 성공 아이콘을 `lucide-react`에서 가져오면 한 화면에 원 모양 틀과 사각 틀이 섞인다.
- **크기**: 글자 크기를 따른다(em). `size-[1em]` · `size-[1.15em]`로 두고 임의 px를 쓰지 않는다.
- **선 굵기 · 끝 모양**: 테마의 세 값(`--ds-icon-stroke` · `--ds-icon-cap` · `--ds-icon-join`)이 한 곳에서 정하고, 컴포넌트 안 아이콘과 직접 넣은 lucide 아이콘에 똑같이 걸린다. 아이콘마다 `strokeWidth` · `stroke-*`를 주지 않는다. 선 굵기는 라벨 글자의 세로획 굵기(Pretendard 라벨 500이면 0.104em)이고 아이콘 크기와 무관하다. 끝 모양은 `radius` 입력을 따른다(`none`은 각진 끝, 나머지는 둥근 끝). 바꾸려면 theme.css의 세 값을 고친다.
- **틀 · 모서리**: 상태 아이콘의 틀(lucide에서는 원)은 `ds-icons`가 사각 틀로 들이고, 모서리 반경을 `--ds-icon-frame`이 정한다. `radius`가 `none`이면 직각, `sm` · `md` · `lg`면 둥근 사각, `full`이면 원이다. 달력 · 복사 · 이미지처럼 lucide 기본 모서리(`rx="2"`)를 가진 아이콘은 목록에 없어도 `--ds-icon-corner`가 같은 방식으로 정한다. 값은 아이콘 안 24칸 좌표라 `px`로 적는다(단위 규칙 대상이 아니다).
- **굵은 표시**: 작은 상자 안 체크처럼 더 굵어야 하는 곳은 `data-icon-weight="bold"`를 준다(굵기의 1.25배).
- **색**: 글자 옆 아이콘은 글자색을 따른다(`currentColor`, 색 클래스 없음). 혼자 놓인 아이콘만 `text-icon`(닫기 · 지우기처럼 누르는 것) 또는 `text-icon-subtle`(돋보기 · 펼침 화살표처럼 입력칸 · 목록 안 장식)을 쓴다. 상태 아이콘은 상태색(`text-success-fg` 등)을 쓴다.
- **모양**: 선 아이콘(outline)이 기본이다. 채운 아이콘은 쓰지 않는다. 선택 상태는 면 색으로 알린다. 별점의 별, 누른 찜 하트, 지표의 증감 세모만 채운다.
- 점 · 동그라미는 아이콘이 아니라 `rounded-full bg-current` 요소로 만든다.

**아이콘과 글자 맞춤**

- 줄 안에서 `inline-flex items-center`로 가운데를 맞춘다. 여러 줄 글 앞의 아이콘은 첫 줄에 맞춘다(아이콘 자리 높이 `1lh`).
- 간격은 글자 크기를 따른다. 배지는 2px(`gap-0.5`), 칩은 4px, 버튼은 6px, 메뉴 · 선택 목록은 8px이다. 아이콘 그림 안쪽 여백 때문에 눈에는 1 ~ 2px 넓게 보인다.
- 글자 줄 높이와 상자 높이의 차가 홀수 px이면 글자가 반 px 밀린다. 짝수가 되게 줄 높이를 고른다(`xl` 버튼은 23px).
- 줄 높이 비율을 내림하지 않는다. 12px × 1.333은 15.996px이라 브라우저가 글자를 1px 올려 그린다. 생성기는 올림한 비율을 낸다.
- 만든 뒤 「할인 중」 · 「Beta」 · 「24」를 4배로 확대해 위아래 여백 차이가 1px 안인지 본다.

**더미 이미지**

주제가 있는 서비스 화면에 임시 사진을 넣을 때의 기준입니다.

- 출처: 상업적으로 쓸 수 있는 무료 사진에서 화면 주제에 맞게 선택
- 피사체: 손 · 도구 · 완성품 · 음식처럼 어느 나라인지 드러나지 않는 것
- 얼굴이 나온 사진: 사용 **금지**
- 색감: 되도록 같은 작가의 사진으로 모으고, 밝기와 색감을 한 톤으로 통일
- 자르기: 화면 비율에 맞춰 직접 잘라 중심이 어긋나지 않게 조정

**움직임**

- 짧고 작게 쓴다. 0.3초를 넘기거나 자동으로 반복되는 장식 움직임은 쓰지 않는다. 화면을 가로지르는 이동은 아래에서 올라오는 하단 시트와 옆에서 들어오는 옆 패널만 쓴다. 누를 때 크기를 바꾸지 않는다.

| 움직임 | 시간 | 쓰는 곳 |
|---|---|---|
| 색 전환(`transition-colors`), 손잡이 이동 | 0.15초(기본값이라 시간을 적지 않는다) | 버튼 · 칩 · 탭 · 입력칸, 스위치, 진행 막대 길이 |
| 흐려짐 + 95% 크기(`animate-in` · `animate-out`) | 0.15초(기본값) | 모달 · 확인 모달 · Popover · Select · 메뉴 · Combobox · 달력 · Tooltip |
| 높이 펼침, 알림 등장 | 0.2초 | Accordion · Toast |
| 아래에서 올라오기, 옆에서 들어오기 | 0.25초, 배경막도 같은 시간 | 하단 시트, 옆 패널 |

- 열림 · 닫힘은 `cn`이 함께 넣는 `ds-enter` · `ds-exit`로 움직인다. `tw-animate-css`의 `enter` · `exit`를 직접 부르지 않는다. 1.5.0의 것은 아이폰에서 이동과 크기 변화가 빠진다.
- **모든 움직임 클래스에 `motion-safe:`를 붙인다**(`motion-safe:transition-colors`, `motion-safe:data-[state=open]:animate-in`). 「동작 줄이기」(`prefers-reduced-motion`)를 켠 사용자에게는 전환 없이 바로 바뀐다. 토스트(Sonner)는 라이브러리가 스스로 따른다.
- 움직임으로만 상태를 알리지 않는다. 로딩 표시처럼 뜻이 있는 반복 움직임은 멈춘 화면에서도 글자나 모양으로 뜻이 전달돼야 한다.
- 새 움직임도 위 규칙 안이면 결정을 요청하지 않고 쓴다. 규칙을 벗어나야 할 때만 결정을 요청한다.

## 9. 컴포넌트 선택

**겹쳐 띄우기 · 알리기**

| 하려는 일 | 쓰는 것 | 쓰지 않는 것 |
|---|---|---|
| 화면 위에 입력 · 상세를 잠깐 띄운다 | `dialog` | 화면 이동이 필요한 긴 작업 |
| 반드시 하나를 골라야 하는 결정(동의 · 해지 · 삭제) | `alert-dialog` | `dialog`(바깥을 눌러 피할 수 있다) |
| 좁은 화면에서 고를 것을 아래에서 띄운다 | `bottom-sheet` | 넓은 화면의 정렬 하나(→ `select`), 결정(→ `alert-dialog`) |
| 트리거 옆에 작은 내용을 띄운다 | `popover` | 중요한 결정 · 긴 폼 |
| 이름 · 잘린 글자의 보충 설명(마우스 · 키보드 · 터치는 「ⓘ」 탭 또는 길게 누르기) | `tooltip` | 꼭 읽어야 하는 내용(터치에서 알아채기 어렵다) |
| 일이 끝났다는 알림 한 줄 | `toast` | 오류 · 결제 · 동의 결과의 유일한 알림(사라진다) |
| 화면 안에 계속 남는 안내 · 오류 | `alert` | `toast`(사라진다) |
| 처리를 마친 뒤 완료 · 실패를 화면 전체로 알린다 | `result` | 검색 0건 · 목록 없음(→ `empty`), 화면 안의 한 줄 안내(→ `alert`) |
| 행 동작 모음 · 정렬 · 필터 고르기 | `dropdown-menu` | 값 하나를 고르는 폼(→ `select`) |

**Layout**

| 하려는 일 | 쓰는 것 | 쓰지 않는 것 |
|---|---|---|
| 화면 맨 위에 뒤로 가기 · 제목 · 메뉴를 둔다 | `app-bar` | 주요 버튼(→ `action-bar`) |
| 화면 맨 아래에 고객센터 · 약관 · 사업자 정보를 둔다 | `footer` | 화면의 주요 버튼 |
| 업무 화면의 왼쪽 메뉴 | `side-nav` | 화면 안의 내용 전환(→ `tabs`) |
| 넓은 화면에서 상세 · 편집 · 필터를 옆에 연다 | `side-panel` | 좁은 화면(→ `bottom-sheet`), 결정(→ `alert-dialog`) |
| 지금 화면이 어디에 있는지 경로로 보인다 | `breadcrumb` | 휴대폰의 뒤로 가기(→ `app-bar`) |

**고르기 · 입력**

| 하려는 일 | 쓰는 것 | 쓰지 않는 것 |
|---|---|---|
| 항목이 5개 이하이고 모두 보여야 한다 | `radio-group` | `select` |
| 가격 · 혜택을 비교하며 고른다(5개 이하) | `radio-group`의 `RadioGroupCard` | 이름만 보이는 `select` |
| 항목마다 설명이 붙는 선택(결제 · 알림 방식) | `RadioGroupCard layout="row"` + `RadioGroupCardTitle` · `Description` | 이름만 든 타일 |
| 항목이 많거나 목록에서 고른다 | `select` | 검색이 필요한 긴 목록 |
| 검색해서 고른다 · 여러 개를 고른다 | `combobox` | 항목이 3개 이하 |
| 상위 · 하위가 있는 긴 목록(분류 · 지역) | `split-picker` | 끝없이 내리는 `select` |
| 값 하나를 같은 자리에서 바꾼다(기간 · 단위) | `segmented-control` | 내용 전환(→ `tabs`) |
| 수량 · 인원처럼 작은 수 | `stepper` | 금액 같은 큰 수(→ `input`) |
| 지금 조건을 보여 주고 눌러서 바꾼다 | `summary-button` | 비워 둔 입력칸 |
| 좁은 화면에서 값을 고르는 필터와 정렬 | 필터는 ▾ `chip`, 정렬은 건수 줄 오른쪽 글자 버튼. 둘 다 `bottom-sheet`로 연다(넓은 화면은 `select`) | 필터와 정렬을 한 버튼으로 합치기 |
| 켜짐 · 꺼짐이 바로 적용된다 | `switch` | 제출해야 반영되는 동의(→ `checkbox`) |
| 제출해야 반영되는 선택 · 동의 | `checkbox` | 바로 적용되는 설정(→ `switch`) |
| 사진 · 파일을 첨부한다 | `attachment` | `input type="file"` 그대로 두기 |
| 약관 여러 개에 동의 | `agreement` | `checkbox`를 직접 묶기 |
| 필터를 켜고 끄기 · 걸린 조건 지우기 | `chip` | 누르지 않는 표시(→ `badge`) |
| 생년월일 · 휴대폰 번호 · 사업자등록번호 | `format-input` | 칸 나누기, 생년월일을 달력에서 고르기 |
| 칸을 나눠 일부를 가리는 숫자(카드 번호) | `split-input` | `input` 여러 개를 직접 늘어놓기 |
| 문자로 받은 인증번호 | `code-field` | 남은 시간을 직접 붙인 `input` |
| 우편번호와 주소 | `address-field` | 주소 전체를 `textarea`로 받기 |
| 다른 회사 계정으로 로그인 | `social-button` | `button`에 그 회사 색 입히기 |
| 긴 화면 끝의 합계와 주요 버튼 | `action-bar` | 화면 맨 아래에만 있는 버튼 |

**목록 · 표시**

| 하려는 일 | 쓰는 것 | 쓰지 않는 것 |
|---|---|---|
| 같은 자리에서 내용을 바꾼다 | `tabs` | 순서가 있는 단계 |
| 한 줄씩 읽는 목록 | `list-row` | 여러 열 비교(→ `table`) |
| 그림 · 이름 · 가격이 있는 목록 | `media-card` + `price` | 자리마다 다른 카드 |
| 배너 · 사진 · 카드를 옆으로 넘긴다 | `carousel` | 꼭 읽어야 하는 안내(→ `alert`), 탭 · 칩 줄(→ `scroll-row`) |
| 별점을 보여 주거나 받는다 | `rating` | 완성도 · 진행률(→ `progress`) |
| 읽지 않은 알림이 있는지, 몇 개인지 | `count-badge` | 상태 · 분류를 글자로 표시(→ `badge`) |
| 숫자 하나를 크게 요약한다 | `stat` | 여러 행 비교(→ `table`) |
| 같은 종류의 여러 행을 비교한다 | `table` | 항목이 하나뿐인 정보(→ `card`) |
| 묶인 정보 한 덩어리 | `card` | 표 · 폼 전체를 감싸기 |
| 짧은 상태 · 분류 표시 | `badge` | 눌러서 동작하는 요소(→ `button`) |
| 신청 · 결제가 어디까지 처리됐는지, 변경 이력 | `timeline` | 같은 종류의 항목 목록(→ `list-row`) |
| 가입 · 결제에서 전체 단계 중 몇 번째인지 | `progress`의 `ProgressSteps` | 수량 조절(→ `stepper`), 내용 전환(→ `tabs`) |
| 목록 아래에서 쪽 옮기기 | `pagination` | 무한 스크롤이 어울리는 피드 |

**로딩 · 빈 화면**

| 하려는 일 | 쓰는 것 | 쓰지 않는 것 |
|---|---|---|
| 요청을 보내는 중(버튼) | `button`의 `loading` | 비활성 버튼(왜 안 눌리는지 모른다) |
| 목록 · 카드가 처음 채워지는 중 | `skeleton` | 화면 전체를 가리는 스피너 |
| 끝이 정해진 작업이 얼마나 됐는지(업로드 · 완성도) | `progress` | 언제 끝날지 모르는 대기(→ `spinner`) |
| 검색 0건 · 목록 없음 · 권한 없음 | `empty`(다음 행동 포함) | 문구만 있는 막다른 화면 |

## 10. 목록에 없는 컴포넌트

목록에 없는 컴포넌트는 임의로 만들지 말고 알린다.

## 11. 작은 화면(모바일)

- **가로 스크롤이 생기지 않아야 한다.** 너비 320 · 360 · 390px에서 페이지와 컴포넌트가 옆으로 넘치지 않는다. 문서 전체에 `overflow-x: hidden`을 씌워 가리지 않는다(넘친 내용이 잘려 보이지 않을 뿐이다).
- 고정 너비(`w-[480px]` 같은 값)를 쓰지 않는다. `w-full` · `max-w-*`를 쓰고, 가로로 놓는 묶음은 `flex-wrap`이나 `grid-cols-1 md:grid-cols-*`처럼 좁으면 쌓이게 한다. 탭과 필터 칩 줄만 쌓지 않고 옆으로 넘긴다(`TabsList` · `ChipRow`).
- 긴 글자 · 코드 · 주소는 줄바꿈한다(`break-words`, `white-space: pre-wrap`).
- 표는 좁은 화면에서 가로로 스크롤시키지 않는 것이 기본이다. 열이 들어가지 않으면 열을 줄이거나 행을 세로로 쌓은 목록으로 바꾼다. 값을 나란히 비교해야 하는 표만 첫 열을 고정(`pin`)하고 스크롤한다. 칸은 줄바꿈이 없어서(긴 글 열만 `wrap`) 열이 찌그러지는 대신 안쪽 컨테이너(`overflow-x-auto`)가 넘침을 받는다.
- 떠 있는 것(모달 · Popover · Select 목록 · Toast)은 화면 안에 들어온다. 모달은 `max-w-[calc(100%-2rem)]`, Toast는 좌우 16px 여백을 둔다.
- 입력 글자는 터치 기기에서 16px이다(iOS 확대 방지). 넓은 화면의 14px은 `md:pointer-fine:`으로 마우스 기기에만 준다. 하단 고정 행동 버튼은 52px이다.
- **눌러지는 면은 보이는 크기와 따로 정한다.** 눌러지는 요소는 터치 화면에서 가로 · 세로 24px 이상이어야 하고, 체크박스 · 라디오 · 스위치 · 지우기(X)처럼 작게 보여야 하는 것은 `pointer-coarse:after:absolute pointer-coarse:after:-inset-3` 로 보이는 크기를 두고 눌러지는 면만 44px 안팎으로 넓힌다(요소에 `relative`). 이웃 요소와 겹치지 않는 간격인지 본다.
- **올림 색은 마우스가 있는 기기에서만.** `hover:` 변형은 Tailwind 가 `@media (hover: hover)` 로 감싼다. `has-[a:hover]:` · `[&>a:hover]:` 같은 임의 선택자는 `[@media(hover:hover)]:` 를 앞에 붙인다. 안 그러면 터치 뒤에 올림 색이 남는다.
- **지원 브라우저.** 테마는 색 토큰에 `light-dark()` 를 쓰지만 모르는 브라우저를 위해 같은 값을 `.light` · `.dark` 로 나눠 준 대체 블록이 있다(`@supports not`). 그래서 지원하는 가장 낮은 버전은 Tailwind v4 가 정한다: Chrome · 안드로이드 웹뷰 111, 삼성 인터넷 22, iOS Safari · iOS 웹뷰 16.4, Firefox 128 이상(출처: MDN browser-compat-data, 2026-12). 그 아래에서는 `@property` · `color-mix()` · `oklch()` 가 없어 보장하지 않는다. `field-sizing`(입력칸 자동 늘림)과 `text-wrap: balance` 는 있으면 쓰고 없으면 넘어가는 기능이다.
- **실기기에서 확인할 것**: iOS Safari · 앱 안 웹뷰의 화면 키보드와 하단 고정 영역(`action-bar` · `bottom-sheet` · 모달) 위치, 주소창이 줄고 늘 때 `dvh` 높이, `Select` 목록(`item-aligned`)의 위치와 스크롤, 모달이 열렸을 때 뒤 화면 스크롤, 슬라이더를 끌 때의 세로 스크롤 충돌, 삼성 인터넷의 다크 모드 강제 변환, 한글 입력 조합 중 Enter.
