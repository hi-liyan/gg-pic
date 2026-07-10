import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";

/** Shadcn 标签根容器，管理激活标签状态。 */
export const Tabs = TabsPrimitive.Root;

/** 标签列表接收的 Radix 属性。 */
export type TabsListProps = ComponentProps<typeof TabsPrimitive.List>;

/** 标签列表，承载同一工作区的切换按钮。 */
export function TabsList({ className, ...props }: TabsListProps) {
  return <TabsPrimitive.List className={cn("ui-tabs", className)} {...props} />;
}

/** 单个标签触发器接收的 Radix 属性。 */
export type TabsTriggerProps = ComponentProps<typeof TabsPrimitive.Trigger>;

/** 单个标签触发器，支持键盘切换和激活状态样式。 */
export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return <TabsPrimitive.Trigger className={cn("ui-tab", className)} {...props} />;
}

/** 标签内容面板接收的 Radix 属性。 */
export type TabsContentProps = ComponentProps<typeof TabsPrimitive.Content>;

/** 标签内容面板，仅在匹配激活值时展示。 */
export function TabsContent({ className, ...props }: TabsContentProps) {
  return <TabsPrimitive.Content className={cn("ui-tab-content", className)} {...props} />;
}
