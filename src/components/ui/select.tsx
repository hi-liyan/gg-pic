import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";

/** Shadcn 下拉框根容器，管理当前值和变更事件。 */
export const Select = SelectPrimitive.Root;

/** Shadcn 下拉框当前值占位符。 */
export const SelectValue = SelectPrimitive.Value;

/** 下拉触发器接收的 Radix 属性。 */
export type SelectTriggerProps = ComponentProps<typeof SelectPrimitive.Trigger>;

/** 下拉触发器，显示当前选择与展开图标。 */
export function SelectTrigger({ className, children, ...props }: SelectTriggerProps) {
  return (
    <SelectPrimitive.Trigger className={cn("ui-select", className)} {...props}>
      {/* 当前选项或占位文案由 Radix SelectValue 渲染。 */}
      {children}
      {/* 展开图标仅表达视觉状态，避免重复朗读。 */}
      <SelectPrimitive.Icon asChild>
        <ChevronDown aria-hidden="true" className="ui-select-chevron" size={16} />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

/** 下拉选项面板接收的 Radix 属性。 */
export type SelectContentProps = ComponentProps<typeof SelectPrimitive.Content>;

/** 下拉选项面板，在浮层中展示可访问选项列表。 */
export function SelectContent({ className, children, ...props }: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      {/* 浮层定位由 Radix 负责，样式保持既有玻璃主题。 */}
      <SelectPrimitive.Content className={cn("ui-select-content", className)} position="popper" {...props}>
        <SelectPrimitive.Viewport className="ui-select-viewport">
          {/* 页面传入的选择项保持其原始排列顺序。 */}
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

/** 下拉选择项接收的 Radix 属性。 */
export type SelectItemProps = ComponentProps<typeof SelectPrimitive.Item>;

/** 下拉选择项，支持鼠标、键盘和已选中标记。 */
export function SelectItem({ className, children, ...props }: SelectItemProps) {
  return (
    <SelectPrimitive.Item className={cn("ui-select-item", className)} {...props}>
      {/* 已选中标记不影响选项文本的可访问名称。 */}
      <span className="ui-select-item-indicator">
        <SelectPrimitive.ItemIndicator>
          <Check aria-hidden="true" size={15} />
        </SelectPrimitive.ItemIndicator>
      </span>
      {/* 选项文本由 Radix 处理并同步给触发器。 */}
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}
