import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** 合并条件类名并消除冲突的 Tailwind 工具类。 */
export function cn(...inputs: ClassValue[]) {
  // 先处理条件类名，再合并互斥的 Tailwind 类名。
  return twMerge(clsx(inputs));
}
