// @iduk-ds search-field v0.3.1
"use client"

import * as React from "react"
import { SearchIcon, XIcon } from "@/lib/ds-icons"

import { cn } from "@/lib/ds"

/*
 * 검색창. Input 에 돋보기와 지우기 버튼을 더한 것이다(shadcn 에 없는 컴포넌트).
 * - 지우기(X)는 값이 있을 때만 나온다. 누르면 값을 비우고 포커스를 입력칸으로 돌려준다. clearLabel(접근 가능한 이름)을 줄 때만 나온다.
 * - Enter 는 form 제출이다(role="search" 인 form 안에 두는 것을 권한다). 검색 결과가 0건일 때의 화면은 Empty 로 다음 행동을 준다.
 * - variant: solid(기본, 옅은 회색 면에 테두리 없음) · outline(테두리). 면으로 구분하고, 입력 폼의 Input 과 달리 가볍게 보이게 한다. 높이는 Input 과 같다. 글자는 모바일 16px(iOS 확대 방지)
 * - scope 는 검색 범위 표시 자리다(Chip 에 onRemove 를 주면 「정기 이용권 ×」). 추천 검색어는 아래에 Chip 줄로 둔다.
 * - 문구를 갖지 않는다. placeholder · aria-label 은 프로젝트가 준다. 브라우저 기본 지우기 버튼은 숨긴다.
 */
type SearchFieldProps = Omit<React.ComponentProps<"input">, "type" | "size" | "placeholder"> & {
  /** 빈 칸에 보이는 힌트. 무엇으로 찾는지 적는다(예: 이름, 이메일로 검색) */
  placeholder: string
  variant?: "solid" | "outline"
  /** 지우기 버튼의 접근 가능한 이름. 주면 값이 있을 때 버튼이 나온다 */
  clearLabel?: string
  onClear?: () => void
  /** 입력 앞의 검색 범위(Chip) */
  scope?: React.ReactNode
}

function SearchField({ className, variant = "solid", clearLabel, onClear, scope, value, defaultValue, onChange, ref, ...props }: SearchFieldProps) {
  const inner = React.useRef<HTMLInputElement | null>(null)
  const [inner_value, setInnerValue] = React.useState(String(defaultValue ?? ""))
  const controlled = value !== undefined
  const current = controlled ? String(value) : inner_value

  const setRefs = (node: HTMLInputElement | null) => {
    inner.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node
  }

  function clear() {
    const input = inner.current
    if (!input) return
    // 제어 · 비제어 모두에서 onChange 가 불리게 한다(React 는 값 setter 를 가로채므로 원래 setter 를 쓴다)
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
    setter?.call(input, "")
    input.dispatchEvent(new Event("input", { bubbles: true }))
    onClear?.()
    input.focus()
  }

  return (
    <div
      data-slot="search-field"
      data-variant={variant}
      className={cn(
        "flex h-control-md w-full items-center gap-2 rounded-control pr-1.5 pl-3 motion-safe:transition-colors",
                "has-[input:disabled]:bg-surface-muted",
        variant === "outline" ? "border border-border-control bg-surface" : "border border-transparent bg-surface-muted hover:bg-surface-hover",
        "has-[input:focus-visible]:border-fg has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-fg",
        className
      )}
    >
      <SearchIcon aria-hidden className="pointer-events-none size-4 shrink-0 text-icon-subtle" />
      {scope}
      <input
        ref={setRefs}
        type="search"
        data-slot="search-field-input"
        value={controlled ? value : undefined}
        defaultValue={controlled ? undefined : defaultValue}
        onChange={(event) => {
          if (!controlled) setInnerValue(event.target.value)
          onChange?.(event)
        }}
        className={cn(
          "h-full w-full min-w-0 bg-transparent text-base text-fg outline-none md:pointer-fine:text-body-sm",
          // 회색 면 위에서는 힌트 글자를 한 단계 진하게 둔다
          variant === "outline" ? "placeholder:text-fg-tertiary" : "placeholder:text-fg-secondary",
          "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
          "disabled:cursor-not-allowed disabled:text-fg-disabled"
        )}
        {...props}
      />
      {clearLabel && current !== "" ? (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={clear}
          className="relative inline-flex size-7 shrink-0 items-center justify-center rounded-full pointer-coarse:after:absolute pointer-coarse:after:-inset-2 text-icon hover:bg-surface-hover hover:text-fg active:bg-surface-pressed focus-visible:outline-offset-1"
        >
          <XIcon aria-hidden className="size-4" />
        </button>
      ) : null}
    </div>
  )
}

export { SearchField }
