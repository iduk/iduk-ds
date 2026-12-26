// @iduk-ds checkbox v0.5.0
"use client"

import * as React from "react"
import { CheckIcon, MinusIcon } from "@/lib/ds-icons"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 선택 = 켜진 스위치와 같은 색(brand-primary 면 + brand-on-primary 체크)(guide/brand.md 4절).
 * 일부 선택(indeterminate)은 체크 대신 가로줄이다. 모두 선택한 것과 모양으로 구분된다.
 * 선택 안 함 = border-control 테두리(바탕 대비 3:1).
 * 기본값은 해제다. 유료 · 동의 항목을 미리 선택해 두지 않는다(guide/compliance.md 2절 「특정옵션 사전선택」).
 */
function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative size-5 shrink-0 rounded-[0.25rem] border border-border-control bg-surface motion-safe:transition-colors",
        "aria-invalid:border-danger-fg",
        "data-[state=checked]:border-brand-primary data-[state=checked]:bg-brand-primary",
        "data-[state=indeterminate]:border-brand-primary data-[state=indeterminate]:bg-brand-primary",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-fg-disabled",
        "disabled:data-[state=checked]:border-border disabled:data-[state=checked]:bg-surface-muted disabled:data-[state=checked]:text-fg-disabled",
        "disabled:data-[state=indeterminate]:border-border disabled:data-[state=indeterminate]:bg-surface-muted disabled:data-[state=indeterminate]:text-fg-disabled",
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-3",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="group/indicator grid place-content-center text-brand-on-primary transition-none data-disabled:text-fg-disabled"
      >
        <CheckIcon data-icon-weight="bold" className="size-4 group-data-[state=indeterminate]/indicator:hidden" />
        <MinusIcon data-icon-weight="bold" className="hidden size-4 group-data-[state=indeterminate]/indicator:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
