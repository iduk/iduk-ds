// @iduk-ds date-picker v0.4.1
"use client"

import * as React from "react"
import { CalendarIcon } from "@/lib/ds-icons"
import type { DateRange, Locale } from "react-day-picker"
import { ko } from "react-day-picker/locale"

import { cn } from "@/lib/ds"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/*
 * shadcn 날짜 선택 예제(Popover + Calendar + Button)를 컴포넌트로 묶은 것.
 * - 트리거는 입력과 같은 테두리 · 높이를 쓴다. 날짜를 고르면 달력을 닫는다.
 * - 기본 locale 은 한국어(일요일 시작, 「2026년 12월 20일」). 고르기 전에 보이는 힌트(placeholder)는 꼭 준다(「날짜 선택」).
 * - 범위는 DateRangePicker 다. 넓은 화면은 두 달, 첫 번째 누름이 시작 · 두 번째가 끝이고 아래 요약을 보고 적용 버튼으로 확정한다.
 *   모두 선택한 뒤에 다시 누르면 새 범위를 시작한다. 덜 선택하고 적용하면 버튼을 막지 않고 incompleteMessage 를 보여 준다.
 * - 프리셋은 Calendar 를 직접 조합한다.
 */
type DatePickerProps = {
  value?: Date
  onValueChange?: (date: Date | undefined) => void
  /** 고르기 전에 보이는 힌트(예: 날짜 선택) */
  placeholder: string
  locale?: Locale
  formatDate?: (date: Date, locale: Locale) => string
  disabled?: boolean
  id?: string
  className?: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  calendarProps?: Omit<React.ComponentProps<typeof Calendar>, "mode" | "selected" | "onSelect">
}

const defaultFormat = (date: Date, locale: Locale) =>
  date.toLocaleDateString(locale.code, { year: "numeric", month: "long", day: "numeric" })

function DatePicker({
  value,
  onValueChange,
  placeholder,
  locale = ko,
  formatDate = defaultFormat,
  disabled,
  id,
  className,
  calendarProps,
  ...aria
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          data-slot="date-picker-trigger"
          data-empty={!value}
          className={cn(
            "w-full justify-start border-border-control bg-surface font-body text-fg text-body md:pointer-fine:text-body-sm hover:bg-surface",
            "data-[empty=true]:text-fg-tertiary [&_svg]:text-fg-tertiary",
            "aria-invalid:border-danger-fg",
            "data-[state=open]:border-fg data-[state=open]:ring-1 data-[state=open]:ring-fg",
            className
          )}
          {...aria}
        >
          <CalendarIcon />
          {value ? formatDate(value, locale) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-h-(--radix-popover-content-available-height) w-auto overflow-y-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(date) => {
            onValueChange?.(date)
            setOpen(false)
          }}
          defaultMonth={value}
          locale={locale}
          autoFocus
          {...calendarProps}
        />
      </PopoverContent>
    </Popover>
  )
}

type DateRangePickerProps = Omit<DatePickerProps, "value" | "onValueChange" | "formatDate" | "calendarProps"> & {
  value?: DateRange
  onValueChange?: (range: DateRange | undefined) => void
  /** 적용 버튼 문구 */
  applyLabel: React.ReactNode
  /** 시작 · 끝을 다 고르지 않고 적용했을 때의 안내 */
  incompleteMessage?: React.ReactNode
  startLabel?: React.ReactNode
  endLabel?: React.ReactNode
  /** 트리거와 아래 요약의 모양. 「7일」 같은 말은 프로젝트가 붙인다 */
  formatRange?: (range: { from: Date; to: Date }, locale: Locale) => React.ReactNode
  numberOfMonths?: number
  calendarProps?: Omit<React.ComponentProps<typeof Calendar>, "mode" | "selected" | "onSelect">
}

const defaultRangeFormat = ({ from, to }: { from: Date; to: Date }, locale: Locale) => {
  const part = (date: Date) => date.toLocaleDateString(locale.code, { month: "long", day: "numeric", weekday: "short" })
  return `${part(from)} ~ ${part(to)}`
}

function DateRangePicker({
  value,
  onValueChange,
  placeholder,
  locale = ko,
  applyLabel,
  incompleteMessage,
  startLabel,
  endLabel,
  formatRange = defaultRangeFormat,
  numberOfMonths = 2,
  disabled,
  id,
  className,
  calendarProps,
  ...aria
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<DateRange | undefined>(value)
  const [incomplete, setIncomplete] = React.useState(false)

  const show = (next: boolean) => {
    if (next) {
      setDraft(value)
      setIncomplete(false)
    }
    setOpen(next)
  }

  const pick = (day: Date) => {
    setIncomplete(false)
    setDraft((current) =>
      !current?.from || current.to || day <= current.from ? { from: day, to: undefined } : { from: current.from, to: day }
    )
  }

  const apply = () => {
    if (!draft?.from || !draft.to) return setIncomplete(true)
    onValueChange?.(draft)
    setOpen(false)
  }

  const summary = (range: DateRange | undefined) =>
    range?.from && range.to ? formatRange({ from: range.from, to: range.to }, locale) : null

  return (
    <Popover open={open} onOpenChange={show}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          data-slot="date-range-picker-trigger"
          data-empty={!summary(value)}
          className={cn(
            "w-full justify-start border-border-control bg-surface font-body text-fg text-body md:pointer-fine:text-body-sm hover:bg-surface",
            "data-[empty=true]:text-fg-tertiary [&_svg]:text-fg-tertiary",
            "aria-invalid:border-danger-fg",
            "data-[state=open]:border-fg data-[state=open]:ring-1 data-[state=open]:ring-fg",
            className
          )}
          {...aria}
        >
          <CalendarIcon />
          {summary(value) ?? placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-h-(--radix-popover-content-available-height) w-auto max-w-(--radix-popover-content-available-width) overflow-y-auto p-0" align="start">
        <Calendar
          mode="range"
          numberOfMonths={numberOfMonths}
          selected={draft}
          onSelect={(_, day) => pick(day)}
          defaultMonth={value?.from}
          locale={locale}
          showOutsideDays={false}
          rangeStartLabel={startLabel}
          rangeEndLabel={endLabel}
          autoFocus
          {...calendarProps}
          // 네 글자 라벨이 칸 안에 들어가도록 칸을 44px 로 키운다. 320px 폭에서는 화면에 들어오게 줄인다.
          // 같은 값을 pointer-coarse 에도 적는 것은 Calendar 의 터치 기본값(40px)이 이 값을 덮지 않게 하려는 것이다
          className={cn("[--cell-size:min(--spacing(11),calc((100vw_-_2.5rem)/7))] pointer-coarse:[--cell-size:min(--spacing(11),calc((100vw_-_2.5rem)/7))]", calendarProps?.className)}
        />
        <div data-slot="date-range-picker-footer" className="sticky bottom-0 z-20 flex items-center justify-between gap-3 border-t border-border bg-surface p-3">
          <div className="min-w-0 text-body-sm text-fg-secondary" aria-live="polite">
            {incomplete && incompleteMessage ? <span className="text-danger-fg">{incompleteMessage}</span> : summary(draft)}
          </div>
          <Button type="button" size="sm" onClick={apply}>
            {applyLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker, DateRangePicker }
export type { DatePickerProps, DateRangePickerProps }
