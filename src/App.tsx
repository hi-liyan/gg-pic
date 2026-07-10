import { GalleryVerticalEnd, ImagePlus, Settings } from "lucide-react";
import { useState } from "react";
import { CreateWorkspace } from "./components/CreateWorkspace";
import { HistoryWorkspace } from "./components/HistoryWorkspace";
import { SettingsWorkspace } from "./components/SettingsWorkspace";
import { usePreferences } from "./i18n";
import type { StudioView } from "./types";

/** 固定侧栏中的主工作区定义。 */
const primaryViews: Array<{ id: Exclude<StudioView, "settings">; icon: typeof ImagePlus }> = [
  { id: "create", icon: ImagePlus },
  { id: "history", icon: GalleryVerticalEnd },
];

/** 桌面应用外壳，负责固定导航和工作区切换。 */
export default function App() {
  // 保持当前工作区在顶层，避免跨页面共享局部表单状态。
  const [activeView, setActiveView] = useState<StudioView>("create");
  // 从偏好上下文读取已本地化的导航文字。
  const { t } = usePreferences();

  /** 返回指定视图对应的已翻译标题。 */
  const getViewLabel = (view: StudioView) => ({
    create: t("create"),
    history: t("history"),
    settings: t("settings"),
  })[view];

  return (
    <div className="app-ambient">
      {/* 背景光晕仅用于强化玻璃材质的通透层次。 */}
      <div aria-hidden="true" className="ambient-orb ambient-orb-one" />
      {/* 第二组光晕与第一组交错漂移，形成更自然的环境流光。 */}
      <div aria-hidden="true" className="ambient-orb ambient-orb-two" />
      {/* 第三组光晕为页面下半部分补充色彩深度。 */}
      <div aria-hidden="true" className="ambient-orb ambient-orb-three" />

      {/* 应用玻璃壳承载导航与主内容，隔离背景环境光。 */}
      <div className="app-shell">
        {/* 左侧主导航始终保持在应用边缘。 */}
        <aside aria-label={t("appName")} className="studio-nav">
          {/* 应用标识位于侧栏顶部。 */}
          <div aria-label={t("appName")} className="studio-mark">I2</div>

          {/* 创建和历史属于主工作区入口。 */}
          <nav className="nav-primary">
            {primaryViews.map(({ id, icon: Icon }) => (
              <button
                aria-current={activeView === id ? "page" : undefined}
                aria-label={getViewLabel(id)}
                className={activeView === id ? "nav-button is-active" : "nav-button"}
                key={id}
                onClick={() => setActiveView(id)}
                title={getViewLabel(id)}
                type="button"
              >
                <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
              </button>
            ))}
          </nav>

          {/* 设置入口利用自动外边距固定在侧栏底部。 */}
          <button
            aria-current={activeView === "settings" ? "page" : undefined}
            aria-label={t("settings")}
            className={activeView === "settings" ? "nav-button nav-settings is-active" : "nav-button nav-settings"}
            onClick={() => setActiveView("settings")}
            title={t("settings")}
            type="button"
          >
            <Settings aria-hidden="true" size={20} strokeWidth={1.8} />
          </button>
        </aside>

        {/* 主区域根据当前工作区渲染对应内容。 */}
        <main className="studio-main">
          <header className="studio-header">
            <p className="eyebrow">{t("localImageStudio")}</p>
            <h1>{getViewLabel(activeView)}</h1>
          </header>
          {activeView === "create" && <CreateWorkspace />}
          {activeView === "history" && <HistoryWorkspace />}
          {activeView === "settings" && <SettingsWorkspace />}
        </main>
      </div>
    </div>
  );
}
