// @iduk-ds cn v0.6.0
/*
 * 라이선스. components/ui 의 컴포넌트와 이 파일은 MIT 라이선스다. shadcn/ui 의 코드를 바탕으로 고친 것을 포함한다.
 * iduk-ds 가 만들고 고친 부분: Copyright (c) 2026 iduk. 조건은 아래 본문과 같다.
 * 아래 고지는 shadcn/ui 의 것이고, 이 코드를 담은 모든 복사본에 둔다(원문: github.com/shadcn-ui/ui 의 LICENSE.md).
 * 모든 컴포넌트가 이 파일을 함께 설치하므로 여기 한 번만 적는다. 아이콘의 고지는 lib/ds-icons.tsx 에 있다.
 *
 * MIT License
 *
 * Copyright (c) 2023 shadcn
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/*
 * @iduk-ds/theme 의 글자 크기 · 굵기 · 간격 · 반경 이름을 아는 cn.
 * 기본 tailwind-merge 는 text-body-sm 을 글자색으로 읽어 text-fg 와 겹친다고 보고 하나를 지운다.
 * 프로젝트의 lib/utils.ts 는 건드리지 않고 이 파일을 따로 둔다.
 * 이름 목록은 테마 생성기(packages/theme/src/emit.ts)와 같아야 한다.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "title-1", "title-2", "title-3", "body-lg", "body", "body-sm", "caption"],
      "font-weight": ["title", "label", "body"],
      spacing: [
        "control-xs", "control-sm", "control-md", "control-lg", "control-xl",
        "control-pad-sm", "control-pad-md", "control-pad-lg",
        "row", "row-head", "cell", "card", "stack", "section", "page", "page-lg",
      ],
      radius: ["control"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/*
 * 누를 때는 외곽선 없이 선택 표시만, 키보드로 옮길 때만 외곽선. 페이지 전체에 한 번 건다.
 * 탭 · 메뉴 · 선택 상자(radix)는 누를 때나 닫힐 때 스크립트로 focus() 를 부른다. 브라우저는 이것을 키보드 이동으로 보고
 * :focus-visible 을 켠다. 마지막 조작이 마우스 · 손가락이면 포커스를 받은 요소에 data-press-focus 를 붙이고, 키를 누르면 바로 뗀다.
 * 외곽선을 끄는 규칙은 registry.json 의 cn 항목 css 에 있고 설치할 때 프로젝트 CSS 에 들어간다. 컴포넌트마다 따로 처리하지 않는다.
 * 글자를 넣는 칸은 어디에 쓰는지 늘 보여야 하므로 뺀다.
 * 눌러서 연 창(팝오버 · 모달)은 첫 칸이 아니라 창 자체가 포커스를 받는다. 사용자가 고르지 않은 칸에 테두리가 생기거나
 * 휴대폰 자판이 올라오지 않는다. 바로 쓰게 할 칸에는 autoFocus 를 준다. 키보드로 열면 첫 요소로 간다(radix 기본).
 */
const PRESS_FOCUS = "data-press-focus"
const TYPING = "input, textarea, select, [contenteditable]"
const TABBABLE = ":is(a[href], button, input, select, textarea, [tabindex]):not(:disabled, [type=hidden], [tabindex='-1'])"

if (typeof document !== "undefined") {
  let pressed = false
  let layer: HTMLElement | null = null
  const mark = (target: EventTarget | null) => {
    if (target instanceof Element) target.toggleAttribute(PRESS_FOCUS, pressed && !target.matches(TYPING))
  }

  document.addEventListener(
    "pointerdown",
    (event) => {
      pressed = true
      // 키보드로 와 있던 요소를 그대로 누르면 focus 가 다시 일어나지 않는다
      const active = document.activeElement
      if (active && active !== document.body && event.target instanceof Node && active.contains(event.target)) mark(active)
    },
    true
  )
  document.addEventListener(
    "keydown",
    (event) => {
      if (["Shift", "Control", "Alt", "Meta"].includes(event.key)) return
      pressed = false
      // 창 자체에서 Shift+Tab 을 누르면 창 밖으로 나가 버린다. 첫 요소로 옮겨 두면 radix 가 마지막 요소로 돌려 준다
      if (event.key === "Tab" && event.shiftKey && layer && layer === document.activeElement) layer.querySelector<HTMLElement>(TABBABLE)?.focus()
      mark(document.activeElement)
    },
    true
  )
  // radix 가 창을 열 때 내는 이벤트. 창을 여는 컴포넌트와 radix 로 직접 만든 창이 모두 거친다.
  // 창 자신의 처리(onOpenAutoFocus, 알림 모달의 취소 버튼, 하위 메뉴)가 먼저다. 그것이 끝난 뒤에도 남은 기본 동작만 바꾼다.
  document.addEventListener(
    "focusScope.autoFocusOnMount",
    ({ target }) => {
      if (!pressed || !(target instanceof HTMLElement)) return
      target.addEventListener(
        "focusScope.autoFocusOnMount",
        (event) => {
          if (event.defaultPrevented) return
          event.preventDefault()
          target.focus({ preventScroll: true })
          layer = target
        },
        { once: true }
      )
    },
    true
  )
  document.addEventListener("focusin", (event) => mark(event.target), true)
  document.addEventListener(
    "focusout",
    (event) => {
      if (event.target instanceof Element) event.target.removeAttribute(PRESS_FOCUS)
    },
    true
  )
}

/*
 * 환경 공통(브라우저 · 기기 · 앱). CSS 로 되는 것은 registry.json 의 cn 항목 css 에 있다
 * (안전 영역 변수 --ds-safe-*, 가로 화면 여백, 모달 끝 스크롤, 터치 확대 방지, 윈도우 고대비). 여기에는 CSS 로 안 되는 둘만 둔다.
 * 1) 화면 키보드가 가린 높이 → --ds-keyboard. 아이폰(iOS 27.2 이하)은 키보드가 올라와도 화면 높이를 줄이지 않아
 *    아래에 붙은 시트 · 모달 · 토스트가 키보드 뒤에 남는다. viewport 에 interactive-widget=resizes-content 를 둔 브라우저는
 *    스스로 높이를 줄이므로 이 값이 0 이 된다.
 * 2) 안드로이드 뒤로 가기 → 열린 모달 · 팝업 · 선택 목록 닫기(CloseWatcher). 없는 브라우저에서는 아무것도 하지 않는다. 끄려면 <html data-ds-back="off">.
 */
const TEXT_ENTRY =
  'textarea, [contenteditable]:not([contenteditable="false"]), input:not([type=checkbox], [type=radio], [type=range], [type=button], [type=submit], [type=reset], [type=file], [type=color], [type=image], [type=hidden])'
// 뒤로 가기로 닫는 것: 모달 · 시트 · 달력 팝업 · 선택 목록 · 메뉴
const LAYER = "[role=dialog][data-state=open], [role=alertdialog][data-state=open], [role=listbox][data-state=open], [role=menu][data-state=open]"

type Watcher = { onclose: (() => void) | null; destroy: () => void }
declare const CloseWatcher: { new (): Watcher }

if (typeof window !== "undefined") {
  const root = document.documentElement
  const viewport = window.visualViewport

  if (viewport) {
    let frame = 0
    let height = viewport.height
    const update = () => {
      frame = 0
      // 글자를 넣는 중일 때만 본다. 주소창이 줄고 늘거나 화면을 확대한 것은 키보드가 아니다
      const active = document.activeElement
      const typing = active instanceof HTMLElement && active.matches(TEXT_ENTRY) && !active.matches("[readonly], [inputmode=none]")
      const inset = typing && viewport.scale <= 1.01 ? Math.round(window.innerHeight - viewport.height - viewport.offsetTop) : 0
      // 데스크톱의 가로 스크롤 막대 두께도 차이로 잡히므로 작은 값은 버린다. 화면 키보드는 이보다 훨씬 높다
      const covered = inset > 24
      if (covered) root.style.setProperty("--ds-keyboard", `${inset}px`)
      else root.style.removeProperty("--ds-keyboard")
      root.toggleAttribute("data-ds-keyboard", covered)

      // 여기부터는 하단 고정 버튼(action-bar) 몫이다. 화면 키보드가 있는 터치 기기에서만 본다
      const editing = typing && viewport.scale <= 1.01 && window.matchMedia("(pointer: coarse)").matches
      // 남은 높이가 아주 낮으면(가로 화면 + 키보드) 시트 · 옆 패널을 통째로 스크롤하고 상단 바 고정을 푼다
      root.toggleAttribute("data-ds-short", editing && viewport.height < 240)
      // 버튼을 붙여 두면 입력칸이 가려지는 상태면 잠시 뗀다. 가로로 돌린 휴대폰처럼 남은 높이가 낮거나, 더 스크롤할 곳이 없는 경우다
      const unpin = () => {
        let hides = editing && viewport.height < 320
        const bar = document.querySelector<HTMLElement>('[data-slot="action-bar"]')
        if (editing && bar && !bar.contains(active) && !active.closest(LAYER)) {
          const field = active.getBoundingClientRect()
          const bottom = viewport.offsetTop + viewport.height
          hides ||= field.bottom > bottom - bar.offsetHeight + 1 && field.top < bottom
        }
        root.toggleAttribute("data-ds-unpin", hides)
      }
      // 키보드가 올라와 화면이 줄었으면 먼저 입력칸을 고정 바(scroll-padding) 밖으로 옮겨 본다. 이미 보이면 움직이지 않는다
      const shrunk = viewport.height < height - 24
      height = viewport.height
      if (editing && shrunk) {
        const reveal = () => {
          if (document.activeElement !== active) return
          active.scrollIntoView({ block: "nearest" })
          unpin()
        }
        window.requestAnimationFrame(reveal)
        // 창 높이가 transition 으로 줄면 첫 번째는 줄기 전에 잰다. 다 줄어든 뒤에 한 번 더 본다
        window.setTimeout(reveal, 300)
      } else unpin()
    }
    const schedule = () => {
      frame ||= window.requestAnimationFrame(update)
    }
    viewport.addEventListener("resize", schedule)
    viewport.addEventListener("scroll", schedule)
    document.addEventListener("focusin", schedule, true)
    document.addEventListener("focusout", schedule, true)
  }

  // 뒤로 가기 버튼이 있는 터치 기기에서만. 열린 것 안으로 포커스가 들어오는 때(= 열릴 때)에 건다
  if ("CloseWatcher" in window && window.matchMedia("(pointer: coarse)").matches) {
    const watched = new WeakSet<Element>()
    document.addEventListener(
      "focusin",
      ({ target }) => {
        const layer = target instanceof Element ? target.closest<HTMLElement>(LAYER) : null
        if (!layer || watched.has(layer) || root.dataset.dsBack === "off") return
        watched.add(layer)
        let watcher: Watcher
        const arm = () => {
          watcher = new CloseWatcher()
          watcher.onclose = () => {
            // radix 는 Esc 로 맨 위의 것부터 닫는다. 뒤로 가기도 같은 길을 쓴다
            document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
            // 안쪽 목록만 닫혔거나 닫기를 막은 창이면 아직 열려 있으므로 다시 건다
            window.setTimeout(() => {
              if (layer.isConnected && layer.dataset.state === "open") arm()
            })
          }
        }
        arm()
        const release = () => {
          observer.disconnect()
          watcher.destroy()
          watched.delete(layer)
        }
        // 닫기 버튼으로 닫고 DOM 에 남는 것(forceMount)은 상태만 바뀐다. 남겨 두면 다음 뒤로 가기를 먹는다
        const observer = new MutationObserver(() => {
          if (layer.dataset.state !== "open") release()
        })
        observer.observe(layer, { attributeFilter: ["data-state"] })
        layer.addEventListener("focusScope.autoFocusOnUnmount", release, { once: true })
      },
      true
    )
  }
}
