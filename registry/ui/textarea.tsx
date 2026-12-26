// @iduk-ds textarea v0.1.2
import * as React from "react"

import { cn } from "@/lib/ds"
import { inputBase } from "@/components/ui/input"

/* 입력과 같은 글자 · 테두리 · 상태 규칙(input.tsx). 높이는 내용에 맞춰 늘어난다. 힌트(placeholder)에는 무엇을 적으면 되는지 쓴다 */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(inputBase, "flex field-sizing-content min-h-16 px-control-pad-md py-2", className)}
      {...props}
    />
  )
}

export { Textarea }
