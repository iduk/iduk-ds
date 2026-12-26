// @iduk-ds split-input v0.2.0
"use client"

import * as React from "react"
import { flushSync } from "react-dom"

import { cn } from "@/lib/ds"
import { inputBase } from "@/components/ui/input"

/*
 * 분할 입력. 칸이 나뉜 숫자 값(카드 번호 네 칸)을 「한 항목」으로 다룬다.
 * 생년월일 · 휴대폰 번호 · 사업자등록번호는 칸을 나누지 않고 format-input 한 칸으로 받는다.
 *
 * 쓰는 법
 * - segments 로 칸을 정한다: { label(칸 이름), length(글자 수), placeholder(힌트), suffix(단위), mask(가림) }.
 *   칸 너비는 length 에 비례해 한 줄을 채운다(고정 너비를 쓰지 않아 320px 에서도 넘치지 않는다).
 * - 항목 이름은 Field 의 라벨이 맡는다: <FieldLabel htmlFor="card">카드 번호</FieldLabel> + <SplitInput id="card" aria-labelledby=... />.
 *   id 는 첫 칸에 붙어 라벨을 눌러도 첫 칸으로 간다. 칸마다 label 이 따로 읽힌다(「카드 번호, 첫 번째 칸」).
 * - 값은 칸 순서대로 담은 배열이다(value · defaultValue · onValueChange). 다 채우면 onComplete 가 불린다.
 *   name 을 주면 이어 붙인 값을 담은 숨은 입력이 하나 생겨 폼 제출에 쓸 수 있다.
 *
 * 동작
 * - 숫자만 받는다. 숫자 자판이 뜨고(inputMode numeric) 숫자가 아닌 글자는 넣어도 들어가지 않는다.
 * - 칸이 가득 차면 다음 칸으로 넘어간다. 가득 찬 칸에 더 치면 넘친 글자가 빈 다음 칸에 들어간다. 값이 있는 칸은 덮어쓰지 않는다.
 * - 빈 칸에서 지우기(Backspace)를 누르면 앞 칸으로 가서 마지막 글자를 지운다. 방향키는 칸 끝에서 이웃 칸으로 넘어간다.
 * - 붙여넣기 · 자동 완성은 칸마다 나눠 담는다. 전체 자릿수 이상이면 어느 칸에서 붙여도 처음부터 모두 바꾸고 넘친 뒤는 자른다.
 *   전체보다 짧으면 커서 자리에 넣고 뒤의 빈 칸까지만 채운다.
 * - 칸에 들어가면 안의 글자가 모두 선택되어 바로 덮어쓸 수 있다.
 * - 오류는 aria-invalid, 오류 문구 연결은 aria-describedby 로 주면 모든 칸에 걸린다.
 *
 * 문구를 갖지 않는다(칸 이름 · 단위 · 힌트는 모두 받는다).
 */
type SplitInputSegment = {
  /** 칸 이름. 스크린 리더가 읽는다(예: 첫 번째 칸) */
  label: string
  /** 들어가는 글자 수. 가득 차면 다음 칸으로 넘어간다 */
  length: number
  /** 빈 칸에 보이는 힌트. 자릿수만큼 0을 적는다(예: 0000) */
  placeholder: string
  /** 칸 뒤에 붙는 글자(단위, 칸 사이 구분 글자). 장식이라 읽지 않는다 */
  suffix?: React.ReactNode
  /** 입력값을 점으로 가린다(카드 번호 가운데 칸) */
  mask?: boolean
}

const SIZE = {
  default: "h-control-md",
  lg: "h-control-lg",
  xl: "h-control-xl",
} as const

// 가림은 글자 모양만 바꾼다. type="password" 로 두면 브라우저의 비밀번호 저장 · 자동 채움이 끼어든다
const MASK = "[-webkit-text-security:disc] placeholder:[-webkit-text-security:none]"

type SplitInputProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  segments: SplitInputSegment[]
  /** 칸 순서대로 담은 값(제어). 예: ["0000", "0000", "0000", "0000"] */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** 모든 칸을 채우면 불린다. 다 채운 값을 다른 값으로 바꿔도 다시 불린다 */
  onComplete?: (value: string[]) => void
  /** 첫 칸의 id. Field 의 라벨(htmlFor)과 잇는다 */
  id?: string
  /** 주면 이어 붙인 값을 담은 숨은 입력이 하나 생긴다 */
  name?: string
  /** 첫 칸에만 건다(예: cc-number) */
  autoComplete?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  size?: keyof typeof SIZE
  "aria-invalid"?: boolean | "true" | "false"
  "aria-describedby"?: string
}

/** 칸 수와 자릿수에 맞춘다. 처음 값과 밖에서 준 값도 숫자만 남긴다 */
function pad(value: string[] | undefined, segments: SplitInputSegment[]) {
  return segments.map((s, i) => (value?.[i] ?? "").replace(/\D/g, "").slice(0, s.length))
}

function SplitInput({
  segments,
  value,
  defaultValue,
  onValueChange,
  onComplete,
  id,
  name,
  autoComplete,
  disabled,
  readOnly,
  required,
  size = "default",
  className,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  ...props
}: SplitInputProps) {
  const [inner, setInner] = React.useState(() => pad(defaultValue, segments))
  const values = pad(value ?? inner, segments)
  const refs = React.useRef<(HTMLInputElement | null)[]>([])
  const total = segments.reduce((sum, s) => sum + s.length, 0)

  const isComplete = (list: string[]) => list.every((v, i) => v.length >= segments[i].length)

  const commit = (next: string[]) => {
    if (next.every((v, i) => v === values[i])) return
    if (value === undefined) setInner(next)
    onValueChange?.(next)
    if (isComplete(next)) onComplete?.(next)
  }

  const focusSegment = (index: number, at: "start" | "end" | "all") => {
    const el = refs.current[index]
    if (!el) return
    el.focus()
    const end = el.value.length
    if (at === "all") el.select()
    else if (at === "end") el.setSelectionRange(end, end)
    else el.setSelectionRange(0, 0)
  }

  /** index 칸과 바로 이어지는 빈 칸에 들어가는 글자 수. 값이 있는 칸은 세지 않는다 */
  const room = (index: number) => {
    let size = segments[index].length
    for (let i = index + 1; i < segments.length && !values[i]; i += 1) size += segments[i].length
    return size
  }

  /** index 칸에서 시작해 글자를 칸마다 나눠 담는다. 넘친 글자는 다음 빈 칸으로 간다. bulk 는 붙여넣기 · 자동 완성처럼 한꺼번에 들어온 값 */
  const fill = (index: number, text: string, bulk: boolean) => {
    if (readOnly || disabled) return
    let rest = text.replace(/\D/g, "")
    const whole = bulk && rest.length >= total
    if (!whole && rest.length > room(index)) {
      // 찬 칸을 고치다 넘친 글자는 버린다. 밀어 넣으면 입력해 둔 숫자가 사라진다
      if (!bulk) return
      rest = rest.slice(0, room(index))
    }
    if (!rest) {
      // 지워서 빈 칸이 된 것만 반영한다. 숫자가 없는 글자를 넣은 것은 무시하고 원래 값을 둔다
      if (text === "") {
        const next = [...values]
        next[index] = ""
        commit(next)
      }
      return
    }
    let at = whole ? 0 : index
    const first = at
    const next = [...values]
    while (rest && at < segments.length) {
      next[at] = rest.slice(0, segments[at].length)
      rest = rest.slice(segments[at].length)
      at += 1
    }
    // 값을 먼저 그린 뒤 바로 포커스를 옮긴다. 늦게 옮기면 빠르게 친 다음 글자가 앞 칸에 들어간다
    flushSync(() => commit(next))
    // 채운 마지막 칸이 가득 찼으면 다음 칸으로, 아니면 그 칸의 끝으로 간다
    const last = Math.max(first, at - 1)
    if (next[last].length >= segments[last].length && last < segments.length - 1) focusSegment(last + 1, next[last + 1] ? "all" : "start")
    else if (last !== index) focusSegment(last, "end")
  }

  /** 칸 맨 앞에서 지우기: 칸이 비었으면 앞 칸의 마지막 글자를 지우고, 글자가 있으면 지우지 않고 앞 칸으로만 간다 */
  const eraseBack = (index: number) => {
    if (values[index] === "" && !readOnly) {
      const next = [...values]
      next[index - 1] = next[index - 1].slice(0, -1)
      commit(next)
    }
    focusSegment(index - 1, "end")
  }

  // 휴대폰 자판은 키 이름 없이 입력 이벤트만 보내기도 한다. 이때 빈 칸에서 지우기를 받는다(keydown 이 처리했으면 이 이벤트는 오지 않는다)
  React.useEffect(() => {
    const off = refs.current.map((el, i) => {
      if (!el || i === 0) return undefined
      const erase = (event: InputEvent) => {
        if (event.inputType !== "deleteContentBackward" || el.value !== "") return
        event.preventDefault()
        eraseBack(i)
      }
      el.addEventListener("beforeinput", erase)
      return () => el.removeEventListener("beforeinput", erase)
    })
    return () => off.forEach((stop) => stop?.())
  })

  const onKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    const el = event.currentTarget
    const caretStart = el.selectionStart === 0 && el.selectionEnd === 0
    const caretEnd = el.selectionStart === el.value.length && el.selectionEnd === el.value.length
    if (event.key === "Backspace" && caretStart && index > 0) {
      event.preventDefault()
      eraseBack(index)
    } else if (event.key === "ArrowLeft" && caretStart && index > 0) {
      event.preventDefault()
      focusSegment(index - 1, "end")
    } else if (event.key === "ArrowRight" && caretEnd && index < segments.length - 1) {
      event.preventDefault()
      focusSegment(index + 1, "start")
    }
  }

  return (
    <div data-slot="split-input" role="group" className={cn("flex w-full items-center gap-2", className)} {...props}>
      {segments.map((segment, i) => (
        <div key={i} className="flex min-w-0 items-center gap-1.5" style={{ flexGrow: segment.length, flexBasis: 0 }}>
          <input
            ref={(el) => {
              refs.current[i] = el
            }}
            id={i === 0 ? id : undefined}
            data-slot="split-input-segment"
            type="text"
            inputMode="numeric"
            // 덜 채운 칸은 폼을 제출할 때 브라우저가 알린다
            pattern={`[0-9]{${segment.length}}`}
            autoComplete={i === 0 ? autoComplete : "off"}
            aria-label={segment.label}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            placeholder={segment.placeholder}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            value={values[i]}
            onChange={(event) => fill(i, event.target.value, !/^(insert(Composition)?Text|delete)/.test((event.nativeEvent as InputEvent).inputType ?? ""))}
            onKeyDown={(event) => onKeyDown(i, event)}
            onFocus={(event) => event.currentTarget.select()}
            onPaste={(event) => {
              event.preventDefault()
              // 숫자가 없는 것(이미지 등)을 붙이면 값을 그대로 둔다
              const digits = event.clipboardData.getData("text").replace(/\D/g, "")
              if (!digits) return
              if (digits.length >= total) return fill(i, digits, true)
              // 커서 자리에 끼워 넣는다. 고른 글자가 있으면 그 글자만 바꾼다. 이미 있는 숫자가 밀려나지 않게 들어갈 만큼만 넣는다
              const el = event.currentTarget
              const before = el.value.slice(0, el.selectionStart ?? 0)
              const after = el.value.slice(el.selectionEnd ?? el.value.length)
              const fits = digits.slice(0, Math.max(0, room(i) - before.length - after.length))
              if (fits) fill(i, before + fits + after, true)
            }}
            className={cn(inputBase, SIZE[size], "min-w-0 flex-1 px-1 text-center tabular-nums", segment.mask && MASK)}
          />
          {segment.suffix != null && (
            <span aria-hidden="true" className="shrink-0 text-body-sm text-fg-secondary">
              {segment.suffix}
            </span>
          )}
        </div>
      ))}
      {name && <input type="hidden" name={name} disabled={disabled} value={values.join("")} />}
    </div>
  )
}

export { SplitInput, type SplitInputSegment, type SplitInputProps }
