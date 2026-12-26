// @iduk-ds rating v0.1.0
"use client"

import * as React from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"
import { StarIcon } from "@/lib/ds-icons"

/*
 * 별점.
 *   Rating         평균이나 한 사람의 점수를 보여 준다. 목록은 별 하나와 숫자(layout="single"), 후기는 별 다섯 개(기본)
 *   RatingInput    별을 눌러 점수를 고른다. 1점 단위
 *   RatingSummary  큰 평균(RatingAverage)과 점수별 비율(RatingBars · RatingBar)
 * 색: 채워진 별은 fg 다. 노란 별처럼 다른 색이 필요하면 palette 입력에 등록한 이름을 palette 로 준다. RatingSummary 에 주면 안쪽이 모두 따라간다.
 *   숫자를 함께 보여 색이나 별 모양만으로 점수를 읽지 않게 한다. 브랜드 색은 쓰지 않는다(guide/brand.md 4절).
 * 후기를 처음 보여 주는 화면에는 후기 운영 기준으로 가는 링크를 함께 둔다(guide/compliance.md 5절).
 * 문구를 갖지 않는다. label 에 스크린 리더가 읽을 문장(「5점 만점에 4.7점, 후기 128개」)을 준다.
 */
const STAR = "text-[var(--rating-color,var(--color-fg))]"

function ratingColor(palette: string | undefined, style: React.CSSProperties | undefined) {
  return palette ? ({ "--rating-color": `var(--ds-palette-${palette})`, ...style } as React.CSSProperties) : style
}

/* 별과 숫자가 같은 점수를 보이게 0 ~ max 안으로 맞춘다 */
const clamp = (value: number, max: number) => Math.min(Math.max(Number.isFinite(value) ? value : 0, 0), max)

type PaletteProps = { /** 별 색. palette 입력에 등록한 이름(예: "orange"). 주지 않으면 fg */ palette?: string }

/* 별 한 개. fill 은 0 · 0.5 · 1 */
function Star({ fill }: { fill: number }) {
  return (
    <span className="relative inline-flex">
      <StarIcon className="size-[1.15em] fill-current text-border-strong" />
      {fill > 0 ? (
        <span className={cn("absolute inset-y-0 left-0 overflow-hidden", fill === 1 ? "w-full" : "w-1/2", STAR)}>
          <StarIcon className="size-[1.15em] max-w-none fill-current" />
        </span>
      ) : null}
    </span>
  )
}

function Rating({
  className,
  style,
  value,
  max = 5,
  layout = "full",
  showValue = true,
  label,
  palette,
  children,
  ...props
}: Omit<React.ComponentProps<"span">, "role" | "aria-label"> &
  PaletteProps & {
    /** 점수. 별은 반 개 단위로 채운다 */
    value: number
    max?: number
    /** 별 다섯 개(full) 또는 별 하나와 숫자(single) */
    layout?: "full" | "single"
    /** 점수를 숫자로 보인다 */
    showValue?: boolean
    /** 스크린 리더가 읽을 문장. 필수 */
    label: string
    /** 숫자 뒤에 붙일 글(「(128)」). label 에도 같은 내용을 쓴다 */
    children?: React.ReactNode
  }) {
  const score = clamp(value, max)
  const half = Math.round(score * 2) / 2
  return (
    <span data-slot="rating" role="img" aria-label={label} style={ratingColor(palette, style)} className={cn("inline-flex items-center gap-1 text-body-sm whitespace-nowrap text-fg-secondary tabular-nums", className)} {...props}>
      <span aria-hidden className="inline-flex gap-px">
        {layout === "single" ? <Star fill={1} /> : Array.from({ length: max }, (_, i) => <Star key={i} fill={Math.min(Math.max(half - i, 0), 1)} />)}
      </span>
      {showValue ? <span aria-hidden className="font-label text-fg">{Number.isInteger(score) && layout === "full" ? score : score.toFixed(1)}</span> : null}
      {children ? <span aria-hidden>{children}</span> : null}
    </span>
  )
}

function RatingInput({
  className,
  style,
  value: valueProp,
  defaultValue,
  onValueChange,
  max = 5,
  itemLabel,
  palette,
  disabled,
  ...props
}: Omit<React.ComponentProps<typeof RadioGroupPrimitive.Root>, "value" | "defaultValue" | "onValueChange" | "children" | "asChild" | "orientation" | "aria-label" | "aria-labelledby"> &
  PaletteProps & {
    /** 고른 점수. 고르기 전은 0 */
    value?: number
    defaultValue?: number
    onValueChange?: (value: number) => void
    max?: number
    /** 별 하나하나의 이름. (n) => `${n}점` */
    itemLabel: (value: number) => string
  } & ({ /** 무엇의 점수인지. 화면에 질문이 있으면 aria-labelledby 로 잇는다 */ "aria-label": string; "aria-labelledby"?: undefined } | { "aria-labelledby": string; "aria-label"?: undefined })) {
  const [inner, setInner] = React.useState(defaultValue ?? 0)
  const [hovered, setHovered] = React.useState(0)
  const value = Math.round(clamp(valueProp ?? inner, max))
  const shown = hovered || value
  return (
    <RadioGroupPrimitive.Root
      data-slot="rating-input"
      orientation="horizontal"
      disabled={disabled}
      value={value > 0 ? String(value) : ""}
      onValueChange={(next) => {
        setHovered(0)
        setInner(Number(next))
        onValueChange?.(Number(next))
      }}
      onPointerLeave={() => setHovered(0)}
      style={ratingColor(palette, style)}
      className={cn("inline-flex w-fit", className)}
      {...props}
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <RadioGroupPrimitive.Item
          key={n}
          value={String(n)}
          aria-label={itemLabel(n)}
          data-filled={n <= shown ? "" : undefined}
          onPointerEnter={(event) => { if (event.pointerType === "mouse" && !disabled) setHovered(n) }}
          className={cn(
            "flex size-11 items-center justify-center rounded-control motion-safe:transition-colors",
            // 고르지 않은 별은 옅은 면에 테두리. 테두리가 있어야 누를 곳이 보인다
            "text-border-control [&>svg]:fill-surface-muted active:bg-surface-pressed",
            "data-filled:text-[var(--rating-color,var(--color-fg))] data-filled:[&>svg]:fill-current",
            "disabled:cursor-not-allowed disabled:text-border-strong"
          )}
        >
          <StarIcon aria-hidden className="size-8" />
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  )
}

function RatingSummary({ className, style, palette, ...props }: React.ComponentProps<"div"> & PaletteProps) {
  return <div data-slot="rating-summary" style={ratingColor(palette, style)} className={cn("flex items-center gap-6", className)} {...props} />
}

/* 큰 평균. 아래에 별과 후기 개수(children) */
function RatingAverage({ className, value, max = 5, label, children, ...props }: Omit<React.ComponentProps<"div">, "role"> & { value: number; max?: number; /** 스크린 리더가 읽을 문장. 필수 */ label: string }) {
  return (
    <div data-slot="rating-average" className={cn("flex shrink-0 flex-col items-center gap-1", className)} {...props}>
      <span aria-hidden className="text-title-1 text-fg tabular-nums">{clamp(value, max).toFixed(1)}</span>
      <Rating value={value} max={max} label={label} showValue={false} />
      {children ? <span className="text-caption text-fg-tertiary">{children}</span> : null}
    </div>
  )
}

function RatingBars({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul role="list" data-slot="rating-bars" className={cn("flex min-w-0 flex-1 flex-col gap-1.5", className)} {...props} />
}

/* 점수 하나의 비율. 막대 옆에 숫자를 함께 둔다 */
function RatingBar({ className, label, percent, ...props }: Omit<React.ComponentProps<"li">, "children"> & { /** 점수 이름(「5점」) */ label: string; /** 0 ~ 100 */ percent: number }) {
  const width = Math.min(Math.max(Number.isFinite(percent) ? percent : 0, 0), 100)
  return (
    <li data-slot="rating-bar" className={cn("flex items-center gap-2 text-caption text-fg-secondary tabular-nums", className)} {...props}>
      <span className="w-7 shrink-0 whitespace-nowrap">{label}</span>
      <span aria-hidden className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-border-strong">
        <span className={cn("block h-full rounded-full bg-[var(--rating-color,var(--color-fg))]", width > 0 && "min-w-1.5")} style={{ width: `${width}%` }} />
      </span>
      <span className="w-8 shrink-0 text-right">{Math.round(width)}%</span>
    </li>
  )
}

export { Rating, RatingAverage, RatingBar, RatingBars, RatingInput, RatingSummary }
