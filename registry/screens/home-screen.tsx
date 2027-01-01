"use client"

import * as React from "react"
import { MegaphoneIcon, MessageCircleIcon, MessageCircleQuestionIcon, ReceiptTextIcon, SettingsIcon, ShieldCheckIcon, TicketIcon, WrenchIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AppBar, AppBarAction, AppBarActions, AppBarTitle } from "@/components/ui/app-bar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Footer, FooterBusiness, FooterBusinessItem, FooterContact, FooterContacts, FooterCopyright, FooterLink, FooterLinks, FooterSupport, FooterSupportTitle } from "@/components/ui/footer"
import { List, ListItem, ListRow, ListRowContent, ListRowDescription, ListRowLeading, ListRowTitle, ListRowTrailing } from "@/components/ui/list-row"
import { Skeleton } from "@/components/ui/skeleton"
import { CircleAlertIcon } from "@/lib/ds-icons"
import { cn } from "@/lib/ds"

/*
 * 홈 화면. 이용권 요약, 분류 타일, 알림, 최근 내역, 푸터를 한 화면에 모은다.
 *   <HomeScreen pass={pass} notices={notices} history={history} status={isLoading ? "loading" : "ready"} onRetry={refetch} />
 * - 넓은 폭은 내용과 알림을 나란히, 좁은 폭은 한 줄로 쌓는다. 폭은 화면이 아니라 이 상자의 폭(container query)으로 정한다.
 * - 빈 화면은 데이터가 정한다. pass 가 null 이거나 notices · history 가 비면 그 구역이 안내 문장으로 바뀐다.
 * - 분류마다 색이 하나씩이고 같은 분류는 타일과 배지가 같은 색이다. 색 이름은 테마의 palette 입력에 등록한 이름이고, 없으면 회색 면으로 나온다.
 * - 푸터의 고객센터 · 약관 · 사업자 정보는 SiteFooter 에서 서비스의 내용으로 바꾼다.
 */
export type HomePass = { name: string; daysLeft: number; totalDays: number; until: string }
export type HomeShortcut = { label: string; icon: React.ReactNode; tone?: string; href?: string }
export type HomeNotice = { id: string; icon: React.ReactNode; title: string; body: string; when: string; read?: boolean }
/** kind 는 shortcuts 의 label 과 같게 적는다. 그 색으로 배지가 나온다 */
export type HomeHistory = { id: string; kind: string; title: string; meta: string; when: string }

type HomeScreenProps = {
  title?: string
  status?: "ready" | "loading" | "error"
  pass?: HomePass | null
  shortcuts?: HomeShortcut[]
  notices?: HomeNotice[]
  history?: HomeHistory[]
  /** 이용권 카드의 버튼. 이용권이 없으면 「신청하기」, 있으면 「연장하기」다 */
  onApply?: () => void
  onShortcut?: (shortcut: HomeShortcut) => void
  /** 알림을 읽었을 때. 「모두 읽음」은 읽지 않은 것을 모두 준다 */
  onRead?: (ids: string[]) => void
  onSettings?: () => void
  onRetry?: () => void
  className?: string
}

const PASS: HomePass = { name: "12개월 이용권", daysLeft: 91, totalDays: 365, until: "2027.12.22" }
const SHORTCUTS: HomeShortcut[] = [
  { label: "이용권", icon: <TicketIcon />, tone: "orange" },
  { label: "결제", icon: <ReceiptTextIcon />, tone: "pink" },
  { label: "문의", icon: <MessageCircleQuestionIcon />, tone: "violet" },
  { label: "공지", icon: <MegaphoneIcon />, tone: "sky" },
]
const NOTICES: HomeNotice[] = [
  { id: "n1", icon: <MessageCircleIcon />, title: "문의에 답변이 도착했어요", body: "결제수단을 바꾸고 싶어요", when: "오늘" },
  { id: "n2", icon: <WrenchIcon />, title: "정기 점검 안내", body: "일요일 새벽 2시부터 1시간 동안 이용할 수 없어요", when: "어제" },
  { id: "n3", icon: <ShieldCheckIcon />, title: "비밀번호를 바꿨어요", body: "본인이 아니라면 문의해 주세요", when: "3일 전", read: true },
]
const HISTORY: HomeHistory[] = [
  { id: "h1", kind: "문의", title: "결제수단을 바꾸고 싶어요", meta: "답변 완료", when: "오늘" },
  { id: "h2", kind: "결제", title: "영수증 발급", meta: "이메일로 보냈어요", when: "08.30" },
  { id: "h3", kind: "문의", title: "알림을 끄고 싶어요", meta: "답변 완료", when: "03.15" },
  { id: "h4", kind: "문의", title: "해지하면 환불돼요?", meta: "답변 완료", when: "2026.12.23" },
  { id: "h5", kind: "결제", title: "12개월 이용권", meta: "99,000원", when: "2026.12.22" },
  { id: "h6", kind: "이용권", title: "이용 시작", meta: "12개월 이용권", when: "2026.12.22" },
]

/** palette 에 등록한 색. 등록하지 않은 이름이면 회색 면이 된다 */
const tone = (name = "none", soft = "") => ({
  backgroundColor: `var(--ds-palette-${name}${soft}, var(--ds-surface-muted))`,
  color: `var(--ds-palette-${name}${soft}-fg, var(--ds-fg))`,
})

function SectionSkeleton({ rows }: { rows: number }) {
  return (
    <div className="flex flex-col gap-6 px-3 py-3" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-6 shrink-0" />
          <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3.5 w-1/2" /></div>
        </div>
      ))}
    </div>
  )
}

/* 빈 구역: 지금 상태 한 문장과 여기에 무엇이 모이는지 한 문장 */
function SectionEmpty({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-1 px-3 py-8 text-center text-body-sm">
      <p className="font-label text-fg">{title}</p>
      <p className="text-fg-tertiary">{description}</p>
    </div>
  )
}

function Summary({ pass, loading, onApply }: { pass: HomePass | null; loading: boolean; onApply?: () => void }) {
  if (loading) return <Skeleton className="h-44 rounded-xl @2xl:h-48" />
  if (!pass) {
    return (
      <section aria-label="이용권" className="dark flex flex-col gap-4 rounded-xl bg-brand-dark p-5 text-brand-on-dark">
        <div className="flex flex-col gap-1">
          <p className="text-title-3 font-title">이용 중인 이용권이 없어요</p>
          <p className="text-body-sm opacity-80">이용권을 신청하면 남은 기간을 여기서 볼 수 있어요</p>
        </div>
        <Button className="self-start" onClick={onApply}>신청하기</Button>
      </section>
    )
  }
  return (
    <section aria-label="이용권" className="dark flex flex-col gap-5 rounded-xl bg-brand-dark p-5 text-brand-on-dark">
      <div className="flex flex-col gap-1">
        <p className="text-body-sm opacity-80">이용 중인 이용권</p>
        <p className="text-title-2 font-title">{pass.name}</p>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-body-sm opacity-80">남은 기간</span>
          <span className="text-title-3 font-title tabular-nums">{pass.daysLeft}일</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-brand-on-dark/20" role="progressbar" aria-label="남은 이용 기간" aria-valuemin={0} aria-valuemax={pass.totalDays} aria-valuenow={pass.daysLeft} aria-valuetext={`${pass.totalDays}일 중 ${pass.daysLeft}일 남음`}>
          <div className="h-full rounded-full bg-brand-primary" style={{ width: `${(pass.daysLeft / pass.totalDays) * 100}%` }} />
        </div>
        <p className="text-caption opacity-80">{pass.until}까지 이용할 수 있어요</p>
      </div>
      <Button className="self-start" onClick={onApply}>연장하기</Button>
    </section>
  )
}

function Notices({ notices, loading, onRead }: { notices: HomeNotice[]; loading: boolean; onRead: (ids: string[]) => void }) {
  const titleId = React.useId()
  const unread = notices.filter((n) => !n.read).map((n) => n.id)
  const ready = !loading && notices.length > 0
  return (
    <Card role="region" aria-labelledby={titleId} aria-busy={loading}>
      <CardHeader>
        <CardTitle id={titleId} className="flex items-center gap-2">알림{ready && unread.length > 0 ? <Badge className="tabular-nums">{unread.length}</Badge> : null}</CardTitle>
        {ready ? (
          <CardAction>
            <Button variant="ghost" size="sm" disabled={unread.length === 0} onClick={() => onRead(unread)}>모두 읽음</Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        {loading ? <SectionSkeleton rows={3} /> : null}
        {!loading && !ready ? <SectionEmpty title="새 알림이 없어요" description="문의 답변과 공지를 여기서 알려 드려요" /> : null}
        {ready ? (
          <List>
            {notices.map((n) => (
                <ListItem key={n.id}>
                  <ListRow asChild className="items-start px-3">
                    <button type="button" onClick={() => (n.read ? undefined : onRead([n.id]))}>
                      <ListRowLeading className="h-[1lh] text-body">{n.icon}</ListRowLeading>
                      <ListRowContent>
                        <ListRowTitle className={cn("whitespace-normal", n.read ? "font-body text-fg-secondary" : "font-title")}>{n.title}{n.read ? null : <span className="sr-only">, 읽지 않음</span>}</ListRowTitle>
                        <ListRowDescription className="whitespace-normal">{n.body}</ListRowDescription>
                      </ListRowContent>
                      <ListRowTrailing className="flex-col items-end gap-1.5 text-caption">
                        <span>{n.when}</span>
                        <span aria-hidden="true" className={cn("size-2 rounded-full", n.read ? "bg-transparent" : "bg-brand-graphic")} />
                      </ListRowTrailing>
                    </button>
                  </ListRow>
                </ListItem>
            ))}
          </List>
        ) : null}
      </CardContent>
    </Card>
  )
}

function History({ history, shortcuts, loading }: { history: HomeHistory[]; shortcuts: HomeShortcut[]; loading: boolean }) {
  const titleId = React.useId()
  const [all, setAll] = React.useState(false)
  const rows = all ? history : history.slice(0, 3)
  const ready = !loading && history.length > 0
  return (
    <Card role="region" aria-labelledby={titleId} aria-busy={loading}>
      <CardHeader>
        <CardTitle id={titleId}>최근 내역</CardTitle>
        {ready && history.length > 3 ? <CardAction><Button variant="ghost" size="sm" aria-expanded={all} onClick={() => setAll((v) => !v)}>{all ? "접기" : "더 보기"}</Button></CardAction> : null}
      </CardHeader>
      <CardContent>
        {loading ? <SectionSkeleton rows={3} /> : null}
        {!loading && !ready ? <SectionEmpty title="아직 내역이 없어요" description="이용권, 결제, 문의 내역을 여기에 모아요" /> : null}
        {ready ? (
          <List>
            {rows.map((h) => (
              <ListItem key={h.id}>
                <ListRow className="px-3">
                  <ListRowLeading className="w-12"><Badge style={tone(shortcuts.find((x) => x.label === h.kind)?.tone, "-subtle")}>{h.kind}</Badge></ListRowLeading>
                  <ListRowContent>
                    <ListRowTitle>{h.title}</ListRowTitle>
                    <ListRowDescription>{h.meta}</ListRowDescription>
                  </ListRowContent>
                  <ListRowTrailing className="text-caption">{h.when}</ListRowTrailing>
                </ListRow>
              </ListItem>
            ))}
          </List>
        ) : null}
      </CardContent>
    </Card>
  )
}

/* 고객센터 · 약관 · 사업자 정보. 서비스의 내용으로 바꾼다 */
function SiteFooter() {
  return (
    <Footer className="mt-auto [&>[data-slot=footer-inner]]:mx-auto [&>[data-slot=footer-inner]]:max-w-5xl @2xl:[&>[data-slot=footer-inner]]:px-8">
      <FooterSupport>
        <FooterSupportTitle>고객센터</FooterSupportTitle>
        <FooterContacts>
          <FooterContact href="#" title="1:1 문의" description="24시간 접수 · 평일 09:00~18:00 답변" />
          <FooterContact href="#" title="채팅 상담" description="평일 09:00~18:00" />
          <FooterContact href="tel:0000-0000" title="0000-0000" description="평일 09:00~18:00 · 주말과 공휴일 휴무" />
        </FooterContacts>
      </FooterSupport>
      <FooterLinks aria-label="약관과 정책">
        <FooterLink href="#">이용약관</FooterLink>
        <FooterLink href="#" strong>개인정보 처리방침</FooterLink>
        <FooterLink href="#">공지사항</FooterLink>
      </FooterLinks>
      <FooterBusiness title="(주)예시회사 사업자 정보">
        <FooterBusinessItem label="대표자">홍길동</FooterBusinessItem>
        <FooterBusinessItem label="주소">예시특별시 가나구 다라로 1</FooterBusinessItem>
        <FooterBusinessItem label="전화번호">0000-0000</FooterBusinessItem>
        <FooterBusinessItem label="전자우편">help@example.com</FooterBusinessItem>
        <FooterBusinessItem label="사업자등록번호">
          000-00-00000 <FooterLink href="#" className="ml-1 underline">사업자정보 확인</FooterLink>
        </FooterBusinessItem>
        <FooterBusinessItem label="통신판매업 신고번호">제0000-예시가나-0000호</FooterBusinessItem>
        <FooterBusinessItem label="호스팅서비스 제공자">예시호스팅(주)</FooterBusinessItem>
      </FooterBusiness>
      <FooterCopyright>© 예시회사. All rights reserved.</FooterCopyright>
    </Footer>
  )
}

export function HomeScreen({ title = "홈", status = "ready", pass = PASS, shortcuts = SHORTCUTS, notices = NOTICES, history = HISTORY, onApply, onShortcut, onRead, onSettings, onRetry, className }: HomeScreenProps) {
  const [read, setRead] = React.useState<string[]>([]) // 방금 읽은 알림. 서버가 다시 내려 주기 전에도 바로 읽음으로 보인다
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const loading = status === "loading"
  const failed = status === "error"
  const shown = notices.map((n) => (read.includes(n.id) ? { ...n, read: true } : n))
  const tile = "flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl px-1 py-2 text-body-sm font-label text-fg hover:bg-surface-hover active:bg-surface-pressed"

  return (
    <div className={cn("@container flex min-h-dvh flex-col bg-bg text-fg", className)}>
      <AppBar>
        <AppBarTitle ref={titleRef} tabIndex={-1} className="outline-none">{title}</AppBarTitle>
        {onSettings ? (
          <AppBarActions>
            <AppBarAction label="설정" onClick={onSettings}><SettingsIcon /></AppBarAction>
          </AppBarActions>
        ) : null}
      </AppBar>
      <main className="mx-auto grid w-full max-w-5xl grid-cols-1 content-start gap-6 px-page pt-2 pb-10 @2xl:grid-cols-[minmax(0,1fr)_19rem] @2xl:gap-x-8 @2xl:px-8 @2xl:pt-6 @2xl:pb-16">
        {failed ? (
          <Alert variant="danger" className="@2xl:col-span-full">
            <CircleAlertIcon />
            <AlertTitle>내용을 불러오지 못했어요</AlertTitle>
            <AlertDescription>
              <p>연결 상태를 확인하고 다시 시도해 주세요</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  titleRef.current?.focus({ preventScroll: true }) // 누른 버튼이 사라지므로 포커스를 제목에 둔다
                  onRetry?.()
                }}
              >
                다시 시도
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          <div className="@2xl:col-start-1" aria-busy={loading}><Summary pass={pass} loading={loading} onApply={onApply} /></div>
        )}
        <nav aria-label="바로 가기" className="@2xl:col-start-1">
          <ul className="grid grid-cols-4 gap-2">
            {shortcuts.map((x) => {
              const inner = (
                <>
                  <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-xl text-title-2 [&_svg]:size-[1em]" style={tone(x.tone)}>{x.icon}</span>
                  {x.label}
                </>
              )
              return <li key={x.label}>{x.href ? <a href={x.href} className={tile}>{inner}</a> : <button type="button" onClick={() => onShortcut?.(x)} className={tile}>{inner}</button>}</li>
            })}
          </ul>
        </nav>
        {failed ? null : (
          <>
            <div className="@2xl:col-start-2 @2xl:row-span-3 @2xl:row-start-1">
              <Notices
                notices={shown}
                loading={loading}
                onRead={(ids) => {
                  setRead((r) => [...r, ...ids])
                  onRead?.(ids)
                }}
              />
            </div>
            <div className="@2xl:col-start-1"><History history={history} shortcuts={shortcuts} loading={loading} /></div>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
