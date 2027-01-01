# 국내용 입력

`format-input` · `split-input` · `code-field` · `address-field` · `social-button`. 가입, 본인 확인, 결제에서 쓰는 입력이다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/format-input @iduk-ds/split-input @iduk-ds/code-field @iduk-ds/address-field @iduk-ds/social-button
```

`@iduk-ds/theme` 토큰이 필요하다. `social-button`은 설치할 때 각 회사가 정한 색과 카카오 모서리 값을 프로젝트 CSS에 함께 넣는다.

## 어느 것을 쓰나

| 하려는 일 | 쓰는 것 | 쓰지 않는 것 |
|---|---|---|
| 생년월일 · 휴대폰 번호 · 사업자등록번호를 받는다 | `format-input` | 칸을 나눈 `split-input`, 달력(`date-picker`), 연도 `select` |
| 카드 번호처럼 일부 칸을 가려서 받는다 | `split-input` | `input` 여러 개를 직접 늘어놓기 |
| 형식이 없는 숫자 하나 | `input`(`inputMode="numeric"`) | `format-input` |
| 문자로 보낸 인증번호를 받는다 | `code-field` | 남은 시간을 직접 붙인 `input` |
| 우편번호와 주소를 받는다 | `address-field` | 주소 전체를 `textarea`로 |
| 다른 회사 계정으로 로그인한다 | `social-button` | `button`에 그 회사 색을 입히기 |

## 높이

`format-input` · `split-input` · `code-field` · `address-field`는 `size`로 칸과 버튼의 높이를 함께 바꾼다. 휴대폰 화면에서는 `size="xl"`(52px)을 쓰고, 같은 폼의 `Input`에는 `className="h-control-xl"`을 줘 높이를 맞춘다.

## 힌트

`format-input` · `code-field` · `split-input`의 칸은 `placeholder`가 필수다. 인증번호는 「숫자 6자리」, 카드 번호는 칸마다 「0000」이다. `address-field`는 `labels`를 힌트로도 쓰고, 상세 주소는 `placeholders={{ detail: "예: 101동 202호" }}`로 예시를 보인다. 검색 모양은 칸 이름을 화면에 보인다. 다른 칸의 기준은 [form.md](form.md) 「입력 힌트」에 있다.

## 숫자 형식 입력

- 한 칸에 숫자만 치면 점과 하이픈이 자동으로 들어간다. `format`의 0이 숫자 자리다.

| 받는 값 | `format` | `placeholder` | `autoComplete` |
|---|---|---|---|
| 생년월일 | `0000.00.00` | 예: 19900101 | `bday` |
| 휴대폰 번호 | `000-0000-0000` | 숫자만 입력해 주세요 | `tel-national` |
| 사업자등록번호 | `000-00-00000` | 숫자 10자리 | 없음 |
| 금액 | `#,###` | 금액을 입력해 주세요 | 없음 |

- 값은 점과 하이픈을 뺀 숫자다(`"19900101"`). 서버에 다른 모양이 필요하면 프로젝트에서 바꾼다.
- 휴대폰 번호에 `tel`을 쓰면 국가 번호(+82)까지 채워져 자릿수가 어긋날 수 있다. `tel-national`을 쓴다.
- 휴대폰 번호가 +82로 시작하면 0으로 바꾼다. 붙여넣기, 자동 완성, 처음 값에 똑같이 적용한다(`+82 10-1234-5678` → `010-1234-5678`).
- 지역 번호처럼 자릿수가 달라지는 전화번호에는 쓰지 않는다. `input`으로 받는다.

### 생년월일

- **한 칸에 8자리로 받는다.** 숫자 자판에서 이어서 치면 끝나고, 칸을 옮겨 다니지 않는다. 연 · 월 · 일로 칸을 나누거나 달력 · 연도 목록에서 고르게 하지 않는다.
- 여섯 자리(900101)가 아니라 여덟 자리인 이유는 1900년대와 2000년대를 구분하기 위해서다. 앞 두 자리가 19나 20이 아니면 바로 알린다.
- 있는 날짜인지는 프로젝트에서 확인한다. 8자리를 채우거나 칸을 떠날 때 `aria-invalid`와 `FieldError`로 알린다.

**근거**: 정부 디자인 시스템(KRDS)은 연 · 월 · 일을 나눈 입력을 「가장 효율성이 낮은 입력 방식」으로 보고, 생년월일에 날짜 선택기를 쓰지 말라고 한다([날짜 입력](https://www.krds.go.kr/html/site/component/component_09_01.html), [전체 안내](https://www.krds.go.kr/html/site/global/global_01.html)). 국내에서는 날짜를 연 · 월 · 일 순서로만 써서 한 칸으로 충분하다.

### 만 14세 미만

생년월일이 만 14세 미만이면 법정대리인 동의 화면으로 이어 준다. 컴포넌트는 값을 알려 줄 뿐이고 나이 계산과 다음 화면은 프로젝트에서 정한다. 생년월일을 입력한 것만으로는 동의가 확인되지 않는다. 확인 방법은 [compliance.md](../compliance.md) 4절을 따른다.

## 분할 입력

- 카드 번호처럼 일부 칸만 가려야 할 때 쓴다. 가릴 칸에 `mask`를 준다.
- 항목 이름은 `FieldLabel`이 맡는다. `id`는 첫 칸에 붙고, `aria-labelledby`로 묶음 이름을 잇는다. 칸마다 `label`이 따로 읽힌다.
- 숫자만 받는다. 칸이 차면 다음 칸으로 가고, 빈 칸에서 지우기를 누르면 앞 칸의 마지막 글자를 지운다. 붙여넣으면 칸마다 나눠 담는다. 전체 번호는 처음부터 모두 바꾸고, 일부만 붙이면 값이 있는 칸은 덮어쓰지 않는다.
- 값은 칸 순서대로 담은 배열이다(`["0000", "0000", "0000", "0000"]`). 자릿수가 맞는지는 프로젝트에서 확인하고 `aria-invalid`와 `FieldError`로 알린다.
- **주민등록번호 입력은 만들지 않는다.** 법령에 근거가 있을 때만 받을 수 있다([compliance.md](../compliance.md) 4절).

## 인증번호 입력

- 흐름: 휴대폰 번호 입력 → 「인증번호 받기」 → 인증번호 칸과 남은 시간 → 6자리를 채우면 확인.
- 남은 시간은 `useCountdown`으로 세어 `remaining`에 넘긴다. 끝나는 시각을 기준으로 세므로 다른 앱에 갔다 와도 시간이 맞다.
- 시간 표시는 `role="timer"`라 초마다 읽지 않는다.
- 틀린 횟수와 만료는 `FieldError`로, 할 일을 먼저 쓰고 이유를 뒤에 쓴다(「인증번호를 다시 받아 주세요. 입력 시간이 지났어요」). 시간이 다 되면 `onComplete`를 부르지 않는다. 시간이 다 되면 `00:00`이 `danger` 색으로 바뀌지만 색만으로 알리지 않는다.
- 버튼 글자는 「재전송」으로 쓴다. 국내 앱은 재전송이 가장 많고 재요청 · 다시 받기도 쓴다. 대기 시간은 기본으로 두지 않는다.
- 재전송을 잇달아 누르지 못하게 하려면 `CodeFieldResend`에 `wait`를 주고 글자를 함수로 넘긴다. 기다리는 동안 버튼은 눌리지 않고 「24초 후 재전송」처럼 남은 초를 보여 준다. 글자에 이유가 보이므로 오류 문구를 따로 두지 않는다. `disabled`가 아니라 `aria-disabled`라 키보드 포커스는 받는다.
- 「인증번호 받기」 버튼은 번호를 넣기 전에도 비활성으로 두지 않는다. 번호 없이 누르면 `FieldError`로 알린다([rules.md](../rules.md) 5절).

번호를 받고 인증번호를 확인하는 흐름은 이렇게 조립한다.

```tsx
import { CodeField, CodeFieldResend, useCountdown } from "@/components/ui/code-field"

function PhoneCheck() {
  const [phone, setPhone] = React.useState("")
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState("")
  const { remaining, start } = useCountdown()
  const sent = remaining !== undefined
  const expired = remaining === 0

  function send() {
    if (phone.length !== 11) return setError("휴대폰 번호 11자리를 입력해 주세요")
    setError("")
    setCode("")
    requestCode(phone) // 프로젝트의 요청 함수
    start(180)
  }

  return (
    <FieldGroup>
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="phone">휴대폰 번호</FieldLabel>
        <div className="flex flex-wrap gap-2">
          <FormatInput
            id="phone"
            size="xl"
            className="min-w-40 flex-1" // 좁으면 버튼이 아랫줄로 내려가 번호가 잘리지 않는다
            format="000-0000-0000"
            placeholder="숫자만 입력"
            autoComplete="tel-national"
            value={phone}
            onValueChange={setPhone}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "phone-error" : undefined}
          />
          {!sent && <Button type="button" variant="outline" size="xl" onClick={send}>인증번호 받기</Button>}
        </div>
        {error && <FieldError id="phone-error">{error}</FieldError>}
      </Field>
      {sent && (
        <Field data-invalid={expired || undefined}>
          <FieldLabel htmlFor="code">인증번호</FieldLabel>
          <CodeField
            id="code"
            size="xl"
            placeholder="숫자 6자리"
            value={code}
            onValueChange={setCode}
            remaining={remaining}
            timerLabel="남은 시간"
            onComplete={verify} // 프로젝트의 확인 함수
            aria-invalid={expired || undefined}
            aria-describedby={expired ? "code-error" : undefined}
          >
            <CodeFieldResend onClick={send}>재전송</CodeFieldResend>
          </CodeField>
          {expired && <FieldError id="code-error">인증번호를 다시 받아 주세요. 입력 시간이 지났어요</FieldError>}
        </Field>
      )}
    </FieldGroup>
  )
}
```

## 주소 입력

- **처음에는 검색 줄 하나만 보인다**(`layout="search"`, 기본). 누르면 `onSearch`를 부르고, 고른 주소가 `value`에 들어오면 주소를 글자로 보이고 「변경」 버튼과 상세 주소 칸을 연다. 직접 쓸 수 없는 우편번호 · 기본 주소를 빈칸으로 보여 주지 않는다.
- 칸을 모두 펼친 폼(`layout="split"`)은 PC의 회원 정보처럼 칸이 많은 화면에서만 쓴다. 우편번호와 기본 주소는 읽기 전용이고, 누르거나 Enter를 누르면 검색이 열린다.
- 항목 이름은 `FieldLabel`이 맡고, `aria-labelledby`로 묶음의 이름을 잇는다. 라벨의 `htmlFor`는 처음에는 검색 줄, 고른 뒤에는 상세 주소 칸을 가리킨다.
- `required`를 주면 주소를 고르지 않은 채 폼을 제출할 수 없다. 상세 주소는 비어 있어도 된다.
- 오류는 `AddressField`에 `aria-invalid`와 `aria-describedby`를 준다.
- 「변경」 버튼은 `size`와 관계없이 작은 버튼(`sm`)이다. 고른 주소보다 눈에 띄지 않게 한다.
- 주소는 꼭 필요한 화면에서만 받는다. 가입 단계에 넣지 않는다.
- **우편번호 검색 창은 프로젝트에서 연결한다.** 검색 서비스를 골라 결과를 `value`에 넣는다. 서비스의 이용 약관은 직접 확인한다.
- 좁은 화면에서는 검색 창을 전체 화면 `dialog`(`mobile="fullscreen"`)나 `bottom-sheet`로 연다. 서비스가 창 아래에 두는 로고와 안내가 잘리거나 가려지지 않게 높이를 확보한다. 카카오 우편번호 서비스는 아래쪽 로고를 가리면 안 된다.
- 검색 줄은 `DialogTrigger`가 아니라서 모달을 닫으면 포커스가 사라진다. `onCloseAutoFocus`에서 `preventDefault` 한 뒤, 주소를 골랐으면 `detailRef`로 상세 주소에, 그냥 닫았으면 `onSearch`가 넘긴 버튼에 포커스를 준다.

```tsx
function AddressInput() {
  const [address, setAddress] = React.useState({ postcode: "", address: "", detail: "" })
  const [open, setOpen] = React.useState(false)
  const opener = React.useRef<HTMLButtonElement | null>(null)
  const detail = React.useRef<HTMLInputElement>(null)
  const picked = React.useRef(false)

  // 검색 서비스에서 주소를 고르면 부른다
  function pick(postcode: string, road: string) {
    picked.current = true
    setAddress({ postcode, address: road, detail: "" })
    setOpen(false)
  }

  return (
    <Field>
      <FieldLabel htmlFor="address" id="address-label">주소</FieldLabel>
      <AddressField
        id="address"
        aria-labelledby="address-label"
        size="xl"
        value={address}
        onValueChange={setAddress}
        detailRef={detail}
        onSearch={(trigger) => {
          opener.current = trigger
          picked.current = false
          setOpen(true)
        }}
        labels={{ postcode: "우편번호", address: "기본 주소", detail: "상세 주소" }}
        placeholders={{ detail: "예: 101동 202호" }}
        searchLabel="주소 검색"
        changeLabel="변경"
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          mobile="fullscreen"
          closeLabel="닫기"
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            ;(picked.current ? detail : opener).current?.focus()
          }}
        >
          <DialogHeader>
            <DialogTitle>주소 검색</DialogTitle>
          </DialogHeader>
          {/* 프로젝트에서 고른 우편번호 검색 서비스를 여기에 두고, 결과를 pick 에 넘긴다 */}
        </DialogContent>
      </Dialog>
    </Field>
  )
}
```

## 간편 로그인 버튼

색 · 심볼 · 모양 · 문구는 회사 규정을 따른다. 브랜드 입력(`primary` · `radius` · `font`)이 규정 값을 바꾸지 않는다. 높이, 여백, 놓는 위치는 우리 `button`과 같다.

| 회사 | 모서리 | 색 | 문구 | 심볼과 그 밖 |
|---|---|---|---|---|
| 카카오 | 12px 고정 | 배경 `#FEE500`, 심볼 `#000`, 글자 `#000` 85% | 「카카오 로그인」, 줄이면 「로그인」 | 심볼을 빼거나 바꾸지 않는다. 글자 자간 · 크기를 바꾸지 않는다. 글자 높이는 버튼 높이의 1/3 이하. 다른 로그인 버튼을 강조하지 않는다 |
| 애플 | 우리 `button`과 같다 | 검정, 흰색, 테두리 있는 흰색. 로고와 글자는 같은 색 | 한국어 「Apple로 로그인」 등 Apple이 옮긴 문구. 원문은 Sign in · Sign up · Continue with Apple | 로고는 애플이 주는 파일만. 최소 140 × 30. 다른 로그인 버튼보다 작지 않게 |
| 구글 | 우리 `button`과 같다(직사각형 · 알약 허용) | 흰색(테두리 `#747775`), `#F2F2F2`, `#131314`(테두리 `#8E918F`) | 「Google 계정으로 로그인」 · 가입 · 계속. 「Google」만 쓰지 않는다 | G 로고는 표준 색. 직접 만든 아이콘 금지. 글꼴 Roboto Medium 14/20. 다른 로그인 버튼과 같은 크기 |

- **심볼 파일은 각 회사에서 받아 `icon`에 넣는다.** 직접 그리지 않는다.
- 애플 버튼 문구는 위 세 가지만 쓰고, 한국어 화면은 Apple이 옮긴 문구를 쓴다(「Apple로 로그인」).
- 구글 글꼴은 Roboto를 화면에서 불러야 규정대로 보인다. 부르지 않으면 시스템 글꼴로 나온다.
- 여러 개를 놓을 때는 `SocialButtonGroup`으로 같은 폭 · 높이로 쌓는다. 묶음 안에서는 버튼마다 준 `size`를 쓰지 않는다.
- 글자 크기는 높이를 따른다: 40px 버튼은 14px, 52px 버튼은 16px. 카카오의 1/3 규정과 구글의 40px 버튼 · 14px 글자를 함께 지키는 값이다.
- 애플 버튼은 140px보다 좁아지지 않는다. 버튼을 좁은 칸에 나란히 넣지 않는다.
- 애플의 기본 `tone="auto"`는 밝은 화면에서 검정, 어두운 화면에서 흰색이다. `light-dark()`를 모르는 브라우저(Safari 17.4 이하 등)에서는 검정으로만 나온다.

**출처**(2026-12-25 확인)

- 카카오 로그인 디자인 가이드: https://developers.kakao.com/docs/ko/kakaologin/design-guide
- Apple Human Interface Guidelines, Sign in with Apple: https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple
- Google 로그인 브랜드 가이드라인: https://developers.google.com/identity/branding-guidelines?hl=ko

회사 규정은 바뀐다. 쓰기 전에 위 문서를 다시 확인한다.
