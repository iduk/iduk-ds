// @iduk-ds tabs v0.5.0
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"
import { SCROLL_ROW, useScrollRow } from "@/components/ui/scroll-row"

/*
 * 탭. 구조는 shadcn tabs 와 같다. variant 두 가지.
 *   line    밑줄 탭(기본). 선택 인디케이터 = 메인색(brand-selected, 바탕에서 안 보이는 색은 진한 단계). 선택은 인디케이터 + 글자 색(fg)으로 알린다
 *           건수는 TabsCount. 화면 위에 고정하려면 TabsList 에 sticky top-0 bg-surface 를 준다
 *           가로 탭이 줄 폭보다 길면 잘리지 않고 옆으로 넘긴다(scroll-row). 더 있는 쪽 끝이 흐려지고, 고른 탭이 가려지면 보이는 자리로 옮긴다.
 *           밑줄은 흐려지지 않는다(마스크가 맨 아래 2px 을 비운다). 세로 탭은 넘기지 않는다
 *   segment 알약 묶음. 선택 = 흰 면(surface) + fg, 나머지 = surface-muted 위 fg-secondary
 * 한 화면에 이어 보여 주기: followScroll 을 주면 모든 TabsContent 가 아래로 이어지고 탭 줄이 위에 붙는다. 탭을 누르면 그 구역으로 내려가고, 내려 읽으면 탭이 따라 바뀐다.
 *   긴 상세 화면(안내 · 후기 · 문의)에 쓴다. 위에 상단 바가 붙어 있으면 그 높이를 바깥 요소에 [--tabs-top:calc(3.5rem+var(--ds-safe-top,0px))] 으로 준다
 * 문구를 갖지 않는다. 누를 때는 선택 표시만 바뀌고 외곽선은 키보드로 옮길 때만 보인다(lib/ds 공통). 방향키로 탭을 옮기고 선택된 탭이 aria-selected 를 갖는다(radix).
 */
type TabsProps = React.ComponentProps<typeof TabsPrimitive.Root> & { followScroll?: false }
type FollowTabsProps = Omit<React.ComponentProps<typeof TabsPrimitive.Root>, "value" | "orientation" | "activationMode"> & {
  /** 모든 내용을 이어서 펼치고, 보고 있는 구역에 맞춰 탭을 바꾼다. 지금 탭은 스크롤이 정하므로 value 를 받지 않는다 */
  followScroll: true
}

/** 이어서 펼친 탭에서 누른 탭의 구역으로 옮긴다. 펼치지 않은 탭은 null */
const FollowContext = React.createContext<((value: string) => void) | null>(null)

function Tabs({ followScroll, ...props }: TabsProps | FollowTabsProps) {
  return followScroll ? (
    <FollowTabs {...(props as Omit<FollowTabsProps, "followScroll">)} />
  ) : (
    // 펼친 탭 안에 다시 넣은 일반 탭은 바깥 탭을 따르지 않는다
    <FollowContext.Provider value={null}>
      <TabsRoot {...props} />
    </FollowContext.Provider>
  )
}

function TabsRoot({ className, orientation = "horizontal", ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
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

// 옮겨 간 구역의 제목이 탭 줄에 붙지 않게 남기는 틈(px). 구역 사이 간격(gap-8)보다 좁아 앞 구역이 보이지 않는다
const GAP = 16

function FollowTabs({ className, defaultValue, onValueChange, ...props }: Omit<FollowTabsProps, "followScroll">) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [value, setValue] = React.useState(defaultValue ?? "")
  const valueRef = React.useRef(value)
  const onChange = React.useRef(onValueChange)
  React.useEffect(() => {
    onChange.current = onValueChange
  })
  // 탭을 눌러 옮기는 동안은 지나가는 구역으로 탭을 바꾸지 않는다
  const moving = React.useRef<number | undefined>(undefined)

  const select = React.useCallback((next: string) => {
    if (valueRef.current === next) return
    valueRef.current = next
    setValue(next)
    onChange.current?.(next)
  }, [])

  const hold = React.useCallback(() => {
    window.clearTimeout(moving.current)
    moving.current = window.setTimeout(() => (moving.current = undefined), 200)
  }, [])

  const go = React.useCallback(
    (next: string) => {
      const root = ref.current
      const bar = root?.querySelector<HTMLElement>("[data-slot=tabs-bar]")
      const panel = root && panelsOf(root).find((el) => el.dataset.value === next)
      select(next)
      if (!root || !bar || !panel) return
      hold()
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      // 탭이 든 상자만 움직인다. scrollIntoView 는 바깥 페이지까지 함께 옮긴다
      const box = scrollBoxOf(root)
      const edge = (box === document.scrollingElement ? 0 : box.getBoundingClientRect().top + box.clientTop) + (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight + GAP
      box.scrollTo({ top: box.scrollTop + panel.getBoundingClientRect().top - edge, behavior: reduce ? "auto" : "smooth" })
    },
    [hold, select]
  )

  React.useEffect(() => {
    const root = ref.current
    const bar = root?.querySelector<HTMLElement>("[data-slot=tabs-bar]")
    if (!root || !bar) return
    let frame = 0
    const read = () => {
      frame = 0
      const panels = panelsOf(root)
      if (!panels.length) return
      const line = bar.getBoundingClientRect().bottom + GAP + 2
      let now = panels[0]
      for (const el of panels) if (el.getBoundingClientRect().top <= line) now = el
      // 마지막 구역이 짧으면 탭 줄까지 올라오지 못한다. 끝까지 내리면 마지막 탭을 고른다
      const box = scrollBoxOf(root)
      if (box.scrollTop > 0 && box.scrollHeight - box.clientHeight - box.scrollTop <= 1) {
        const last = panels[panels.length - 1]
        const bottom = box === document.scrollingElement ? window.innerHeight : box.getBoundingClientRect().bottom
        if (last.getBoundingClientRect().top < bottom) now = last
      }
      if (now.dataset.value) select(now.dataset.value)
    }
    const onScroll = () => {
      if (moving.current !== undefined) hold()
      else if (!frame) frame = requestAnimationFrame(read)
    }
    const release = () => {
      window.clearTimeout(moving.current)
      moving.current = undefined
    }
    read()
    // 창이 아니라 안쪽 상자가 스크롤되는 화면도 있어 어느 쪽이든 받는다
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    root.addEventListener("wheel", release, { passive: true })
    root.addEventListener("touchmove", release, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      release()
      document.removeEventListener("scroll", onScroll, { capture: true })
      root.removeEventListener("wheel", release)
      root.removeEventListener("touchmove", release)
    }
  }, [hold, select])

  return (
    <FollowContext.Provider value={go}>
      <TabsRoot {...props} ref={ref} value={value} onValueChange={go} className={cn("gap-8 in-data-ds-short:[--tabs-top:0px]", className)} />
    </FollowContext.Provider>
  )
}

function panelsOf(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-slot=tabs-content]")).filter((el) => el.closest("[data-slot=tabs]") === root)
}

function scrollBoxOf(el: HTMLElement): Element {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box
  }
  return document.scrollingElement ?? document.documentElement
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
      // 폭이 모자라면 글자가 밖으로 나가지 않고 옆으로 넘긴다
      segment: `h-control-md max-w-full rounded-lg bg-surface-muted p-0.75 ${SCROLL_ROW}`,
    },
  },
  defaultVariants: { variant: "line" },
})

function TabsList({ className, variant = "line", ref, ...props }: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  const setRef = useScrollRow(ref)
  const follow = React.useContext(FollowContext)
  const list = <TabsPrimitive.List ref={setRef} data-slot="tabs-list" data-variant={variant} className={cn(tabsListVariants({ variant }), follow && "w-full", className)} {...props} />
  // 줄 끝이 흐려져도 아래로 지나가는 내용이 비치지 않게 바탕을 한 겹 둔다
  return follow ? (
    <div data-slot="tabs-bar" className="sticky top-(--tabs-top,0px) z-10 bg-bg">
      {list}
    </div>
  ) : (
    list
  )
}

function TabsTrigger({ className, onClick, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const follow = React.useContext(FollowContext)
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      onClick={(event) => {
        onClick?.(event)
        // 이미 고른 탭을 다시 눌러도 그 구역의 처음으로 간다
        if (!event.defaultPrevented) follow?.(props.value)
      }}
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
        "group-data-[variant=segment]/tabs-list:h-[calc(100%-1px)] group-data-[variant=segment]/tabs-list:flex-1 group-data-[variant=segment]/tabs-list:focus-visible:-outline-offset-2 group-data-[variant=segment]/tabs-list:rounded-md group-data-[variant=segment]/tabs-list:px-control-pad-md",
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
  const follow = React.useContext(FollowContext)
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      {...(follow ? { forceMount: true as const, tabIndex: -1, "data-value": props.value } : {})}
      className={cn("flex-1", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsCount, TabsContent, tabsListVariants }
