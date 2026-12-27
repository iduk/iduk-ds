// @iduk-ds calendar v0.5.0
"use client"

import * as React from "react"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "@/lib/ds-icons"
import { DayPicker, getDefaultClassNames, type DayButton } from "react-day-picker"

import { cn } from "@/lib/ds"
import { Button, buttonVariants } from "@/components/ui/button"

/*
 * shadcn calendar(react-day-picker)와 같은 구조. 선택한 날은 메인색 면(brand-primary) + brand-on-primary 글자,
 * 오늘 · 범위 가운데는 surface-muted 면이다. 한국어 요일 · 월 이름은 locale 로 준다(date-picker.tsx 참고).
 * - 일요일과 holidays 로 준 날은 date-holiday 색이다(highlightSunday={false} 로 끈다). 선택한 날 · 선택할 수 없는 날은 그 색을 쓰지 않는다.
 * - 터치 화면(pointer: coarse)에서는 칸이 40px 라 달력 폭이 약 304px(19rem)이다. 더 좁은 곳에 두면 칸이 폭에 맞춰 줄어든다. 화면 폭 320px 에서는 37px다.
 * - 범위의 시작 · 끝 날 아래에 rangeStartLabel · rangeEndLabel 을 적는다(「시작일」 「종료일」처럼). 문구는 받는다.
 */
const RangeLabels = React.createContext<{ start?: React.ReactNode; end?: React.ReactNode }>({})

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  highlightSunday = true,
  holidays,
  rangeStartLabel,
  rangeEndLabel,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
  /** 일요일을 공휴일 색으로 */
  highlightSunday?: boolean
  /** 공휴일 · 대체공휴일. 목록은 해마다 바뀌므로 프로젝트가 준다 */
  holidays?: Date[]
  rangeStartLabel?: React.ReactNode
  rangeEndLabel?: React.ReactNode
}) {
  const defaultClassNames = getDefaultClassNames()
  const weekStartsOn = props.weekStartsOn ?? props.locale?.options?.weekStartsOn ?? 0
  const holidayMatchers = [...(highlightSunday ? [{ dayOfWeek: [0] }] : []), ...(holidays ?? [])]
  const labels = React.useMemo(() => ({ start: rangeStartLabel, end: rangeEndLabel }), [rangeStartLabel, rangeEndLabel])

  return (
    <RangeLabels.Provider value={labels}>
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar bg-surface p-3 [--cell-size:--spacing(8)] pointer-coarse:[--cell-size:min(--spacing(10),calc((100vw_-_3.75rem)/7))] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString(props.locale?.code ?? "default", { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit max-w-full", defaultClassNames.root),
        months: cn("relative flex flex-col gap-4 md:flex-row", defaultClassNames.months),
        month: cn("flex w-full min-w-0 flex-col gap-4", defaultClassNames.month),
        nav: cn("absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1", defaultClassNames.nav),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant, size: "icon" }),
          "size-(--cell-size) p-0 select-none aria-disabled:text-fg-disabled",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant, size: "icon" }),
          "size-(--cell-size) p-0 select-none aria-disabled:text-fg-disabled",
          defaultClassNames.button_next
        ),
        month_caption: cn("flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)", defaultClassNames.month_caption),
        dropdowns: cn("flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-body-sm font-label", defaultClassNames.dropdowns),
        dropdown_root: cn(
          "relative rounded-control border border-border-control has-focus:border-fg has-focus:ring-1 has-focus:ring-fg",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn("absolute inset-0 bg-surface opacity-0", defaultClassNames.dropdown),
        caption_label: cn(
          "font-label text-fg select-none",
          captionLayout === "label"
            ? "text-body-sm"
            : "flex h-8 items-center gap-1 rounded-control pr-1 pl-2 text-body-sm [&>svg]:size-3.5 [&>svg]:text-fg-tertiary",
          defaultClassNames.caption_label
        ),
        month_grid: cn("block w-full [&>tbody]:block [&>thead]:block", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "flex-1 rounded-control text-caption font-body text-fg-tertiary select-none",
          highlightSunday && weekStartsOn === 0 && "first:text-date-holiday",
          highlightSunday && weekStartsOn === 1 && "last:text-date-holiday",
          defaultClassNames.weekday
        ),
        week: cn("mt-2 flex w-full", defaultClassNames.week),
        week_number_header: cn("w-(--cell-size) select-none", defaultClassNames.week_number_header),
        week_number: cn("text-caption text-fg-tertiary select-none", defaultClassNames.week_number),
        day: cn(
          "group/day relative aspect-square h-full w-(--cell-size) min-w-0 grow p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-control",
          props.showWeekNumber
            ? "[&:nth-child(2)[data-selected=true]_button]:rounded-l-control"
            : "[&:first-child[data-selected=true]_button]:rounded-l-control",
          defaultClassNames.day
        ),
        range_start: cn("rounded-l-control bg-surface-muted", defaultClassNames.range_start),
        range_middle: cn("rounded-none", defaultClassNames.range_middle),
        range_end: cn("rounded-r-control bg-surface-muted", defaultClassNames.range_end),
        today: cn("rounded-control bg-surface-muted text-fg data-[selected=true]:rounded-none", defaultClassNames.today),
        outside: cn("text-fg-tertiary aria-selected:text-fg-tertiary", defaultClassNames.outside),
        disabled: cn("text-fg-disabled", defaultClassNames.disabled),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />,
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") return <ChevronLeftIcon className={cn("size-4", className)} {...props} />
          if (orientation === "right") return <ChevronRightIcon className={cn("size-4", className)} {...props} />
          return <ChevronDownIcon className={cn("size-4", className)} {...props} />
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => (
          <td {...props}>
            <div className="flex size-(--cell-size) items-center justify-center text-center">{children}</div>
          </td>
        ),
        ...components,
      }}
      modifiers={{ holiday: holidayMatchers, ...modifiers }}
      {...props}
    />
    </RangeLabels.Provider>
  )
}

function CalendarDayButton({ className, day, modifiers, children, ...props }: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames()
  const ref = React.useRef<HTMLButtonElement>(null)
  const labels = React.useContext(RangeLabels)
  // 끝을 아직 선택하지 않은 시작 날은 react-day-picker 가 range_start 를 주지 않고 selected 만 준다
  const label = modifiers.range_end ? labels.end : modifiers.selected && !modifiers.range_middle ? labels.start : null
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle}
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-outside={modifiers.outside && !modifiers.selected}
      data-holiday={modifiers.holiday && !modifiers.selected && !modifiers.disabled && !modifiers.outside}
      className={cn(
        "flex aspect-square size-auto w-full min-w-0 flex-col gap-0.5 text-body-sm font-body text-fg has-[>span]:leading-none",
        "group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10",
        "data-[outside=true]:text-fg-tertiary",
        "data-[holiday=true]:text-date-holiday",
        "data-[selected-single=true]:bg-brand-primary data-[selected-single=true]:text-brand-on-primary data-[selected-single=true]:hover:bg-brand-primary-hover",
        "data-[range-start=true]:rounded-control data-[range-start=true]:bg-brand-primary data-[range-start=true]:text-brand-on-primary data-[range-start=true]:hover:bg-brand-primary-hover",
        "data-[range-end=true]:rounded-control data-[range-end=true]:bg-brand-primary data-[range-end=true]:text-brand-on-primary data-[range-end=true]:hover:bg-brand-primary-hover",
        "data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-surface-muted data-[range-middle=true]:text-fg",
        "[&>span]:text-[0.625rem] [&>span]:leading-none",
        defaultClassNames.day,
        className
      )}
      {...props}
    >
      {children}
      {label ? <span data-slot="calendar-range-label">{label}</span> : null}
    </Button>
  )
}

export { Calendar, CalendarDayButton }
