// @iduk-ds progress v0.3.0
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/ds"

/*
 * 진행 막대와 단계 표시. 얼마나 진행했는지를 막대 길이와 숫자로 알린다.
 *   Progress       끝이 정해진 작업의 막대(업로드 · 프로필 완성도 · 남은 한도). 언제 끝날지 모르면 Spinner 를 쓴다.
 *   ProgressSteps  가입 · 결제처럼 정해진 단계 중 지금 어디인지(1 / 3). 이어진 얇은 막대와 숫자다. 단계 수에 제한이 없다.
 * 색: 채워진 부분은 brand-primary(주요 버튼과 같은 색), 바탕은 border-strong 이다. 켜진 스위치와 꺼진 스위치의 색과 같다. 테두리는 두르지 않는다.
 *   라임처럼 밝은 입력색은 바탕과 밝기 차이가 작다. 색으로 구분되고, 얼마나 찼는지는 숫자가 함께 말한다. 브랜드 색을 쓰는 곳은 guide/brand.md 4절.
 * 색만으로 전하지 않는다: 숫자 글자가 늘 함께 있고(showValue=false 면 aria-valuetext 라도), 막대에는 role="progressbar" 를 준다.
 * 가입 화면처럼 상단 바 바로 아래에 붙일 때는 ProgressSteps 에 aria-label 만 준다. 막대 오른쪽 위에 「5 / 7」이 보이고, 지금 할 일은 본문의 큰 제목이 말한다.
 * 이름: label(눈에 보이는 이름)이나 aria-label 중 하나는 필수다. 이름 없는 막대는 만들지 않는다.
 * 움직임: 길이가 바뀔 때만 짧게 움직이고 「동작 줄이기」에서는 바로 바뀐다. 문구는 넣어 두지 않고 label · valueText 로 받는다.
 * 규칙: 범위를 벗어난 값은 min 이나 max 로 맞춘다. 폭은 부모를 따른다(w-full).
 */
const trackVariants = cva("relative w-full overflow-hidden rounded-control bg-border-strong", {
  variants: { size: { sm: "h-1", md: "h-2", lg: "h-3" } },
  defaultVariants: { size: "md" },
})

type NameProps =
  | { label: React.ReactNode; "aria-label"?: string }
  | { label?: undefined; "aria-label": string }

type ProgressProps = Omit<React.ComponentProps<"div">, "children" | "role" | "aria-label" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax"> &
  VariantProps<typeof trackVariants> &
  NameProps & {
    /** 지금 값. min ~ max 를 벗어나면 가까운 끝값으로 맞춘다. */
    value: number
    min?: number
    max?: number
    /** 오른쪽에 표시할 문구. 주지 않으면 백분율(60%). 「3 / 5개」처럼 값에 맞는 문구를 넣을 수 있다. */
    valueText?: string
    /** false 면 숫자를 화면에서 감춘다. 그래도 스크린 리더는 읽는다. 막대 옆에 다른 숫자가 이미 있을 때만 쓴다. */
    showValue?: boolean
  }

// 비어 있는 label(null · false · 빈 글자)은 이름이 되지 못한다. 이때는 aria-label 을 쓴다
const hasLabel = (label: React.ReactNode) => label != null && label !== false && label !== ""

function clamp(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min
  return Math.min(Math.max(value, min), max)
}

function Progress({
  className,
  size,
  value,
  min = 0,
  max: maxProp = 100,
  label,
  valueText,
  showValue = true,
  "aria-label": ariaLabel,
  ...props
}: ProgressProps) {
  const id = React.useId()
  const max = Math.max(min, maxProp)
  const now = clamp(value, min, max)
  const percent = max > min ? Math.round(((now - min) / (max - min)) * 100) : 0
  const text = valueText ?? `${percent}%`
  const labelId = hasLabel(label) ? `${id}-label` : undefined
  const valueId = `${id}-value`
  return (
    <div data-slot="progress" data-size={size ?? "md"} className={cn("flex w-full flex-col gap-2", className)} {...props}>
      {(labelId || showValue) && (
        <div className="flex items-baseline justify-between gap-3 text-body-sm">
          {labelId && <span id={labelId} className="min-w-0 font-label text-fg">{label}</span>}
          {showValue && <span id={valueId} className="ml-auto shrink-0 tabular-nums text-fg-secondary">{text}</span>}
        </div>
      )}
      <div
        data-slot="progress-track"
        role="progressbar"
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : ariaLabel}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={now}
        aria-valuetext={text}
        className={trackVariants({ size })}
      >
        <div
          data-slot="progress-fill"
          className="h-full rounded-[inherit] bg-brand-primary motion-safe:transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

type ProgressStepsProps = Omit<React.ComponentProps<"div">, "role" | "aria-label" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax"> &
  NameProps & {
    /** 지금 단계(1부터). 1 ~ total 을 벗어나면 가까운 끝값으로 맞춘다. */
    current: number
    total: number
    /** 오른쪽에 표시할 문구. 주지 않으면 「1 / 3」. */
    valueText?: string
    /** false 면 숫자를 화면에서 감춘다. 그래도 스크린 리더는 읽는다. 같은 숫자가 옆에 이미 있을 때만 쓴다. */
    showValue?: boolean
  }

function ProgressSteps({ className, current, total, label, valueText, showValue = true, "aria-label": ariaLabel, ...props }: ProgressStepsProps) {
  const id = React.useId()
  // 아직 받지 못한 값(NaN)이나 무한대는 한 단계로 그린다
  const count = Number.isFinite(total) ? Math.max(1, Math.floor(total)) : 1
  const now = Math.round(clamp(current, 1, count))
  const text = valueText ?? `${now} / ${count}`
  const labelId = hasLabel(label) ? `${id}-label` : undefined
  // 이름이 없으면 막대와 숫자를 한 줄에 둔다. 상단 바 아래에서 숫자만 있는 줄을 만들지 않는다
  const inline = !labelId && showValue
  const value = showValue ? <span className="ml-auto shrink-0 text-caption tabular-nums text-fg-secondary">{text}</span> : null
  return (
    <div data-slot="progress-steps" className={cn("flex w-full", inline ? "items-center gap-3" : "flex-col gap-2", className)} {...props}>
      {labelId && (
        <div className="flex items-baseline justify-between gap-3 text-body-sm">
          <span id={labelId} className="min-w-0 font-label text-fg">{label}</span>
          {value}
        </div>
      )}
      <div
        data-slot="progress-steps-track"
        role="progressbar"
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : ariaLabel}
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={now}
        aria-valuetext={text}
        className={cn(trackVariants({ size: "sm" }), inline && "min-w-0 flex-1")}
      >
        <div
          data-slot="progress-fill"
          className="h-full rounded-[inherit] bg-brand-primary motion-safe:transition-[width]"
          style={{ width: `${(now / count) * 100}%` }}
        />
      </div>
      {inline && value}
    </div>
  )
}

export { Progress, ProgressSteps, trackVariants as progressTrackVariants }
