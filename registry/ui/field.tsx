// @iduk-ds field v0.4.0
"use client"

import { useMemo } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { CircleAlertIcon } from "@/lib/ds-icons"

import { cn } from "@/lib/ds"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

/*
 * shadcn field 와 같은 구조(FieldSet · FieldLegend · FieldGroup · Field · FieldContent · FieldLabel · FieldTitle ·
 * FieldDescription · FieldSeparator · FieldError). 더한 것은 둘이다.
 * - FieldLabel 의 required: 라벨 뒤 * 를 붙인다(장식, aria-hidden). 입력에는 required 또는 aria-required 를 준다.
 * - FieldOptional: 선택 항목 표시 글자. 문구는 받는다(컴포넌트는 문구를 갖지 않는다).
 * FieldLegend 는 두 가지다. legend(기본)는 폼 구역 제목으로 아래 2px 선(fg)이 칸의 시작을 알린다. label 은 체크 · 라디오 몇 개를 묶는 작은 제목이고 선이 없다.
 * 한 폼에서 * 와 선택 표시를 섞지 않는다. 필드의 2/3 이상이 필수면 선택 항목만, 아니면 필수 항목만 표시한다(guide/components/form.md).
 * 오류는 색만으로 알리지 않는다. FieldError 는 아이콘과 문구를 함께 보인다.
 */
function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-6",
        "has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn("text-fg", "data-[variant=legend]:mb-5 data-[variant=legend]:w-full data-[variant=legend]:border-b-2 data-[variant=legend]:border-fg data-[variant=legend]:pb-2.5 data-[variant=legend]:text-body data-[variant=legend]:font-title", "data-[variant=label]:mb-3 data-[variant=label]:text-body-sm data-[variant=label]:font-label", className)}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 [&>[data-slot=field-group]]:gap-4",
        className
      )}
      {...props}
    />
  )
}

const fieldVariants = cva("group/field flex w-full gap-3", {
  variants: {
    orientation: {
      vertical: ["flex-col gap-2 [&>*]:w-full [&>.sr-only]:w-auto"],
      horizontal: [
        "flex-row items-center",
        "[&>[data-slot=field-label]]:flex-auto",
        "has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-0",
      ],
      responsive: [
        "flex-col @md/field-group:flex-row @md/field-group:items-center [&>*]:w-full @md/field-group:[&>*]:w-auto [&>.sr-only]:w-auto",
        "@md/field-group:[&>[data-slot=field-label]]:flex-auto",
        "@md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-0",
      ],
    },
  },
  defaultVariants: { orientation: "vertical" },
})

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn("group/field-content flex flex-1 flex-col gap-1", className)}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  required,
  children,
  ...props
}: React.ComponentProps<typeof Label> & { required?: boolean }) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-1 group-data-[disabled=true]/field:text-fg-disabled",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-border [&>*]:data-[slot=field]:p-4",
        "has-data-[state=checked]:border-brand-selected has-data-[state=checked]:bg-brand-selected-bg",
        "has-data-[state=checked]:has-disabled:border-border-strong has-data-[state=checked]:has-disabled:bg-surface-subtle",
        className
      )}
      {...props}
    >
      {children}
      {required && (
        <span data-slot="field-required" aria-hidden="true" className="text-danger-fg">
          *
        </span>
      )}
    </Label>
  )
}

function FieldOptional({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="field-optional" className={cn("font-body text-fg-tertiary", className)} {...props} />
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 text-body-sm font-label text-fg group-data-[disabled=true]/field:text-fg-disabled",
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "text-body-sm font-body text-fg-tertiary group-has-[[data-orientation=horizontal]]/field:text-balance",
        "last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5",
        "[&>a]:underline [&>a]:underline-offset-4 [@media(hover:hover)]:[&>a:hover]:text-brand-fg",
        className
      )}
      {...props}
    />
  )
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & { children?: React.ReactNode }) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn("relative -my-2 h-5 text-body-sm group-data-[variant=outline]/field-group:-mb-2", className)}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span className="relative mx-auto block w-fit bg-bg px-2 text-fg-tertiary" data-slot="field-separator-content">
          {children}
        </span>
      )}
    </div>
  )
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & { errors?: Array<{ message?: string } | undefined> }) {
  const content = useMemo(() => {
    if (children) return children
    if (!errors?.length) return null
    const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()]
    if (uniqueErrors?.length == 1) return uniqueErrors[0]?.message
    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map((error, index) => error?.message && <li key={index}>{error.message}</li>)}
      </ul>
    )
  }, [children, errors])

  if (!content) return null

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("flex items-start gap-1 text-body-sm font-body text-danger-fg", className)}
      {...props}
    >
      <CircleAlertIcon aria-hidden="true" className="mt-[0.1875rem] size-[1em] shrink-0" />
      <div className="min-w-0">{content}</div>
    </div>
  )
}

export {
  Field,
  FieldLabel,
  FieldOptional,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
}
