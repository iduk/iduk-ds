// @iduk-ds social-button v0.1.3
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"
import { Button } from "@/components/ui/button"

/*
 * 간편 로그인 버튼. 색 · 심볼 · 모양 · 문구는 서비스 회사의 규정을 따른다. 입력 primary · radius · font 가 바꾸지 않는다.
 * 규정이 우리에게 맡긴 것(높이, 글자 크기, 여백, 놓는 위치)만 button 과 같다. 높이는 lg(40px)와 xl(52px) 둘이다.
 * 글자는 lg 14px, xl 16px 이다. 카카오는 글자 높이가 버튼 높이의 1/3 이하여야 하고, 구글은 40px 버튼에 14px 이다. 36px 이하 크기는 두지 않는다.
 *
 * 쓰는 법
 *   <SocialButtonGroup>
 *     <SocialButton provider="kakao" icon={<공식 심볼 />}>카카오 로그인</SocialButton>
 *     <SocialButton provider="apple" icon={<공식 심볼 />}>Apple로 로그인</SocialButton>
 *     <SocialButton provider="google" icon={<공식 심볼 />}>Google 계정으로 로그인</SocialButton>
 *   </SocialButtonGroup>
 * - 심볼(icon)은 필수다. 회사가 주는 공식 파일을 넣는다. 직접 그리지 않는다.
 *   심볼 없이 쓰는 것은 카카오 · 구글 규정이 허용하지 않는다.
 * - 문구(children)는 회사가 정한 것을 그대로 쓴다. 이 컴포넌트가 문구를 정하지 않는다.
 *     카카오: 「카카오 로그인」(줄이면 「로그인」)  /  애플: Sign in · Sign up · Continue with Apple 셋뿐. 한국어 화면은 Apple 이 옮긴 문구(「Apple로 로그인」 등)
 *     구글: Google 계정으로 로그인 · 가입 · 계속(앱 언어에 맞춰 옮겨도 된다. 「Google」만 쓰지 않는다)
 * - tone: 애플은 auto(기본. 밝은 화면에서는 검정, 어두운 화면에서는 흰색) · black · white · outline(테두리 있는 흰색, 밝은 바탕).
 *   구글은 light(기본) · neutral · dark. 화면 색과 다른 면 위에 놓을 때만 정해 준다. 카카오는 하나뿐이다.
 * - 링크로 쓰려면 asChild(<a href>)를 쓴다. 나머지 속성은 button 과 같다.
 *
 * 색은 registry.json 의 css · cssVars 가 싣는다(--color-social-*). 컴포넌트에 HEX 가 없다.
 * 모서리: 카카오는 12px 고정(--radius-social-kakao), 애플 · 구글은 우리 button 의 반경(rounded-control)을 따른다.
 * 누를 때 색을 바꾸지 않고 밝기만 5% 낮춘다. 규정 색을 벗어나지 않기 위해서다.
 *
 * SocialButtonGroup: 같은 폭 · 같은 높이로 쌓는다. 묶음 안에서는 버튼의 size 를 무시하고 묶음의 size 를 쓴다. 회사마다 「다른 로그인 버튼보다 작거나 덜 눈에 띄면 안 된다」는 규정이 있다.
 * 순서는 프로젝트에서 정하되, 버튼 하나를 크게 하거나 색으로 강조하지 않는다.
 */
type SocialButtonSize = "lg" | "xl"

const GroupContext = React.createContext<{ size?: SocialButtonSize }>({})

// 정해진 색 · 모서리 · 글꼴. hover 와 active 는 색을 바꾸지 않고 밝기만 낮춘다(button 의 ghost 가 거는 색 변경을 덮는다)
const KEEP = "motion-safe:transition-[color,background-color,filter] hover:brightness-95 active:brightness-90"

const STYLES = {
  kakao: {
    default: {
      button: "rounded-social-kakao! bg-social-kakao text-social-kakao-fg hover:bg-social-kakao hover:text-social-kakao-fg active:bg-social-kakao",
      symbol: "text-social-kakao-symbol",
    },
  },
  apple: {
    // 밝은 화면은 검정, 어두운 화면은 흰색(화면의 color-scheme 을 따른다). 애플은 어두운 바탕에 검정 버튼을 쓰지 말라고 한다.
    // light-dark() 를 모르는 브라우저(Safari 17.4 이하 등)에서는 검정 그대로다
    auto: {
      button: [
        "bg-social-apple text-social-apple-fg hover:bg-social-apple hover:text-social-apple-fg active:bg-social-apple",
        "supports-[color:light-dark(red,red)]:bg-social-apple-auto supports-[color:light-dark(red,red)]:text-social-apple-auto-fg",
        "supports-[color:light-dark(red,red)]:hover:bg-social-apple-auto supports-[color:light-dark(red,red)]:hover:text-social-apple-auto-fg",
        "supports-[color:light-dark(red,red)]:active:bg-social-apple-auto",
      ].join(" "),
      symbol: "text-social-apple-fg supports-[color:light-dark(red,red)]:text-social-apple-auto-fg",
    },
    black: {
      button: "bg-social-apple text-social-apple-fg hover:bg-social-apple hover:text-social-apple-fg active:bg-social-apple",
      symbol: "text-social-apple-fg",
    },
    white: {
      button: "bg-social-apple-white text-social-apple-white-fg hover:bg-social-apple-white hover:text-social-apple-white-fg active:bg-social-apple-white",
      symbol: "text-social-apple-white-fg",
    },
    outline: {
      button: "border border-social-apple bg-social-apple-white text-social-apple-white-fg hover:bg-social-apple-white hover:text-social-apple-white-fg active:bg-social-apple-white",
      symbol: "text-social-apple-white-fg",
    },
  },
  google: {
    light: {
      button: "border border-social-google-light-border bg-social-google-light text-social-google-light-fg hover:bg-social-google-light hover:text-social-google-light-fg active:bg-social-google-light",
      symbol: "",
    },
    neutral: {
      button: "bg-social-google-neutral text-social-google-neutral-fg hover:bg-social-google-neutral hover:text-social-google-neutral-fg active:bg-social-google-neutral",
      symbol: "",
    },
    dark: {
      button: "border border-social-google-dark-border bg-social-google-dark text-social-google-dark-fg hover:bg-social-google-dark hover:text-social-google-dark-fg active:bg-social-google-dark",
      symbol: "",
    },
  },
} as const

// 구글 규정: Roboto Medium. 글꼴이 없는 화면에서는 시스템 글꼴로 대신한다(--font-social-google)
// 굵기 500 은 규정 값이라 라벨 굵기(font-label)를 따르지 않는다. 애플은 버튼 폭이 140px 보다 좁으면 안 된다
const PROVIDER_RULE = { kakao: "", apple: "min-w-35", google: "font-social-google font-medium" } as const

type ProviderProps =
  | { provider: "kakao"; tone?: "default" }
  | { provider: "apple"; tone?: "auto" | "black" | "white" | "outline" }
  | { provider: "google"; tone?: "light" | "neutral" | "dark" }

const DEFAULT_TONE = { kakao: "default", apple: "auto", google: "light" } as const

type SocialButtonProps = Omit<React.ComponentProps<typeof Button>, "variant" | "size" | "loading"> &
  ProviderProps & {
    /** 회사가 주는 공식 심볼. 직접 그리지 않는다 */
    icon: React.ReactNode
    size?: SocialButtonSize
  }

function SocialButton({ provider, tone, icon, size, className, children, asChild, ...props }: SocialButtonProps) {
  const group = React.useContext(GroupContext)
  const height = group.size ?? size ?? "lg"
  const style = (STYLES[provider] as Record<string, { button: string; symbol: string }>)[tone ?? DEFAULT_TONE[provider]]
  const symbol = (
    <span aria-hidden="true" data-slot="social-button-symbol" className={cn("inline-flex shrink-0", style.symbol)}>
      {icon}
    </span>
  )
  // asChild(링크)일 때도 심볼은 링크 안에 들어간다
  const content =
    asChild && React.isValidElement<{ children?: React.ReactNode }>(children) ? (
      React.cloneElement(children, undefined, symbol, children.props.children)
    ) : (
      <>
        {symbol}
        {children}
      </>
    )

  return (
    <Button
      data-slot="social-button"
      data-provider={provider}
      variant="ghost"
      size={height}
      asChild={asChild}
      // 로그인 폼 안에 놓아도 폼을 제출하지 않는다
      type={asChild ? undefined : "button"}
      className={cn("w-full", height === "lg" && "text-body-sm leading-5", PROVIDER_RULE[provider], style.button, KEEP, className)}
      {...props}
    >
      {content}
    </Button>
  )
}

function SocialButtonGroup({ size = "lg", className, ...props }: React.ComponentProps<"div"> & { size?: SocialButtonSize }) {
  return (
    <GroupContext.Provider value={{ size }}>
      <div data-slot="social-button-group" className={cn("flex w-full flex-col gap-2", className)} {...props} />
    </GroupContext.Provider>
  )
}

export { SocialButton, SocialButtonGroup, type SocialButtonProps }
