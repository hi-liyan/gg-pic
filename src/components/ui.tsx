import type { ButtonHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

/** Shadcn 风格按钮的可选视觉层级。 */
type ButtonVariant = "primary" | "secondary" | "icon";

/** 二次封装的 Shadcn 风格按钮属性。 */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 按钮视觉层级。 */
  variant?: ButtonVariant;
  /** 按钮内部内容。 */
  children: ReactNode;
}

/** 统一操作按钮，支持主按钮、次按钮与图标按钮。 */
export function Button({ children, className = "", variant = "primary", ...props }: ButtonProps) {
  // 根据视觉层级拼接稳定的组件类名。
  const variantClassName = {
    primary: "ui-button ui-button-primary",
    secondary: "ui-button ui-button-secondary",
    icon: "ui-button ui-button-icon",
  }[variant];

  return (
    <button className={`${variantClassName} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}

/** 二次封装的 Shadcn 风格选择器属性。 */
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** 选择器内容。 */
  children: ReactNode;
}

/** 统一选择器，保持原生可访问性和键盘行为。 */
export function Select({ children, className = "", ...props }: SelectProps) {
  return (
    <select className={`ui-select ${className}`.trim()} {...props}>
      {children}
    </select>
  );
}

/** 玻璃分段标签的单项定义。 */
export interface TabItem<T extends string> {
  /** 标签唯一值。 */
  value: T;
  /** 标签文字。 */
  label: string;
}

/** 二次封装的 Shadcn 风格玻璃标签属性。 */
interface TabsProps<T extends string> {
  /** 当前选中的标签值。 */
  value: T;
  /** 标签项列表。 */
  items: ReadonlyArray<TabItem<T>>;
  /** 切换标签时的回调。 */
  onValueChange: (value: T) => void;
  /** 标签组的无障碍名称。 */
  ariaLabel: string;
}

/** 使用原生按钮实现可访问的玻璃分段标签。 */
export function Tabs<T extends string>({
  ariaLabel,
  items,
  onValueChange,
  value,
}: TabsProps<T>) {
  return (
    <div aria-label={ariaLabel} className="ui-tabs" role="tablist">
      {items.map((item) => (
        <button
          aria-selected={item.value === value}
          className={item.value === value ? "ui-tab is-active" : "ui-tab"}
          key={item.value}
          onClick={() => onValueChange(item.value)}
          role="tab"
          type="button"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
