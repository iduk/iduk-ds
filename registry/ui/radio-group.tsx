// @iduk-ds radio-group v0.4.0
"use client"

import * as React from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />
}

/*
 * 선택 = 켜진 스위치와 같은 색(brand-primary 면 + brand-on-primary 점). Checkbox 와 같은 면 방식이다. 선택 안 함 = border-control 테두리(바탕 대비 3:1).
 */
function RadioGroupItem({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "relative aspect-square size-5 shrink-0 rounded-full border border-border-control bg-surface motion-safe:transition-colors",
        "aria-invalid:border-danger-fg",
        "data-[state=checked]:border-brand-primary data-[state=checked]:bg-brand-primary",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-fg-disabled",
        "disabled:data-[state=checked]:border-border disabled:data-[state=checked]:bg-surface-muted disabled:data-[state=checked]:text-fg-disabled",
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-3",
        className
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator data-slot="radio-group-indicator" className="relative flex items-center justify-center text-brand-on-primary data-disabled:text-fg-disabled">
        <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}

/*
 * 선택 타일 · 선택 행. 면 전체가 누르는 곳이다(결제 수단 · 옵션처럼 비교하고 고르는 것).
 *   tile  가운데 정렬. 로고 · 짧은 이름을 격자로 둔다(RadioGroup 에 grid-cols-* 를 준다)
 *   row   양 끝 정렬. 왼쪽 이름 · 설명, 오른쪽 가격
 * 선택한 것은 2px 진한 테두리다(테두리를 안쪽에 겹쳐 그려 크기가 변하지 않는다). 버튼 안이라 자식은 span 으로 쓴다.
 */
function RadioGroupCard({
  className,
  layout = "tile",
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & { layout?: "tile" | "row" }) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-card"
      data-layout={layout}
      className={cn(
        "relative flex min-h-12 w-full min-w-0 items-center gap-3 rounded-lg border border-border-strong bg-surface px-3 py-2.5 text-body-sm font-label text-fg motion-safe:transition-colors",
        layout === "tile" ? "flex-col justify-center gap-1 text-center" : "justify-between text-left",
        "hover:bg-surface-hover active:bg-surface-pressed",
        "data-[state=checked]:border-selected data-[state=checked]:ring-1 data-[state=checked]:ring-selected data-[state=checked]:ring-inset",
        "aria-invalid:border-danger-fg",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-fg-disabled",
        className
      )}
      {...props}
    />
  )
}

/* 타일 위에 걸치는 혜택 표시(할인 · 추천). 버튼의 접근 가능한 이름에 함께 읽힌다 */
function RadioGroupCardBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="radio-group-card-badge"
      className={cn("absolute -top-2 left-2 rounded-full bg-selected px-2 py-0.5 text-caption leading-none font-label text-on-selected", className)}
      {...props}
    />
  )
}

export { RadioGroup, RadioGroupItem, RadioGroupCard, RadioGroupCardBadge }
