// @iduk-ds bottom-sheet v0.5.0
"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "@/lib/ds-icons"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"
import { useScrollEdge } from "@/lib/ds-scroll-edge"
import { Button } from "@/components/ui/button"

/*
 * 하단 시트. 화면 아래에서 올라오는 모달이다(Dialog 와 같은 Radix 위에 있다). 정렬 · 상태 고르기, 상세 필터처럼
 * 휴대폰에서 고를 것을 한 번에 보여 줄 때 쓴다. 넓은 화면에서는 보통 Select · Popover · DropdownMenu 를 쓰고 시트를 열지 않는다.
 * 폭 기준(breakpoint)이 없다. 아래에 붙고, 폭은 32rem 까지만 늘어나 가운데에 놓인다. 그래서 휴대폰 · PC · 미리보기 틀 안에서 같은 코드가 맞는다.
 * 구성: 손잡이(끌어서 닫기) · BottomSheetHeader(제목) · BottomSheetBody(스크롤) · BottomSheetFooter(고정 버튼). 닫는 길은 Esc · 바깥 누르기 · 끌기이고, 닫기 버튼은 closeLabel 을 주면 나온다.
 * 두 쓰임이 있다.
 *   바로 적용  항목 하나를 고르면 적용하고 닫는다(BottomSheetOption + BottomSheetClose). 아래 버튼이 없다. 정렬 · 상태처럼 고른 결과를 바로 알 수 있는 것
 *   확인 뒤 적용 여러 조건을 고르고 BottomSheetFooter 의 버튼으로 적용한다. 닫으면 고른 것은 취소다. 상세 필터(「N명 보기」)
 * 아래 여백에 기기의 안전 영역(--ds-safe-bottom)을 더한다. 페이지에 viewport-fit=cover 가 있어야 값이 들어온다.
 * 화면 키보드가 올라오면 키보드 위로 시트를 올린다(--ds-keyboard, lib/ds.ts). 시트가 길면 BottomSheetBody 만 스크롤한다.
 * 문구를 갖지 않는다. 제목(BottomSheetTitle)은 필수다. 화면에 보이지 않게 하려면 className="sr-only".
 * 시트와 배경막은 같은 0.25초로 함께 움직인다(올라오기 · 내려가기 · 제자리로 돌아오기). 움직임은 모두 motion-safe 다. 끌어서 닫기는 손잡이에서만 되고, 같은 일을 Esc · 바깥 누르기 · 닫기 버튼으로도 할 수 있다.
 */
const SheetContext = React.createContext<{ close: () => void } | null>(null)

function BottomSheet({ open: openProp, defaultOpen = false, onOpenChange, ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  const [inner, setInner] = React.useState(defaultOpen)
  const open = openProp ?? inner
  const change = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )
  const value = React.useMemo(() => ({ close: () => change(false) }), [change])
  return (
    <SheetContext.Provider value={value}>
      <DialogPrimitive.Root data-slot="bottom-sheet" open={open} onOpenChange={change} {...props} />
    </SheetContext.Provider>
  )
}

function BottomSheetTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="bottom-sheet-trigger" {...props} />
}

function BottomSheetClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="bottom-sheet-close" {...props} />
}

function BottomSheetOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="bottom-sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-overlay motion-safe:duration-250",
        "motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-safe:data-[state=open]:animate-in data-[state=open]:fade-in-0",
        className
      )}
      {...props}
    />
  )
}

/* 손잡이를 아래로 끌면 시트가 따라 내려가고, 충분히 내려갔거나 빠르게 쓸어내리면 닫힌다. 모자라면 제자리로 돌아온다. */
const DISMISS_PX = 96
const DISMISS_SPEED = 0.5 // px/ms. 손을 떼기 직전 0.1초의 빠르기다

function useDragToClose(sheet: React.RefObject<HTMLElement | null>) {
  const ctx = React.useContext(SheetContext)
  const start = React.useRef<number | null>(null)
  const recent = React.useRef<{ y: number; t: number }[]>([])
  const dy = React.useRef(0)

  const move = (event: React.PointerEvent) => {
    const el = sheet.current
    if (start.current === null || !el) return
    dy.current = Math.max(0, event.clientY - start.current)
    recent.current = [...recent.current.filter((p) => event.timeStamp - p.t < 100), { y: event.clientY, t: event.timeStamp }]
    el.style.transform = `translateY(${dy.current}px)`
  }
  const end = (event: React.PointerEvent, cancelled: boolean) => {
    const el = sheet.current
    const s = start.current
    start.current = null
    if (!el || s === null) return
    el.removeAttribute("data-dragging")
    const from = recent.current.find((p) => event.timeStamp - p.t < 100)
    const speed = from ? (event.clientY - from.y) / Math.max(1, event.timeStamp - from.t) : 0
    const dismiss = !cancelled && (dy.current > Math.min(DISMISS_PX, el.offsetHeight * 0.4) || (dy.current > 24 && speed > DISMISS_SPEED))
    if (!dismiss) {
      el.style.transform = ""
      return
    }
    // 끌린 자리(인라인 transform)에서 이어서 내려간다. 닫힘 애니메이션에는 도착점만 있어 시작점은 지금 자리다. 배경막도 함께 옅어진다
    ctx?.close()
    // 쓰는 쪽이 닫기를 막았으면(open 을 그대로 두면) 제자리로 올린다
    window.setTimeout(() => {
      if (el.dataset.state === "open") el.style.transform = ""
    }, 50)
  }
  return {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 || !sheet.current) return
      event.currentTarget.setPointerCapture(event.pointerId)
      start.current = event.clientY
      recent.current = [{ y: event.clientY, t: event.timeStamp }]
      dy.current = 0
      sheet.current.setAttribute("data-dragging", "")
    },
    onPointerMove: move,
    onPointerUp: (event: React.PointerEvent) => end(event, false),
    onPointerCancel: (event: React.PointerEvent) => end(event, true),
  }
}

function BottomSheetContent({
  className,
  children,
  closeLabel,
  container,
  ref: forwarded,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  /** 닫기 버튼의 접근 가능한 이름. 주면 오른쪽 위에 닫기 버튼이 나온다 */
  closeLabel?: string
  /** 시트를 body 대신 넣을 요소(미리보기 틀 · 어두운 화면 영역 안에 띄울 때) */
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      ref.current = node
      if (typeof forwarded === "function") forwarded(node)
      else if (forwarded) forwarded.current = node
    },
    [forwarded]
  )
  const drag = useDragToClose(ref)
  return (
    <DialogPrimitive.Portal container={container}>
      <BottomSheetOverlay />
      <DialogPrimitive.Content
        ref={setRef}
        data-slot="bottom-sheet-content"
        className={cn(
          "fixed inset-x-0 bottom-[var(--ds-keyboard,0px)] z-50 mx-auto flex w-full max-w-lg flex-col",
          "max-h-[calc(min(100%,100dvh)-var(--ds-keyboard,0px)-max(2rem,var(--ds-safe-top,0px)+0.5rem))] pb-[var(--ds-safe-bottom,0px)]",
          "rounded-t-xl bg-surface text-fg shadow-lg outline-hidden",
          // 가로 화면에서 키보드까지 올라오면 머리 · 버튼 줄만으로 시트가 찬다. 통째로 스크롤한다
          "in-data-ds-short:max-h-[calc(100dvh-var(--ds-keyboard,0px))] in-data-ds-short:overflow-y-auto in-data-ds-short:overscroll-contain",
          "motion-safe:data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom",
          "motion-safe:data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom",
          "motion-safe:transition-transform motion-safe:duration-250 data-dragging:transition-none",
          className
        )}
        {...props}
      >
        <div
          aria-hidden
          data-slot="bottom-sheet-handle"
          className="flex h-6 shrink-0 cursor-grab touch-none items-center justify-center"
          {...drag}
        >
          <span className="h-1 w-9 rounded-full bg-border-strong" />
        </div>
        {children}
        {closeLabel ? (
          <DialogPrimitive.Close asChild>
            <Button variant="ghost" size="icon-sm" aria-label={closeLabel} className="absolute top-6.5 right-3" data-slot="bottom-sheet-close-button">
              <XIcon />
            </Button>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

function BottomSheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bottom-sheet-header"
      className={cn(
        "flex shrink-0 flex-col gap-1.5 px-5 pt-1 pb-3",
        "in-[:has(>[data-slot=bottom-sheet-close-button])]:*:data-[slot=bottom-sheet-title]:pr-10",
        className
      )}
      {...props}
    />
  )
}

function BottomSheetTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="bottom-sheet-title" className={cn("text-title-3 text-fg", className)} {...props} />
}

function BottomSheetDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description data-slot="bottom-sheet-description" className={cn("text-body-sm text-fg-tertiary", className)} {...props} />
}

/* 길면 이 영역만 스크롤한다. 끝에서 이어서 뒤 화면이 움직이지 않게 막는다(overscroll-contain). 고른 줄이 가려져 있으면 열 때 가운데에 보인다 */
function BottomSheetBody({ className, ...props }: React.ComponentProps<"div">) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = ref.current
    const current = el?.querySelector("[data-slot=bottom-sheet-option][aria-current=true]")
    if (!el || !current) return
    const c = current.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    if (c.bottom > b.bottom) el.scrollTop += c.top - b.top - (b.height - c.height) / 2
  }, [])
  return <div ref={ref} data-slot="bottom-sheet-body" className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 in-data-ds-short:flex-none in-data-ds-short:overflow-visible", className)} {...props} />
}

/* 고정 버튼 줄. 폭을 똑같이 나누고, 버튼은 size="xl"(하단 고정 행동 버튼)을 쓴다. 위쪽 선은 본문에 더 볼 내용이 남아 있을 때만 보인다 */
function BottomSheetFooter({ className, ref, ...props }: React.ComponentProps<"div">) {
  const edge = useScrollEdge("bottom", ref)
  return (
    <div
      ref={edge.ref}
      data-slot="bottom-sheet-footer"
      data-covered={edge.covered || undefined}
      className={cn("flex shrink-0 gap-2 border-t border-transparent px-5 pt-3 pb-5 motion-safe:transition-[border-color] data-covered:border-border *:grow *:basis-0", className)}
      {...props}
    />
  )
}

/*
 * 고르는 줄(바로 적용). 줄 전체가 버튼이고 고른 것은 오른쪽 체크로 알린다(색만으로 알리지 않는다). 높이 48px.
 * BottomSheetBody 의 좌우 여백까지 눌리도록 여백을 넘어 그린다. BottomSheetClose asChild 로 감싸면 고르는 즉시 닫힌다.
 */
function BottomSheetOption({ className, selected, children, ...props }: React.ComponentProps<"button"> & { selected?: boolean }) {
  return (
    <button
      type="button"
      data-slot="bottom-sheet-option"
      aria-current={selected || undefined}
      className={cn(
        "-mx-5 flex min-h-12 w-[calc(100%+2.5rem)] items-center justify-between gap-3 px-5 text-left text-body font-body text-fg aria-[current=true]:font-label motion-safe:transition-colors",
        "hover:bg-surface-hover active:bg-surface-pressed focus-visible:-outline-offset-2",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.25em]",
        className
      )}
      {...props}
    >
      <span className="min-w-0 flex-1">{children}</span>
      {selected ? <CheckIcon aria-hidden /> : null}
    </button>
  )
}

export {
  BottomSheet,
  BottomSheetBody,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetOption,
  BottomSheetOverlay,
  BottomSheetTitle,
  BottomSheetTrigger,
}
