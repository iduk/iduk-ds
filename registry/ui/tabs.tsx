// @iduk-ds tabs v0.4.0
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"
import { useScrollRow } from "@/components/ui/scroll-row"

/*
 * 탭. 구조는 shadcn tabs 와 같다. variant 두 가지.
 *   line    밑줄 탭(기본). 선택 인디케이터 = 메인색(brand-selected, 바탕에서 안 보이는 색은 진한 단계). 선택은 인디케이터 + 글자 색(fg)으로 알린다
 *           건수는 TabsCount. 화면 위에 고정하려면 TabsList 에 sticky top-0 bg-surface 를 준다
 *           가로 탭이 줄 폭보다 길면 잘리지 않고 옆으로 넘긴다(scroll-row). 더 있는 쪽 끝이 흐려지고, 고른 탭이 가려지면 보이는 자리로 옮긴다.
 *           밑줄은 흐려지지 않는다(마스크가 맨 아래 2px 을 비운다). 세로 탭은 넘기지 않는다
 *   segment 알약 묶음. 선택 = 흰 면(surface) + fg, 나머지 = surface-muted 위 fg-secondary
 * 문구를 갖지 않는다. 누를 때는 선택 표시만 바뀌고 외곽선은 키보드로 옮길 때만 보인다(lib/ds 공통). 방향키로 탭을 옮기고 선택된 탭이 aria-selected 를 갖는다(radix).
 */
function Tabs({ className, orientation = "horizontal", ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn("group/tabs flex gap-3 data-[orientation=horizontal]:flex-col", className)}
      {...props}
    />
  )
}

const tabsListVariants = cva("group/tabs-list inline-flex w-fit items-center text-fg-secondary group-data-[orientation=vertical]/tabs:flex-col", {
  variants: {
    variant: {
      // 밑줄은 border 가 아니라 바닥 1px 배경 줄이다. 넘기는 줄은 안쪽만 보여 주므로 border 위에 겹치는 인디케이터(-bottom-px)가 잘린다
      line:
        "max-w-full gap-1 group-data-[orientation=vertical]/tabs:items-stretch group-data-[orientation=vertical]/tabs:border-r group-data-[orientation=vertical]/tabs:border-border " +
        "group-data-[orientation=horizontal]/tabs:overflow-x-auto group-data-[orientation=horizontal]/tabs:overscroll-x-contain group-data-[orientation=horizontal]/tabs:pb-px " +
        "group-data-[orientation=horizontal]/tabs:[scrollbar-width:none] group-data-[orientation=horizontal]/tabs:[&::-webkit-scrollbar]:hidden " +
        "group-data-[orientation=horizontal]/tabs:[--fade-end:0px] group-data-[orientation=horizontal]/tabs:[--fade-start:0px] " +
        "group-data-[orientation=horizontal]/tabs:bg-[linear-gradient(var(--border),var(--border))] group-data-[orientation=horizontal]/tabs:bg-size-[100%_1px] group-data-[orientation=horizontal]/tabs:bg-bottom group-data-[orientation=horizontal]/tabs:bg-no-repeat " +
        "group-data-[orientation=horizontal]/tabs:[mask-image:linear-gradient(to_right,transparent,#000_var(--fade-start),#000_calc(100%-var(--fade-end)),transparent),linear-gradient(#000,#000)] " +
        "group-data-[orientation=horizontal]/tabs:[mask-position:top,bottom] group-data-[orientation=horizontal]/tabs:[mask-repeat:no-repeat] group-data-[orientation=horizontal]/tabs:[mask-size:100%_calc(100%-2px),100%_2px]",
      segment: "h-control-md justify-center rounded-lg bg-surface-muted p-0.75",
    },
  },
  defaultVariants: { variant: "line" },
})

function TabsList({ className, variant = "line", ref, ...props }: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  const setRef = useScrollRow(ref)
  return <TabsPrimitive.List ref={setRef} data-slot="tabs-list" data-variant={variant} className={cn(tabsListVariants({ variant }), className)} {...props} />
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-label text-body-sm text-fg-secondary motion-safe:transition-colors",
        "hover:text-fg disabled:pointer-events-none disabled:text-fg-disabled",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em]",
        // line: 높이 36px, 선택 인디케이터 2px 은 목록 밑줄(1px) 위에 겹친다
        // line: 넘기는 줄 안에서 줄어들지 않고, 키보드 표시는 안쪽에 그린다(바깥은 줄 경계에서 잘린다)
        "group-data-[variant=line]/tabs-list:h-control-md group-data-[variant=line]/tabs-list:shrink-0 group-data-[variant=line]/tabs-list:px-control-pad-md group-data-[variant=line]/tabs-list:focus-visible:-outline-offset-2",
        "group-data-[variant=line]/tabs-list:after:absolute group-data-[variant=line]/tabs-list:after:inset-x-0 group-data-[variant=line]/tabs-list:after:-bottom-px group-data-[variant=line]/tabs-list:after:h-0.5 group-data-[variant=line]/tabs-list:after:bg-transparent",
        "group-data-[variant=line]/tabs-list:data-[state=active]:text-fg group-data-[variant=line]/tabs-list:data-[state=active]:after:bg-brand-selected",
        // segment: 선택은 흰 면
        "group-data-[variant=segment]/tabs-list:h-[calc(100%-1px)] group-data-[variant=segment]/tabs-list:flex-1 group-data-[variant=segment]/tabs-list:rounded-md group-data-[variant=segment]/tabs-list:px-control-pad-md",
        "group-data-[variant=segment]/tabs-list:data-[state=active]:bg-surface group-data-[variant=segment]/tabs-list:data-[state=active]:text-fg group-data-[variant=segment]/tabs-list:data-[state=active]:shadow-sm",
        className
      )}
      {...props}
    />
  )
}

/* 탭 이름 옆 건수(후기 24). 글자 수가 바뀌어도 폭이 덜 흔들리게 고정폭 숫자를 쓴다. 1px 내려 이름과 글자 밑선을 맞춘다 */
function TabsCount({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="tabs-count" className={cn("relative top-px text-caption text-fg-tertiary tabular-nums", className)} {...props} />
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("flex-1", className)} {...props} />
}

export { Tabs, TabsList, TabsTrigger, TabsCount, TabsContent, tabsListVariants }
