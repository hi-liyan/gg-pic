import type { InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

/** Shadcn 单行输入框接收的原生输入属性。 */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

/** 通用单行输入框，统一字段焦点、占位符和禁用状态。 */
export function Input({ className, ...props }: InputProps) {
  // 将调用方样式和统一的玻璃字段样式合并。
  return <input className={cn("ui-input", className)} {...props} />;
}
