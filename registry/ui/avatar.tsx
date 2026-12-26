// @iduk-ds avatar v0.1.0
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Avatar as AvatarPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 아바타(shadcn avatar). 사람은 원, 회사 · 서비스는 둥근 사각형(shape="square")으로 나눈다.
 * - 크기 5단계: xs 24 · sm 32 · md 40(기본) · lg 56 · xl 80. 둥근 사각형의 반경은 크기의 약 1/4 이다.
 * - 이미지가 없으면 글자(이니셜)를 옅은 회색 면(surface-muted) 위에 보여 준다. 브랜드 색을 칠하지 않는다(브랜드는 주요 버튼 하나).
 * - AvatarGroup 은 겹쳐 놓고 바깥 면색 테두리(ring)로 떼어 낸다. 넘치는 수는 AvatarGroupCount.
 * - 문구를 갖지 않는다. 이미지는 alt 를 준다.
 */
const avatarVariants = cva("relative flex shrink-0 overflow-hidden select-none", {
  variants: {
    size: {
      xs: "size-6 text-[0.625rem]",
      sm: "size-8 text-caption",
      md: "size-10 text-body-sm",
      lg: "size-14 text-body-lg",
      xl: "size-20 text-title-3",
    },
    shape: { circle: "rounded-full", square: "" },
  },
  compoundVariants: [
    { shape: "square", size: "xs", class: "rounded-md" },
    { shape: "square", size: "sm", class: "rounded-lg" },
    { shape: "square", size: "md", class: "rounded-xl" },
    { shape: "square", size: "lg", class: "rounded-2xl" },
    { shape: "square", size: "xl", class: "rounded-3xl" },
  ],
  defaultVariants: { size: "md", shape: "circle" },
})

function Avatar({ className, size = "md", shape = "circle", ...props }: React.ComponentProps<typeof AvatarPrimitive.Root> & VariantProps<typeof avatarVariants>) {
  return <AvatarPrimitive.Root data-slot="avatar" data-size={size} data-shape={shape} className={cn(avatarVariants({ size, shape }), className)} {...props} />
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={cn("aspect-square size-full object-cover", className)} {...props} />
}

function AvatarFallback({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn("flex size-full items-center justify-center bg-surface-muted font-label text-fg-secondary", className)}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn("flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-surface", className)}
      {...props}
    />
  )
}

function AvatarGroupCount({ className, size = "md", ...props }: React.ComponentProps<"div"> & Pick<VariantProps<typeof avatarVariants>, "size">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(avatarVariants({ size, shape: "circle" }), "items-center justify-center bg-surface-pressed font-label text-fg-secondary tabular-nums ring-2 ring-surface", className)}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount, avatarVariants }
