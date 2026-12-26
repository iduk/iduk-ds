# Progress (Progress · Result · Timeline)

Registry `progress` · `result` · `timeline`(`result` · `timeline` v0.1.1, `progress` v0.1.0). 진행 정도와 처리 결과를 알리는 컴포넌트다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/progress @iduk-ds/result @iduk-ds/timeline
```

## 무엇을 쓰나

| 상황 | 쓰는 것 | 쓰지 않는 것 |
|---|---|---|
| 업로드 · 프로필 완성도처럼 끝이 정해진 작업 | `Progress` | 언제 끝날지 모르는 대기(→ `Spinner`) |
| 가입 · 결제 흐름에서 전체 단계 중 몇 번째인지 | `ProgressSteps` | 수량 조절(`Stepper`는 이 일을 하지 않는다), 내용 전환(→ `tabs`) |
| 처리를 마친 뒤 완료 · 실패를 화면 전체로 알리기 | `Result` | 검색 0건 · 목록 없음 · 권한 없음(→ `empty`), 화면 안의 한 줄 안내(→ `alert`), 잠깐 뜨는 알림(→ `toast`) |
| 주문 · 신청이 어디까지 처리됐는지, 변경 이력 | `Timeline` | 같은 종류의 항목 목록(→ `list-row`) |

## Progress · ProgressSteps

- `label`이나 `aria-label` 중 하나는 꼭 준다. 타입이 둘 다 없는 경우를 막는다.
- 숫자를 함께 보인다. `showValue={false}`는 막대 옆에 다른 숫자가 이미 있거나, 단계 막대를 상단 바 바로 아래에 붙일 때만 쓴다. 감춰도 스크린 리더는 읽는다.
- 가입처럼 한 화면에서 하나씩 묻는 흐름은 상단 바 바로 아래에 막대만 둔다(`<ProgressSteps aria-label="가입 단계" showValue={false} … />`). 지금 할 일은 본문의 큰 제목이 말한다. 한 화면에 여러 항목이 있는 결제 폼은 `label`과 숫자를 함께 보인다.
- 채워진 부분은 주요 버튼과 같은 색이다. 면은 `brand-primary`, 바탕은 `border-strong`(꺼진 스위치와 같은 회색)이다([brand.md](../brand.md) 4절).
- **테두리를 두르지 않는다.** 라임처럼 밝은 입력색은 회색 바탕과 밝기 차이가 작으므로(1.29:1) 색이 다른 것에 기대고, 숫자나 단계 제목을 함께 둔다.
- 범위를 벗어난 값은 `min`이나 `max`로 맞춰 보인다.
- 단계 표시는 6단계 안쪽에서 쓴다. 더 많으면 칸이 너무 작아지므로 `Progress`에 `valueText="3 / 12"`처럼 쓴다.
- 얼마나 남았는지 모르는 대기는 `spinner`로 알린다.

```tsx
<Progress label="프로필 완성도" value={60} />
<ProgressSteps label="본인 확인" current={2} total={3} />
```

## Result

| 화면 | `status` | 아이콘 | 다음 행동 예 |
|---|---|---|---|
| 가입 · 결제 · 신청 완료 | `success` | 기본(체크) | 홈으로, 내역 보기 |
| 결제 실패 · 처리 오류 | `danger` | 기본(느낌표) | 다시 결제하기, 고객센터 문의 |
| 점검 중 | `warning` | `lucide-react`의 `ConstructionIcon` 등 | 점검 시간 안내, 홈으로 |
| 네트워크 끊김 | `warning` | `WifiOffIcon` | 다시 시도 |
| 세션 만료 | `warning` | `ClockIcon` | 다시 로그인 |
| 404(페이지 없음) | `info` | `CompassIcon` | 홈으로, 이전으로 |

- 구성: `ResultHeader`(`ResultMedia` · `ResultTitle` · `ResultDescription`), 필요하면 `ResultDetails`, 마지막에 `ResultActions`.
- **다음에 할 수 있는 일을 반드시 둔다.** 주요 버튼은 하나이고 `ResultActions`의 마지막(오른쪽)에 놓는다. 버튼은 휴대폰에서도 나란히 놓이고, 글자가 길어 안 들어가면 줄을 바꾼다.
- 휴대폰 화면 하나를 통째로 쓸 때는 `layout="screen"`을 준다. 부모는 `flex min-h-dvh flex-col`이다. 아이콘과 글은 위쪽, 버튼은 화면 아래에 놓이고, 42rem보다 넓으면 버튼이 글 바로 아래로 올라온다. 완료와 실패를 같은 배치로 보인다.
- 이 화면의 상단 바에는 제목을 두지 않는다. 본문의 큰 제목과 같은 말이 두 번 나온다.
- 입력한 내용을 고쳐 바로 다시 할 수 있으면 `alert-dialog`가 먼저다.
- 결제가 실패하면 결제된 금액이 있는지를 설명에 쓴다.
- 상태색은 상태 토큰이다. `info`는 회색 면이다([components/feedback.md](feedback.md)의 Alert 와 같다).
- 결과로 바뀌면 제목과 설명(`ResultHeader`)만 스크린 리더가 바로 읽는다. `danger`는 `role="alert"`, 나머지는 `role="status"`다.
- 처음부터 그려진 화면은 `<Result announce={false}>`로 끈다. `ResultTitle`에 `tabIndex={-1}`을 주고 포커스를 옮기는 화면도 두 번 읽지 않게 끈다.

## Timeline

| 방향 | 언제 | 담는 것 |
|---|---|---|
| `orientation="horizontal"` | 신청 · 심사 · 처리가 지금 어디까지 왔는지. 3~5단계 | 단계 이름만 짧게. 5단계면 다섯 글자 안쪽 |
| 세로(기본) | 단계마다 설명이나 일시가 있을 때, 단계가 많을 때, 변경 이력 | 이름, 설명, 일시 |

- **한 화면에는 한 방향만 쓴다.** 같은 내역을 가로로 요약하고 아래에 세로로 다시 보이면 같은 단계가 두 번 나온다.
- 가로로 놓을 때 「오늘 오후 3시부터 쓸 수 있어요」 같은 안내는 단계 안이 아니라 위나 아래에 한 문장으로 둔다.
- 단계 상태는 `done`(진한 원 + 체크) · `current`(진한 테두리 원 + 속 점) · `upcoming`(빈 원)이다. 모양이 달라 색을 못 보아도 구분된다.
- `statusLabel`(「완료」 · 「진행 중」 · 「예정」)을 꼭 준다. 모양은 스크린 리더가 읽지 않기 때문이다.
- `current`는 한 곳만 둔다. `aria-current="step"`이 붙는다.
- 진행 중 표시는 브랜드 색이 아니라 진한 `selected`다.
- 목록 이름은 `Timeline`의 `aria-label`로 준다.
