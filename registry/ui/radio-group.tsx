// @iduk-ds radio-group v0.5.0
"use client"

import * as React from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"
import { CheckIcon } from "@/lib/ds-icons"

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
 *   tile  가운데 정렬. 로고 · 짧은 이름을 격자로 둔다(RadioGroup 에 grid-cols-* 를 준다). 고른 타일은 오른쪽 위 모서리에 체크가 붙는다
 *   row   왼쪽에 라디오 표시. 그 오른쪽에서 이름 · 설명(RadioGroupCardContent)과 가격이 양 끝에 놓인다
 * 선택한 것은 2px 메인색 테두리 · 메인색이 살짝 비치는 면 · 브랜드 색 표시다. 테두리는 안쪽에 겹쳐 그려 크기가 변하지 않는다.
 * 표시는 컴포넌트가 그린다. 화면에서 체크 아이콘을 따로 넣지 않는다. 버튼 안이라 자식은 span 으로 쓴다.
 *   <RadioGroupCard value="push" layout="row">
 *     <RadioGroupCardContent>
 *       <RadioGroupCardTitle>앱 알림</RadioGroupCardTitle>
 *       <RadioGroupCardDescription>이용 전날에 알려 드려요</RadioGroupCardDescription>
 *     </RadioGroupCardContent>
 *   </RadioGroupCard>
 */
function RadioGroupCard({
  className,
  layout = "tile",
  indicator = true,
  asChild,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
  layout?: "tile" | "row"
  /** false 면 선택 표시를 그리지 않는다. 날짜 칸처럼 칸이 작고 촘촘한 격자에만 쓴다 */
  indicator?: boolean
}) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-card"
      data-layout={layout}
      className={cn(
        "group/radio-card relative flex min-h-12 w-full min-w-0 items-center gap-3 rounded-lg border border-border-strong bg-surface px-3 py-2.5 text-body-sm font-label text-fg motion-safe:transition-colors",
        layout === "tile" ? "flex-col justify-center gap-1 text-center" : "min-h-14 px-3.5 py-3 text-left",
        "hover:bg-surface-hover active:bg-surface-pressed",
        "data-[state=checked]:border-brand-selected data-[state=checked]:bg-brand-selected-bg data-[state=checked]:ring-1 data-[state=checked]:ring-brand-selected data-[state=checked]:ring-inset",
        // 오류는 옅은 테두리로만 알리고, 무엇이 잘못됐는지는 묶음 아래 FieldError 가 말한다. 칸 전체를 진한 빨강으로 두르지 않는다
        "aria-invalid:border-danger-border",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-fg-disabled disabled:data-[state=checked]:border-border-strong disabled:data-[state=checked]:bg-surface-muted disabled:data-[state=checked]:ring-border-strong",
        // 칸 안의 가격 글자도 비활성 색을 따른다
        "disabled:[&_[data-slot^=price-]]:text-fg-disabled",
        className
      )}
      asChild={asChild}
      {...props}
    >
      {asChild ? (
        // 자식 하나에 속성을 얹는 모드(asChild)에서는 표시를 그리지 않는다
        children
      ) : (
        <>
          {indicator && layout === "row" ? (
            <span
              aria-hidden="true"
              data-slot="radio-group-card-indicator"
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border border-border-control bg-surface text-brand-on-primary",
                "group-aria-invalid/radio-card:border-danger-fg",
                "group-data-[state=checked]/radio-card:border-brand-primary group-data-[state=checked]/radio-card:bg-brand-primary",
                "group-disabled/radio-card:border-border group-disabled/radio-card:bg-surface-muted",
                // 비활성인데 고른 칸은 브랜드 색을 켜지 않는다. 점만 흐린 글자색으로 남긴다
                "group-disabled/radio-card:group-data-[state=checked]/radio-card:border-border group-disabled/radio-card:group-data-[state=checked]/radio-card:bg-surface-muted group-disabled/radio-card:group-data-[state=checked]/radio-card:text-fg-disabled"
              )}
            >
              <span className="hidden size-2 rounded-full bg-current group-data-[state=checked]/radio-card:block" />
            </span>
          ) : null}
          {layout === "row" ? (
            <span data-slot="radio-group-card-body" className="flex min-w-0 flex-1 items-center justify-between gap-3">
              {children}
            </span>
          ) : (
            children
          )}
          {indicator && layout === "tile" ? (
            <span
              aria-hidden="true"
              data-slot="radio-group-card-indicator"
              className="absolute -top-2 -right-1.5 hidden size-5 items-center justify-center rounded-full bg-brand-primary text-brand-on-primary group-data-[state=checked]/radio-card:flex group-disabled/radio-card:bg-border-strong group-disabled/radio-card:text-fg-disabled [&_svg]:size-3"
            >
              <CheckIcon data-icon-weight="bold" />
            </span>
          ) : null}
        </>
      )}
    </RadioGroupPrimitive.Item>
  )
}

function RadioGroupCardContent({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="radio-group-card-content" className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)} {...props} />
}

function RadioGroupCardTitle({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="radio-group-card-title" className={cn("flex min-w-0 flex-wrap items-center gap-1.5 text-body font-label text-fg group-disabled/radio-card:text-fg-disabled", className)} {...props} />
}

function RadioGroupCardDescription({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="radio-group-card-description" className={cn("text-body-sm font-body text-fg-tertiary group-disabled/radio-card:text-fg-disabled", className)} {...props} />
}

/* 혜택 표시(할인 · 추천). 타일에서는 위에 걸치고, RadioGroupCardTitle 안에서는 이름 옆에 놓인다. 버튼의 접근 가능한 이름에 함께 읽힌다 */
function RadioGroupCardBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="radio-group-card-badge"
      className={cn("absolute -top-2 left-2 rounded-full bg-selected px-2 py-0.5 text-caption leading-none font-label text-on-selected in-data-[slot=radio-group-card-title]:static in-data-[slot=radio-group-card-title]:py-1", className)}
      {...props}
    />
  )
}

export { RadioGroup, RadioGroupItem, RadioGroupCard, RadioGroupCardBadge, RadioGroupCardContent, RadioGroupCardTitle, RadioGroupCardDescription }
