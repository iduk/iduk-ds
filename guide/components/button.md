# Button

레지스트리 `button`(v0.2.2). 위계 원칙은 [brand.md](../brand.md) 2절.

## 설치

레지스트리 등록은 [start.md](../start.md) 2절.

```bash
npx shadcn@latest add @iduk-ds/button
```

의존 항목 `@iduk-ds/cn` · `@iduk-ds/spinner`가 함께 설치되고 `lib/ds.ts`가 생긴다. 프로젝트의 `lib/utils.ts`는 건드리지 않는다. 기본 tailwind-merge는 `text-body-sm`을 색 유틸리티로 판별해 `text-fg`와 충돌 처리하므로, 버튼은 테마 스케일을 등록한 `lib/ds.ts`의 `cn`을 쓴다.

## Variant(위계)

variant 이름은 shadcn과 같다. shadcn 블록 · 예제를 그대로 붙여도 같은 위계가 된다.

| variant | 위계 | 모양 | 쓰는 곳 |
|---|---|---|---|
| `default` | Primary | 브랜드 채움 | 화면에서 가장 중요한 행동 하나 |
| `outline` | Secondary | 회색 아웃라인 | 주요 행동 옆의 대안 |
| `secondary` | Tertiary | 회색 면 | 우선순위가 낮은 행동, 툴바 |
| `ghost` | Ghost | 글자만 | 「나중에」 · 「건너뛰기」 |
| `destructive` | Destructive | 위험 채움 | 삭제 · 해지 확인 |
| `link` | Link | 브랜드 글자, 호버 밑줄 | 문장 속 이동 |
| `brand-outline` | Brand Outline(선택) | 브랜드 글자 + 브랜드 테두리 | 브랜드를 한 번 더 드러낼 때. 밝은 입력색에서는 테두리가 탁해짐 |

- 영역당 주요 버튼은 1개다.
- 결정 모달의 취소 · 거절은 Secondary 이상으로 두고, 사업자에게 유리한 선택일 때는 두 행동을 같은 위계로 둔다. 해지 · 거절을 Ghost로 약화하지 않는다([compliance.md](../compliance.md) 2절).

## 크기

| size | 높이 토큰 | 글자 | 쓰는 곳 |
|---|---|---|---|
| `xs` | `control-xs` | `caption` | 표 셀 · 칩 옆 |
| `sm` | `control-sm` | `body-sm` | 밀도가 높은 관리자 화면 |
| `default` | `control-md` | `body-sm` | 기본 |
| `lg` | `control-lg` | `body` | 폼 제출 |
| `xl` | `control-xl` | `body` | 모바일 하단 버튼 |
| `icon-xs` · `icon-sm` · `icon` · `icon-lg` · `icon-xl` | `control-xs` ~ `control-xl` 정사각형 | `caption` · `body-sm` · `body` · `body` · `title-3` | 아이콘 전용. `icon-xl`은 하단 버튼 영역에서 `xl` 옆에 둔다 |

- 아이콘 크기는 글자 크기 기준 em으로 커진다. 다른 크기가 필요하면 아이콘에 `size-*`를 준다.
  - 글자 버튼: 1.15em. 글자 옆에서 아이콘의 시각 크기를 글자와 맞춘다.
  - 아이콘 버튼: 1em. `icon-xs` 12 · `icon-sm` 14 · `icon` 16 · `icon-lg` 16px로 버튼 높이의 40~44%다(shadcn 기본 아이콘 버튼 16 / 36px과 같은 비율). 모두 정수 px라 선이 흐려지지 않는다.
- 모바일 전체 폭은 `className="w-full"`.

## 상태

- 호버 · 눌림: Primary는 브랜드 단계가, 회색 버튼은 `surface-hover` · `surface-pressed`가 맡는다.
- 비활성: 모든 위계가 `surface-muted` 면 + `fg-disabled` 글자로 같다(Ghost · Link는 면 없음). `asChild`로 링크를 감쌀 때는 `aria-disabled="true"`로 같은 모양이 된다.
- 로딩: `loading`을 주면 누른 자리에서 스피너로 바뀌고 폭이 변하지 않으며 누를 수 없다. 비활성(회색)과 다른 상태이고 `aria-busy`로 알린다. 자세한 것은 [loading.md](loading.md).
- 폼 제출 버튼은 입력 폭 전체의 큰 버튼(`xl` 52px)으로 두고 **비활성으로 두지 않는다**([form.md](form.md) 「제출」).
- 포커스 링은 [rules.md](../rules.md) 6절을 따른다.

## 폼 안의 버튼

`Button`은 `type`을 정해 두지 않아, 폼 안에서는 누르면 제출된다. 제출이 아닌 버튼(「인증번호 받기」, 약관의 「보기」)에는 `type="button"`을 준다. Radix의 `Trigger` · `Close` · `Cancel`에 `asChild`로 감싼 버튼은 따로 주지 않아도 된다.

## 문구 · 접근성

- 아이콘 전용 버튼은 `aria-label`을 반드시 준다.
