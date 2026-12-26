// @iduk-ds footer v0.2.0
"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/ds"
import { ChevronDownIcon, ChevronRightIcon } from "@/lib/ds-icons"

/*
 * 푸터. 화면 맨 아래에 고객센터 · 약관 링크 · 사업자 정보 · 고지를 모은다. 푸터는 고객센터의 입구이기도 하다.
 * 구성(위에서 아래로):
 *   FooterSupport + FooterContact  고객센터 입구. 문의 수단마다 한 줄(이름 · 운영시간 · 이동 화살표)
 *   FooterLinks + FooterLink       약관 · 개인정보 처리방침 · 공지. 개인정보 처리방침은 strong 으로 색과 굵기를 달리한다
 *   FooterBusiness + FooterBusinessItem  사업자 정보(항목 이름 · 값). 넓은 틀에서는 항상 펼치고, 좁은 틀에서만 접을 수 있다
 *   FooterNotice · FooterCopyright 통신판매중개 고지 같은 안내 글, 저작권 줄
 * 사업자 정보의 항목 이름 · 값 · 확인 링크 주소는 모두 프로젝트에서 넘긴다(데이터). 컴포넌트는 어떤 항목이 법정 표기인지 정하지 않는다.
 *   표시해야 하는 항목과 근거 조문, 확인하지 못한 부분은 guide/compliance.md 3절에 있다.
 *   개인정보 처리방침은 이 이름 그대로 쓰고 strong 으로 다른 링크와 구분한다.
 * 틀의 폭이 42rem(@2xl) 이상이면 고객센터는 세 칸으로 나란히, 사업자 정보는 두 열로 놓인다. 루트가 @container 다.
 * 링크는 한 줄이 24px 이상 눌린다. 문구를 갖지 않는다.
 */
function Footer({ className, children, ...props }: React.ComponentProps<"footer">) {
  return (
    <footer data-slot="footer" className={cn("@container w-full border-t border-border bg-surface-subtle text-fg", className)} {...props}>
      {/* 여백은 안쪽에 둔다. 컨테이너 쿼리는 여백을 뺀 폭을 재므로, 바깥에 두면 42rem 기준이 2rem 밀린다 */}
      <div data-slot="footer-inner" className="flex flex-col gap-6 px-page pt-8 pb-[calc(--spacing(8)+var(--ds-safe-bottom,0px))]">
        {children}
      </div>
    </footer>
  )
}

function FooterSupport({ className, ...props }: React.ComponentProps<"section">) {
  return <section data-slot="footer-support" className={cn("flex flex-col gap-3", className)} {...props} />
}

function FooterSupportTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 data-slot="footer-support-title" className={cn("text-title-3 text-fg", className)} {...props} />
}

function FooterContacts({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="footer-contacts" className={cn("grid gap-2 @2xl:grid-cols-3", className)} {...props} />
}

/* 고객센터 한 줄. 줄 전체가 링크다(전화는 tel:, 문의는 문의 화면). title · description 은 프로젝트에서 넘긴다 */
function FooterContact({
  title,
  description,
  className,
  asChild = false,
  children,
  ...props
}: Omit<React.ComponentProps<"a">, "title"> & { title: React.ReactNode; description?: React.ReactNode; asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  const content = (
    <>
      <span className={cn("flex min-w-0 flex-1 flex-col gap-0.5", description && "self-start")}>
        <span className="text-body font-label text-fg">{title}</span>
        {description ? <span className="text-body-sm text-fg-tertiary">{description}</span> : null}
      </span>
      <ChevronRightIcon aria-hidden className="size-5 shrink-0 text-fg-tertiary" />
    </>
  )
  return (
    <li data-slot="footer-contact-item">
      <Comp
        data-slot="footer-contact"
        className={cn(
          "flex h-full min-h-14 items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 motion-safe:transition-colors",
          "hover:bg-surface-hover active:bg-surface-pressed",
          className
        )}
        {...props}
      >
        {/* asChild 면 넘겨받은 링크 안에 글과 화살표를 넣는다 */}
        {asChild && React.isValidElement(children) ? React.cloneElement(children, undefined, content) : content}
      </Comp>
    </li>
  )
}

/* 약관 · 정책 링크 줄. aria-label 로 이름을 붙인다 */
function FooterLinks({ className, ...props }: React.ComponentProps<"nav"> & { "aria-label": string }) {
  return <nav data-slot="footer-links" className={cn("flex flex-wrap gap-x-4 gap-y-1 text-body-sm", className)} {...props} />
}

function FooterLink({
  className,
  strong = false,
  asChild = false,
  ...props
}: React.ComponentProps<"a"> & { asChild?: boolean; /** 개인정보 처리방침처럼 눈에 띄게 둘 링크 */ strong?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <Comp
      data-slot="footer-link"
      className={cn(
        "inline-flex min-h-6 items-center py-0.5 text-fg-tertiary underline-offset-4 hover:text-fg hover:underline",
        // 색과 굵기를 함께 바꿔 다른 링크와 구분한다
        strong && "font-title text-fg",
        className
      )}
      {...props}
    />
  )
}

/*
 * 사업자 정보. 틀이 넓으면(42rem, @2xl 이상) 항상 모두 펼쳐 보이고, 좁으면 제목(보통 상호)을 눌러 접고 편다.
 * 넓은 틀에서는 접는 버튼이 없다. 좁은 틀에서 상호 · 주소 · 연락처까지 접어도 되는지는 조문에 분명하지 않아(guide/compliance.md 3절 [확인 필요])
 * 처음 상태는 펼침이다. 접은 채로 두려면 defaultOpen={false}.
 * 같은 제목을 두 번 그리고 폭에 따라 하나만 보인다(display: none 이라 스크린 리더에도 하나만 읽힌다).
 */
function FooterBusiness({
  title,
  defaultOpen = true,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & { title: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = React.useState(defaultOpen)
  const id = React.useId()
  return (
    <section data-slot="footer-business" className={cn("flex flex-col gap-3", className)} {...props}>
      <h3 className="hidden text-body-sm font-label text-fg @2xl:block">{title}</h3>
      <h3 className="@2xl:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-6 items-center gap-1 rounded-sm text-body-sm font-label text-fg pointer-coarse:min-h-11"
        >
          {title}
          <ChevronDownIcon aria-hidden className={cn("size-4 text-fg-tertiary motion-safe:transition-transform", open && "rotate-180")} />
        </button>
      </h3>
      <dl id={id} className={cn("gap-x-6 text-caption @2xl:grid-cols-2", open ? "grid" : "hidden @2xl:grid")}>
        {children}
      </dl>
    </section>
  )
}

/* 항목 한 줄. 값에 링크가 있는 줄과 없는 줄의 높이가 같게 24px 로 맞춘다. label 은 「대표자」 같은 항목 이름, children 은 값이다. 값에 링크(사업자정보 확인)를 함께 둘 수 있다 */
function FooterBusinessItem({ label, className, children, ...props }: Omit<React.ComponentProps<"div">, "children"> & { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div data-slot="footer-business-item" className={cn("flex min-h-6 flex-wrap content-center items-baseline gap-x-2", className)} {...props}>
      <dt className="shrink-0 text-fg-tertiary">{label}</dt>
      <dd className="min-w-0 break-words text-fg-secondary">{children}</dd>
    </div>
  )
}

/* 통신판매중개 고지 같은 안내 글 */
function FooterNotice({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="footer-notice" className={cn("text-caption text-fg-tertiary", className)} {...props} />
}

function FooterCopyright({ className, ...props }: React.ComponentProps<"small">) {
  return <small data-slot="footer-copyright" className={cn("text-caption text-fg-tertiary", className)} {...props} />
}

export {
  Footer,
  FooterBusiness,
  FooterBusinessItem,
  FooterContact,
  FooterContacts,
  FooterCopyright,
  FooterLink,
  FooterLinks,
  FooterNotice,
  FooterSupport,
  FooterSupportTitle,
}
