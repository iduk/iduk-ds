// @iduk-ds carousel v0.1.0
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"
import { ChevronLeftIcon, ChevronRightIcon } from "@/lib/ds-icons"
import { Button } from "@/components/ui/button"

/*
 * 캐러셀. 배너 · 사진 · 카드를 옆으로 한 장씩 넘긴다. 이름은 shadcn carousel 과 같고, 넘기는 일은 브라우저 스크롤(scroll-snap)이 한다. 라이브러리를 더 설치하지 않는다.
 * - 한 장 폭은 CarouselItem 의 basis-* 로 정한다. 기본은 꽉 찬 폭(basis-full)이고, basis-[88%] 처럼 줄이면 다음 장이 옆에 조금 보인다.
 * - 몇 번째인지는 둘 중 하나로 알린다. 사진 · 배너는 CarouselCounter(「1 / 5」), 장수가 적으면 CarouselDots(점).
 *   한 번에 여러 장이 보이는 카드 줄에는 둘 다 두지 않는다. 잘려 보이는 다음 카드가 더 있음을 알린다.
 * - 앞뒤 버튼은 마우스용이다. 터치 화면에서는 손가락으로 넘기므로 숨긴다. 더 넘길 곳이 없는 쪽은 보이지 않는다.
 * - 자동으로 넘기지 않는다. 읽는 도중에 바뀌면 놓친다.
 * - 키보드: 목록에 포커스를 두고 좌우 방향키로 넘긴다. 「동작 줄이기」를 켜면 부드럽게 움직이지 않고 바로 넘어간다.
 * - 이름: Carousel 의 aria-label 은 필수다. 앞뒤 버튼은 aria-label 을 받는다. 문구를 갖지 않는다.
 */
type State = { index: number; count: number; canPrevious: boolean; canNext: boolean }
type ContextValue = State & {
  label?: string
  listRef: React.RefObject<HTMLUListElement | null>
  update: () => void
  previous: () => void
  next: () => void
}

const CarouselContext = React.createContext<ContextValue | null>(null)

/** 지금 몇 번째인지(index 는 0부터), 전체 장수, 앞뒤로 넘기는 함수. 표시를 직접 만들 때 Carousel 안에서 쓴다 */
function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context) throw new Error("useCarousel 은 Carousel 안에서 써야 합니다")
  return context
}

/** 각 장이 줄의 시작 자리에 오는 스크롤 값과 폭 */
function measure(list: HTMLUListElement) {
  const box = list.getBoundingClientRect()
  const inset = parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0
  const max = list.scrollWidth - list.clientWidth
  const items = Array.from(list.children, (el) => {
    const r = el.getBoundingClientRect()
    return { start: r.left - box.left - list.clientLeft + list.scrollLeft - inset, width: r.width }
  })
  return { items, max, left: list.scrollLeft, view: list.clientWidth - inset * 2 }
}

function Carousel({
  className,
  onIndexChange,
  children,
  "aria-label": label,
  ...props
}: Omit<React.ComponentProps<"div">, "aria-label"> & {
  /** 무엇을 넘기는지(「이용 안내」). 필수 */
  "aria-label": string
  /** 넘겨서 보이는 장이 바뀔 때. 0부터 센다 */
  onIndexChange?: (index: number) => void
}) {
  const listRef = React.useRef<HTMLUListElement | null>(null)
  const [state, setState] = React.useState<State>({ index: 0, count: 0, canPrevious: false, canNext: false })

  const update = React.useCallback(() => {
    const list = listRef.current
    if (!list) return
    const { items, max, left } = measure(list)
    let index = 0
    if (items.length && left >= max - 1 && max > 1) index = items.length - 1
    else items.forEach((item, i) => { if (Math.abs(item.start - left) < Math.abs(items[index].start - left)) index = i })
    const next = { index, count: items.length, canPrevious: left > 1, canNext: left < max - 1 }
    setState((prev) => (prev.index === next.index && prev.count === next.count && prev.canPrevious === next.canPrevious && prev.canNext === next.canNext ? prev : next))
  }, [])

  const go = React.useCallback((left: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    listRef.current?.scrollTo({ left, behavior: reduce ? "auto" : "smooth" })
  }, [])

  // 다 보이지 않는 첫 장을 줄의 시작으로 옮긴다. 한 장짜리는 다음 장, 여러 장이 보이면 보이는 만큼 넘어간다
  const next = React.useCallback(() => {
    if (!listRef.current) return
    const { items, left, view, max } = measure(listRef.current)
    const target = items.find((item) => item.start > left + 1 && item.start + item.width > left + view + 1)
    go(Math.min(target?.start ?? max, max))
  }, [go])

  // 왼쪽에 가려진 마지막 장이 다 보이게 옮긴다. 보이는 폭 안에 들어가는 만큼 앞에서 시작한다
  const previous = React.useCallback(() => {
    if (!listRef.current) return
    const { items, left, view } = measure(listRef.current)
    const hidden = items.filter((item) => item.start < left - 1)
    const last = hidden.at(-1)
    if (!last) return
    go(Math.max(0, (hidden.find((item) => item.start >= last.start + last.width - view - 1) ?? last).start))
  }, [go])

  const changed = React.useRef(onIndexChange)
  React.useEffect(() => { changed.current = onIndexChange })
  const seen = React.useRef(0)
  React.useEffect(() => {
    if (state.count === 0 || seen.current === state.index) return
    seen.current = state.index
    changed.current?.(state.index)
  }, [state.index, state.count])

  const value = React.useMemo(() => ({ ...state, label, listRef, update, previous, next }), [state, label, update, previous, next])

  return (
    <CarouselContext.Provider value={value}>
      <div data-slot="carousel" role="group" aria-label={label} className={cn("relative min-w-0", className)} {...props}>
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

/* 장이 놓이는 줄(ul). 화면 가장자리까지 넘기려면 -mx-4 px-4 scroll-px-4 처럼 화면 여백만큼 준다 */
function CarouselContent({ className, onKeyDown, ...props }: Omit<React.ComponentProps<"ul">, "ref">) {
  const { listRef, update, label, canPrevious, canNext, previous, next } = useCarousel()
  React.useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    // 줄뿐 아니라 장의 폭이 바뀌어도(그림이 늦게 뜨거나 basis 가 바뀔 때) 다시 잰다
    const resize = new ResizeObserver(update)
    const watch = () => {
      resize.disconnect()
      resize.observe(list)
      for (const item of list.children) resize.observe(item)
      update()
    }
    watch()
    const mutation = new MutationObserver(watch)
    mutation.observe(list, { childList: true })
    list.addEventListener("scroll", update, { passive: true })
    return () => {
      resize.disconnect()
      mutation.disconnect()
      list.removeEventListener("scroll", update)
    }
  }, [listRef, update])
  return (
    <ul
      ref={listRef}
      role="list"
      data-slot="carousel-content"
      // 넘길 것이 있을 때만 포커스를 받는다
      tabIndex={canPrevious || canNext ? 0 : undefined}
      aria-label={label}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // 장 안의 입력칸 · 버튼이 쓰는 방향키는 건드리지 않는다
        if (event.defaultPrevented || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === "ArrowRight") next()
        else if (event.key === "ArrowLeft") previous()
        else return
        event.preventDefault()
      }}
      className={cn("flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain rounded-[inherit] focus-visible:-outline-offset-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}
      {...props}
    />
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="carousel-item" className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", className)} {...props} />
}

const ARROW =
  "absolute top-1/2 z-1 -translate-y-1/2 rounded-full border-border bg-surface pointer-coarse:hidden aria-disabled:bg-surface aria-disabled:not-focus-visible:opacity-0"

type ArrowProps = Omit<React.ComponentProps<typeof Button>, "children" | "aria-label" | "asChild"> & { /** 버튼 이름(「다음 안내」) */ "aria-label": string }

function CarouselPrevious({ className, onClick, ...props }: ArrowProps) {
  const { canPrevious, canNext, previous } = useCarousel()
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      data-slot="carousel-previous"
      aria-disabled={!canPrevious || undefined}
      onClick={(event) => {
        if (!canPrevious) return
        onClick?.(event)
        if (!event.defaultPrevented) previous()
      }}
      className={cn(ARROW, "left-2", !canPrevious && !canNext && "hidden", className)}
      {...props}
    >
      <ChevronLeftIcon aria-hidden />
    </Button>
  )
}

function CarouselNext({ className, onClick, ...props }: ArrowProps) {
  const { canPrevious, canNext, next } = useCarousel()
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      data-slot="carousel-next"
      aria-disabled={!canNext || undefined}
      onClick={(event) => {
        if (!canNext) return
        onClick?.(event)
        if (!event.defaultPrevented) next()
      }}
      className={cn(ARROW, "right-2", !canPrevious && !canNext && "hidden", className)}
      {...props}
    >
      <ChevronRightIcon aria-hidden />
    </Button>
  )
}

/* 「1 / 5」. 기본 자리는 오른쪽 아래, 그림 위다. 넘길 때마다 스크린 리더가 읽는다 */
function CarouselCounter({ className, ...props }: Omit<React.ComponentProps<"p">, "children">) {
  const { index, count } = useCarousel()
  return (
    <p
      role="status"
      data-slot="carousel-counter"
      className={cn("pointer-events-none absolute right-3 bottom-3 z-1 rounded-full bg-selected/80 px-2 py-0.5 text-caption font-label text-on-selected tabular-nums", count < 2 && "hidden", className)}
      {...props}
    >
      {count > 0 ? `${index + 1} / ${count}` : null}
    </p>
  )
}

/* 점. 지금 장만 길고 진하다. 누르는 것이 아니라 표시다. 8장이 넘으면 CarouselCounter 를 쓴다 */
function CarouselDots({ className, ...props }: Omit<React.ComponentProps<"div">, "children">) {
  const { index, count } = useCarousel()
  return (
    <div aria-hidden data-slot="carousel-dots" className={cn("mt-3 flex min-h-1.5 justify-center gap-1.5", count < 2 && "hidden", className)} {...props}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} data-current={i === index ? "" : undefined} className="h-1.5 w-1.5 rounded-full bg-border-strong motion-safe:transition-[width,background-color] data-current:w-4 data-current:bg-selected" />
      ))}
    </div>
  )
}

export { Carousel, CarouselContent, CarouselCounter, CarouselDots, CarouselItem, CarouselNext, CarouselPrevious, useCarousel }
