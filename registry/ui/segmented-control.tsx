// @iduk-ds segmented-control v0.1.2
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"
import { SCROLL_ROW, useScrollRow } from "@/components/ui/scroll-row"

/*
 * 세그먼트 컨트롤. 같은 자리에서 값 하나를 고른다(보기 방식 · 기간 · 정렬). 항목은 2~6개.
 * - 탭(Tabs segment)은 화면 내용을 바꾸는 것이고, 세그먼트는 **값을 고르는** 입력이다. 의미가 달라 접근성 역할도 다르다(radio).
 * - 모양은 Tabs segment 와 같다(옅은 면 위에 선택은 흰 면). 선택은 면과 글자 굵기로 알린다(색만으로 알리지 않는다).
 * - 항상 하나가 선택돼 있다. 선택된 항목을 다시 눌러도 해제되지 않는다.
 * - 폭이 모자라면 글자가 밖으로 나가지 않고 옆으로 넘긴다(scroll-row).
 * - 문구를 갖지 않는다. 묶음 전체에는 aria-label 을 준다.
 */
const segmentedVariants = cva(`inline-flex w-fit max-w-full items-center rounded-lg bg-surface-muted p-0.75 ${SCROLL_ROW}`, {
  variants: {
    size: {
      sm: "h-control-sm text-caption",
      md: "h-control-md text-body-sm",
      lg: "h-control-lg text-body-sm",
    },
    fill: { true: "flex w-full", false: "" },
  },
  defaultVariants: { size: "md", fill: false },
})

type SegmentedControlProps = Omit<React.ComponentProps<typeof ToggleGroupPrimitive.Root>, "type" | "value" | "defaultValue" | "onValueChange"> &
  VariantProps<typeof segmentedVariants> & {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
  }

function SegmentedControl({ className, size = "md", fill = false, onValueChange, ref, ...props }: SegmentedControlProps) {
  const setRef = useScrollRow(ref)
  return (
    <ToggleGroupPrimitive.Root
      ref={setRef}
      type="single"
      data-slot="segmented-control"
      data-size={size}
      className={cn(segmentedVariants({ size, fill }), className)}
      // 빈 값(선택 해제)은 무시해서 항상 하나가 선택돼 있게 한다
      onValueChange={(next) => {
        if (next) onValueChange?.(next)
      }}
      {...props}
    />
  )
}

function SegmentedControlItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="segmented-control-item"
      className={cn(
        "inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md px-control-pad-md font-label whitespace-nowrap text-fg-secondary motion-safe:transition-colors",
        "focus-visible:-outline-offset-2 hover:text-fg disabled:pointer-events-none disabled:text-fg-disabled",
        "data-[state=on]:bg-surface data-[state=on]:text-fg data-[state=on]:shadow-sm",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em]",
        className
      )}
      {...props}
    />
  )
}

export { SegmentedControl, SegmentedControlItem, segmentedVariants }
