import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { PreferencesProvider } from "./i18n";
import "./styles.css";

/** 挂载 React 根节点，并启用开发期严格检查。 */
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* 偏好上下文统一管理语言、主题和本地持久化。 */}
    <PreferencesProvider>
      <App />
    </PreferencesProvider>
  </StrictMode>,
);
