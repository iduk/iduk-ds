// @iduk-ds badge v0.1.3
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 배지(칩 · 태그). 브랜드 색은 주요 버튼 하나에 쓰므로 배지에는 브랜드 면이 없다(guide/brand.md 2절).
 *   neutral  회색 면(기본)      outline  테두리만
 *   success · warning · danger · info  상태색(브랜드 입력의 영향을 받지 않는다). 아이콘이나 글자로도 뜻을 알린다
 *   palette  보조색(선택 입력 palette 에 등록한 이름). subtle 은 연한 면, solid 는 입력색 그대로. 글자는 brandDark(있을 때)
 * 글자가 자리보다 길면 끝을 말줄임한다.
 * 문구를 갖지 않는다(children). 색만으로 뜻을 전하지 않는다: 상태 배지에는 글자나 아이콘을 함께 둔다.
 */
const badgeVariants = cva(
  [
    "inline-flex w-fit max-w-full shrink-0 items-center justify-center gap-0.5 overflow-hidden rounded-md border border-transparent px-1.5 py-0.5 font-label text-caption whitespace-nowrap",
    "[&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg]:size-[1.15em]",
    "motion-safe:[a&]:transition-colors",
  ].join(" "),
  {
    variants: {
      variant: {
        neutral: "bg-surface-muted text-fg [a&]:hover:bg-surface-hover [a&]:active:bg-surface-pressed",
        outline: "border-border-strong bg-transparent text-fg [a&]:hover:bg-surface-hover [a&]:active:bg-surface-pressed",
        success: "bg-success-bg text-success-fg",
        warning: "bg-warning-bg text-warning-fg",
        danger: "bg-danger-bg text-danger-fg",
        info: "bg-info-bg text-info-fg",
        // 보조색은 palette prop 이 정한다(아래). variant 만 "palette" 로 고른다
        palette: "",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
)

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    /** variant="palette" 일 때 palette 입력에 등록한 이름(예: "orange") */
    palette?: string
    /** 보조색을 입력색 그대로 칠한다. 기본은 연한 면(subtle) */
    solid?: boolean
  }

/* 글자만 있으면 한 덩어리로 묶는다. 자리가 모자랄 때 끝을 말줄임하려면 글자를 감싼 요소가 있어야 한다 */
function label(children: React.ReactNode) {
  const parts = React.Children.toArray(children)
  return parts.length > 0 && parts.every((part) => typeof part === "string" || typeof part === "number") ? <span className="truncate">{children}</span> : children
}

function Badge({ className, variant = "neutral", palette, solid = false, asChild = false, style, children, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span"
  const paletteStyle =
    variant === "palette" && palette
      ? {
          backgroundColor: `var(--ds-palette-${palette}${solid ? "" : "-subtle"})`,
          color: `var(--ds-palette-${palette}${solid ? "-fg" : "-subtle-fg"})`,
        }
      : undefined
  return <Comp data-slot="badge" data-variant={variant} className={cn(badgeVariants({ variant }), className)} style={{ ...paletteStyle, ...style }} {...props}>{asChild ? children : label(children)}</Comp>
}

export { Badge, badgeVariants }
