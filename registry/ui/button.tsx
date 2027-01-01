// @iduk-ds button v0.3.1
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/ds"
import { Spinner } from "@/components/ui/spinner"

/*
 * 국내식 버튼 위계(guide/brand.md 2절): 브랜드 색은 주요 버튼 하나에만 쓴다.
 * variant 이름은 shadcn 과 같게 둔다. shadcn 블록 · 예제를 그대로 붙여도 같은 위계가 된다.
 *   default 주요 · outline 보조(회색 테두리) · secondary 옅은 보조(회색 면) · ghost 글자만 · destructive 위험 · link 링크
 *   brand-outline 브랜드 테두리(선택). 밝은 브랜드색(앵커 200 이하)에는 쓰지 않는다
 * 큰 주요 버튼(기본 variant + size="xl")은 제목 굵기다. 화면에서 가장 중요한 행동 하나가 또렷하게 보이게 한다. 높이는 --spacing-control-xl(52px).
 * 글자가 폭보다 길면 lg · xl 은 두 줄로 바뀌고 버튼이 그만큼 높아진다(주요 버튼은 16자까지 한 줄). 나란히 놓인 버튼은 높이를 맞춘다.
 * 문구는 받지 않는다(children). 아이콘만 있는 버튼은 aria-label 을 반드시 준다.
 * loading: 누른 자리에서 글자를 가리고 스피너로 바꾼다(폭이 변하지 않는다). 로딩 중에는 눌러도 아무 일도 일어나지 않는다
 *   (중복 제출 방지: click · Enter · Space 모두 막는다). 비활성(회색)으로 바꾸지 않고 면 색은 그대로 둔다. aria-busy 로 알린다.
 *   asChild 와 함께 쓰면 스피너는 그리지 않고 aria-busy · 클릭 막기만 적용한다.
 */
/* 긴 글자: 잘리거나 밖으로 나가지 않고 줄을 바꾼다. 하단 버튼 줄(-actions · -footer)에서는 옆 버튼과 높이를 맞춘다 */
const WRAP = "h-fit max-w-full py-1.5 text-center text-balance wrap-break-word whitespace-normal [:is([data-slot$=-actions],[data-slot$=-footer])>&]:h-auto [:is([data-slot$=-actions],[data-slot$=-footer])>&]:self-stretch has-[+[data-slot=button]]:h-auto [[data-slot=button]+&]:h-auto"
const ICON = "[&_svg:not([class*='size-'])]:size-[1em]"

const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-control font-label whitespace-nowrap select-none",
    "motion-safe:transition-colors",
    // 포커스 표시: 지우지 않는다(guide/rules.md 6절). 브랜드와 무관한 ring 색
    // 비활성: 브랜드와 무관한 공통 색. asChild 로 링크를 감쌀 때는 aria-disabled 로 같은 모양
    "disabled:pointer-events-none aria-disabled:pointer-events-none",
    "disabled:bg-surface-muted disabled:text-fg-disabled disabled:border-transparent",
    "aria-disabled:bg-surface-muted aria-disabled:text-fg-disabled aria-disabled:border-transparent",
    "aria-invalid:border-danger-border",
    // 아이콘: 글자 크기를 따라간다(em). 글자 버튼은 1.15em, 아이콘 버튼은 1em(size 의 ICON 참고)
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em]",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "bg-brand-primary text-brand-on-primary hover:bg-brand-primary-hover active:bg-brand-primary-pressed",
        outline:
          "border border-border-strong bg-transparent text-fg hover:bg-surface-hover active:bg-surface-pressed",
        secondary:
          "bg-surface-muted text-fg hover:bg-surface-hover active:bg-surface-pressed",
        ghost:
          "bg-transparent text-fg-secondary hover:bg-surface-hover hover:text-fg active:bg-surface-pressed disabled:bg-transparent aria-disabled:bg-transparent",
        destructive:
          "bg-danger-solid text-danger-on-solid hover:bg-danger-solid-hover active:bg-danger-solid-pressed",
        link:
          "bg-transparent text-brand-fg underline underline-offset-4 hover:text-brand-fg-hover active:text-brand-fg-pressed disabled:bg-transparent aria-disabled:bg-transparent",
        "brand-outline":
          "border border-brand-border bg-transparent text-brand-fg hover:border-brand-border-state hover:bg-brand-hover-bg hover:text-brand-fg-hover active:bg-brand-pressed-bg active:text-brand-fg-pressed",
      },
      size: {
        xs: "h-control-xs px-control-pad-sm gap-1 text-caption",
        sm: "h-control-sm px-control-pad-sm text-body-sm",
        default: "h-control-md px-control-pad-md text-body-sm",
        // 16px 글자는 행간 24px 이면 위아래 여백이 홀수로 갈려 글자가 1px 가까이 올라간다. 한 줄이라 23px 로 맞춘다
        lg: `min-h-control-lg px-control-pad-lg text-body leading-[1.4375] ${WRAP}`,
        // 모바일 하단 고정 행동 버튼
        xl: `min-h-control-xl px-control-pad-lg text-body leading-[1.4375] ${WRAP}`,
        // 아이콘 버튼: 아이콘 = 글자 크기(1em) → 12 · 14 · 16 · 16px, 버튼 높이의 40~44%
        "icon-xs": `size-control-xs text-caption ${ICON}`,
        "icon-sm": `size-control-sm text-body-sm ${ICON}`,
        icon: `size-control-md text-body ${ICON}`,
        "icon-lg": `size-control-lg text-body ${ICON}`,
        "icon-xl": `size-control-xl text-title-3 ${ICON}`,
      },
    },
    compoundVariants: [
      // 링크는 높이 · 여백을 갖지 않는다
      { variant: "link", class: "relative h-auto px-0 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5" },
      { variant: "default", size: "xl", class: "font-title" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/* 화면에 보이는 글자 수. 안쪽 요소의 글자까지 센다 */
function lengthOf(node: React.ReactNode): number {
  let length = 0
  React.Children.forEach(node, (child) => {
    if (typeof child === "string" || typeof child === "number") length += String(child).length
    else if (React.isValidElement<{ children?: React.ReactNode }>(child)) length += lengthOf(child.props.children)
  })
  return length
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  onClick,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** 진행 중. 스피너로 바꾸고 누를 수 없게 한다(비활성 모양으로 바꾸지 않는다) */
    loading?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  // 「1,188,000원 결제하기」 길이까지의 주요 버튼은 한 줄로 둔다. 반씩 나눈 줄에서는 옆 버튼이 그만큼 좁아진다
  const oneLine = variant === "default" && (size === "lg" || size === "xl") && lengthOf(children) <= 16

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading ? "true" : undefined}
      aria-busy={loading || undefined}
      className={cn(
        buttonVariants({ variant, size }),
        oneLine && "whitespace-nowrap",
        className,
        loading && "relative pointer-events-none"
      )}
      onClick={(event) => {
        // 키보드(Enter · Space)는 pointer-events 로 막히지 않으므로 여기서 막는다. 폼 제출도 click 으로 시작된다
        if (loading) {
          event.preventDefault()
          return
        }
        onClick?.(event)
      }}
      {...props}
    >
      {asChild || !loading ? (
        children
      ) : (
        <>
          <Spinner className="absolute" />
          {/* 글자는 숨기되 읽히게 둔다(visibility 가 아니라 opacity) */}
          <span className="inline-flex items-center justify-center gap-[inherit] opacity-0">{children}</span>
        </>
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
