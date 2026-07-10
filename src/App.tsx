import { GalleryVerticalEnd, ImagePlus, Settings2 } from "lucide-react";
import { useState } from "react";
import { CreateWorkspace } from "./components/CreateWorkspace";
import { HistoryWorkspace } from "./components/HistoryWorkspace";
import { SettingsWorkspace } from "./components/SettingsWorkspace";
import type { StudioView } from "./types";

/** 固定侧栏中的视图元数据。 */
const views: Array<{ id: StudioView; label: string; icon: typeof ImagePlus }> = [
  { id: "create", label: "Create", icon: ImagePlus },
  { id: "history", label: "History", icon: GalleryVerticalEnd },
  { id: "settings", label: "Provider settings", icon: Settings2 },
];

/** 桌面应用外壳，负责固定导航和工作区切换。 */
export default function App() {
  // 保持当前工作区在顶层，避免跨页面共享局部表单状态。
  const [activeView, setActiveView] = useState<StudioView>("create");

  return (
    <div className="studio-shell">
      <aside aria-label="Studio navigation" className="studio-nav">
        {/* 应用标识始终位于导航首位。 */}
        <div aria-label="Ima2 Image Studio" className="studio-mark">I2</div>
        <nav>
          {/* 图标按钮保留名称和提示文本，确保键盘与读屏可用。 */}
          {views.map(({ id, label, icon: Icon }) => (
            <button
              aria-current={activeView === id ? "page" : undefined}
              aria-label={label}
              className={activeView === id ? "nav-button is-active" : "nav-button"}
              key={id}
              onClick={() => setActiveView(id)}
              title={label}
              type="button"
            >
              <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
            </button>
          ))}
        </nav>
      </aside>
      <main className="studio-main">
        {/* 页面标题随当前工作区同步更新。 */}
        <header className="studio-header">
          <p className="eyebrow">LOCAL IMAGE STUDIO</p>
          <h1>{views.find((view) => view.id === activeView)?.label}</h1>
        </header>
        {/* 三个工作区独立渲染，避免在单一组件中混合业务状态。 */}
        {activeView === "create" && <CreateWorkspace />}
        {activeView === "history" && <HistoryWorkspace />}
        {activeView === "settings" && <SettingsWorkspace />}
      </main>
    </div>
  );
}
