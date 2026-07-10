import { Images, Search } from "lucide-react";

/** 历史图库工作区，后续接入本地历史列表。 */
export function HistoryWorkspace() {
  return (
    <div className="history-workspace">
      <section className="history-toolbar" aria-label="History controls">
        <div>
          <p className="eyebrow">LOCAL LIBRARY</p>
          <h2>History</h2>
        </div>
        <button aria-label="Search image history" className="icon-button" title="Search image history" type="button">
          <Search aria-hidden="true" size={18} />
        </button>
      </section>
      {/* 空图库使用单层状态面板，避免嵌套卡片。 */}
      <section className="history-empty" aria-label="Empty image history">
        <Images aria-hidden="true" size={36} strokeWidth={1.25} />
        <h2>No saved images</h2>
        <p>Your generated images and reusable metadata will be stored locally.</p>
      </section>
    </div>
  );
}
