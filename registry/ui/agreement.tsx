// @iduk-ds agreement v0.1.1
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"
import { Checkbox } from "@/components/ui/checkbox"

/*
 * 약관 동의 묶음(shadcn 에 없는 컴포넌트). 「전체 동의」 + 항목들.
 * - 처음은 모두 해제다. 선택 항목을 미리 체크하지 않는다(guide/compliance.md 2절 「특정옵션 사전선택」).
 * - 항목마다 (필수) · (선택)을 tag 로 적는다. 「전체 동의」가 선택 항목까지 켜므로 선택 표시가 없으면 쓰지 않는다.
 * - 일부만 켜져 있으면 전체는 중간 상태이고, 누르면 모두 켠다.
 * - 필수 항목이 빠졌으면 그 항목에 aria-invalid · aria-describedby 를 준다. 체크박스로 넘어간다. 나머지 속성은 줄(div)에 붙는다.
 * - action 은 「보기」 같은 오른쪽 버튼 자리다. 라벨과 따로 눌린다. 문구를 갖지 않는다.
 */
type AgreementContextValue = {
  values: string[]
  checked: string[]
  set: (next: string[]) => void
  disabled?: boolean
}

const AgreementContext = React.createContext<AgreementContextValue | null>(null)

function useAgreement() {
  const context = React.useContext(AgreementContext)
  if (!context) throw new Error("Agreement 안에서 써야 한다")
  return context
}

type AgreementProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** 「전체 동의」가 켜고 끄는 항목 값 전부 */
  values: string[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  disabled?: boolean
}

function Agreement({ values, value, defaultValue = [], onValueChange, disabled, className, ...props }: AgreementProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const checked = value ?? inner
  const set = (next: string[]) => {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }

  return (
    <AgreementContext.Provider value={{ values, checked, set, disabled }}>
      <div data-slot="agreement" role="group" className={cn("flex w-full flex-col", className)} {...props} />
    </AgreementContext.Provider>
  )
}

function AgreementAll({ className, children, ...props }: React.ComponentProps<"label">) {
  const { values, checked, set, disabled } = useAgreement()
  const count = values.filter((v) => checked.includes(v)).length

  return (
    <label data-slot="agreement-all" className={cn("flex min-h-12 items-center gap-3 border-b border-border text-body font-title text-fg", className)} {...props}>
      <Checkbox
        checked={count === 0 ? false : count === values.length ? true : "indeterminate"}
        disabled={disabled}
        onCheckedChange={() => set(count === values.length ? [] : [...values])}
      />
      {children}
    </label>
  )
}

function AgreementItem({
  className,
  value,
  tag,
  action,
  name,
  children,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  ...props
}: Omit<React.ComponentProps<"div">, "value"> & {
  value: string
  tag?: React.ReactNode
  action?: React.ReactNode
  /** 폼으로 보낼 때의 이름 */
  name?: string
}) {
  const { checked, set, disabled } = useAgreement()
  const id = React.useId()

  return (
    <div data-slot="agreement-item" className={cn("flex min-h-11 items-center gap-3 text-body-sm text-fg", className)} {...props}>
      <Checkbox
        id={id}
        name={name}
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        checked={checked.includes(value)}
        onCheckedChange={(next) => set(next === true ? [...checked, value] : checked.filter((v) => v !== value))}
      />
      <label htmlFor={id} className="min-w-0 flex-1 py-2">
        {tag ? <span data-slot="agreement-tag" className="mr-1 text-fg-tertiary">{tag}</span> : null}
        {children}
      </label>
      {action}
    </div>
  )
}

export { Agreement, AgreementAll, AgreementItem }
export type { AgreementProps }
