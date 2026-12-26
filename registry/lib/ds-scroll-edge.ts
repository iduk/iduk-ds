// @iduk-ds scroll-edge v0.1.0
"use client"

import * as React from "react"

/*
 * 고정된 줄(상단 바 · 하단 버튼 영역 · 시트와 옆 패널의 버튼 줄)의 경계선을 필요할 때만 보이게 한다.
 * 내용이 그 줄 뒤로 지나가고 있으면 covered 가 true 다. 짧은 화면, 맨 위(상단 바), 끝까지 내린 상태(하단 버튼)에서는 false 다.
 *
 *   const { ref, covered } = useScrollEdge("bottom", forwardedRef)
 *   <div ref={ref} data-covered={covered || undefined} className="border-t border-transparent data-covered:border-border" />
 *
 * 바로 옆 형제(아래 줄은 앞, 위 줄은 뒤)를 본다. 그 형제가 줄 밑으로 들어가 있거나, 형제 자신이 스크롤 상자인데 더 볼 내용이 남아 있으면 true 다.
 * CSS 로만 하는 방법(@container scroll-state(stuck))은 2026-12 기준 Safari 와 삼성 인터넷이 모른다. 그래서 위치를 재는 한 가지 방법만 쓴다.
 * 서버에서 그린 첫 화면과 자바스크립트가 꺼진 화면에서는 선이 없다. 바탕색이 있어 내용이 비쳐 보이지는 않는다.
 */
export function useScrollEdge<T extends HTMLElement>(side: "top" | "bottom", forwarded?: React.Ref<T>) {
  const [node, setNode] = React.useState<T | null>(null)
  const [covered, setCovered] = React.useState(false)

  const ref = React.useCallback(
    (el: T | null) => {
      setNode(el)
      if (typeof forwarded === "function") {
        const cleanup = forwarded(el)
        // 정리 함수를 돌려주는 ref 는 떼어 낼 때 그 함수를 부른다(React 19)
        if (typeof cleanup === "function")
          return () => {
            setNode(null)
            cleanup()
          }
      } else if (forwarded) forwarded.current = el
    },
    [forwarded]
  )

  React.useEffect(() => {
    if (!node) return
    let frame = 0
    const measure = () => {
      frame = 0
      setCovered(isCovered(node, side))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const resize = new ResizeObserver(schedule)
    // 화면이 바뀌어 옆 형제가 새로 그려지면 다시 잰다
    const watch = () => {
      resize.disconnect()
      mutation.disconnect()
      resize.observe(node)
      if (node.parentElement) mutation.observe(node.parentElement, { childList: true })
      const next = neighbor(node, side)
      if (next) {
        resize.observe(next)
        for (const child of next.children) resize.observe(child)
        // 높이가 고정된 스크롤 상자에 줄이 더해지거나 빠지는 것
        mutation.observe(next, { childList: true })
      }
      schedule()
    }
    const mutation = new MutationObserver(watch)
    watch()
    // 안쪽 스크롤 상자의 스크롤도 받는다
    document.addEventListener("scroll", schedule, { capture: true, passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      mutation.disconnect()
      document.removeEventListener("scroll", schedule, { capture: true })
      window.removeEventListener("resize", schedule)
    }
  }, [node, side])

  return { ref, covered }
}

function neighbor(node: Element, side: "top" | "bottom") {
  return side === "bottom" ? node.previousElementSibling : node.nextElementSibling
}

function isCovered(node: Element, side: "top" | "bottom") {
  const next = neighbor(node, side)
  if (!next) return false
  const bar = node.getBoundingClientRect()
  const rect = next.getBoundingClientRect()
  // 배율에 따라 생기는 소수점 오차 1px 은 넘긴다
  if (side === "bottom" ? rect.bottom - bar.top > 1 : bar.bottom - rect.top > 1) return true
  const { overflowY } = getComputedStyle(next)
  if (overflowY !== "auto" && overflowY !== "scroll") return false
  return side === "bottom" ? next.scrollHeight - next.clientHeight - next.scrollTop > 1 : next.scrollTop > 1
}
