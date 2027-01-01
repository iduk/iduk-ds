# Choose (고르기 · 가격 · 목록 카드)

Registry `radio-group`(선택 타일) `stepper` `price` `action-bar` `summary-button` `split-picker` `media-card`. 고르고 계산하는 화면에서 사용자의 손이 덜 가게 하는 컴포넌트다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/radio-group @iduk-ds/stepper @iduk-ds/price @iduk-ds/action-bar
npx shadcn@latest add @iduk-ds/summary-button @iduk-ds/split-picker @iduk-ds/media-card
```

## 무엇을 덜어 주나

| 번거로움 | 쓰는 것 | 규칙 |
|---|---|---|
| 목록을 열어야 옵션별 가격을 안다 | `RadioGroupCard layout="row"` | 5개 이하는 펼쳐 두고 이름 · 가격 · 단위당 가격을 한 행에 둔다. 더 많으면 `SelectItem`의 `description` · `trailing` |
| 결제 수단이 많고 혜택을 놓친다 | `RadioGroupCard layout="tile"` + `RadioGroupCardBadge` | 추천 하나만 크게, 혜택은 타일 위, 조건은 타일 아래 한 줄 |
| 몇 개면 얼마인지 계산한다 | `Stepper` + `ActionBar` | 수량을 바꾸면 합계가 그 자리에서 바뀐다 |
| 검색 전에 조건을 다 채운다 | `SummaryButton` | 기본값을 채워 결과를 먼저 보여 주고, 눌러서 바꾼다 |
| 상위 · 하위가 있는 긴 목록(분류 · 지역)을 끝없이 내린다 | `SplitPicker` | 왼쪽 상위, 오른쪽 하위. 좁은 화면은 `DialogContent mobile="fullscreen"` 안에 둔다 |
| 목록마다 가격 읽는 자리가 다르다 | `MediaCard` + `Price` | 분류, 이름, 정보, 가격 순서를 바꾸지 않는다 |

## 선택 상태

- 선택한 타일 · 행: 표시는 컴포넌트가 그림. 체크 아이콘을 따로 넣지 않음
- 설명이 붙는 선택: `RadioGroupCardContent` 안에 `RadioGroupCardTitle` · `RadioGroupCardDescription`
- 유료 옵션을 미리 골라 두지 않는다([compliance.md](../compliance.md) 2절).

## 가격

- 순서는 할인율 · 정가, 최종가, 조건이다. 최종가가 가장 크고 할인율은 그보다 작다. 할인율 색은 `price-discount` 토큰이다.
- 최종가에는 꼭 내야 하는 비용을 모두 넣는다. 결제 단계에서 처음 보는 금액을 더하지 않는다.
- 숫자는 폭이 같은 숫자(`tabular-nums`)라 값이 바뀌어도 흔들리지 않는다.

## MediaCard

- 가로형(기본)은 한 줄에 하나씩 읽는 목록, 세로형(`orientation="vertical"`)은 두세 칸 격자와 옆으로 넘기는 줄에 쓴다. 한 목록 안에서 섞지 않는다.
- 세로형의 순서는 그림, 분류, 이름(두 줄까지), 정가, 할인율과 가격, 별점(후기 수)이다. 별점은 가격 아래에 둔다. 테두리로 감싸지 않는다.
- 세로형의 가격은 `PriceValue className="text-body"`로 한 단계 줄여 할인율과 한 줄에 놓는다(`Price align="start"`).
- 그림 위에는 두 자리만 쓴다. 왼쪽 위 `MediaCardBadge`(할인 · 순위), 오른쪽 아래 `MediaCardAction`(찜 · 담기). 버튼은 카드 이동과 따로 눌린다. 링크 안에 버튼을 넣지 않는다.
- 마감 · 품절은 `MediaCardUnavailable`을 그림 위에 둔다.
- 칸 수는 휴대폰 2칸, 넓은 화면 4칸이 기본이다. 옆으로 넘기는 줄은 두 장 반이 보이게 폭을 잡는다.

## ActionBar

- 합계 줄에는 합계만 놓지 않는다. 수량이 있으면 이름 옆에 수량(`Badge`)을 같이 보여 준다. 수량 조절이 본문 쪽에 있어도 바를 눌러 볼 필요 없이 몇 개인지 보인다. 수량 조절(`Stepper`)을 바 안으로 옮겨도 된다. 이때는 `ActionBarSummary`(값이 바뀌면 읽어 주는 영역) 안에 넣지 않고, 직접 만든 줄에서 `ActionBarValue`에만 `aria-live="polite"`를 준다.
- Layout(`flex min-h-dvh flex-col`)의 마지막 자식으로 둔다. 이 Layout이 없으면 내용이 짧은 화면에서 버튼이 중간에 뜬다([layout.md](layout.md) 「하단 버튼과 화면 끝」). 주요 버튼은 하나이고 보조 행동은 아이콘 버튼(`icon-xl`)으로 줄인다.
- 버튼은 비활성으로 두지 않는다. 옵션을 안 골랐으면 누를 때 알리고 그 자리로 옮긴다.

고르고, 합계를 보고, 다음으로 가는 화면은 이렇게 조립한다.

```tsx
const PLANS = [
  { id: "1m", name: "1개월", price: "12,000원", note: "한 달만 써 보기" },
  { id: "6m", name: "6개월", price: "60,000원", rate: "16%", note: "월 10,000원", badge: "추천" },
  { id: "12m", name: "12개월", price: "99,000원", rate: "31%", note: "월 8,250원" },
]

function PlanScreen() {
  const [id, setId] = React.useState("")
  const [error, setError] = React.useState(false)
  const group = React.useRef<HTMLDivElement>(null)
  const plan = PLANS.find((p) => p.id === id)

  function proceed() {
    if (plan) return next(plan.id) // 다음 화면은 프로젝트가 정한다
    setError(true)
    group.current?.querySelector<HTMLElement>('[role="radio"]')?.focus()
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-col gap-3 px-page py-6">
        <RadioGroup ref={group} value={id} onValueChange={(v) => { setId(v); setError(false) }} aria-label="이용권">
          {PLANS.map((p) => (
            <RadioGroupCard key={p.id} value={p.id} layout="row" aria-invalid={error || undefined}>
              <RadioGroupCardContent>
                <RadioGroupCardTitle>
                  {p.name}
                  {p.badge && <RadioGroupCardBadge>{p.badge}</RadioGroupCardBadge>}
                </RadioGroupCardTitle>
                <RadioGroupCardDescription>{p.note}</RadioGroupCardDescription>
              </RadioGroupCardContent>
              <Price asChild>
                <span>
                  <PriceRow asChild>
                    <span>
                      {p.rate && <PriceRate>{p.rate}</PriceRate>}
                      <PriceValue>{p.price}</PriceValue>
                    </span>
                  </PriceRow>
                </span>
              </Price>
            </RadioGroupCard>
          ))}
        </RadioGroup>
        {error && <FieldError>이용권을 골라 주세요</FieldError>}
      </main>
      <ActionBar>
        <ActionBarSummary>
          <ActionBarLabel>{plan ? `${plan.name} 이용권` : "결제 금액"}</ActionBarLabel>
          <ActionBarValue>{plan?.price ?? "0원"}</ActionBarValue>
        </ActionBarSummary>
        <Button size="xl" className="w-full" onClick={proceed}>다음</Button>
      </ActionBar>
    </div>
  )
}
```

## Stepper

- 최소 · 최대에 닿으면 그 방향만 잠근다. 직접 입력한 값이 범위를 넘으면 칸을 벗어날 때 맞춘다. 비우고 나가면 앞의 값으로 돌아간다.
- 담은 목록에서는 `onRemove` · `removeLabel`을 준다. 최소에서 빼기가 휴지통으로 바뀐다.
- 숫자 칸은 자릿수를 따라 넓어진다. 네 자리 이상도 잘리지 않고, `max`를 주면 그 자릿수만큼 미리 잡아 값이 바뀌어도 폭이 흔들리지 않는다.
- 이름(`decrementLabel` · `incrementLabel` · `inputLabel`)은 필수다. 컴포넌트가 문구를 갖지 않는다.

## AI를 더한다면

「팀원 다섯이 다음 달부터 쓸 이용권」 같은 문장을 기간 · 인원 · 분류 값으로 바꿔 `SummaryButton`에 채우는 방식이 맞다. 결과를 바로 확정하지 않고 요약 버튼으로 보여 주면 사용자가 틀린 값만 눌러 고칠 수 있다.
