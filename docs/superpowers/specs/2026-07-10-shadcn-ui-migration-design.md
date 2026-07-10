# Shadcn/ui 控件迁移设计

## 目标

将桌面端除侧边栏导航外的全部交互按钮与表单控件迁移为本地维护的 Shadcn/ui 组合式组件，同时保留现有毛玻璃视觉、主题切换、国际化和 Tauri 调用行为。

## 范围

### 迁移内容

- 创作页：`Textarea`、模型/尺寸/格式/数量选择器和生成按钮。
- 设置页：`Tabs`、语言/主题/协议选择器、供应商名称/基础 URL/API Key 输入框、显示密钥图标按钮、刷新模型与保存供应商按钮。
- 历史页：清空、下载和复用等操作按钮。

### 保留内容

- `src/App.tsx` 中的侧边栏导航按钮继续使用原生 `<button>`，以避免改变导航的现有布局和语义。
- 业务状态、Tauri API、翻译键、主题变量与生成流程不改变。

## 架构

新增 `src/components/ui/` 目录，按 Shadcn/ui 的组件粒度维护原语：

- `button.tsx`：基于 `class-variance-authority` 管理默认、次级、图标等变体。
- `input.tsx` 与 `textarea.tsx`：提供统一的可访问焦点、禁用态和玻璃表面样式。
- `select.tsx`：基于 Radix Select 提供键盘可访问的下拉选择和选项面板。
- `tabs.tsx`：基于 Radix Tabs 提供键盘可访问的标签页。
- `utils.ts`：通过 `clsx` 与 `tailwind-merge` 提供类名合并函数。

业务工作区直接导入上述原语，删除旧的 `src/components/ui.tsx` 适配层。样式在 `src/styles.css` 中通过 Shadcn 类名与现有语义变量衔接，确保浅色、深色和减少动态效果模式维持一致。

## 依赖

- `@radix-ui/react-select`
- `@radix-ui/react-tabs`
- `class-variance-authority`
- `clsx`
- `tailwind-merge`

## 验收标准

- 除侧边栏导航外，前端不再直接渲染原生 `<button>`、`<input>`、`<textarea>`、`<select>` 或 `<option>`。
- 创作、历史和设置页面的现有功能及国际化文本保持可用。
- 下拉选择与标签页支持键盘访问和可见焦点。
- `npm test` 和 `npm run build` 通过。
