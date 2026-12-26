// @iduk-ds attachment v0.1.0
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"
import { CircleAlertIcon, FileIcon, RotateCwIcon, XIcon } from "@/lib/ds-icons"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

/*
 * 사진 · 파일 첨부.
 *   AttachmentTrigger  누르면 기기의 사진 · 파일 고르기가 열린다. 형식 · 크기 · 개수를 확인해 받은 것과 못 받은 것을 나눠 준다
 *   AttachmentList     첨부한 것을 놓는 줄. 사진은 옆으로 넘기는 한 줄, 파일은 위아래로 쌓는다(layout)
 *   AttachmentPhoto    사진 한 장(72px). AttachmentFile 은 파일 한 줄(이름 · 크기)
 * - 상태(status)는 ready · uploading · error 셋이다. 못 올린 것은 목록에서 빼지 않고 그 자리에서 다시 올리게 한다.
 * - 개수를 다 채워도 버튼을 비활성으로 두지 않는다. 누르면 onReject 로 알리고, 화면은 몇 장까지인지 글로 안내한다.
 * - 고른 파일을 올리고 기억하는 일은 프로젝트가 한다. 미리보기 주소(URL.createObjectURL)는 지울 때 revokeObjectURL 로 놓아준다.
 * - 항목을 지우거나 다시 올려 누른 버튼이 사라지면 포커스를 옆 항목(없으면 첨부 버튼)이나 그 항목으로 옮긴다.
 * - 문구를 갖지 않는다. 지우기 · 다시 올리기 버튼의 이름은 어느 것인지까지 쓴다(「사진 1 지우기」).
 */
type AttachmentRejection = { file?: File; reason: "type" | "size" | "count" }

/* 형식(type)을 비워 주는 기기가 있다. 그때는 사진 · 동영상만 확장자로 알아본다 */
const EXTENSIONS: Record<string, RegExp> = { "image/": /\.(avif|bmp|gif|heic|heif|jpe?g|png|webp)$/, "video/": /\.(m4v|mov|mp4|webm)$/ }

/** accept 와 맞는 파일인지. 고르기 창이 accept 를 무시하고 다른 형식을 고르게 하는 기기가 있어 다시 확인한다 */
function matchesAccept(file: File, accept?: string) {
  const rules = accept?.split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean)
  if (!rules?.length) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule)
    if (!rule.endsWith("/*")) return type === rule
    const group = rule.slice(0, -1)
    return type ? type.startsWith(group) : (EXTENSIONS[group]?.test(name) ?? false)
  })
}

/* 이 요소가 화면에서 빠질 때 포커스가 안에 있었으면 next 가 고른 곳으로 옮긴다. 그대로 두면 포커스가 문서 처음으로 돌아간다 */
function useFocusHandoff<T extends HTMLElement>(next: (el: T) => HTMLElement | null | undefined) {
  const ref = React.useRef<T>(null)
  const pick = React.useRef(next)
  React.useLayoutEffect(() => {
    const el = ref.current
    return () => {
      if (el?.contains(document.activeElement)) pick.current(el)?.focus()
    }
  }, [])
  return ref
}

/* 지운 항목 다음 것, 없으면 앞의 것, 하나도 없으면 첨부 버튼 */
function afterRemove(item: HTMLElement) {
  for (const near of [item.nextElementSibling, item.previousElementSibling]) {
    const button = near?.querySelector<HTMLElement>("[data-attachment-remove]")
    if (button) return button
  }
  for (let el = item.parentElement; el; el = el.parentElement) {
    const trigger = el.querySelector<HTMLElement>("[data-slot=attachment-trigger]")
    if (trigger) return trigger
  }
  return null
}

/* 다시 올리기 버튼. 누르면 올리는 중으로 바뀌며 사라지므로 포커스를 항목으로 넘긴다 */
function RetryButton(props: React.ComponentProps<"button">) {
  const ref = useFocusHandoff<HTMLButtonElement>((el) => el.closest("li"))
  return <button type="button" {...props} ref={ref} />
}

function AttachmentTrigger({
  className,
  accept,
  capture,
  multiple = true,
  count = 0,
  max,
  maxSize,
  onFiles,
  onReject,
  onClick,
  variant = "outline",
  size = "lg",
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "asChild"> & {
  /** 받을 형식. input 의 accept 와 같다(「image/*」, 「.pdf,.docx」) */
  accept?: string
  /** 휴대폰에 바로 촬영하도록 요청한다. 갤러리에서 고를 수 없게 되는 기기가 있으므로 꼭 찍어야 할 때만 준다 */
  capture?: "user" | "environment"
  multiple?: boolean
  /** 파일 하나의 최대 크기(바이트) */
  maxSize?: number
  /** 받은 파일 */
  onFiles: (files: File[]) => void
  /** 받지 못한 파일과 이유. 형식(type) · 크기(size) · 개수(count) */
  onReject?: (rejections: AttachmentRejection[]) => void
} & (
    | { /** 첨부할 수 있는 개수 */ max: number; /** 지금 첨부한 개수. max 와 함께 준다 */ count: number }
    | { max?: undefined; count?: number }
  )) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const room = max === undefined ? Infinity : Math.max(0, max - count)

  const receive = (files: File[]) => {
    const accepted: File[] = []
    const rejected: AttachmentRejection[] = []
    for (const file of files) {
      if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type" })
      else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: "size" })
      else if (accepted.length >= room) rejected.push({ file, reason: "count" })
      else accepted.push(file)
    }
    if (accepted.length) onFiles(accepted)
    if (rejected.length) onReject?.(rejected)
  }

  return (
    <>
      <Button
        type="button"
        data-slot="attachment-trigger"
        variant={variant}
        size={size}
        className={className}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          if (room === 0) onReject?.([{ reason: "count" }])
          else inputRef.current?.click()
        }}
        {...props}
      >
        {children}
      </Button>
      <input
        ref={inputRef}
        type="file"
        hidden
        tabIndex={-1}
        accept={accept}
        capture={capture}
        multiple={multiple && room > 1}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? [])
          // 지운 파일을 다시 골라도 onChange 가 나게 비운다
          event.currentTarget.value = ""
          if (files.length) receive(files)
        }}
      />
    </>
  )
}

function AttachmentList({ className, layout = "row", ...props }: React.ComponentProps<"ul"> & { /** 사진은 row(한 줄), 파일은 stack(쌓기) */ layout?: "row" | "stack" }) {
  return (
    <ul
      role="list"
      data-slot="attachment-list"
      data-layout={layout}
      className={cn(
        layout === "row"
          ? // 모서리에 걸친 지우기 버튼과 포커스 표시가 잘리지 않게 안쪽에 여유를 둔다
            "-mx-1 flex gap-3 overflow-x-auto overscroll-x-contain px-1 pt-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          : "flex flex-col gap-2",
        className
      )}
      {...props}
    />
  )
}

type AttachmentItemProps = {
  /** ready 올림(기본) · uploading 올리는 중 · error 올리지 못함 */
  status?: "ready" | "uploading" | "error"
  /** 올리는 중임을 읽어 줄 문장(「사진 1 올리는 중」) */
  uploadingLabel?: string
} & ({ onRemove: () => void; /** 지우기 버튼 이름 */ removeLabel: string } | { onRemove?: undefined; removeLabel?: undefined }) &
  ({ onRetry: () => void; /** 다시 올리기 버튼 이름 */ retryLabel: string } | { onRetry?: undefined; retryLabel?: undefined })

function AttachmentPhoto({
  className,
  src,
  alt,
  status = "ready",
  onRemove,
  removeLabel,
  onRetry,
  retryLabel,
  uploadingLabel,
  children,
  ...props
}: Omit<React.ComponentProps<"li">, "children"> & AttachmentItemProps & { src?: string; /** 사진 이름(「사진 1」) */ alt: string; /** src 대신 직접 그릴 때 */ children?: React.ReactNode }) {
  const ref = useFocusHandoff<HTMLLIElement>(afterRemove)
  return (
    <li ref={ref} tabIndex={-1} data-slot="attachment-photo" data-status={status} className={cn("relative size-18 shrink-0 rounded-lg", className)} {...props}>
      <div {...(src ? {} : { role: "img", "aria-label": alt })} className={cn("flex size-full items-center justify-center overflow-hidden rounded-lg border bg-surface-muted text-fg-tertiary", status === "error" ? "border-danger-fg" : "border-border")}>
        {src ? <img src={src} alt={alt} className="size-full object-cover" /> : children}
      </div>
      {status === "uploading" ? (
        <span className="absolute inset-px flex items-center justify-center rounded-lg bg-surface/80 text-title-3 text-fg">
          <Spinner label={uploadingLabel} />
        </span>
      ) : null}
      {status === "error" ? (
        <span className="absolute inset-px flex items-center justify-center rounded-lg bg-surface/80">
          {/* 모서리의 지우기 버튼과 겹치지 않게 가운데 44px 만 누르는 자리로 둔다 */}
          {onRetry ? (
            <RetryButton aria-label={retryLabel} onClick={onRetry} className="flex size-11 items-center justify-center rounded-full text-danger-fg hover:bg-surface-hover active:bg-surface-pressed">
              <RotateCwIcon aria-hidden className="size-5" />
            </RetryButton>
          ) : (
            <CircleAlertIcon aria-hidden className="size-5 text-danger-fg" />
          )}
        </span>
      ) : null}
      {onRemove ? (
        <button
          type="button"
          data-attachment-remove=""
          aria-label={removeLabel}
          onClick={onRemove}
          className="absolute -top-1.5 -right-1.5 z-1 flex size-5 items-center justify-center rounded-full bg-selected text-on-selected hover:bg-selected/90 active:bg-selected/80 pointer-coarse:after:absolute pointer-coarse:after:-top-2 pointer-coarse:after:-right-2 pointer-coarse:after:bottom-0 pointer-coarse:after:left-0"
        >
          <XIcon aria-hidden className="size-3" />
        </button>
      ) : null}
    </li>
  )
}

function AttachmentFile({
  className,
  name,
  description,
  status = "ready",
  onRemove,
  removeLabel,
  onRetry,
  retryLabel,
  uploadingLabel,
  ...props
}: Omit<React.ComponentProps<"li">, "children"> & AttachmentItemProps & { name: string; /** 크기, 올리는 중, 실패한 이유 */ description?: React.ReactNode }) {
  const ref = useFocusHandoff<HTMLLIElement>(afterRemove)
  // 이름이 길면 가운데를 줄여 확장자는 남긴다
  const dot = name.lastIndexOf(".")
  const cut = dot > 0 ? dot : name.length
  return (
    <li
      ref={ref}
      tabIndex={-1}
      data-slot="attachment-file"
      data-status={status}
      className={cn("flex min-h-14 items-center gap-3 rounded-lg border py-2 pr-2 pl-3", status === "error" ? "border-danger-fg" : "border-border", className)}
      {...props}
    >
      <span className="flex size-5 shrink-0 items-center justify-center text-icon">{status === "uploading" ? <Spinner label={uploadingLabel} className="size-5" /> : <FileIcon aria-hidden className="size-5" />}</span>
      <span className="min-w-0 flex-1">
        <span className="flex text-body-sm text-fg" title={name}>
          <span className="sr-only">{name}</span>
          <span aria-hidden className="truncate">{name.slice(0, cut)}</span>
          <span aria-hidden className="shrink-0">{name.slice(cut)}</span>
        </span>
        {description ? <span className={cn("block text-caption", status === "error" ? "text-danger-fg" : "text-fg-tertiary")}>{description}</span> : null}
      </span>
      <span className="flex shrink-0 items-center">
        {status === "error" && onRetry ? (
          <Button asChild variant="ghost" size="icon"><RetryButton aria-label={retryLabel} onClick={onRetry}><RotateCwIcon aria-hidden /></RetryButton></Button>
        ) : null}
        {onRemove ? (
          <Button type="button" data-attachment-remove="" variant="ghost" size="icon" aria-label={removeLabel} onClick={onRemove}><XIcon aria-hidden /></Button>
        ) : null}
      </span>
    </li>
  )
}

export { AttachmentFile, AttachmentList, AttachmentPhoto, AttachmentTrigger, type AttachmentRejection }
