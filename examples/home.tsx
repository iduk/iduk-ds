import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react"
import { MegaphoneIcon, MessageCircleIcon, MessageCircleQuestionIcon, ReceiptTextIcon, ShieldCheckIcon, TicketIcon, WrenchIcon } from "lucide-react"
import { CircleAlertIcon } from "@/lib/ds-icons"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { List, ListItem, ListRow, ListRowContent, ListRowDescription, ListRowLeading, ListRowTitle, ListRowTrailing } from "@/components/ui/list-row"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/ds"

/*
 * 홈 화면 예시. 요약 카드, 분류 타일, 알림, 최근 내역을 한 화면에 모은다.
 * 넓은 화면은 내용과 알림을 나란히, 좁은 화면은 한 줄로 쌓는다. 폭은 화면이 아니라 이 상자의 폭(container query)으로 정한다.
 * 데이터를 불러오는 구역(요약 · 알림 · 내역)만 상태가 있다: 정상, 불러오는 중, 비어 있음, 오류. 분류 타일은 데이터와 상관없이 늘 보인다.
 * 색: 진한 면(brand-dark)은 요약 카드 하나, 보조색(palette)은 분류를 구분하는 타일 · 칩에만 쓴다. 분류마다 색이 하나씩이고, 같은 분류는 타일과 칩이 같은 색이다.
 */

type Status = "ready" | "loading" | "empty" | "error"
const STATUS_LABEL: Record<Status, string> = { ready: "정상", loading: "불러오는 중", empty: "비어 있음", error: "오류" }

/* 미리보기 전용 띠: 화면 상태를 바꿔 본다. 실제 화면에는 필요 없다 */
function StateStrip({ value, onChange }: { value: Status; onChange: (v: Status) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-surface-subtle px-4 py-2">
      <span className="text-caption text-fg-tertiary">화면 상태</span>
      <SegmentedControl size="sm" aria-label="화면 상태 바꿔 보기" value={value} onValueChange={(v) => onChange(v as Status)} className="max-w-full">
        {(Object.keys(STATUS_LABEL) as Status[]).map((s) => <SegmentedControlItem key={s} value={s} className="px-2.5">{STATUS_LABEL[s]}</SegmentedControlItem>)}
      </SegmentedControl>
    </div>
  )
}

const NOTICES = [
  { id: "n1", icon: <MessageCircleIcon />, title: "문의에 답변이 도착했어요", body: "결제수단을 바꾸고 싶어요", when: "오늘" },
  { id: "n2", icon: <WrenchIcon />, title: "정기 점검 안내", body: "일요일 새벽 2시부터 1시간 동안 이용할 수 없어요", when: "어제" },
  { id: "n3", icon: <ShieldCheckIcon />, title: "비밀번호를 바꿨어요", body: "본인이 아니라면 문의해 주세요", when: "3일 전" },
]
/* 분류마다 색 하나. 타일과 칩이 이 표를 함께 쓴다. 색 이름은 테마의 palette 입력에 등록한 이름이다 */
const KINDS = {
  이용권: { icon: <TicketIcon />, palette: "orange", tile: "bg-palette-orange text-palette-orange-fg" },
  결제: { icon: <ReceiptTextIcon />, palette: "pink", tile: "bg-palette-pink text-palette-pink-fg" },
  문의: { icon: <MessageCircleQuestionIcon />, palette: "violet", tile: "bg-palette-violet text-palette-violet-fg" },
  공지: { icon: <MegaphoneIcon />, palette: "sky", tile: "bg-palette-sky text-palette-sky-fg" },
}
type Kind = keyof typeof KINDS
const HISTORY: { id: string; kind: Kind; title: string; meta: string; when: string }[] = [
  { id: "h1", kind: "문의", title: "결제수단을 바꾸고 싶어요", meta: "답변 완료", when: "오늘" },
  { id: "h2", kind: "결제", title: "영수증 발급", meta: "이메일로 보냈어요", when: "08.30" },
  { id: "h3", kind: "문의", title: "알림을 끄고 싶어요", meta: "답변 완료", when: "03.15" },
  { id: "h4", kind: "문의", title: "해지하면 환불돼요?", meta: "답변 완료", when: "2026.12.23" },
  { id: "h5", kind: "결제", title: "12개월 이용권", meta: "99,000원", when: "2026.12.22" },
  { id: "h6", kind: "이용권", title: "이용 시작", meta: "12개월 이용권", when: "2026.12.22" },
]
/* 예시라 실제로 옮기지 않고 어디로 가는지만 알린다 */
const go = (name: string) => toast(`${name} 화면으로 이동해요`, { id: "home-go" })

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

function Summary({ status, onApply }: { status: Status; onApply: () => void }) {
  if (status === "loading") return <Skeleton className="h-44 rounded-xl @2xl:h-48" />
  if (status === "empty") {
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
        <p className="text-title-2 font-title">12개월 이용권</p>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-body-sm opacity-80">남은 기간</span>
          <span className="text-title-3 font-title tabular-nums">91일</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-brand-on-dark/20" role="progressbar" aria-label="남은 이용 기간" aria-valuemin={0} aria-valuemax={365} aria-valuenow={91} aria-valuetext="365일 중 91일 남음">
          <div className="h-full rounded-full bg-brand-primary" style={{ width: `${(91 / 365) * 100}%` }} />
        </div>
        <p className="text-caption opacity-80">2027.12.22까지 이용할 수 있어요</p>
      </div>
      <Button className="self-start" onClick={onApply}>연장하기</Button>
    </section>
  )
}

function Notices({ status, read, setRead }: { status: Status; read: Record<string, boolean>; setRead: Dispatch<SetStateAction<Record<string, boolean>>> }) {
  const titleId = useId()
  const unread = NOTICES.filter((n) => !read[n.id]).length
  return (
    <Card role="region" aria-labelledby={titleId} aria-busy={status === "loading"}>
      <CardHeader>
        <CardTitle id={titleId} className="flex items-center gap-2">알림{status === "ready" && unread > 0 ? <Badge className="tabular-nums">{unread}</Badge> : null}</CardTitle>
        {status === "ready" ? (
          <CardAction>
            <Button variant="ghost" size="sm" disabled={unread === 0} onClick={() => setRead(Object.fromEntries(NOTICES.map((n) => [n.id, true])))}>모두 읽음</Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        {status === "loading" ? <SectionSkeleton rows={3} /> : null}
        {status === "empty" ? <SectionEmpty title="새 알림이 없어요" description="문의 답변과 공지를 여기서 알려 드려요" /> : null}
        {status === "ready" ? (
          <List>
            {NOTICES.map((n) => {
              const isRead = !!read[n.id]
              return (
                <ListItem key={n.id}>
                  <ListRow asChild className="items-start px-3">
                    <button type="button" onClick={() => setRead((r) => ({ ...r, [n.id]: true }))}>
                      <ListRowLeading className="h-[1lh] text-body">{n.icon}</ListRowLeading>
                      <ListRowContent>
                        <ListRowTitle className={cn("whitespace-normal", isRead ? "font-body text-fg-secondary" : "font-title")}>{n.title}{isRead ? null : <span className="sr-only">, 읽지 않음</span>}</ListRowTitle>
                        <ListRowDescription className="whitespace-normal">{n.body}</ListRowDescription>
                      </ListRowContent>
                      <ListRowTrailing className="flex-col items-end gap-1.5 text-caption">
                        <span>{n.when}</span>
                        <span aria-hidden="true" className={cn("size-2 rounded-full", isRead ? "bg-transparent" : "bg-brand-graphic")} />
                      </ListRowTrailing>
                    </button>
                  </ListRow>
                </ListItem>
              )
            })}
          </List>
        ) : null}
      </CardContent>
    </Card>
  )
}

function History({ status }: { status: Status }) {
  const titleId = useId()
  const [all, setAll] = useState(false)
  const rows = all ? HISTORY : HISTORY.slice(0, 3)
  return (
    <Card role="region" aria-labelledby={titleId} aria-busy={status === "loading"}>
      <CardHeader>
        <CardTitle id={titleId}>최근 내역</CardTitle>
        {status === "ready" ? <CardAction><Button variant="ghost" size="sm" aria-expanded={all} onClick={() => setAll((v) => !v)}>{all ? "접기" : "더 보기"}</Button></CardAction> : null}
      </CardHeader>
      <CardContent>
        {status === "loading" ? <SectionSkeleton rows={3} /> : null}
        {status === "empty" ? <SectionEmpty title="아직 내역이 없어요" description="이용권, 결제, 문의 내역을 여기에 모아요" /> : null}
        {status === "ready" ? (
          <List>
            {rows.map((h) => (
              <ListItem key={h.id}>
                <ListRow className="px-3">
                  <ListRowLeading className="w-12"><Badge variant="palette" palette={KINDS[h.kind].palette}>{h.kind}</Badge></ListRowLeading>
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

export function HomeScreen({ className }: { className?: string }) {
  const [status, setStatus] = useState<Status>("ready")
  const [read, setRead] = useState<Record<string, boolean>>({ n3: true }) // 오류가 났다가 돌아와도 읽은 알림이 되살아나지 않게 여기서 든다
  const titleRef = useRef<HTMLHeadingElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const retry = () => {
    setStatus("loading")
    titleRef.current?.focus({ preventScroll: true }) // 누른 버튼이 사라지므로 포커스를 제목에 둔다
    timer.current = setTimeout(() => setStatus("ready"), 900)
  }
  const choose = (v: Status) => { clearTimeout(timer.current); setStatus(v); scrollRef.current?.scrollTo({ top: 0 }) }
  const failed = status === "error"

  return (
    <div className={cn("@container relative flex flex-col overflow-hidden bg-bg text-fg [transform:translate(0)]", className)}>
      <StateStrip value={status} onChange={choose} />
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 content-start gap-6 px-4 pt-5 pb-8 @2xl:grid-cols-[minmax(0,1fr)_19rem] @2xl:gap-x-8 @2xl:px-8 @2xl:pt-6">
          <h2 ref={titleRef} tabIndex={-1} className="text-title-2 font-title outline-none @2xl:col-span-full">홈</h2>
          {failed ? (
            <Alert variant="danger" className="@2xl:col-span-full">
              <CircleAlertIcon />
              <AlertTitle>내용을 불러오지 못했어요</AlertTitle>
              <AlertDescription>
                <p>연결 상태를 확인하고 다시 시도해 주세요</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={retry}>다시 시도</Button>
              </AlertDescription>
            </Alert>
          ) : null}
          {failed ? null : <div className="@2xl:col-start-1" aria-busy={status === "loading"}><Summary status={status} onApply={() => go(status === "empty" ? "이용권 신청" : "이용권 연장")} /></div>}
          <nav aria-label="바로 가기" className="@2xl:col-start-1">
            <ul className="grid grid-cols-4 gap-2">
              {(Object.keys(KINDS) as Kind[]).map((k) => (
                <li key={k}>
                  <button type="button" onClick={() => go(k)} className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl px-1 py-2 text-body-sm font-label text-fg hover:bg-surface-hover active:bg-surface-pressed">
                    <span aria-hidden="true" className={cn("flex size-12 items-center justify-center rounded-xl text-title-2 [&_svg]:size-[1em]", KINDS[k].tile)}>{KINDS[k].icon}</span>
                    {k}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          {failed ? null : <div className="@2xl:col-start-2 @2xl:row-span-3 @2xl:row-start-2"><Notices status={status} read={read} setRead={setRead} /></div>}
          {failed ? null : <div className="@2xl:col-start-1"><History status={status} /></div>}
        </div>
      </div>
    </div>
  )
}

export function HomeDesktop() {
  return <HomeScreen className="h-[40rem]" />
}

export function HomeMobile() {
  return <HomeScreen className="h-[40rem]" />
}
