import { Images, Search } from "lucide-react";
import { usePreferences } from "../i18n";
import { Button } from "./ui/button";

/** 历史图库工作区，后续接入本地历史列表。 */
export function HistoryWorkspace() {
  // 读取国际化文案，保持空状态与导航语言一致。
  const { t } = usePreferences();

  return (
    <div className="history-workspace">
      {/* 工具栏保留历史检索入口。 */}
      <section aria-label={t("history")} className="history-toolbar">
        <div>
          <p className="eyebrow">{t("localLibrary")}</p>
          <h2>{t("history")}</h2>
        </div>
        <Button aria-label={t("searchImageHistory")} title={t("searchImageHistory")} type="button" variant="icon">
          <Search aria-hidden="true" size={18} />
        </Button>
      </section>
      {/* 空图库使用单层状态面板，避免嵌套卡片。 */}
      <section aria-label={t("noSavedImages")} className="history-empty">
        <Images aria-hidden="true" size={36} strokeWidth={1.25} />
        <h2>{t("noSavedImages")}</h2>
        <p>{t("historyDescription")}</p>
      </section>
    </div>
  );
}
