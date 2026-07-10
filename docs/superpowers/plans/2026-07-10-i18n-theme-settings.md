# 国际化、主题与设置页 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 增加双语界面、持久化主题偏好和玻璃风格设置页面。

**Architecture:** 原生层扩展现有配置仓库并暴露偏好读写命令；前端使用偏好上下文管理语言和有效主题。设置页由本地 Shadcn 风格组件组合，保留供应商设置能力。

**Tech Stack:** Tauri 2、Rust、React 19、TypeScript、Tailwind CSS 4、Lucide。

---

### Task 1: 配置与命令

**Files:**
- Modify: `src-tauri/src/config.rs`
- Modify: `src-tauri/src/commands.rs`
- Modify: `src-tauri/src/main.rs`

- [ ] 扩展配置模型，兼容旧版供应商根级配置。
- [ ] 暴露读取与保存偏好命令。
- [ ] 注册 Tauri 命令并保持 API Key 脱敏边界。

### Task 2: 前端偏好系统

**Files:**
- Create: `src/i18n.ts`
- Create: `src/components/ui.tsx`
- Modify: `src/types.ts`
- Modify: `src/api.ts`
- Modify: `src/main.tsx`

- [ ] 定义偏好与应用配置视图类型。
- [ ] 创建中英文翻译词典与偏好上下文。
- [ ] 读取、应用并保存语言和主题。

### Task 3: 界面重构

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/CreateWorkspace.tsx`
- Modify: `src/components/HistoryWorkspace.tsx`
- Modify: `src/components/SettingsWorkspace.tsx`
- Modify: `src/styles.css`

- [ ] 翻译导航和工作区文案。
- [ ] 将设置入口固定到侧栏底部。
- [ ] 构建基础设置与供应商设置玻璃标签。
- [ ] 应用中性 iOS 玻璃主题。

### Task 4: 验证

**Files:**
- Modify: `tests/desktop-scaffold.test.mjs`

- [ ] 增加配置和界面结构静态断言。
- [ ] 运行前端测试、构建和 Rust 检查。
