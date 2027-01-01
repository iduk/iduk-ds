// @iduk-ds scroll-row v0.1.1
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"

/*
 * 옆으로 넘기는 줄. 탭 · 칩이 화면보다 길면 잘리지 않고 손가락으로 밀어 넘긴다.
 * 모양: 스크롤 막대는 숨기고, 더 있는 쪽 끝만 1.5rem 흐리게 지워 「이어진다」를 알린다(끝에 닿으면 그쪽은 또렷해진다).
 *   흐림은 마스크라 어떤 바탕색 위에서도 맞는다. 바탕색을 따로 알 필요가 없다.
 * 동작: 새로 선택된 것(aria-selected · aria-pressed · data-state=active · aria-current)이 가려져 있으면 보이는 자리로 옮긴다.
 *   처음 그릴 때 선택된 것이 가려져 있어도 옮긴다. 「동작 줄이기」를 켠 사용자에게는 부드럽게 넘기지 않고 바로 옮긴다.
 * 키보드: 방향키 · Tab 으로 포커스가 가면 브라우저가 그 요소를 보이는 자리로 옮긴다. PC 에서는 휠(Shift) · 트랙패드로 넘긴다.
 * 탭은 TabsList(line)가, 칩은 ChipRow 가 이 훅을 쓴다. 따로 쓸 때는 ScrollRow 를 쓴다.
 * 문구를 갖지 않는다.
 */
const ACTIVE = "[aria-selected=true],[aria-pressed=true],[data-state=active],[aria-current=true],[role=radio][aria-checked=true]"
const ACTIVE_ATTRS = ["aria-selected", "aria-pressed", "data-state", "aria-current", "aria-checked"]

/** 줄 요소의 ref 를 돌려준다. 끝 흐림(--fade-start · --fade-end)을 갱신하고 새로 선택된 것을 보이는 자리로 옮긴다. 받은 ref 도 함께 채운다 */
function useScrollRow(forwarded?: React.Ref<HTMLDivElement>) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")

    const fade = () => {
      const x = Math.abs(el.scrollLeft)
      el.style.setProperty("--fade-start", x > 1 ? "1.5rem" : "0px")
      el.style.setProperty("--fade-end", el.scrollWidth - el.clientWidth - x > 1 ? "1.5rem" : "0px")
    }
    const reveal = (target: Element, smooth: boolean) => {
      const t = target.getBoundingClientRect()
      const c = el.getBoundingClientRect()
      const gap = 1.5 * rem
      const behavior = smooth && !reduce.matches ? "smooth" : "auto"
      if (t.left < c.left + gap) el.scrollTo({ left: el.scrollLeft + t.left - c.left - gap, behavior })
      else if (t.right > c.right - gap) el.scrollTo({ left: el.scrollLeft + t.right - c.right + gap, behavior })
    }

    fade()
    const first = el.querySelector(ACTIVE)
    if (first) reveal(first, false)

    const resize = new ResizeObserver(fade)
    resize.observe(el)
    for (const child of Array.from(el.children)) resize.observe(child)
    const mutation = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "attributes" && r.target instanceof Element && r.target.matches(ACTIVE)) reveal(r.target, true)
        if (r.type === "childList") for (const n of Array.from(r.addedNodes)) if (n instanceof Element) resize.observe(n)
      }
      fade()
    })
    mutation.observe(el, { attributes: true, attributeFilter: ACTIVE_ATTRS, subtree: true, childList: true })
    el.addEventListener("scroll", fade, { passive: true })
    return () => {
      resize.disconnect()
      mutation.disconnect()
      el.removeEventListener("scroll", fade)
    }
  }, [])

  return React.useCallback(
    (node: HTMLDivElement | null) => {
      ref.current = node
      if (typeof forwarded === "function") forwarded(node)
      else if (forwarded) forwarded.current = node
    },
    [forwarded]
  )
}

/* 끝 흐림 + 스크롤 막대 숨김. 흐림 폭은 useScrollRow 가 정한다 */
const SCROLL_ROW =
  "overflow-x-auto overscroll-x-contain [--fade-end:0px] [--fade-start:0px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden " +
  "[mask-image:linear-gradient(to_right,transparent,#000_var(--fade-start),#000_calc(100%-var(--fade-end)),transparent)]"

function ScrollRow({ className, ref, ...props }: React.ComponentProps<"div">) {
  const setRef = useScrollRow(ref)
  return <div ref={setRef} data-slot="scroll-row" className={cn("flex", SCROLL_ROW, className)} {...props} />
}

export { ScrollRow, SCROLL_ROW, useScrollRow }
