// @iduk-ds slider v0.1.2
"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 슬라이더(shadcn slider). 값 하나 또는 범위(손잡이 둘)를 고른다.
 * - 채워진 막대 = 선택한 범위라 진한색(selected). 값은 손잡이 위치와 옆 숫자로도 알린다(색만으로 알리지 않는다).
 * - 손잡이 = 흰 면 + 2px border-control 테두리(바탕과 3:1), 20px. 눌러서 끄는 영역은 막대보다 넓다(높이 24px).
 * - 손잡이마다 접근 가능한 이름이 필요하다: thumbLabels(범위면 [최소, 최대]). 문구를 갖지 않는다.
 * - 값을 숫자로도 입력할 수 있어야 하는 화면(금액 · 날짜)은 Input 을 함께 둔다. 슬라이더만으로 정확한 값을 요구하지 않는다.
 */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabels,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  /** 손잡이마다 접근 가능한 이름. 범위 슬라이더는 [최소, 최대] 순 */
  thumbLabels?: string[]
}) {
  const values = React.useMemo(
    () => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min, max]),
    [value, defaultValue, min, max]
  )

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative isolate flex h-6 w-full touch-none items-center select-none pointer-coarse:after:absolute pointer-coarse:after:-z-10 pointer-coarse:data-[orientation=horizontal]:after:inset-x-0 pointer-coarse:data-[orientation=horizontal]:after:-inset-y-2.5 pointer-coarse:data-[orientation=vertical]:after:inset-y-0 pointer-coarse:data-[orientation=vertical]:after:-inset-x-2.5 data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-6 data-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-surface-pressed data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
      >
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full bg-selected data-[orientation=vertical]:w-full" />
      </SliderPrimitive.Track>
      {Array.from({ length: values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          aria-label={thumbLabels?.[index]}
          className="block size-5 shrink-0 rounded-full border-2 border-border-control bg-surface shadow-sm motion-safe:transition-colors hover:bg-surface-hover disabled:pointer-events-none"
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
