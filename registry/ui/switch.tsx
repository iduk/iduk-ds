// @iduk-ds switch v0.4.0
"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 켜짐 = 주요 버튼과 같은 색(brand-primary 트랙 + brand-on-primary 손잡이). 꺼짐 = 옅은 회색 트랙(border-strong) + 흰 손잡이.
 * 선택한 체크박스 · 라디오도 같은 색이다. 칩 · 달력처럼 면이 넓은 선택은 진한색(selected)이다(guide/brand.md 4절).
 * 켜짐 · 꺼짐은 손잡이 위치로도 구분된다(색만으로 알리지 않는다).
 */
function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & { size?: "sm" | "default" }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent motion-safe:transition-colors",
        "data-[size=default]:h-[1.15rem] data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6",
        "data-[state=checked]:bg-brand-primary data-[state=unchecked]:bg-border-strong",
        "disabled:cursor-not-allowed disabled:opacity-40",
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-x-3 pointer-coarse:after:-inset-y-4",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-full bg-brand-on-dark ring-0 motion-safe:transition-transform",
          "group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3",
          "data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0",
          "data-[state=checked]:bg-brand-on-primary"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
