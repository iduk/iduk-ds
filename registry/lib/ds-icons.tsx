// @iduk-ds icons v0.3.0
// 자동으로 만든 파일이다.
import * as React from "react"

/*
 * 컴포넌트가 쓰는 아이콘. 도형은 lucide 1.94.0 의 것을 그대로 들였다(24칸, 안쪽 여백 2칸).
 * 바꾼 것은 하나다. 원 모양 틀(info · circle-alert · circle-check)을 사각 틀로 바꾸고, 모서리 반경을 theme.css 의
 * --ds-icon-frame 에 맡긴다. radius 입력이 none 이면 직각, sm · md · lg 면 둥근 사각, full 이면 원이 된다.
 * theme.css 가 없으면 rx 속성값(radius sm 기본값)을 쓴다.
 * 굵기 · 끝 모양 · 색은 theme.css 의 아이콘 규칙이 정한다(svg.lucide). 아이콘마다 strokeWidth 를 주지 않는다.
 * 이 목록에 없는 아이콘은 lucide-react 에서 그대로 가져다 쓴다. 같은 격자라 함께 놓아도 어긋나지 않는다.
 *
 * 라이선스. 아래 두 고지를 이 파일을 담은 모든 복사본에 둔다(lucide-react 1.94.0 의 LICENSE 원문).
 *
 * ISC License
 *
 * Copyright (c) 2026 Lucide Icons and Contributors
 *
 * Permission to use, copy, modify, and/or distribute this software for any
 * purpose with or without fee is hereby granted, provided that the above
 * copyright notice and this permission notice appear in all copies.
 *
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
 * WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
 * MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
 * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
 * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
 * ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
 * OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 *
 * ---
 *
 * The following Lucide icons are derived from the Feather project:
 *
 * airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out
 *
 * The MIT License (MIT) (for the icons listed above)
 *
 * Copyright (c) 2013-present Cole Bemis
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

type IconNode = readonly (readonly [string, Record<string, string>])[]

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string
}

function hasAccessibleProp(props: Record<string, unknown>) {
  return Object.keys(props).some((k) => (k.startsWith("aria-") || k === "role" || k === "title") && props[k] != null)
}

function createIcon(names: string[], node: IconNode) {
  const Icon = React.forwardRef<SVGSVGElement, IconProps>(({ size = 24, className, children, ...props }, ref) => (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["lucide", ...names.map((n) => `lucide-${n}`), className].filter(Boolean).join(" ")}
      {...(hasAccessibleProp(props) ? {} : { "aria-hidden": true })}
      {...props}
    >
      {node.map(([tag, attrs], i) => React.createElement(tag, { key: i, ...attrs }))}
      {children}
    </svg>
  ))
  Icon.displayName = names[0]
  return Icon
}

export const ArrowDownIcon = createIcon(["arrow-down"], [
  ["path", { d: "M12 5v14" }],
  ["path", { d: "m19 12-7 7-7-7" }],
])

export const ArrowUpIcon = createIcon(["arrow-up"], [
  ["path", { d: "m5 12 7-7 7 7" }],
  ["path", { d: "M12 19V5" }],
])

export const CalendarIcon = createIcon(["calendar"], [
  ["path", { d: "M8 2v3" }],
  ["path", { d: "M16 2v3" }],
  ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }],
  ["path", { d: "M3 9h18" }],
])

export const CheckIcon = createIcon(["check"], [
  ["path", { d: "M20 6 9 17l-5-5" }],
])

export const ChevronDownIcon = createIcon(["chevron-down"], [
  ["path", { d: "m6 9 6 6 6-6" }],
])

export const ChevronLeftIcon = createIcon(["chevron-left"], [
  ["path", { d: "m15 18-6-6 6-6" }],
])

export const ChevronRightIcon = createIcon(["chevron-right"], [
  ["path", { d: "m9 18 6-6-6-6" }],
])

export const ChevronUpIcon = createIcon(["chevron-up"], [
  ["path", { d: "m18 15-6-6-6 6" }],
])

export const ChevronsUpDownIcon = createIcon(["chevrons-up-down"], [
  ["path", { d: "m7 15 5 5 5-5" }],
  ["path", { d: "m7 9 5-5 5 5" }],
])

// 틀이 radius 를 따른다
export const CircleAlertIcon = createIcon(["circle-exclamation-point", "alert-circle", "circle-alert"], [
  ["rect", { x: "2", y: "2", width: "20", height: "20", rx: "3", "data-ds-frame": "" }],
  ["line", { x1: "12", x2: "12", y1: "8", y2: "12" }],
  ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16" }],
])

// 틀이 radius 를 따른다
export const CircleCheckIcon = createIcon(["circle-check", "check-circle-2"], [
  ["rect", { x: "2", y: "2", width: "20", height: "20", rx: "3", "data-ds-frame": "" }],
  ["path", { d: "m16 9-5.5 5.5L8 12" }],
])

export const FileIcon = createIcon(["file"], [
  ["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }],
  ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
])

export const ImageIcon = createIcon(["image"], [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2" }],
  ["circle", { cx: "9", cy: "9", r: "2" }],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }],
])

// 틀이 radius 를 따른다
export const InfoIcon = createIcon(["info"], [
  ["rect", { x: "2", y: "2", width: "20", height: "20", rx: "3", "data-ds-frame": "" }],
  ["path", { d: "M12 16v-4" }],
  ["path", { d: "M12 8h.01" }],
])

export const MinusIcon = createIcon(["minus"], [
  ["path", { d: "M5 12h14" }],
])

export const MoreHorizontalIcon = createIcon(["ellipsis", "more-horizontal"], [
  ["circle", { cx: "12", cy: "12", r: "1" }],
  ["circle", { cx: "19", cy: "12", r: "1" }],
  ["circle", { cx: "5", cy: "12", r: "1" }],
])

export const OctagonXIcon = createIcon(["octagon-x", "x-octagon"], [
  ["path", { d: "m15 9-6 6" }],
  ["path", { d: "M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z" }],
  ["path", { d: "m9 9 6 6" }],
])

export const PlusIcon = createIcon(["plus"], [
  ["path", { d: "M5 12h14" }],
  ["path", { d: "M12 5v14" }],
])

export const RotateCwIcon = createIcon(["rotate-cw"], [
  ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }],
  ["path", { d: "M21 3v5h-5" }],
])

export const SearchIcon = createIcon(["search"], [
  ["path", { d: "m21 21-4.34-4.34" }],
  ["circle", { cx: "11", cy: "11", r: "8" }],
])

export const StarIcon = createIcon(["star"], [
  ["path", { d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" }],
])

export const TrashIcon = createIcon(["trash", "trash-2"], [
  ["path", { d: "M10 11v6" }],
  ["path", { d: "M14 11v6" }],
  ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
  ["path", { d: "M3 6h18" }],
  ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }],
])

export const TriangleAlertIcon = createIcon(["triangle-exclamation-point", "alert-triangle", "triangle-alert"], [
  ["path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }],
  ["path", { d: "M12 9v4" }],
  ["path", { d: "M12 17h.01" }],
])

export const XIcon = createIcon(["x"], [
  ["path", { d: "M18 6 6 18" }],
  ["path", { d: "m6 6 12 12" }],
])
