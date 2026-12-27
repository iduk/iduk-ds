// @iduk-ds address-field v0.3.0
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"
import { SearchIcon } from "@/lib/ds-icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/*
 * 주소 입력. 주소는 치는 값이 아니라 검색해서 고르는 값이다.
 *
 * 모양은 두 가지다.
 *   search(기본) 처음에는 검색 줄 하나만 보인다. 누르면 검색을 연다. 고른 뒤에는 주소를 글자로 보이고 「변경」 버튼과 상세 주소 칸이 나온다.
 *   split        우편번호 + 검색 버튼, 기본 주소, 상세 주소 칸을 처음부터 모두 보인다. PC 의 회원 정보처럼 칸이 많은 폼에서만 쓴다.
 *
 * 검색 창은 이 컴포넌트에 없다. 우편번호 검색 서비스는 프로젝트에서 골라 연결한다.
 * 이 컴포넌트가 정하는 것은 두 가지다.
 *   1. 검색을 여는 길: 검색 줄이나 「변경」 버튼(split 은 검색 버튼, 우편번호 · 기본 주소 칸)을 누르면 onSearch 가 불린다. 누른 버튼을 함께 넘긴다.
 *   2. 검색 결과를 넣는 길: value 를 { postcode, address, detail } 로 바꿔 준다(제어).
 *
 * 쓰는 법
 *   <Field>
 *     <FieldLabel htmlFor="address" id="address-label">주소</FieldLabel>
 *     <AddressField id="address" aria-labelledby="address-label" value={address} onValueChange={setAddress} onSearch={openSearch}
 *       labels={{ postcode: "우편번호", address: "기본 주소", detail: "상세 주소" }} searchLabel="주소 검색" changeLabel="변경" detailRef={detailRef} />
 *   </Field>
 * - 좁은 화면에서는 검색을 전체 화면 Dialog(mobile="fullscreen")나 하단 시트로 연다. DialogTrigger 가 아니라서 모달을 닫으면 포커스가 사라진다.
 *   Dialog 의 onCloseAutoFocus 에서 preventDefault 한 뒤, 주소를 골랐으면 detailRef 로, 그냥 닫았으면 onSearch 가 넘긴 버튼으로 포커스를 준다.
 * - 칸 이름(labels)은 스크린 리더가 읽고, 비어 있는 칸에는 힌트로도 보인다. 상세 주소에는 placeholders 로 예시를 함께 준다(「상세 주소(예: 101동 202호)」). 항목 이름(「주소」)은 Field 의 라벨이 맡는다.
 * - 고른 주소는 직접 고치지 못한다. 틀리면 다시 검색한다.
 * - required 를 주면 주소를 고르지 않은 채 폼을 제출할 수 없다. 이때 브라우저가 검색 버튼 자리에서 알린다. 상세 주소는 비어 있어도 된다.
 * - 오류는 aria-invalid 를 준다. 높이는 size 로 함께 바꾼다(휴대폰은 xl).
 *
 * 문구를 갖지 않는다.
 */
type AddressValue = { postcode: string; address: string; detail: string }

type AddressLabels = { postcode: string; address: string; detail: string }

type AddressFieldProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  value?: AddressValue
  defaultValue?: Partial<AddressValue>
  onValueChange?: (value: AddressValue) => void
  /** 검색을 열어 달라는 요청. 검색 창은 프로젝트에서 만든다. trigger 는 누른 버튼(모달을 닫은 뒤 포커스를 돌려줄 곳) */
  onSearch: (trigger: HTMLButtonElement) => void
  /** 검색 줄(search)이나 검색 버튼(split)의 글자 */
  searchLabel: React.ReactNode
  /** 칸 이름. 스크린 리더가 읽고 빈 칸의 힌트로도 쓴다 */
  labels: AddressLabels
  /** 빈 칸의 힌트를 칸 이름과 다르게 줄 때(예: detail 에 「상세 주소(예: 101동 202호)」) */
  placeholders?: Partial<AddressLabels>
  /** 상세 주소 칸. 검색 결과를 넣은 뒤 포커스를 옮길 때 쓴다 */
  detailRef?: React.Ref<HTMLInputElement>
  /** 지금 누르거나 입력할 곳의 id. Field 의 라벨(htmlFor)과 잇는다 */
  id?: string
  /** 주면 `${name}-postcode` · `${name}-address` · `${name}-detail` 이름으로 값이 전송된다 */
  name?: string
  disabled?: boolean
  /** 주소를 고르지 않으면 폼을 제출하지 못하게 한다 */
  required?: boolean
  /** 칸과 검색 버튼의 높이. 휴대폰에서는 xl(52px) */
  size?: keyof typeof SIZE
  "aria-invalid"?: boolean | "true" | "false"
  "aria-describedby"?: string
} & (
    | { layout?: "search"; /** 고른 뒤 다시 검색하는 버튼의 글자 */ changeLabel: React.ReactNode }
    | { layout: "split"; changeLabel?: undefined }
  )

const SIZE = { default: "h-control-md", lg: "h-control-lg", xl: "h-control-xl" } as const

const EMPTY: AddressValue = { postcode: "", address: "", detail: "" }

function AddressField({
  value,
  defaultValue,
  onValueChange,
  onSearch,
  layout = "search",
  searchLabel,
  changeLabel,
  labels,
  placeholders,
  detailRef,
  id,
  name,
  disabled,
  required,
  size = "default",
  className,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  ...props
}: AddressFieldProps) {
  const [inner, setInner] = React.useState<AddressValue>({ ...EMPTY, ...defaultValue })
  const current = value ?? inner
  const searchButton = React.useRef<HTMLButtonElement>(null)
  const textId = React.useId()
  const ownDetailId = React.useId()
  // 칸을 눌러 열어도 닫은 뒤에는 검색 버튼으로 포커스를 돌려주게 버튼을 넘긴다
  const search = () => {
    if (searchButton.current) onSearch(searchButton.current)
  }

  const update = (patch: Partial<AddressValue>) => {
    const next = { ...current, ...patch }
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }

  const common = { disabled, "aria-invalid": invalid, "aria-describedby": describedBy } as const
  const root = { "data-slot": "address-field", "data-layout": layout, role: "group", "aria-labelledby": labelledBy, ...props } as const
  // 고른 주소는 글자나 읽기 전용 칸이라 브라우저의 필수 검사에서 빠진다. 보이지 않는 칸 하나가 대신 검사를 받고, 포커스는 검색 버튼으로 넘긴다
  const check = required && (
    <input
      data-slot="address-field-required"
      required
      tabIndex={-1}
      aria-hidden="true"
      autoComplete="off"
      disabled={disabled}
      value={current.address}
      onChange={() => {}}
      onFocus={() => searchButton.current?.focus()}
      className="pointer-events-none absolute inset-0 -z-1 size-full opacity-0"
    />
  )
  const detail = (detailId?: string) => (
    <Input
      ref={detailRef}
      id={detailId}
      name={name && `${name}-detail`}
      autoComplete="address-line2"
      aria-label={labels.detail}
      placeholder={placeholders?.detail ?? labels.detail}
      value={current.detail}
      onChange={(event) => update({ detail: event.target.value })}
      className={SIZE[size]}
      {...common}
    />
  )

  if (layout === "search") {
    if (!current.address)
      return (
        <div className={cn("relative isolate w-full", className)} {...root}>
          {check}
          <button
            ref={searchButton}
            type="button"
            id={id}
            disabled={disabled}
            // 라벨(「주소」)과 줄의 글자(「주소 검색」)를 이어 읽는다
            aria-labelledby={labelledBy ? `${labelledBy} ${textId}` : undefined}
            aria-describedby={describedBy}
            data-slot="address-field-search"
            data-invalid={invalid === true || invalid === "true" || undefined}
            className={cn(
              "flex w-full items-center gap-2 rounded-control border border-border-control bg-surface px-control-pad-md text-left text-body text-fg-secondary motion-safe:transition-colors md:pointer-fine:text-body-sm",
              "hover:bg-surface-hover active:bg-surface-pressed data-invalid:border-danger-fg",
              "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-fg-disabled [&_svg]:size-[1.15em] [&_svg]:shrink-0",
              SIZE[size]
            )}
            onClick={search}
          >
            <SearchIcon />
            <span id={textId} className="min-w-0 truncate">{searchLabel}</span>
          </button>
        </div>
      )
    return (
      <div className={cn("flex w-full flex-col gap-3", className)} {...root}>
        {/* 고른 주소는 옅은 면으로 묶는다. 아래 상세 주소 칸과 한 덩어리로 읽힌다 */}
        <div data-slot="address-field-summary" className="flex items-center justify-between gap-3 rounded-lg bg-surface-subtle px-3.5 py-3">
          <p id={textId} data-slot="address-field-selected" className="flex min-w-0 flex-col gap-0.5">
            <span className="text-body font-label break-words text-fg">{current.address}</span>
            <span className="text-caption text-fg-tertiary tabular-nums">{labels.postcode} {current.postcode}</span>
          </p>
          <Button ref={searchButton} type="button" variant="outline" size="sm" disabled={disabled} aria-describedby={textId} className="shrink-0" onClick={search}>
            {changeLabel}
          </Button>
        </div>
        {/* 고른 뒤에 생기는 칸이라 이름을 화면에도 보인다. 힌트만 두면 쓰기 시작한 뒤 무슨 칸인지 사라진다 */}
        <div className="flex flex-col gap-2">
          <Label htmlFor={id ?? ownDetailId} className={cn(disabled && "text-fg-disabled")}>
            {labels.detail}
          </Label>
          {detail(id ?? ownDetailId)}
        </div>
        {name && (
          <>
            <input type="hidden" name={`${name}-postcode`} value={current.postcode} disabled={disabled} />
            <input type="hidden" name={`${name}-address`} value={current.address} disabled={disabled} />
          </>
        )}
      </div>
    )
  }

  // 읽기 전용 칸: 누르거나 Enter 를 누르면 검색을 연다
  const opener = {
    readOnly: true,
    onClick: () => {
      if (!disabled) search()
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== "Enter" || disabled) return
      event.preventDefault()
      search()
    },
    className: cn(SIZE[size], !disabled && "cursor-pointer"),
  }

  return (
    <div className={cn("flex w-full flex-col gap-2", className)} {...root}>
      <div className="relative isolate flex items-center gap-2">
        {!current.address && check}
        <Input
          id={id}
          name={name && `${name}-postcode`}
          inputMode="numeric"
          aria-label={labels.postcode}
          placeholder={placeholders?.postcode ?? labels.postcode}
          value={current.postcode}
          // 읽기 전용 칸은 브라우저의 필수 검사에서 빠진다. 스크린 리더에는 여기서 알리고, 검사는 위의 보이지 않는 칸이 받는다
          aria-required={required || undefined}
          {...common}
          {...opener}
        />
        <Button ref={searchButton} type="button" variant="outline" size={size} disabled={disabled} className="shrink-0" onClick={search}>
          {searchLabel}
        </Button>
      </div>
      <Input
        name={name && `${name}-address`}
        aria-label={labels.address}
        placeholder={placeholders?.address ?? labels.address}
        value={current.address}
        {...common}
        {...opener}
      />
      {detail()}
    </div>
  )
}

export { AddressField, type AddressValue, type AddressLabels, type AddressFieldProps }
