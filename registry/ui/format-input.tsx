// @iduk-ds format-input v0.3.0
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"
import { inputBase } from "@/components/ui/input"

/*
 * 숫자 형식 입력. 한 칸에 숫자만 치면 점 · 하이픈 · 띄어쓰기가 자동으로 들어간다(생년월일, 휴대폰 번호, 사업자등록번호).
 *
 * 쓰는 법
 * - format 의 0 이 숫자 자리고 나머지 글자는 구분 글자다: "0000.00.00", "000-0000-0000", "000-00-00000".
 * - 금액은 format="#,###" 이다. 치는 동안 세 자리마다 쉼표가 들어간다. 자릿수는 maxDigits(기본 12)까지고 앞에 친 0 은 지운다.
 *   단위는 InputGroup 안에 넣고 InputGroupAddon 으로 붙인다.
 *     <InputGroup>
 *       <FormatInput id="amount" format="#,###" placeholder="금액을 입력해 주세요" className="text-right" onValueChange={...} />
 *       <InputGroupAddon align="inline-end">원</InputGroupAddon>
 *     </InputGroup>
 * - 항목 이름 · 안내 · 오류 문구는 Field 가 맡는다. 이 컴포넌트는 칸만 그린다.
 *     <Field>
 *       <FieldLabel htmlFor="birth">생년월일</FieldLabel>
 *       <FormatInput id="birth" format="0000.00.00" placeholder="예: 19900101" autoComplete="bday" onValueChange={...} />
 *     </Field>
 * - 값은 구분 글자를 뺀 숫자다("19900101"). name 을 주면 숫자만 담은 숨은 입력이 하나 생겨 폼 제출에 쓸 수 있다.
 * - 있는 날짜인지, 있는 번호인지는 프로젝트에서 확인하고 aria-invalid 와 FieldError 로 알린다.
 *
 * 동작
 * - 숫자 자판이 뜬다. 숫자가 아닌 글자는 들어가지 않고, 자릿수를 다 채우면 더 들어가지 않는다.
 * - 구분 글자는 다음 숫자를 칠 때 들어간다. 먼저 넣어 두면 지우기를 두 번 눌러야 숫자가 지워진다.
 * - 구분 글자 바로 뒤에서 지우면 그 앞 숫자가 지워진다. 가운데를 고쳐도 커서가 끝으로 튀지 않는다.
 * - 붙여넣기와 자동 완성은 숫자만 남기고, 자릿수를 넘으면 뒤를 자른다(1990-01-01 → 1990.01.01). 전화번호(11자리이거나 autoComplete 가 tel 인 칸)의 +82 는 0 으로 바꾼다(+82 10-1234-5678 → 010-1234-5678).
 * - 덜 채운 값은 폼을 제출할 때 브라우저가 알린다(pattern).
 *
 * 칸을 나누지 않는 이유: 한 번에 외우는 값이라 칸을 나누면 옮겨 다니는 일이 늘어난다. 칸마다 따로 가려야 하는 카드 번호만
 * split-input 을 쓴다.
 */
const SIZE = {
  default: "h-control-md",
  lg: "h-control-lg",
  xl: "h-control-xl",
} as const

type FormatInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "maxLength" | "pattern" | "size" | "placeholder"
> & {
  /** 빈 칸에 보이는 힌트. 자릿수나 예시를 적는다(예: 숫자만 입력해 주세요, 예: 19900101) */
  placeholder: string
  /** 보이는 모양. 금액은 "#,###". 그 밖에는 0 은 숫자 자리, 나머지는 구분 글자. 1~9 는 넣지 않는다(입력한 숫자와 구분되지 않는다). 예: "0000.00.00" */
  format: string
  /** format="#,###" 일 때 칠 수 있는 자릿수. 기본 12(천억 단위) */
  maxDigits?: number
  /** 구분 글자를 뺀 숫자(제어). 예: "19900101" */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** 자릿수를 다 채우면 불린다. 다 채운 값을 다른 값으로 바꿔도 다시 불린다 */
  onComplete?: (value: string) => void
  size?: keyof typeof SIZE
}

const AMOUNT = "#,###"

const digitsOf = (text: string) => text.replace(/\D/g, "")

/** 연락처에서 복사한 국가 번호를 국내 번호로 바꾼다. "+82 10-1234-5678" → "010-1234-5678" */
const localPhone = (text: string) => text.replace(/^\s*\+82[\s-]*(?:\(0\)|0)?/, "0")

/** 자릿수를 다 채웠는지 브라우저가 검사할 정규식. "0000.00.00" → "[0-9]{4}\.[0-9]{2}\.[0-9]{2}" */
const patternOf = (format: string) => format.replace(/0+|[.*+?^${}()|[\]\\/]/g, (part) => (part[0] === "0" ? `[0-9]{${part.length}}` : `\\${part}`))

/** 숫자를 format 모양으로 바꾼다. 구분 글자는 뒤에 숫자가 있을 때만 넣는다. formatDigits("199001", "0000.00.00") → "1990.01" */
function formatDigits(digits: string, format: string) {
  if (format === AMOUNT) return digits.replace(/\B(?=(\d{3})+$)/g, ",")
  let out = ""
  let used = 0
  for (const char of format) {
    if (used >= digits.length) break
    out += char === "0" ? digits[used++] : char
  }
  return out
}

/** 숫자 count 개를 지난 자리. 커서를 되돌릴 때 쓴다 */
function caretAfter(text: string, count: number) {
  if (count <= 0) return 0
  let seen = 0
  for (let i = 0; i < text.length; i += 1) {
    if (/\d/.test(text[i])) seen += 1
    if (seen === count) return i + 1
  }
  return text.length
}

function FormatInput({
  format,
  maxDigits = 12,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  size = "default",
  name,
  form,
  disabled,
  className,
  ...props
}: FormatInputProps) {
  const amount = format === AMOUNT
  const total = amount ? maxDigits : format.split("0").length - 1
  const phone = (!amount && total === 11) || /\btel\b/.test(props.autoComplete ?? "")
  // 금액은 앞의 0 을 지운다("0120" → "120"). 하나만 친 0 은 남긴다
  const read = (raw: string) => (amount ? digitsOf(raw).replace(/^0+(?=\d)/, "") : digitsOf(phone ? localPhone(raw) : raw))
  const [inner, setInner] = React.useState(defaultValue)
  const current = read(value ?? inner).slice(0, total)
  const text = formatDigits(current, format)

  const change = (event: React.ChangeEvent<HTMLInputElement>) => {
    const el = event.currentTarget
    const inputType = (event.nativeEvent as InputEvent).inputType ?? ""
    const typed = el.value.slice(0, el.selectionStart ?? el.value.length)
    // 붙여넣은 금액의 소수점 아래는 버린다(12,900.00 → 12,900). 하나씩 치는 점은 그냥 무시한다
    // 자동 완성은 insertText 로 한꺼번에 들어오기도 해 길이도 함께 본다
    const typing = /^(insert(Composition)?Text$|delete)/.test(inputType)
    const pasted = amount && (!typing || el.value.length - text.length > 1) ? el.value.replace(/\.\d*(?=\D*$)/, "") : el.value
    let next = read(pasted)
    // 금액은 앞쪽 0 이 지워질 수 있어 커서 뒤에 남은 숫자로 자리를 센다
    let caret = amount ? Math.max(0, next.length - digitsOf(pasted.slice(typed.length)).length) : read(typed).length

    if (next === current && el.value.length < text.length && inputType.startsWith("delete")) {
      // 구분 글자만 지워졌다. 지우려던 쪽의 숫자를 지운다
      const at = inputType.endsWith("Forward") ? caret : caret - 1
      if (at >= 0) next = next.slice(0, at) + next.slice(at + 1)
      caret = Math.max(at, 0)
    } else if (next.length > total && current.length === total && /^insert(Composition)?Text$/.test(inputType)) {
      // 다 찬 값의 가운데에 더 친 숫자는 버린다. 밀어 넣으면 끝 숫자가 사라진다
      next = current
      caret -= 1
    }
    next = next.slice(0, total)

    // 칸의 글자와 커서를 먼저 맞춘다. 다시 그릴 때 글자가 같아 커서가 끝으로 튀지 않는다
    const nextText = formatDigits(next, format)
    el.value = nextText
    const position = caretAfter(nextText, caret)
    // 자동 완성은 포커스가 없는 칸도 채운다. 그때 커서를 옮기면 Safari 가 포커스를 이 칸으로 가져온다
    if (el.ownerDocument.activeElement === el) el.setSelectionRange(position, position)

    if (next === current) return
    if (value === undefined) setInner(next)
    onValueChange?.(next)
    if (!amount && next.length === total) onComplete?.(next)
  }

  return (
    <>
      <input
        data-slot="format-input"
        inputMode="numeric"
        autoComplete="off"
        pattern={amount ? undefined : patternOf(format)}
        {...props}
        type="text"
        form={form}
        disabled={disabled}
        value={text}
        onChange={change}
        className={cn(inputBase, SIZE[size], "px-control-pad-md py-1 tabular-nums", className)}
      />
      {name && <input type="hidden" name={name} form={form} disabled={disabled} value={current} />}
    </>
  )
}

export { FormatInput, formatDigits, type FormatInputProps }
