// @iduk-ds code-field v0.2.0
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"

/*
 * 인증번호 입력. 숫자 한 칸 + 칸 안 오른쪽의 남은 시간 + (선택) 재전송 버튼.
 *
 * 쓰는 법
 * - 항목 이름 · 안내 · 오류 문구는 Field 가 맡는다. 이 컴포넌트는 칸과 시간만 그린다.
 *     <Field>
 *       <FieldLabel htmlFor="code">인증번호</FieldLabel>
 *       <CodeField id="code" placeholder="숫자 6자리" remaining={remaining} timerLabel="남은 시간" aria-invalid={...}>
 *         <CodeFieldResend onClick={resend}>재전송</CodeFieldResend>
 *       </CodeField>
 *       <FieldError>인증번호를 다시 확인해 주세요. 2번 더 입력할 수 있어요</FieldError>
 *     </Field>
 * - 힌트(placeholder)는 꼭 준다. 자릿수를 적는다(「숫자 6자리」). 기준은 guide/components/form.md 「입력 힌트」.
 * - 시간은 직접 센 값을 remaining(초)으로 넘긴다. 세는 데는 useCountdown 을 쓴다(아래). remaining 을 주지 않으면 시간은 나오지 않는다.
 * - 틀린 횟수 · 만료 안내는 오류 문구(FieldError)로 쓴다. 이 컴포넌트가 문구를 갖지 않는다.
 *
 * 동작
 * - 숫자만 받고 숫자 자판이 뜬다. 문자 메시지의 인증번호는 브라우저가 칸에 채워 준다(autoComplete one-time-code).
 *   붙여넣기와 자동 채움은 숫자만 남기고 length 자리에서 자른다.
 * - length 만큼 채우면 onComplete 가 불린다(제출 버튼 없이 바로 확인할 때 쓴다). 시간이 다 된 뒤(remaining 0)에는 부르지 않는다.
 * - 다 찬 번호의 가운데에 더 친 숫자는 버린다. 덜 채운 번호는 폼을 제출할 때 브라우저가 알린다(pattern).
 * - 시간 표시는 role="timer" 라 초마다 읽히지 않는다. 시간이 다 되면 00:00 이 danger 색으로 바뀐다. 색만으로 알리지 않도록
 *   만료 안내는 오류 문구로 함께 쓴다.
 *
 * 재전송을 잇달아 누르지 못하게 하려면 wait(초)를 준다. 이때는 버튼 글자를 함수로 받아 남은 초를 보여 준다: {(wait) => (wait > 0 ? `${wait}초 후 재전송` : "재전송")}
 * 대기 중인 버튼을 비활성으로 두는 이유: 버튼 글자에 남은 초가 보여서 눌리지 않는 이유를 알 수 있다(guide/rules.md 5절은
 *   이유를 알 수 없을 때 비활성 대신 오류 문구를 쓰라고 한다). 비활성(disabled)이 아니라 aria-disabled 라 키보드 포커스는 받고,
 *   스크린 리더가 버튼 글자(남은 초)를 읽을 수 있다. 누르면 아무 일도 일어나지 않는다.
 */
type CodeFieldSize = "default" | "lg" | "xl"

const CodeFieldContext = React.createContext<{ size: CodeFieldSize }>({ size: "default" })

const GROUP_SIZE = { default: "h-control-md", lg: "h-control-lg", xl: "h-control-xl" } as const

/** 초를 mm:ss 로 바꾼다 */
function formatTime(seconds: number) {
  const total = Math.max(0, Math.ceil(seconds))
  const mm = String(Math.floor(total / 60)).padStart(2, "0")
  const ss = String(total % 60).padStart(2, "0")
  return `${mm}:${ss}`
}

/**
 * 끝나는 시각을 기준으로 남은 초를 센다. 탭이 백그라운드에서 느려져도 시간이 어긋나지 않는다.
 * start(초)로 시작하거나 다시 시작하고, stop()으로 멈춘다. 시작 전에는 remaining 이 undefined 다.
 * initial 을 주면 처음 그릴 때 바로 시작한다.
 */
function useCountdown(initial?: number) {
  const [deadline, setDeadline] = React.useState<number | null>(null)
  const [remaining, setRemaining] = React.useState<number | undefined>(undefined)

  const start = React.useCallback((seconds: number) => {
    setDeadline(Date.now() + seconds * 1000)
    setRemaining(seconds)
  }, [])
  const stop = React.useCallback(() => {
    setDeadline(null)
    setRemaining(undefined)
  }, [])

  React.useEffect(() => {
    if (initial !== undefined) start(initial)
    // 처음 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    if (deadline === null) return
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setRemaining(left)
      if (left === 0) window.clearInterval(timer)
    }
    const timer = window.setInterval(tick, 250)
    tick()
    return () => window.clearInterval(timer)
  }, [deadline])

  return { remaining, start, stop }
}

type CodeFieldProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "inputMode" | "maxLength" | "size" | "placeholder"> & {
  /** 빈 칸에 보이는 힌트. 자릿수를 적는다(예: 숫자 6자리) */
  placeholder: string
  /** 자리 수 */
  length?: number
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** length 만큼 채우면 불린다. 시간이 다 됐으면 부르지 않는다. 다 채운 번호를 다른 번호로 바꿔도 다시 불린다 */
  onComplete?: (value: string) => void
  /** 인증번호가 유효한 남은 초. 주면 칸 안 오른쪽에 mm:ss 로 보인다 */
  remaining?: number
  /** 시간 표시의 이름(스크린 리더가 읽는다. 예: 남은 시간) */
  timerLabel?: string
  size?: CodeFieldSize
}

function CodeField({
  length = 6,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  remaining,
  timerLabel,
  size = "default",
  className,
  children,
  autoComplete = "one-time-code",
  ...props
}: CodeFieldProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const current = (value ?? inner).replace(/\D/g, "").slice(0, length)
  const expired = remaining !== undefined && remaining <= 0

  const change = (event: React.ChangeEvent<HTMLInputElement>) => {
    const el = event.currentTarget
    const digits = el.value.replace(/\D/g, "")
    const typed = /^insert(Composition)?Text$/.test((event.nativeEvent as InputEvent).inputType ?? "")
    if (typed && digits.length > length && current.length === length) {
      // 다 찬 번호의 가운데에 더 친 숫자. 밀어 넣으면 끝 숫자가 사라지므로 버리고 커서를 제자리에 둔다
      const caret = Math.max(0, (el.selectionStart ?? length) - 1)
      el.value = current
      el.setSelectionRange(caret, caret)
      return
    }
    const next = digits.slice(0, length)
    // 숫자가 아닌 글자나 넘친 글자는 버려져 값이 그대로다. 바뀌지 않았으면 알리지 않는다
    if (next === current) return
    if (value === undefined) setInner(next)
    onValueChange?.(next)
    if (next.length === length && !expired) onComplete?.(next)
  }

  return (
    <CodeFieldContext.Provider value={{ size }}>
      <div data-slot="code-field" data-expired={expired || undefined} className={cn("flex w-full flex-wrap items-start gap-2", className)}>
        {/* 「숫자 6자리」와 남은 시간이 들어가는 너비(10.5rem). 이보다 좁아지면 버튼이 아랫줄로 내려간다 */}
        <InputGroup className={cn("min-w-[min(100%,10.5rem)] flex-1", GROUP_SIZE[size])}>
          <InputGroupInput
            inputMode="numeric"
            pattern={`[0-9]{${length}}`}
            autoComplete={autoComplete}
            value={current}
            onChange={change}
            {...props}
          />
          {remaining !== undefined && (
            <InputGroupAddon align="inline-end">
              <span
                role="timer"
                aria-label={timerLabel}
                data-slot="code-field-timer"
                className={cn("tabular-nums", expired && "text-danger-fg")}
              >
                {formatTime(remaining)}
              </span>
            </InputGroupAddon>
          )}
        </InputGroup>
        {children}
      </div>
    </CodeFieldContext.Provider>
  )
}

type CodeFieldResendProps = Omit<React.ComponentProps<typeof Button>, "children" | "variant" | "size" | "asChild"> & {
  /** 다시 받을 수 있을 때까지 남은 초. 0 이면 누를 수 있다 */
  wait?: number
  /** 글자. 남은 초를 보이려면 함수로 준다: {(wait) => (wait > 0 ? `${wait}초 후 재전송` : "재전송")} */
  children: React.ReactNode | ((wait: number) => React.ReactNode)
}

function CodeFieldResend({ wait = 0, children, onClick, className, ...props }: CodeFieldResendProps) {
  const { size } = React.useContext(CodeFieldContext)
  const waiting = wait > 0
  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      data-slot="code-field-resend"
      aria-disabled={waiting || undefined}
      className={cn("shrink-0", className)}
      onClick={(event) => {
        if (waiting) {
          event.preventDefault()
          return
        }
        onClick?.(event)
      }}
      {...props}
    >
      {typeof children === "function" ? children(wait) : children}
    </Button>
  )
}

export { CodeField, CodeFieldResend, useCountdown, formatTime }
