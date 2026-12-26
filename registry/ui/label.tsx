// @iduk-ds label v0.1.0
"use client"

import * as React from "react"
import { Label as LabelPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * shadcn label 과 같은 구조. 비활성은 투명도 대신 fg-disabled 글자색을 쓴다(버튼 · 입력과 같은 규칙).
 */
function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-body-sm font-label text-fg select-none",
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-fg-disabled",
        "peer-disabled:cursor-not-allowed peer-disabled:text-fg-disabled",
        className
      )}
      {...props}
    />
  )
}

export { Label }
