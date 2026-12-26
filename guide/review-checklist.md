# 검수 체크리스트

컴포넌트나 화면을 만든 뒤(또는 PR을 볼 때) 위에서부터 확인한다. 항목마다 근거 문서가 있다. 어긋나면 고치고, 고칠 수 없으면 이유를 적는다.

## 토큰 · 브랜드

- [ ] 색이 시맨틱 토큰(`bg-surface`, `text-fg-secondary` …)이다. HEX · rgb · 단계(`ds-primary-500`)를 직접 쓰지 않았다. ([rules.md](rules.md) 1절)
- [ ] 크기 · 간격 · 반경이 토큰이거나 rem이다. 임의 값(`w-[13px]`)이 없다. 테두리 · 포커스 링 · 그림자만 px다. ([foundations.md](foundations.md) 6절)
- [ ] 글자 굵기는 `font-title` · `font-label` · `font-body`다. 숫자(`font-bold`)를 쓰지 않았다. ([rules.md](rules.md) 2절)
- [ ] 브랜드 면은 영역당 주요 버튼 하나와 켜진 스위치, 진행 막대뿐이다. 간편 로그인 버튼은 회사별 규정 색이다. 여럿 중 고른 선택 상태는 `selected` 면이고 브랜드 색은 그 위의 체크 · 점(`selected-mark`)에만 있다. ([brand.md](brand.md) 2 · 4절)
- [ ] 입력색(`primary` · `palette`)의 명도 · 채도를 대비 때문에 바꾸지 않았다. 흰 바탕 위 글자를 입력색으로 쓰지 않았다.
- [ ] 상태색(성공 · 경고 · 오류 · 안내)이 브랜드 입력의 영향을 받지 않는다.

## 접근성

- [ ] 글자 대비 4.5:1, 컨트롤 경계 · 아이콘 3:1 이상이다(밝은 · 어두운 화면 모두, 꺼진 스위치 트랙은 예외).
- [ ] 포커스 표시가 있다(`outline-none`을 대체 없이 쓰지 않았다). 키보드만으로 모든 동작이 된다. ([rules.md](rules.md) 6절)
- [ ] 색만으로 상태를 알리지 않는다(선택 · 오류 · 상태 배지에 모양 · 글자 · 아이콘이 함께 있다).
- [ ] 아이콘만 있는 요소에 접근 가능한 이름(`aria-label`, `closeLabel`)이 있다.
- [ ] 폼: `Label`이 `htmlFor`로 입력과 이어졌다. 오류는 `aria-invalid` + `aria-describedby`와 아이콘 + 글자로 알린다. 필수 · 선택 표시를 한 폼에서 섞지 않았다. ([components/form.md](components/form.md))
- [ ] 모달에 제목(`DialogTitle`)이 있다. 토스트만으로 오류 · 결제 · 동의 결과를 알리지 않았다.

## 움직임 · 작은 화면

- [ ] 움직임 클래스(`transition-*` · `animate-*`)에 `motion-safe:`가 붙어 있다. ([rules.md](rules.md) 8절)
- [ ] 너비 320 · 360 · 390px에서 가로 스크롤이 없다. 고정 너비를 쓰지 않았고 표는 좁은 화면에서 옆으로 스크롤시키지 않는 것이 기본이다(값을 비교하는 표만 첫 열을 고정하고 스크롤한다). ([rules.md](rules.md) 11절)
- [ ] 하단 버튼이 내용이 짧을 때도, 길 때도 화면 맨 아래에 있다. 틀은 `flex min-h-dvh flex-col`이고 viewport에 `viewport-fit=cover, interactive-widget=resizes-content`가 있다. ([components/layout.md](components/layout.md) 「하단 버튼과 화면 끝」)

## 상태 · 구성

- [ ] 상태 표([rules.md](rules.md) 5절)의 토큰을 썼다: Hover `surface-hover`, Pressed `surface-pressed`, Disabled `surface-muted` + `fg-disabled`, Read-only `surface-subtle`.
- [ ] 기본은 꺼짐 · 선택 안 함이다(Checkbox · Switch). 유료 · 동의 항목을 미리 선택하지 않았다.
- [ ] 컴포넌트 선택이 [rules.md](rules.md) 9절 표와 맞다(예: 결정은 `alert-dialog`, 바로 적용되는 설정은 `switch`).
- [ ] 아이콘에 `strokeWidth` · `stroke-*`를 따로 주지 않았고, 글자 옆 아이콘에는 색 클래스가 없다. 점은 `rounded-full bg-current`다. 아이콘 + 글자를 4배로 확대해 한글 · 영문 · 숫자가 모두 가운데에 있다. ([rules.md](rules.md) 8절)
- [ ] 사용자가 계산하거나 다시 열어 볼 일이 없다: 옵션 옆 가격, 바로 바뀌는 합계, 「7일」 같은 계산한 값. ([components/choose.md](components/choose.md))
- [ ] 같은 줄의 컨트롤 높이가 같다.
- [ ] 푸터에 사업자 정보와 공정거래위원회 확인 링크가 있고, 넓은 화면에서 접혀 있지 않다. 「개인정보 처리방침」이 이 이름으로 있고 다른 링크와 구분된다. ([compliance.md](compliance.md) 3절) 푸터를 두지 않는 화면은 [components/layout.md](components/layout.md) 「Footer」를 따른다.

## 문구 · 규정

- [ ] 컴포넌트의 텍스트를 props · children으로 전달했다.
- [ ] 모든 입력 항목의 빈 칸에 힌트(`placeholder`)가 있다. 적힌 값처럼 보이지 않고, 너비 320px에서 잘리지 않으며, 적는 동안에도 봐야 하는 조건은 칸 아래에 있다. ([components/form.md](components/form.md) 「입력 힌트」)
- [ ] 간편 로그인 버튼의 색 · 문구 · 심볼이 회사 규정 그대로이고, 여러 개는 폭과 높이가 같다. ([components/korean-input.md](components/korean-input.md))
- [ ] 오류 문구에 원인과 해결이 있고 사용자를 탓하지 않는다. 버튼 이름은 동작이다.
- [ ] 해지 · 거절 · 취소 선택지를 Ghost · Link로 낮추지 않았다. 결정 모달의 취소 · 거절이 `outline` 이상이고, 사업자에게 유리한 쪽만 강조하지 않았다. ([compliance.md](compliance.md) 2절)
- [ ] 거절한 알림 · 모달을 다시 띄우지 않는다.
