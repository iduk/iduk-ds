// @iduk-ds tooltip v0.2.0
"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 툴팁. 마우스를 올리거나 키보드 포커스가 닿으면 짧은 이름 · 보충 설명을 띄운다.
 * - 터치 화면에는 올리는 동작이 없어, 두 가지 방식 중 하나로 연다(`touch`).
 *   · "long-press"(기본): 길게 누르면 열린다. 버튼의 원래 동작(짧게 누르기)은 그대로다. 아이콘 버튼의 이름처럼 없어도 되는 설명에 쓴다.
 *     길게 누르기는 화면만 봐서는 알 수 없다. 터치에서 꼭 알려야 하는 내용을 이것에만 두지 않는다. 터치 화면에서는 트리거 글자를 선택할 수 없게 한다.
 *     터치로 연 것은 바깥을 누르면 닫는다. 읽는 속도에 맞춰 저절로 닫지 않는다.
 *   · "tap": 짧게 누르면 열고, 다시 누르거나 바깥을 누르면 닫는다(저절로 닫히지 않는다). 「ⓘ」 처럼 설명을 보여 주는 것이 하는 일의 전부인 버튼에 쓴다. 이 버튼의 다른 동작은 막힌다.
 * - 꼭 읽어야 하는 내용(오류 · 조건 · 금액)은 툴팁에만 두지 않는다. 화면 안 문구나 Popover 를 쓴다.
 * - 아이콘만 있는 버튼은 aria-label 을 따로 주고, 툴팁은 같은 이름을 눈으로 보이게 하는 용도다.
 * - 긴 한국어 문구가 잘린 곳(말줄임)의 전체 글자를 보여 줄 때도 쓴다. 최대 너비 20rem 에서 줄바꿈한다.
 * - 면은 진한 면(fg) + 글자 fg-inverse. 문구를 갖지 않는다.
 */
const LONG_PRESS_MS = 500
const MOVE_LIMIT = 10

type TouchMode = "long-press" | "tap"

type TouchContext = {
  mode: TouchMode
  open: boolean
  setOpen: (open: boolean) => void
}

const TooltipTouch = React.createContext<TouchContext | null>(null)

function TooltipProvider({ delayDuration = 300, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props} />
}

function Tooltip({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  touch = "long-press",
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root> & {
  /** 터치 화면에서 여는 방법. 기본은 길게 누르기, 「ⓘ」 같은 설명 버튼은 "tap" */
  touch?: TouchMode
}) {
  const [inner, setInner] = React.useState(defaultOpen)
  const open = openProp ?? inner
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )
  const context = React.useMemo(() => ({ mode: touch, open, setOpen }), [touch, open, setOpen])

  return (
    <TooltipProvider>
      <TooltipTouch.Provider value={context}>
        <TooltipPrimitive.Root data-slot="tooltip" open={open} onOpenChange={setOpen} {...props} />
      </TooltipTouch.Provider>
    </TooltipProvider>
  )
}

function TooltipTrigger({
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  onContextMenu,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  const touch = React.useContext(TooltipTouch)
  const timer = React.useRef<number>(undefined)
  const origin = React.useRef<{ x: number; y: number } | null>(null)
  const pointer = React.useRef<string>("")
  const longPressed = React.useRef(false)
  // Radix 는 누르는 순간 열린 툴팁을 닫는다. 다시 눌러 닫는 것인지 알려면 누르기 전 상태를 기억한다
  const wasOpen = React.useRef(false)

  const clear = () => {
    window.clearTimeout(timer.current)
    origin.current = null
  }
  React.useEffect(
    () => () => window.clearTimeout(timer.current),
    []
  )

  const openByTouch = () => touch?.setOpen(true)

  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      data-touch={touch?.mode}
      // 길게 누르는 글자가 선택되거나 iOS 의 복사 메뉴가 뜨지 않게 한다(터치 화면에서만)
      className={cn(touch?.mode === "long-press" && "pointer-coarse:[-webkit-touch-callout:none] pointer-coarse:select-none", className)}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        pointer.current = event.pointerType
        longPressed.current = false
        wasOpen.current = touch?.open ?? false
        if (event.pointerType === "mouse" || touch?.mode !== "long-press") return
        origin.current = { x: event.clientX, y: event.clientY }
        timer.current = window.setTimeout(() => {
          longPressed.current = true
          openByTouch()
        }, LONG_PRESS_MS)
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        const start = origin.current
        if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > MOVE_LIMIT) clear()
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event)
        clear()
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event)
        clear()
      }}
      onContextMenu={(event) => {
        onContextMenu?.(event)
        // 길게 눌렀을 때 뜨는 시스템 메뉴가 툴팁을 덮지 않게 한다
        if (pointer.current !== "mouse" && touch?.mode === "long-press") event.preventDefault()
      }}
      // 버튼 자신의 onClick 보다 먼저(캡처) 받아야 길게 누른 손을 뗄 때 버튼의 원래 동작을 막을 수 있다
      onClickCapture={(event) => {
        onClickCapture?.(event)
        if (event.defaultPrevented) return
        // 키보드(Enter · Space)나 코드로 부른 click 은 detail 이 0 이다. 터치 뒤에도 그대로 지나가게 한다
        const byTouch = (pointer.current === "touch" || pointer.current === "pen") && event.detail > 0
        pointer.current = ""
        if (longPressed.current) {
          longPressed.current = false
          event.preventDefault()
          event.stopPropagation()
        } else if (touch?.mode === "tap" && byTouch) {
          event.preventDefault()
          event.stopPropagation()
          if (wasOpen.current) touch.setOpen(false)
          else openByTouch()
        }
      }}
      {...props}
    />
  )
}

function TooltipContent({
  className,
  sideOffset = 6,
  children,
  container,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content> & {
  /** 그릴 곳(미리보기 · 측정용). 기본은 body */
  container?: HTMLElement | null
}) {
  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-fit max-w-80 origin-(--radix-tooltip-content-transform-origin) rounded-md bg-fg px-2.5 py-1.5 text-caption text-balance break-words text-fg-inverse",
          "motion-safe:data-[state=delayed-open]:animate-in motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=delayed-open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=delayed-open]:zoom-in-95",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="fill-fg" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
