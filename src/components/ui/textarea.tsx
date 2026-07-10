import type { TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

/** Shadcn 多行输入框接收的原生文本域属性。 */
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {}

/** 通用多行输入框，统一字段焦点、占位符和禁用状态。 */
export function Textarea({ className, ...props }: TextareaProps) {
  // 将调用方样式和统一的玻璃字段样式合并。
  return <textarea className={cn("ui-textarea", className)} {...props} />;
}
