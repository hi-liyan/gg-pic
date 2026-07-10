# Shadcn/ui 控件迁移 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 使用本地 Shadcn/ui 原语替换桌面端工作区中的按钮和表单控件，保留侧边栏导航按钮与既有业务行为。

**Architecture:** 在 `src/components/ui/` 中维护 Button、Input、Textarea、Select 与 Tabs 原语，页面组件直接组合这些原语。`src/styles.css` 将既有玻璃主题变量应用于 Shadcn 类名，测试使用静态断言防止业务页重新引入原生控件。

**Tech Stack:** React 19、TypeScript、Tailwind CSS 4、Radix UI、class-variance-authority、Lucide。

---

### Task 1: 添加依赖与组件原语

**Files:**
- Modify: `package.json`
- Create: `src/lib/utils.ts`
- Create: `src/components/ui/button.tsx`
- Create: `src/components/ui/input.tsx`
- Create: `src/components/ui/textarea.tsx`
- Create: `src/components/ui/select.tsx`
- Create: `src/components/ui/tabs.tsx`
- Delete: `src/components/ui.tsx`

- [ ] **Step 1: 写入失败的原语结构测试**

在 `tests/desktop-scaffold.test.mjs` 添加以下断言：

```js
for (const component of ["button.tsx", "input.tsx", "textarea.tsx", "select.tsx", "tabs.tsx"]) {
  assert.ok(existsSync(resolve(root, "src/components/ui", component)));
}
```

- [ ] **Step 2: 运行测试确认失败**

运行：`npm test`

预期：新增原语文件不存在导致失败。

- [ ] **Step 3: 安装并实现原语**

安装 Radix、类名合并与变体依赖，并建立本地 Shadcn 风格原语。`select.tsx` 导出 `Select`、`SelectTrigger`、`SelectValue`、`SelectContent` 与 `SelectItem`；`tabs.tsx` 导出 `Tabs`、`TabsList`、`TabsTrigger` 与 `TabsContent`。

- [ ] **Step 4: 运行测试确认通过**

运行：`npm test`

预期：原语结构断言通过。

### Task 2: 迁移创作和历史工作区

**Files:**
- Modify: `src/components/CreateWorkspace.tsx`
- Modify: `src/components/HistoryWorkspace.tsx`

- [ ] **Step 1: 写入业务页控件迁移断言**

在 `tests/desktop-scaffold.test.mjs` 添加断言，确保创作页和历史页不含 `<button`、`<textarea`、`<select` 或 `<option`，并包含从 `./ui/` 导入的 Shadcn 原语。

- [ ] **Step 2: 运行测试确认失败**

运行：`npm test`

预期：两个工作区仍使用旧控件，断言失败。

- [ ] **Step 3: 迁移页面组件**

将创作页文本域替换为 `Textarea`，所有选择框替换为 `Select` 组合，生成操作替换为 `Button`。将历史页操作替换为 `Button`，并保留禁用、点击处理和图标的现有行为。

- [ ] **Step 4: 运行测试确认通过**

运行：`npm test`

预期：静态迁移断言通过。

### Task 3: 迁移设置工作区与玻璃主题

**Files:**
- Modify: `src/components/SettingsWorkspace.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: 写入设置页控件迁移断言**

在 `tests/desktop-scaffold.test.mjs` 断言设置页导入 `./ui/input`、`./ui/select`、`./ui/tabs`，且不含原生 `<input`、`<select` 或 `<option`。

- [ ] **Step 2: 运行测试确认失败**

运行：`npm test`

预期：设置页仍使用旧适配层和原生选项，断言失败。

- [ ] **Step 3: 迁移设置页并更新样式**

使用 `Input`、`Select` 和 `Tabs` 组合替换设置页控件；为新的 Shadcn 类名添加玻璃表面、聚焦、下拉浮层和标签页样式。侧边栏导航的 `.nav-button` 规则不变。

- [ ] **Step 4: 运行测试确认通过**

运行：`npm test`

预期：设置页迁移和已有桌面结构断言全部通过。

### Task 4: 类型检查与构建验证

**Files:**
- Modify: `tests/desktop-scaffold.test.mjs`

- [ ] **Step 1: 运行前端测试**

运行：`npm test`

预期：所有 Node 测试通过。

- [ ] **Step 2: 运行生产构建**

运行：`npm run build`

预期：TypeScript 项目构建及 Vite 打包成功。
