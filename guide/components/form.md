# Form

레지스트리 18종: `label` · `separator` · `field` · `input` · `textarea` · `input-group` · `checkbox` · `radio-group` · `switch` · `select` · `popover` · `calendar` · `date-picker` · `combobox` · `search-field` · `agreement` · `slider` · `segmented-control`. 구조와 props는 shadcn 최신(new-york-v4)과 같고 색 · 글자 · 크기를 이 시스템 토큰으로 바꿨다. `date-picker`는 shadcn 예제(Popover + Calendar + Button)를 컴포넌트로 묶은 것이다.

## 설치

레지스트리 등록은 [start.md](../start.md) 2절.

```bash
npx shadcn@latest add @iduk-ds/field @iduk-ds/input @iduk-ds/checkbox @iduk-ds/select
npx shadcn@latest add @iduk-ds/date-picker @iduk-ds/combobox
```

의존 항목(`cn` · `label` · `button` 등)은 함께 설치된다. 팝업 계열의 열림 · 닫힘 애니메이션 클래스는 shadcn처럼 `tw-animate-css`를 쓴다. 움직임의 시간은 [rules.md](../rules.md) 8절.

## 정한 것(국내 서비스 기준)

| 항목 | 결정 | 근거 |
|---|---|---|
| 입력칸 글자 크기 | 모바일 16px(`text-body`), md 이상 14px(`text-body-sm`) | iOS Safari는 16px보다 작은 입력칸에 포커스가 가면 화면을 확대한다. shadcn Input도 `text-base md:text-sm`이다 |
| 필수 · 선택 표시 | 한 폼 안에서 섞지 않는다. 필드의 2/3 이상이 필수면 선택 항목에 「(선택)」만, 아니면 필수 항목에 `*`만 | 약관 동의 목록은 「(필수)」 · 「(선택)」을 `tag`로 쓴다 |

체크박스 · 라디오의 선택 색은 [brand.md](../brand.md) 4절을 따른다.

## Field

```tsx
<FieldGroup>
  <Field>
    <FieldLabel htmlFor="name">이름</FieldLabel>
    <Input id="name" required placeholder="이름을 입력해 주세요" />
  </Field>
  <Field data-invalid>
    <FieldLabel htmlFor="email">이메일<FieldOptional>(선택)</FieldOptional></FieldLabel>
    <Input id="email" placeholder="예: name@example.com" aria-invalid aria-describedby="email-error" />
    <FieldError id="email-error">올바른 이메일 형식이 아니에요</FieldError>
  </Field>
</FieldGroup>
```

- `FieldLabel required`는 라벨 뒤에 `*`(`danger-fg`, `aria-hidden`)를 붙인다. 필수 여부는 입력칸의 `required` 또는 `aria-required`가 스크린 리더에 전달한다.
- `FieldOptional`은 「(선택)」 같은 문구를 children으로 받는다.
- `FieldError`는 아이콘 + 글자로 보인다(색만으로 전달하지 않는다). 입력칸에 `aria-invalid`와 `aria-describedby`(`FieldError`의 id)를 준다.
- 세로 배치 Field의 라벨과 입력칸 간격은 8px(`gap-2`)다.

## 입력 힌트

**모든 입력 항목은 빈 칸에 힌트를 보인다.** 힌트는 칸 안의 안내 글(`placeholder`)이고, 무엇을 어떻게 적는지 알려 준다. 라벨은 그대로 둔다. 아래에서 먼저 맞는 줄을 따른다.

| 칸 | 힌트 | 예 |
|---|---|---|
| 형식 · 자릿수 · 조건이 정해진 칸 | 그 조건 | 휴대폰 번호 「숫자만 입력해 주세요」, 생년월일 「예: 19900101」, 사업자등록번호 「숫자 10자리」, 인증번호 「숫자 6자리」, 카드 번호는 칸마다 「0000」, 이메일 「예: name@example.com」 |
| 무엇을 적을지 떠올려야 하는 칸 | 예시나 적을 내용 | 부서 「예: 디자인팀」, 상세 주소 「상세 주소(예: 101동 202호)」, 여러 줄은 「불편했던 점을 적어 주세요」 |
| 검색 | 무엇으로 찾는지 | 「이름, 이메일로 검색」 |
| 목록 · 달력에서 고르는 칸 | 「~ 선택」 | 「알림 방법 선택」, 「날짜 선택」, 「기간 선택」. 입력해서 찾는 `combobox`는 「팀 검색」, 여러 개를 고르면 「팀 추가」 |
| 그 밖의 칸 | 「~을(를) 입력해 주세요」 | 「이름을 입력해 주세요」, 「비밀번호를 입력해 주세요」, 「금액을 입력해 주세요」. 화면 제목이 같은 말을 하면 「예: 홍길동」 |

- **적힌 값처럼 보이지 않게 한다.** 예시 앞에는 「예: 」를 붙인다. 상세 주소처럼 칸 이름이 화면에 따로 보이지 않으면 이름을 앞에 쓰고 예시를 괄호에 넣는다. 자릿수만 보이는 0(「0000」)은 붙이지 않는다. 색은 `fg-tertiary`이고, 회색 면을 쓰는 `search-field`만 대비를 맞추려고 `fg-secondary`다. 따로 바꾸지 않는다.
- **입력하면 힌트가 사라진다.** 비밀번호 규칙이나 글자 수처럼 적는 동안에도 봐야 하는 조건은 칸 아래 `FieldDescription`에 적고, 칸 안에는 할 일이나 예시를 적는다. 같은 말을 칸 안과 아래에 되풀이하지 않는다. 라벨 대신 힌트만 두지 않는다.
- 처음부터 값이 들어 있어도 사용자가 지울 수 있는 칸에는 힌트를 넣는다.
- 너비 320px 화면에서 잘리지 않게 쓴다. 옆에 버튼이나 단위가 있어 좁은 칸은 「숫자만 입력」, 「쿠폰 번호 입력」, 「6자리」처럼 줄인다. 긴 설명은 칸 아래에 적는다.
- 힌트가 필요 없는 것: 늘 값이 있는 `stepper` · `slider`, 체크박스 · 라디오 · 스위치, 파일 선택, 브라우저가 형식을 보여 주는 `type="date"` 같은 칸, 값을 보여 주기만 하는 읽기 전용 칸.
- `format-input` · `split-input` · `code-field` · `search-field` · `date-picker`는 `placeholder`가 필수라, 빠뜨리면 타입 오류가 난다. `input` · `textarea` · `select` · `combobox`는 shadcn과 props를 맞추려고 필수로 두지 않는다. 대신 아래 규칙을 프로젝트의 `eslint.config.mjs`에 넣으면 빠진 곳을 알려 준다.

```js
import tseslint from "typescript-eslint"

const fields = "input|textarea|Input|Textarea|InputGroupInput|InputGroupTextarea|ComboboxInput|ComboboxChipsInput|SelectValue|CodeField|FormatInput|SearchField|DatePicker|DateRangePicker"
// 힌트를 보일 수 없는 종류
const types = "hidden|file|range|color|checkbox|radio|submit|button|reset|image|date|time|month|week|datetime-local"

export default [
  // 이미 쓰는 설정(Next.js · Vite 등) 뒤에 아래 묶음을 더한다
  {
    files: ["**/*.{js,jsx,tsx}"],
    languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      "no-restricted-syntax": ["warn", {
        selector: [
          `JSXOpeningElement[name.name=/^(${fields})$/]`,
          // 힌트가 있고 비어 있지 않다
          ":not(:has(> JSXAttribute[name.name='placeholder']:not([value=null]):not([value.value=/^\\s*$/]):not([value.expression.value=/^\\s*$/]):not([value.expression.name=/^undefined$/])))",
          `:not(:has(> JSXAttribute[name.name='type'][value.value=/^(${types})$/i]))`,
          `:not(:has(> JSXAttribute[name.name='type'][value.expression.value=/^(${types})$/i]))`,
          // 늘 읽기 전용인 칸, 받은 props 를 그대로 넘기는 칸
          ":not(:has(> JSXAttribute[name.name='readOnly'][value=null]))",
          ":not(:has(> JSXSpreadAttribute[argument.name=/[pP]rops$/]))",
        ].join(""),
        message: "빈 칸에 보일 힌트를 placeholder로 넣으세요. 문구 기준: iduk/ds guide/components/form.md 「입력 힌트」",
      }],
    },
  },
]
```

- 이미 `no-restricted-syntax`를 쓰고 있으면 새 묶음을 만들지 말고 그 배열에 항목으로 더한다. 같은 규칙은 나중 설정이 앞의 것을 통째로 덮어쓰고, 심각도(`warn` · `error`)도 규칙마다 하나다.
- 이름으로만 찾는다. `import { Input as TextInput }`처럼 이름을 바꾼 칸은 찾지 못하고, 다른 라이브러리의 `Input`도 찾는다.
- 이름이 `props`로 끝나는 값을 펼친 칸(`{...props}`)은 검사하지 않는다. 받는 쪽에서 넣는다. `{...form.register("name")}`은 힌트를 넣어 주지 않으므로 검사한다. 조건에 따라 읽기 전용이 되는 칸(`readOnly={sent}`)도 검사한다.

## Input · Textarea · InputGroup

| 상태 | 모양 |
|---|---|
| Default | `bg-surface` · `border-border-control`(배경 대비 3:1) · 글자 `fg` · 힌트 `fg-tertiary` |
| Focus | `border-fg` + 1px `ring-fg`(총 2px) |
| Invalid | `border-danger-fg`, 포커스 중이면 2px |
| Read-only | `bg-surface-subtle` |
| Disabled | `bg-surface-muted` · `border-border` · 글자 `fg-disabled` |

- 높이는 `h-control-md`(36px). 다른 높이는 `className="h-control-lg"`처럼 준다. 모바일 단독 입력칸은 `h-control-xl`(48px)을 권장한다.
- Select 트리거 · DatePicker 트리거 · Combobox 입력도 같은 규칙을 쓴다.
- 테두리는 입력칸의 유일한 경계라 3:1이 필요하다(WCAG 1.4.11). 포커스를 `ring` 색(기본 테두리와 같은 회색 500)으로 두면 두께만 달라져 구분이 약해서, 포커스는 `fg`로 진하게 바꾼다.

## Checkbox · RadioGroup · Switch

체크박스 · 라디오는 20px(`size-5`), 체크 아이콘 16px, 라디오 점 8px다. shadcn 기본 16px는 글자 옆에서 작아 보여 키웠다.

| 컨트롤 | 꺼짐 | 켜짐 | 비활성 |
|---|---|---|---|
| Checkbox | `border-border-control` · `bg-surface` | `bg-brand-primary` + `brand-on-primary` 체크(일부 선택은 가로줄) | `bg-surface-muted` · 체크 `fg-disabled` |
| Radio | 같다 | `bg-brand-primary` + `brand-on-primary` 점 | 같다 |
| Switch | 트랙 `border-strong` + 흰 손잡이(`brand-on-dark`) | 트랙 `brand-primary` + 손잡이 `brand-on-primary` | 투명도 40% |

- 체크박스 · 라디오의 `border-control`은 배경 · 면과 3:1이다. 꺼짐 상태는 테두리가 컨트롤의 유일한 모양이라 3:1이 필요하다.
- 선택한 체크박스 · 라디오 면: 입력색 그대로라 밝은 입력색에서는 배경 대비 3:1 미만. 선택 상태는 면 위의 체크 · 점(4.5:1 이상)으로 전달.
- 꺼진 스위치의 트랙은 3:1의 예외로 옅게 둔다(밝은 화면 약 1.5:1). 진한 회색은 켜진 것보다 눈에 띈다. 켜짐과 꺼짐은 손잡이 위치와 옆 라벨이 함께 전한다.
- 선택한 체크박스 · 라디오와 켜진 스위치는 주요 버튼과 배경색 · 그 위의 색이 같다([brand.md](../brand.md) 4절). 상태는 체크 · 점 · 손잡이 위치가 함께 전달한다.
- 가격 · 혜택을 비교하며 고르면 점 라디오 대신 `RadioGroupCard`를 쓴다([choose.md](choose.md)).
- 기본은 체크 안 함 · 꺼짐이다. 유료 · 동의 항목을 미리 선택해 두지 않는다([compliance.md](../compliance.md) 2절).

## Select · Combobox

- 옵션 목록은 `bg-surface` · `border-border`, 하이라이트 `surface-hover`, 선택 표시는 회색 체크(`fg`)다. 브랜드 색을 쓰지 않는다.
- 이름만으로 고르기 어려우면 `SelectItem`에 `description`(설명)과 `trailing`(가격 · 남은 수량)을 준다. 닫힌 칸에는 이름만 남는다.
- 항목이 많거나 입력해서 찾아야 하면 Combobox, 10개 안팎이면 Select를 쓴다. 여러 개 선택은 `ComboboxChips`.
- 검색 결과 없음 문구는 `ComboboxEmpty` children으로 준다.
- 아이콘만 있는 버튼의 이름은 `ComboboxInput`의 `triggerLabel`(「팀 목록 열기」) · `clearLabel`, `ComboboxChip`의 `removeLabel`(「디자인 지우기」)로 준다.

## Calendar · DatePicker

```tsx
<DatePicker value={date} onValueChange={setDate} placeholder="날짜 선택" />
```

- 기본 locale은 한국어(일요일 시작, 「2026년 12월 20일」). 다른 언어는 `locale`, 다른 표기는 `formatDate`로 준다.
- 날짜를 고르면 달력을 닫는다.
- 선택한 날은 `selected` + `on-selected`, 오늘 · 기간 중간은 `surface-muted`다.
- `highlightSunday`는 일요일을, `holidays`는 받은 날짜를 `date-holiday` 색으로 칠한다. 공휴일 목록은 해마다 달라 프로젝트가 넣는다.

기간은 `DateRangePicker`를 쓴다.

```tsx
<DateRangePicker value={range} onValueChange={setRange} placeholder="기간 선택"
  startLabel="시작일" endLabel="종료일" applyLabel="적용하기"
  incompleteMessage="종료일을 골라 주세요" />
```

- 두 달을 나란히 보여 주고(좁으면 위아래) 고른 날 아래에 시작 · 끝 이름을 붙인다.
- 고르는 동안은 초안이다. 「적용하기」를 눌러야 값이 바뀌고, 닫으면 앞의 값으로 돌아간다. 한쪽만 고르고 누르면 버튼을 막지 않고 `incompleteMessage`로 알린다.
- 며칠인지 세지 않게 `formatRange`로 「12.22~12.24 · 3일」처럼 계산한 값을 함께 보여 준다.

## 칸 옆 버튼 · 단위

- 「인증번호 받기」 · 「재전송」은 칸 **옆**에 `outline` 버튼으로 둔다. 칸이 너무 좁아지면 `code-field`는 버튼을 아랫줄로 내린다. `secondary`는 비활성 버튼과 바탕색이 같아 눌리지 않는 것처럼 보인다. 높이는 칸과 같게 맞춘다. 주소는 `address-field`를 쓴다([korean-input.md](korean-input.md)). 칸 안의 버튼은 「적용」처럼 짧은 것만 둔다.
- 금액 · 개수는 `InputGroupAddon`으로 단위(원, 개)를 칸 안 오른쪽에 붙이고 숫자를 오른쪽으로 맞춘다. `inputMode="numeric"`으로 숫자 자판을 연다.
- 주소처럼 검색으로만 채우는 칸은 `readOnly`로 둔다. 비활성으로 두면 값이 제출되지 않는다.

## Agreement

- 「전체 동의」와 항목을 묶는다. 처음은 모두 해제, 일부만 고르면 「전체 동의」가 중간 상태다.
- 항목마다 `tag`로 (필수) · (선택)을 적고 `action`에 「보기」를 둔다. 선택 항목을 거부해도 된다고 아래에 적는다([compliance.md](../compliance.md) 2절).
- 필수 항목에 동의하지 않고 「다음」을 누르면 빠진 항목에 `aria-invalid`를 주고, 첫 항목으로 포커스를 옮기고, 묶음 아래에 `FieldError`로 할 일을 알린다. 항목을 체크하면 바로 지운다.

```tsx
function Terms() {
  const [agreed, setAgreed] = React.useState<string[]>([])

  return (
    <Agreement values={["terms", "marketing"]} value={agreed} onValueChange={setAgreed} aria-label="약관 동의">
      <AgreementAll>전체 동의</AgreementAll>
      <AgreementItem value="terms" tag="(필수)" action={<Button type="button" variant="link" size="sm" aria-label="이용약관 보기">보기</Button>}>
        이용약관 동의
      </AgreementItem>
      <AgreementItem value="marketing" tag="(선택)" action={<Button type="button" variant="link" size="sm" aria-label="광고성 정보 수신 동의 보기">보기</Button>}>
        광고성 정보 수신 동의
      </AgreementItem>
    </Agreement>
  )
}
```

## SearchField

- 옅은 회색 면(`solid`)이 기본이라 폼 입력칸과 구분된다. 회색 면 위에 둘 때는 `outline`을 쓴다.
- `scope`에 `Chip`을 넣으면 검색 범위가 보이고, 지우면 전체에서 찾는다. 추천 검색어는 입력 아래 `Chip` 줄로 둔다.
- 0건이면 `Empty`로 다른 검색어나 필터 초기화를 준다.

## Slider · SegmentedControl

- `Slider`는 대강 맞추는 도구다. 정확한 값이 필요하면 최소 · 최대 입력칸을 함께 두고 금액의 기준(12개월 이용권 등)을 적는다. 손잡이마다 `thumbLabels`를 준다.
- `SegmentedControl`은 값 하나를 고른다(기간 · 단위, 2~6개). 화면 내용을 바꾸는 것은 `tabs`다.

## 제출(검증 · 중복 제출 · 첫 오류 포커스)

검증 시점은 서비스마다 다르다. iduk/ds는 다음으로 정한다.

1. **제출 버튼은 비활성으로 두지 않는다.** 왜 안 눌리는지 알 수 없다. 처음 제출할 때 검증한다. 다 채우기 전에는 버튼을 회색으로 두는 앱도 있지만, 여기서는 켜 두고 누르면 무엇이 빠졌는지 반드시 보여 준다.
2. 제출하면 **첫 오류 칸으로 포커스를 옮긴다.** 오류가 난 칸은 `aria-invalid="true"`와 `Field data-invalid`, 오류 문구는 `FieldError`(`role="alert"`)로 알린다. 문구가 하단 버튼(`action-bar`)에 가려지면 `scrollIntoView({ block: "nearest" })`로 문구까지 화면 안에 올린다.
3. 오류가 난 칸만 입력 중에 다시 검증하고, 고치면 오류를 바로 지운다.
4. 제출 중에는 `Button loading`으로 중복 제출을 막는다. 끝나면 성공은 Toast, 실패는 화면 안(Field · Alert)에 남긴다.
5. 오류 문구는 규칙이나 해야 할 일을 말한다(「6자 이상 16자 이하」, 「이메일을 입력해 주세요」). 탓하지 않는다.
6. 입력 폭 전체의 제출 버튼(`xl`)을 폼 맨 아래에 하나만 둔다. 하단 고정(`action-bar`)에 두면 폼 밖이 되므로 `type="submit" form="<폼 id>"`로 잇는다.

직접 검증해 `FieldError`로 보이는 폼에는 `noValidate`를 준다. 없으면 `required`가 있는 칸과 `format-input` · `split-input` · `code-field`(`pattern`이 있다)에서 브라우저 말풍선이 먼저 뜨고 제출이 시작되지 않는다.

```tsx
function NameForm() {
  const [name, setName] = React.useState("")
  const [error, setError] = React.useState("")
  const [failed, setFailed] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const input = React.useRef<HTMLInputElement>(null)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (saving) return
    if (!name.trim()) {
      setError("이름을 입력해 주세요")
      input.current?.focus()
      return
    }
    setSaving(true)
    setFailed(false)
    try {
      await save(name) // 프로젝트의 요청 함수
      toast.success("저장했어요", { id: "save" })
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-section">
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="name">이름</FieldLabel>
        <Input
          ref={input}
          id="name"
          required
          placeholder="이름을 입력해 주세요"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (e.target.value.trim()) setError("")
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "name-error" : undefined}
        />
        {error && <FieldError id="name-error">{error}</FieldError>}
      </Field>
      {failed && (
        <Alert variant="danger">
          <OctagonXIcon />
          <AlertTitle>저장하지 못했어요</AlertTitle>
          <AlertDescription>잠시 뒤 다시 저장해 주세요</AlertDescription>
        </Alert>
      )}
      <Button type="submit" size="xl" className="w-full" loading={saving}>저장</Button>
    </form>
  )
}
```

react-hook-form이면 `shouldFocusError`(기본값 true)가 2를 맡고, `mode: "onSubmit"` · `reValidateMode: "onChange"`가 1 · 3을 맡는다.

```tsx
const form = useForm({ mode: "onSubmit", reValidateMode: "onChange" })
<form onSubmit={form.handleSubmit(save)}>
  <Field data-invalid={!!errors.email}>
    <FieldLabel htmlFor="email">{label}</FieldLabel>
    <Input id="email" placeholder={hint} aria-invalid={!!errors.email} {...form.register("email")} />
    {errors.email && <FieldError>{errors.email.message}</FieldError>}
  </Field>
  <Button type="submit" size="xl" className="w-full" loading={form.formState.isSubmitting}>{submit}</Button>
</form>
```

직접 만들 때는 제출 뒤 `form.querySelector('[aria-invalid="true"]')?.focus()`로 첫 오류 칸에 포커스를 준다. `aria-invalid`가 그려진 뒤에 불러야 한다(`flushSync`나 `requestAnimationFrame`). 약관 항목은 `AgreementItem`에 준 `aria-invalid`가 체크박스에 걸려 같은 방법으로 찾는다.
