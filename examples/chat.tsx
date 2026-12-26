import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { ArrowUpIcon, BotMessageSquareIcon, HeadsetIcon, RefreshCwIcon, SquareIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { CircleAlertIcon, XIcon } from "@/lib/ds-icons"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Chip } from "@/components/ui/chip"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/ds"

/*
 * AI 챗봇 화면 예시. 정해 둔 대화로 움직이는 화면이라 외부 AI 호출이나 키가 필요 없다.
 * 열리는 방식은 폭이 정한다(container query): 넓은 화면은 오른쪽 아래 버튼에서 열리는 패널, 좁은 화면은 화면 전체다.
 * 넓은 화면에서는 뒤의 도움말이 패널 옆으로 비켜서 답변과 근거를 나란히 읽는다.
 * 챗봇이 사용자의 메시지에 이모지 반응을 남긴다(고마움 ❤️, 요청 확인 ✅, 불만과 오류 🙏). 질문에는 붙이지 않는다.
 * 답변 하나의 흐름: 준비 중(점 세 개) → 이어서 나옴(멈추기 가능) → 완료(근거 링크, 평가) 또는 멈춤 또는 실패(다시 시도).
 * 상담원 연결은 늘 머리에 있고, 연결되면 앞선 대화를 이어받는다.
 */

type HelpId = "change" | "price" | "pay" | "refund" | "receipt" | "double"
type Quick = { label: string; ask?: string; agent?: boolean }
type Plan = { text: string; reaction?: string; sources?: HelpId[]; quick?: Quick[] }
type BotStatus = "typing" | "streaming" | "done" | "stopped" | "failed"
type Msg =
  | { id: string; role: "user"; text: string; time: string; reaction?: string }
  | { id: string; role: "bot"; text: string; time: string; status: BotStatus; shown: number; sources?: HelpId[]; quick?: Quick[]; feedback?: "up" | "down" | "sent" }
  | { id: string; role: "agent"; text: string; time: string }
  | { id: string; role: "notice"; kind: "waiting" | "info"; text: string }
type Agent = "none" | "waiting" | "connected"
type Scenario = "start" | "talk" | "failed" | "agent"

const SCENARIO_LABEL: Record<Scenario, string> = { start: "처음 화면", talk: "대화", failed: "답변 실패", agent: "상담원 연결" }
const ASKS = ["이용권은 어떻게 바꾸나요?", "해지하면 환불돼요?", "결제수단을 바꾸고 싶어요", "영수증은 어디서 받아요?"]
const AGENT_NAME = "김하늘"
const REASONS = ["내용이 틀려요", "이해하기 어려워요", "다른 답을 원했어요"]

/* 뒤에 놓인 도움말. 챗봇의 근거 링크가 여기로 온다 */
const HELP: { id: HelpId; q: string; a: string }[] = [
  { id: "change", q: "이용권 변경", a: "이용권 화면에서 6개월이나 12개월로 바꿀 수 있어요. 남은 기간은 새 이용권에 더해 드려요." },
  { id: "price", q: "이용권 요금", a: "1개월 12,000원, 6개월 60,000원, 12개월 99,000원이에요. 12개월은 한 달에 8,250원이에요." },
  { id: "pay", q: "결제수단 변경", a: "이용권 화면에서 바꿀 수 있어요. 결제일 전날까지 바꾸면 다음 결제부터 적용해요." },
  { id: "refund", q: "해지와 환불", a: "해지해도 이용 기간이 끝날 때까지 쓸 수 있어요. 결제하고 7일 안에 이용하지 않았다면 전액 환불해 드려요." },
  { id: "receipt", q: "영수증 발급", a: "결제 내역에서 내려받거나 이메일로 받을 수 있어요." },
  { id: "double", q: "중복 결제", a: "같은 결제가 두 건이면 한 건은 3일 안에 취소해 드려요. 3일이 지나도 그대로라면 상담원에게 알려 주세요." },
]
const TOPICS: { test: RegExp; text: string; sources: HelpId[] }[] = [
  { test: /두 ?번 ?(결제|빠져|빠졌|청구|됐)|중복/, text: "같은 결제가 두 건이면 한 건은 3일 안에 취소해 드려요. 3일이 지나도 그대로라면 상담원이 바로 확인할게요.", sources: ["double"] },
  { test: /해지|환불|취소/, text: "결제하고 7일 안에 이용하지 않았다면 전액 환불해 드려요. 해지해도 이용 기간이 끝날 때까지는 그대로 쓸 수 있어요.", sources: ["refund"] },
  { test: /결제 ?수단|카드/, text: "이용권 화면에서 바꿀 수 있어요. 결제일 전날까지 바꾸면 다음 결제부터 적용해요.", sources: ["pay"] },
  { test: /영수증/, text: "결제 내역에서 내려받을 수 있어요. 이메일로 받고 싶다면 「이메일로 받기」를 눌러 주세요.", sources: ["receipt"] },
  { test: /이용권|요금|가격|바꾸|변경/, text: "이용권 화면에서 바꿀 수 있어요. 6개월은 60,000원, 12개월은 99,000원이고, 남은 기간은 새 이용권에 더해 드려요.", sources: ["change", "price"] },
]
const AGENT_QUICK: Quick[] = [{ label: "상담원 연결", agent: true }]

/* 정해 둔 대화: 말에 맞는 답과 반응을 고른다. 질문에는 반응을 붙이지 않는다 */
function plan(input: string): Plan {
  const t = input.trim()
  const thanks = /고마워|고맙|감사|땡큐/.test(t)
  const upset = /불편(?! ?(한 ?점|사항|신고))|짜증|황당|최악|왜 이래|너무 느려|(^|\s)(화나|화가|별로)/.test(t)
  const asked = /(해|바꿔|변경해|취소해|신청해|알려|보내) ?(주세요|줘요|줄래요|줘(?!서))/.test(t)
  const question = /[?？]|나요|까요|어떻게|어디/.test(t)
  const asksIf = question && /(나면|되면|생기면|뜨면|때)/.test(t) // 「오류가 나면 어떻게 해요?」는 불만이 아니라 질문이다
  const broken = (/오류|에러|먹통|멈춰|멈췄|튕겨/.test(t) && !asksIf) || (/안 ?(돼|되|됐)|두 ?번 ?(됐|결제|빠졌)|중복/.test(t) && !question)
  const topic = TOPICS.find((x) => x.test.test(t))
  const sorry = upset || broken
  const reaction = sorry ? "🙏" : asked && topic ? "✅" : thanks ? "❤️" : undefined
  if (thanks && !sorry && !asked && !question) return { reaction, text: "도움이 됐다니 기뻐요. 궁금한 점이 또 생기면 편하게 물어보세요." }
  if (topic) return { reaction, text: `${sorry ? "불편을 드려 죄송해요. " : reaction === "✅" ? "요청을 확인했어요. " : ""}${topic.text}`, sources: topic.sources, quick: sorry ? AGENT_QUICK : undefined }
  if (broken) return { reaction, text: "오류로 불편을 드려 죄송해요. 어느 화면에서 어떤 문구가 나왔는지 알려 주시면 확인할게요. 급하다면 상담원과 바로 이야기할 수 있어요.", quick: AGENT_QUICK }
  if (upset) return { reaction, text: "불편을 드려 죄송해요. 상담원이 상황을 직접 확인할 수 있어요. 지금까지 나눈 대화도 함께 전해 드려요.", quick: AGENT_QUICK }
  return { reaction, text: "아직 답하기 어려운 질문이에요. 아래에서 고르거나 상담원에게 물어보세요.", quick: [{ label: ASKS[0], ask: ASKS[0] }, { label: ASKS[1], ask: ASKS[1] }, ...AGENT_QUICK] }
}

const now = () => new Date().toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" })
let seq = 0
const uid = () => `c${++seq}`

const user = (text: string, time: string, reaction?: string): Msg => ({ id: uid(), role: "user", text, time, reaction })
const bot = (p: Plan, time: string, status: BotStatus = "done"): Msg => ({ id: uid(), role: "bot", text: p.text, time, status, shown: status === "done" ? p.text.length : 0, sources: p.sources, quick: p.quick })

function preset(s: Scenario): { msgs: Msg[]; agent: Agent } {
  if (s === "start") return { msgs: [], agent: "none" }
  if (s === "failed") return { msgs: [user(ASKS[0], "오후 2:31"), bot(plan(ASKS[0]), "오후 2:31", "failed")], agent: "none" }
  const talk: Msg[] = [
    user("해지하면 환불돼요?", "오후 2:31"),
    { ...bot(plan("해지하면 환불돼요?"), "오후 2:31"), feedback: "up" } as Msg,
    user("결제가 두 번 됐어요. 너무 불편해요", "오후 2:32", "🙏"),
    bot(plan("결제가 두 번 됐어요. 너무 불편해요"), "오후 2:32"),
    user("결제 화면에서 계속 오류가 나요", "오후 2:33", "🙏"),
    bot(plan("결제 화면에서 계속 오류가 나요"), "오후 2:33"),
  ]
  if (s === "talk") return { msgs: [...talk, user("확인해 주셔서 감사해요", "오후 2:34", "❤️"), bot(plan("확인해 주셔서 감사해요"), "오후 2:34")], agent: "none" }
  return {
    msgs: [
      ...talk.map((m) => (m.role === "bot" ? { ...m, quick: undefined } : m)),
      { id: uid(), role: "notice", kind: "info", text: `${AGENT_NAME} 상담원이 들어왔어요` },
      { id: uid(), role: "agent", text: `안녕하세요, 상담원 ${AGENT_NAME}이에요. 앞선 대화를 읽었어요. 결제 내역부터 확인할게요.`, time: "오후 2:34" },
    ],
    agent: "connected",
  }
}

/* 미리보기 전용 띠: 상황을 바꿔 본다. 실제 화면에는 필요 없다 */
function ScenarioStrip({ value, onChange }: { value: Scenario; onChange: (v: Scenario) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-surface-subtle px-4 py-2">
      <span className="text-caption text-fg-tertiary">상황</span>
      <SegmentedControl size="sm" aria-label="상황 바꿔 보기" value={value} onValueChange={(v) => onChange(v as Scenario)} className="max-w-full">
        {(Object.keys(SCENARIO_LABEL) as Scenario[]).map((s) => <SegmentedControlItem key={s} value={s} className="px-2.5">{SCENARIO_LABEL[s]}</SegmentedControlItem>)}
      </SegmentedControl>
    </div>
  )
}

/* 챗봇이 남긴 이모지 반응. 말풍선 아래 모서리에 살짝 걸쳐 글자와 시간을 가리지 않는다 */
function ReactionPill({ emoji }: { emoji: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => { const id = requestAnimationFrame(() => setOn(true)); return () => cancelAnimationFrame(id) }, [])
  return (
    <span
      role="img"
      aria-label={`AI 도우미가 ${emoji} 반응을 남겼어요`}
      title="AI 도우미의 반응"
      className={cn("relative z-10 -mt-1.5 mr-2.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-border bg-surface px-1.5 text-sm leading-none motion-safe:transition motion-safe:duration-200", on ? "scale-100 opacity-100" : "scale-50 opacity-0")}
    >
      <span aria-hidden="true">{emoji}</span>
    </span>
  )
}

function BotAvatar() {
  return <Avatar shape="square" size="xs" className="mt-0.5 bg-surface-muted text-fg"><AvatarFallback className="bg-surface-muted text-fg"><BotMessageSquareIcon className="size-3.5" /></AvatarFallback></Avatar>
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-2 text-body-sm text-fg-tertiary">
      <span aria-hidden="true" className="inline-flex items-center gap-1">
        {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full bg-fg-tertiary motion-safe:animate-pulse" style={{ animationDelay: `${i * 160}ms` }} />)}
      </span>
      답변을 준비하고 있어요
    </span>
  )
}

function BotMessage({ m, last, busy, agentOn, onRetry, onSource, onFeedback, onQuick }: { m: Extract<Msg, { role: "bot" }>; last: boolean; busy: boolean; agentOn: boolean; onRetry: () => void; onSource: (id: HelpId) => void; onFeedback: (f: "up" | "down" | "sent") => void; onQuick: (q: Quick) => void }) {
  return (
    <div className="flex gap-2.5">
      <BotAvatar />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        {m.status === "typing" ? <TypingDots /> : null}
        {m.status === "failed" ? (
          <Alert variant="danger">
            <CircleAlertIcon />
            <AlertTitle>답변을 만들지 못했어요</AlertTitle>
            <AlertDescription>
              <p>잠시 후 다시 시도해 주세요</p>
              {agentOn ? null : <Button variant="outline" size="sm" className="mt-3" onClick={onRetry} disabled={busy}><RefreshCwIcon />다시 시도</Button>}
            </AlertDescription>
          </Alert>
        ) : null}
        {m.shown > 0 ? (
          <p className="text-body whitespace-pre-line">
            {m.text.slice(0, m.shown)}
            {m.status === "streaming" ? <span aria-hidden="true" className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-fg motion-safe:animate-pulse" /> : null}
          </p>
        ) : null}
        {m.status === "stopped" ? (
          <div className="flex flex-wrap items-center gap-x-1 text-body-sm text-fg-tertiary">
            답변을 멈췄어요
            {agentOn ? null : <Button variant="ghost" size="sm" onClick={onRetry} disabled={busy}><RefreshCwIcon />다시 받기</Button>}
          </div>
        ) : null}
        {m.status === "done" && m.sources ? (
          <p className="flex flex-wrap items-center gap-x-3 text-body-sm text-fg-tertiary">
            근거
            {m.sources.map((id) => (
              <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); onSource(id) }} className="rounded-sm py-1 text-fg-secondary underline underline-offset-4 hover:text-fg">
                {HELP.find((h) => h.id === id)?.q}
              </a>
            ))}
          </p>
        ) : null}
        {m.status === "done" ? (
          <div className="flex min-h-control-sm flex-wrap items-center gap-x-0.5 text-caption text-fg-tertiary">
            <time className="tabular-nums">{m.time}</time>
            {!m.sources ? null : m.feedback === "up" || m.feedback === "sent" ? (
              <span className="pl-2">의견 고마워요</span>
            ) : (
              <>
                <span className="pr-1 pl-2">도움이 됐나요?</span>
                <Button variant="ghost" size="icon-sm" aria-label="도움이 됐어요" onClick={() => onFeedback("up")}><ThumbsUpIcon /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="아쉬워요" aria-expanded={m.feedback === "down"} onClick={() => onFeedback("down")}><ThumbsDownIcon /></Button>
              </>
            )}
          </div>
        ) : null}
        {m.status === "done" && m.feedback === "down" ? (
          <div role="group" aria-label="아쉬운 점" className="flex flex-wrap gap-2">
            {REASONS.map((reason) => <Chip key={reason} size="sm" onClick={() => onFeedback("sent")}>{reason}</Chip>)}
          </div>
        ) : null}
        {m.status === "done" && last && !agentOn && m.quick ? (
          <div className="flex flex-wrap gap-2">{m.quick.map((q) => <Chip key={q.label} onClick={() => onQuick(q)}>{q.agent ? <HeadsetIcon /> : null}{q.label}</Chip>)}</div>
        ) : null}
      </div>
    </div>
  )
}

function Bubble({ children, tone }: { children: ReactNode; tone: "user" | "agent" }) {
  return <div className={cn("rounded-2xl px-3.5 py-2.5 text-body whitespace-pre-line", tone === "user" ? "rounded-br-md bg-surface-muted" : "rounded-bl-md bg-surface-muted")}>{children}</div>
}

function Conversation({ msgs, busy, agentOn, handlers }: { msgs: Msg[]; busy: boolean; agentOn: boolean; handlers: { retry: (id: string) => void; source: (id: HelpId) => void; feedback: (id: string, f: "up" | "down" | "sent") => void; quick: (q: Quick) => void; cancelWait: () => void } }) {
  const lastId = msgs[msgs.length - 1]?.id
  return (
    <ol className="flex flex-col gap-5" aria-label="대화">
      <li className="self-center rounded-full bg-surface-subtle px-3 py-1 text-caption text-fg-tertiary">오늘</li>
      {msgs.map((m) => (
        <li key={m.id}>
          {m.role === "user" ? (
            <div className="flex flex-col items-end">
              <div className="flex max-w-full items-end gap-1.5">
                <time className="shrink-0 pb-0.5 text-caption text-fg-tertiary tabular-nums">{m.time}</time>
                <div className="max-w-[17rem] min-w-0 @2xl:max-w-[18rem]"><Bubble tone="user">{m.text}</Bubble></div>
              </div>
              {m.reaction ? <ReactionPill emoji={m.reaction} /> : null}
            </div>
          ) : null}
          {m.role === "bot" ? <BotMessage m={m} last={m.id === lastId} busy={busy} agentOn={agentOn} onRetry={() => handlers.retry(m.id)} onSource={handlers.source} onFeedback={(f) => handlers.feedback(m.id, f)} onQuick={handlers.quick} /> : null}
          {m.role === "agent" ? (
            <div className="flex gap-2.5">
              <Avatar size="xs" className="mt-0.5"><AvatarFallback>{AGENT_NAME.slice(0, 1)}</AvatarFallback></Avatar>
              <div className="flex min-w-0 flex-col items-start gap-1">
                <p className="text-caption text-fg-tertiary">{AGENT_NAME} 상담원 · <time className="tabular-nums">{m.time}</time></p>
                <div className="max-w-[18rem]"><Bubble tone="agent">{m.text}</Bubble></div>
              </div>
            </div>
          ) : null}
          {m.role === "notice" ? (
            m.kind === "waiting" ? (
              <div className="flex flex-col items-center gap-2 rounded-lg bg-surface-subtle px-4 py-3 text-center">
                <p className="flex items-center gap-2 text-body-sm font-label"><Spinner label="연결 중" />{m.text}</p>
                <p className="text-caption text-fg-tertiary">보통 3분 안에 연결해요</p>
                <Button variant="ghost" size="sm" onClick={handlers.cancelWait}>연결 취소</Button>
              </div>
            ) : <p className="text-center text-caption text-fg-tertiary">{m.text}</p>
          ) : null}
        </li>
      ))}
    </ol>
  )
}

export function ChatScreen({ className }: { className?: string }) {
  const [open, setOpen] = useState(true)
  const [msgs, setMsgs] = useState<Msg[]>(() => preset("talk").msgs)
  const [agent, setAgent] = useState<Agent>("none")
  const [draft, setDraft] = useState("")
  const [announce, setAnnounce] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [help, setHelp] = useState("")
  const [wide, setWide] = useState(false) // 패널로 여는 폭(@2xl, 42rem)인지
  const helpBase = useId()
  const root = useRef<HTMLDivElement>(null)
  const helpPage = useRef<HTMLDivElement>(null)
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set())
  const replying = useRef<ReturnType<typeof setTimeout>>(undefined)
  const connecting = useRef<ReturnType<typeof setTimeout>>(undefined)
  const thinking = useRef<ReturnType<typeof setTimeout>>(undefined)
  const ticker = useRef<ReturnType<typeof setInterval>>(undefined)
  const scroller = useRef<HTMLDivElement>(null)
  const stick = useRef(true)
  const input = useRef<HTMLTextAreaElement>(null)
  const launcher = useRef<HTMLButtonElement>(null)
  const touched = useRef(false)

  const later = (fn: () => void, ms: number) => { const id = setTimeout(() => { timers.current.delete(id); fn() }, ms); timers.current.add(id) }
  const endAnswer = () => { clearTimeout(thinking.current); clearInterval(ticker.current); setBusyId(null) }
  const clearAll = () => { timers.current.forEach(clearTimeout); timers.current.clear(); clearTimeout(connecting.current); clearTimeout(replying.current); endAnswer() }
  useEffect(() => clearAll, [])
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const check = () => setWide(el.clientWidth >= 42 * parseFloat(getComputedStyle(document.documentElement).fontSize))
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const patch = (id: string, p: Partial<Extract<Msg, { role: "bot" }>>) => setMsgs((ms) => ms.map((m) => (m.id === id && m.role === "bot" ? { ...m, ...p } : m)))

  // 누른 버튼이 사라지면 포커스를 대화 영역에 둔다. 입력창으로 옮기면 휴대폰에서 키보드가 올라온다
  const keepFocus = () => later(() => { if (document.activeElement === document.body) scroller.current?.focus({ preventScroll: true }) }, 60)

  // 한 답변: 준비 중 → 이어서 나옴 → 완료. failing 이면 준비 뒤에 실패한다
  const generate = (id: string, text: string, failing = false) => {
    endAnswer()
    setBusyId(id)
    setAnnounce("AI 도우미가 답변을 준비하고 있어요")
    patch(id, { status: "typing", shown: 0 })
    thinking.current = setTimeout(() => {
      if (failing) { patch(id, { status: "failed" }); endAnswer(); setAnnounce(""); return }
      patch(id, { status: "streaming" })
      let n = 0
      ticker.current = setInterval(() => {
        n = Math.min(text.length, n + 2)
        patch(id, { shown: n })
        if (n >= text.length) { patch(id, { status: "done" }); endAnswer(); setAnnounce(text) }
      }, 30)
    }, 1600)
  }
  const stop = () => {
    if (busyId) { patch(busyId, { status: "stopped" }); setAnnounce("답변을 멈췄어요") }
    endAnswer()
    keepFocus()
  }

  const send = (raw: string) => {
    const text = raw.trim()
    if (!text || busyId || agent === "waiting") return
    const time = now()
    const u = user(text, time)
    setMsgs((ms) => [...ms, u])
    setDraft("")
    stick.current = true
    keepFocus()
    if (agent === "connected") {
      const first = msgs[msgs.length - 1]?.role === "agent"
      const reply = plan(text).reaction === "❤️" ? "도움이 됐다니 기뻐요. 더 궁금한 점이 있으면 말씀해 주세요." : "네, 확인하고 있어요. 잠시만 기다려 주세요."
      if (first) replying.current = setTimeout(() => { setMsgs((ms) => [...ms, { id: uid(), role: "agent", text: reply, time: now() }]); setAnnounce(reply) }, 1400)
      return
    }
    const p = plan(text)
    const b = bot(p, time, "typing")
    setMsgs((ms) => [...ms, b])
    generate(b.id, p.text)
    // 챗봇이 읽은 뒤 반응을 먼저 남기고, 답은 이어서 나온다
    if (p.reaction) later(() => setMsgs((ms) => ms.map((m) => (m.id === u.id && m.role === "user" ? { ...m, reaction: p.reaction } : m))), 600)
  }
  const retry = (id: string) => {
    const m = msgs.find((x) => x.id === id)
    if (m && m.role === "bot") { generate(id, m.text); keepFocus() }
  }
  const askAgent = () => {
    if (agent !== "none") return
    endAnswer()
    const talked = msgs.length > 0
    stick.current = true
    setAgent("waiting")
    setAnnounce("상담원을 연결하고 있어요")
    setMsgs((ms) => [...ms.map((m) => (m.role === "bot" && (m.status === "typing" || m.status === "streaming") ? { ...m, status: "stopped" as const } : m)), { id: "waiting", role: "notice", kind: "waiting", text: "상담원을 연결하고 있어요" }])
    keepFocus()
    const hello = `안녕하세요, 상담원 ${AGENT_NAME}이에요. ${talked ? "앞선 대화를 읽었어요. 이어서 도와드릴게요." : "무엇을 도와드릴까요?"}`
    connecting.current = setTimeout(() => {
      setAgent("connected")
      setMsgs((ms) => [
        ...ms.filter((m) => m.id !== "waiting"),
        { id: uid(), role: "notice", kind: "info", text: `${AGENT_NAME} 상담원이 들어왔어요` },
        { id: uid(), role: "agent", text: hello, time: now() },
      ])
      setAnnounce(`${AGENT_NAME} 상담원이 들어왔어요. ${hello}`)
      keepFocus()
    }, 2200)
  }
  const cancelWait = () => {
    clearTimeout(connecting.current)
    setAgent("none")
    setMsgs((ms) => ms.filter((m) => m.id !== "waiting"))
    setAnnounce("연결을 취소했어요")
    keepFocus()
  }
  const endAgent = () => {
    clearTimeout(replying.current)
    setAgent("none")
    setAnnounce("상담을 마쳤어요")
    setMsgs((ms) => [...ms, { id: uid(), role: "notice", kind: "info", text: "상담을 마쳤어요" }])
    keepFocus()
  }
  const choose = (s: Scenario) => {
    clearAll()
    const p = preset(s)
    setMsgs(p.msgs)
    setAgent(p.agent)
    setDraft("")
    setOpen(true)
    stick.current = true
  }
  // 근거 링크: 도움말의 그 항목을 펼쳐 보여 준다. 화면 전체로 열린 폭에서는 챗봇을 닫고 이동한다
  const source = (id: HelpId) => {
    setHelp(id)
    if (!wide) { touched.current = false; setOpen(false) }
    later(() => {
      const page = helpPage.current
      const item = document.getElementById(`${helpBase}-${id}`)
      if (!page || !item) return
      page.scrollTop += item.getBoundingClientRect().top - page.getBoundingClientRect().top - 16
      item.querySelector("button")?.focus({ preventScroll: true })
    }, 60)
  }
  const toggle = (next: boolean) => { touched.current = true; setOpen(next) }
  const quick = (q: Quick) => (q.agent ? askAgent() : q.ask ? send(q.ask) : undefined)
  const feedback = (id: string, f: "up" | "down" | "sent") => { patch(id, { feedback: f }); if (f !== "down") setAnnounce("의견 고마워요"); keepFocus() }

  // 열고 닫을 때 포커스를 옮긴다(처음 그릴 때는 건드리지 않는다)
  useEffect(() => {
    if (!touched.current) return
    if (open) input.current?.focus({ preventScroll: true })
    else launcher.current?.focus({ preventScroll: true })
  }, [open])
  // 새 메시지나 이어서 나오는 글이 있으면 맨 아래로 따라간다. 위로 올려 읽는 중이면 두지 않는다
  useLayoutEffect(() => {
    const el = scroller.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [msgs, open, agent])

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) { e.preventDefault(); send(draft) }
  }
  const canSend = draft.trim() !== "" && !busyId && agent !== "waiting"
  const connected = agent === "connected"
  const tail = msgs[msgs.length - 1]
  const scenario: Scenario = agent !== "none" ? "agent" : !tail ? "start" : tail.role === "bot" && tail.status === "failed" ? "failed" : "talk"

  return (
    <div ref={root} className={cn("@container flex flex-col overflow-hidden bg-bg text-fg [transform:translate(0)]", className)}>
      <ScenarioStrip value={scenario} onChange={choose} />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* 챗봇이 놓이는 서비스 화면: 도움말 */}
        <div ref={helpPage} inert={open && !wide} className={cn("h-full overflow-y-auto px-4 pt-5 pb-24 @2xl:px-8 @2xl:pt-6", open && "@2xl:pr-[25rem]")}>
          <div className="mx-auto max-w-3xl">
            <h2 className="text-title-2 font-title">도움말</h2>
            <Accordion type="single" collapsible value={help} onValueChange={setHelp} className="mt-4 border-t-2 border-fg">
              {HELP.map((h) => <AccordionItem key={h.id} id={`${helpBase}-${h.id}`} value={h.id}><AccordionTrigger>{h.q}</AccordionTrigger><AccordionContent>{h.a}</AccordionContent></AccordionItem>)}
            </Accordion>
          </div>
        </div>

        {open ? null : (
          <Button ref={launcher} size="icon-xl" aria-label="AI 도우미 열기" title="AI 도우미" className="absolute right-4 bottom-4 size-12 rounded-full @2xl:size-14 [&_svg]:size-6" onClick={() => toggle(true)}>
            <BotMessageSquareIcon />
          </Button>
        )}

        {open ? (
          <section
            role="dialog"
            aria-modal={!wide}
            aria-label={connected ? "상담원 상담" : "AI 도우미"}
            onKeyDown={(e) => { if (e.key === "Escape") toggle(false) }}
            className="absolute inset-0 flex flex-col overflow-hidden bg-surface @2xl:inset-auto @2xl:right-4 @2xl:bottom-4 @2xl:h-[min(36rem,calc(100%-2rem))] @2xl:w-[22.5rem] @2xl:rounded-xl @2xl:border @2xl:border-border-strong"
          >
            <header className="flex min-h-15 items-center gap-2 border-b border-border py-2.5 pr-2 pl-4">
              {connected ? <Avatar size="sm"><AvatarFallback>{AGENT_NAME.slice(0, 1)}</AvatarFallback></Avatar> : <Avatar shape="square" size="sm"><AvatarFallback className="bg-surface-muted text-fg"><BotMessageSquareIcon className="size-4" /></AvatarFallback></Avatar>}
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-body font-title">{connected ? `${AGENT_NAME} 상담원` : "AI 도우미"}</h3>
                {connected ? <p className="truncate text-caption text-fg-tertiary">상담 중</p> : null}
              </div>
              {connected
                ? <Button variant="outline" size="sm" onClick={endAgent}>상담 종료</Button>
                : <Button variant="outline" size="sm" disabled={agent === "waiting"} onClick={askAgent}><HeadsetIcon />상담원 연결</Button>}
              <Button variant="ghost" size="icon-sm" aria-label="닫기" onClick={() => toggle(false)}><XIcon /></Button>
            </header>

            <div
              ref={scroller}
              tabIndex={-1}
              className="min-h-0 flex-1 overflow-y-auto px-4 py-4 outline-none"
              onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80 }}
            >
              {msgs.length === 0 ? (
                <div className="flex h-full flex-col justify-center gap-5">
                  <div className="flex flex-col gap-1">
                    <p className="text-title-3 font-title">무엇이 궁금하세요?</p>
                    <p className="text-body-sm text-fg-tertiary">이용권과 결제에 대해 답해 드려요</p>
                  </div>
                  <div className="flex flex-wrap gap-2">{ASKS.map((q) => <Chip key={q} onClick={() => send(q)}>{q}</Chip>)}</div>
                </div>
              ) : (
                <Conversation msgs={msgs} busy={busyId !== null} agentOn={agent !== "none"} handlers={{ retry, source, feedback, quick, cancelWait }} />
              )}
            </div>
            <p role="status" className="sr-only">{announce}</p>

            <div className="border-t border-border px-3 pt-3 pb-[calc(--spacing(2)+var(--ds-safe-bottom,0px))]">
              <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (busyId) stop(); else send(draft) }}>
                <Textarea
                  ref={input}
                  rows={1}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKey}
                  disabled={agent === "waiting"}
                  aria-label="메시지"
                  placeholder={agent === "none" ? "예: 이용권을 바꾸고 싶어요" : agent === "waiting" ? "상담원을 연결하고 있어요" : "상담원에게 물어보세요"}
                  className="max-h-28 min-h-control-md flex-1 resize-none text-base md:pointer-fine:text-body-sm"
                />
                {busyId ? (
                  <Button type="submit" variant="secondary" size="icon" aria-label="답변 멈추기"><SquareIcon className="size-3.5 fill-current" /></Button>
                ) : (
                  <Button type="submit" size="icon" aria-label="보내기" disabled={!canSend}><ArrowUpIcon /></Button>
                )}
              </form>
              {connected ? null : <p className="pt-2 text-center text-caption text-fg-tertiary">AI 답변은 정확하지 않을 수 있어요</p>}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}

export function ChatDesktop() {
  return <ChatScreen className="h-[40rem]" />
}

export function ChatMobile() {
  return <ChatScreen className="h-[40rem]" />
}
