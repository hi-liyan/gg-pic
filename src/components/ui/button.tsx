import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

/** Shadcn 按钮的视觉变体定义。 */
const buttonVariants = cva(
  "ui-button inline-flex items-center justify-center gap-2 whitespace-nowrap",
  {
    variants: {
      /** 按钮的语义化视觉类型。 */
      variant: {
        default: "ui-button-primary",
        secondary: "ui-button-secondary",
        icon: "ui-button-icon",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/** Shadcn 按钮接收的原生属性和视觉变体。 */
export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

/** 通用操作按钮，保留原生按钮语义和可访问属性。 */
export function Button({ className, variant, ...props }: ButtonProps) {
  // 组合默认样式、调用方样式与原生属性。
  return <button className={cn(buttonVariants({ variant }), className)} {...props} />;
}
