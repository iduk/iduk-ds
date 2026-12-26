// @iduk-ds accordion v0.2.0
"use client"

import * as React from "react"
import { ChevronDownIcon } from "@/lib/ds-icons"
import { Accordion as AccordionPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 아코디언(shadcn accordion). 구조 · 내보내는 이름은 shadcn 과 같다. 다른 점:
 * - 항목 머리는 한 줄 전체가 눌리는 행이다(높이 52px). 마우스 올림은 밑줄이 아니라 면 색(surface-hover)이 바뀐다. 밑줄은 링크에만 쓴다.
 * - 구분은 항목 사이 선(border-b)이다. 카드 모양으로 감싸지 않는다(카드 안에서 쓸 때 겹치지 않는다).
 * - 펼침 표시는 오른쪽 화살표가 돌아간다. 움직임을 줄인 환경에서는 바로 바뀐다.
 * - 문구를 갖지 않는다. 머리글은 AccordionTrigger 의 children 이다.
 */
function Accordion({ ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={cn("border-b border-border last:border-b-0", className)} {...props} />
}

function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group flex min-h-13 flex-1 items-center justify-between gap-4 rounded-sm px-1 py-3 text-left text-body font-label text-fg motion-safe:transition-colors",
          "hover:bg-surface-hover active:bg-surface-pressed focus-visible:outline-offset-[-2px] disabled:pointer-events-none disabled:text-fg-disabled",
          "[&[data-state=open]>svg]:rotate-180",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon aria-hidden className="size-5 shrink-0 text-icon-subtle motion-safe:transition-transform motion-safe:duration-200" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden text-body-sm text-fg-secondary motion-safe:data-[state=closed]:animate-accordion-up motion-safe:data-[state=open]:animate-accordion-down"
      {...props}
    >
      <div className={cn("px-1 pt-0 pb-4", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
