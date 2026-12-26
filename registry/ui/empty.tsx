// @iduk-ds empty v0.1.2
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/ds"

/*
 * 빈 화면(검색 0건, 목록 없음, 권한 없음). 완료 · 실패 · 오류 화면은 result 를 쓴다. 구조는 shadcn empty 와 같다.
 * 규칙: **막다른 길로 두지 않는다.** 0건에서도 다른 검색어나 비슷한 항목 같은 다음 행동을 바로 보여 준다
 * 그래서 EmptyContent(다음 행동 자리)에 버튼 · 링크를 둔다.
 * 문구를 갖지 않는다(말투는 프로젝트가 정한다).
 */
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn("flex min-w-0 flex-1 flex-col items-center justify-center gap-6 p-card py-10 text-center text-balance", className)}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-header" className={cn("flex max-w-sm flex-col items-center gap-2 text-center", className)} {...props} />
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-12 rounded-lg bg-surface-muted text-fg-secondary [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return <div data-slot="empty-icon" data-variant={variant} className={cn(emptyMediaVariants({ variant, className }))} {...props} />
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-title" className={cn("text-title-3 text-fg", className)} {...props} />
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn("text-body-sm text-fg-tertiary [&>a]:text-brand-fg [&>a]:underline [&>a]:underline-offset-4 [@media(hover:hover)]:[&>a:hover]:text-brand-fg-hover", className)}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-content" className={cn("flex w-full max-w-sm min-w-0 flex-col items-center gap-3 text-body-sm", className)} {...props} />
}

export { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia }
