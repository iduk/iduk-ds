# Toast

Registry `toast`(v0.6.0). shadcn의 Sonner를 바탕으로 하며, 이름은 역할(`toast`)로 둔다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/toast
```

Dependency `sonner` · `@iduk-ds/cn` · `@iduk-ds/icons`가 함께 설치된다. 앱 최상위에 `<Toaster />`를 한 번 둔다.

```tsx
import { Toaster, toast } from "@/components/ui/toast"

// 앱 최상위에 한 번
<Toaster closeButton toastOptions={{ closeButtonAriaLabel: "닫기" }} />

// 알릴 곳에서. 같은 사건은 id 로 묶는다
toast.success("저장했어요", { id: "save", description: "변경 내용을 반영했어요" })
```

## 모양

- 면은 상태와 관계없이 **`brand-dark` 하나**다(입력 `brandDark`, 없으면 Neutral 950). 제목은 `brand-on-dark`, 설명은 그 80%, 그림자는 `shadow-md`다. 화면 안에 남는 Alert는 상태색 면, 떴다 사라지는 Toast는 진한 면으로 역할을 나눈다.
- 상태는 **아이콘 모양 · 아이콘 색**(`success-fg` 등)이 함께 알린다. 색만으로 알리지 않는다. 상태가 필요 없는 알림은 `toast("…")`로 아이콘 없이 쓴다.
- 행동 버튼(`action`)은 `brand-on-dark` 15% 면이다. Primary 색을 쓰지 않는다.
- 아이콘과 닫기 버튼은 **제목 첫 줄** 가운데에 맞춘다. 설명이 있거나 제목이 두 줄이어도 내려가지 않는다. 아이콘과 글자 간격은 8px이다.
- 면이 늘 진하므로 Toast 안은 `color-scheme: dark`로 둔다. 밝은 화면에서도 아이콘은 어두운 화면용 밝은 상태색이다. `theme`를 따로 맞추지 않는다. 어두운 화면에서는 얇은 테두리(`brand-on-dark` 14%)가 배경과 나눈다.
- 닫기 버튼은 `closeButton`을 줄 때만 안쪽 오른쪽에 둔다. 버튼 이름은 `toastOptions={{ closeButtonAriaLabel }}`로 준다. `Toaster`에 바로 주면 적용되지 않고, 이름을 주지 않으면 영어 기본값 「Close toast」로 읽힌다.

## 쓰는 법 · 쓰지 않는 법

- 기본 6초 동안 보이고 마우스를 올리면 멈춘다. 시간 제한이 있으므로 **오류 · 결제 · 동의 결과는 Toast 로만 알리지 않고** 화면 안 문구에도 남긴다(WCAG 2.2.1).
- 한 번에 하나의 일만 알린다. 같은 사건을 `id`로 묶어 반복해서 쌓지 않는다.
- 거절한 안내를 다시 띄우지 않는다([compliance.md](../compliance.md) 2절 「반복간섭」). 「다시 보지 않기」를 존중한다.
- Toast 안에 사업자에게 유리한 행동(동의 유도)을 Primary로 넣지 않는다. 결정이 필요하면 `alert-dialog`를 쓴다.
