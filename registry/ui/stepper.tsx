// @iduk-ds stepper v0.3.2
"use client"

import * as React from "react"
import { MinusIcon, PlusIcon } from "@/lib/ds-icons"

import { cn } from "@/lib/ds"

/*
 * 수량 조절(shadcn 에 없는 컴포넌트). 빼기 · 숫자 · 더하기.
 * - 숫자 칸 폭은 자릿수를 따라 넓어진다(기본 sm 2rem · md 3rem). 네 자리 이상도 잘리지 않는다.
 * - 숫자는 직접 칠 수 있다(많은 수량을 한 번씩 누르게 하지 않는다). 벗어난 값은 칸을 벗어나거나 Enter 를 누를 때 범위 안으로 맞춘다.
 * - 숫자를 치는 동안은 Input 처럼 바깥 테두리가 진해진다.
 * - 높이와 모서리는 Button · Input 과 같다(`h-control-*`, `rounded-control`). 한 줄에 나란히 놓아도 어긋나지 않는다.
 * - 터치 화면에서는 버튼의 누르는 자리를 세로 44px 안팎으로 넓힌다(숫자 칸 쪽은 그대로, 보이는 크기도 그대로).
 * - 최소 · 최대에 닿으면 그 방향 버튼만 잠근다. 위 · 아래 화살표 키로도 바뀐다.
 * - 문구를 갖지 않는다. decrementLabel · incrementLabel · inputLabel(접근 가능한 이름)을 준다.
 */
type StepperProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  size?: "sm" | "md"
  disabled?: boolean
  name?: string
  decrementLabel: string
  incrementLabel: string
  inputLabel: string
}

function Stepper({
  value,
  defaultValue,
  onValueChange,
  min = 1,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  size = "md",
  disabled,
  name,
  decrementLabel,
  incrementLabel,
  inputLabel,
  className,
  ...props
}: StepperProps) {
  const [inner, setInner] = React.useState(defaultValue ?? min)
  const [draft, setDraft] = React.useState<string | null>(null)
  const current = value ?? inner

  const commit = (next: number) => {
    const clamped = Math.min(max, Math.max(min, Number.isFinite(next) ? Math.trunc(next) : current))
    setDraft(null)
    if (clamped === current) return
    if (value === undefined) setInner(clamped)
    onValueChange?.(clamped)
  }
  const commitDraft = () => {
    if (draft === null) return
    commit(draft === "" ? current : Number(draft))
  }

  // 터치 화면에서 누르는 자리를 44px 안팎으로 넓힌다. 숫자 칸을 가리지 않게 안쪽으로는 넓히지 않는다.
  const button = (side: "start" | "end") =>
    cn(
      "relative inline-flex shrink-0 items-center justify-center self-stretch rounded-[calc(var(--ds-radius-control)-1px)] text-fg",
      "hover:bg-surface-hover active:bg-surface-pressed focus-visible:-outline-offset-2",
      "disabled:pointer-events-none disabled:text-fg-disabled",
      "pointer-coarse:after:absolute",
      // 폭을 직접 적는다. 늘어난 높이에서 폭을 얻는 방식(aspect-square)은 Safari 가 상자 폭에 넣지 않아 + 버튼이 밖으로 나간다.
      size === "sm" ? "w-[calc(var(--spacing-control-sm)-2px)]" : "w-[calc(var(--spacing-control-md)-2px)]",
      size === "sm"
        ? "pointer-coarse:after:-inset-y-[0.4375rem]"
        : "pointer-coarse:after:-inset-y-[0.3125rem]",
      side === "start"
        ? size === "sm"
          ? "pointer-coarse:after:-left-[0.4375rem] pointer-coarse:after:right-0"
          : "pointer-coarse:after:-left-[0.3125rem] pointer-coarse:after:right-0"
        : size === "sm"
          ? "pointer-coarse:after:-right-[0.4375rem] pointer-coarse:after:left-0"
          : "pointer-coarse:after:-right-[0.3125rem] pointer-coarse:after:left-0"
    )

  // 숫자 칸 폭은 자릿수를 따라간다. 기본 폭(sm 2rem · md 3rem)보다 자리가 모자라면 넓어져서 숫자가 잘리지 않는다.
  // max 가 있으면 그 자릿수만큼 미리 잡아, 값이 바뀌어도 폭이 흔들리지 않는다. 1ch 는 tabular-nums 숫자 한 자리 폭이다.
  const maxDigits = Number.isFinite(max) && max < 1e9 ? String(max).length : 0
  const digits = Math.max(String(draft ?? current).length, maxDigits)

  return (
    <div
      data-slot="stepper"
      data-size={size}
      className={cn(
        "inline-flex items-center rounded-control border border-border-strong bg-surface",
        size === "sm" ? "h-control-sm" : "h-control-md",
        "has-[input:focus-visible]:border-fg has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-fg",
        disabled && "border-border bg-surface-muted",
        className
      )}
      {...props}
    >
      <button type="button" className={button("start")} aria-label={decrementLabel} disabled={disabled || current <= min} onClick={() => commit(current - step)}>
        <MinusIcon aria-hidden className="size-4" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        role="spinbutton"
        aria-label={inputLabel}
        aria-valuenow={current}
        aria-valuemin={min}
        aria-valuemax={max === Number.MAX_SAFE_INTEGER ? undefined : max}
        name={name}
        disabled={disabled}
        value={draft ?? String(current)}
        style={{ width: `${digits + 1}ch` }}
        onChange={(event) => setDraft(event.target.value.replace(/\D/g, ""))}
        onBlur={commitDraft}
        onKeyDown={(event) => {
          if (event.key === "Enter") commitDraft()
          else if (event.key === "ArrowUp") {
            event.preventDefault()
            commit(current + step)
          } else if (event.key === "ArrowDown") {
            event.preventDefault()
            commit(current - step)
          }
        }}
        className={cn(
          "shrink-0 rounded-control bg-transparent text-center font-title text-fg tabular-nums outline-none disabled:text-fg-disabled",
          "text-base md:pointer-fine:text-body-sm",
          size === "sm" ? "min-w-8" : "min-w-12"
        )}
      />
      <button type="button" className={button("end")} aria-label={incrementLabel} disabled={disabled || current >= max} onClick={() => commit(current + step)}>
        <PlusIcon aria-hidden className="size-4" />
      </button>
    </div>
  )
}

export { Stepper }
export type { StepperProps }
