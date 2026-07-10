import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getAppConfig, savePreferences } from "./api";
import type { AppPreferences, ThemePreference } from "./types";

/** 应用内所有静态文本的翻译键。 */
export type TranslationKey = keyof typeof messages["zh-CN"];

/** 简体中文与英语的界面翻译词典。 */
const messages = {
  "zh-CN": {
    appName: "Ima2 图像工作室",
    create: "创作",
    history: "历史记录",
    settings: "设置",
    localImageStudio: "本地图像工作室",
    composition: "构图",
    prompt: "提示词",
    describeImage: "描述图像",
    promptPlaceholder: "冰封海面上一座安静的天文台……",
    referenceImages: "参考图像",
    addReferenceImages: "添加参考图像",
    generationCanvas: "生成画布",
    readyForPrompt: "准备好输入提示词",
    generatedImagesAppear: "生成的图像将显示在这里。",
    parameters: "参数",
    generate: "生成",
    model: "模型",
    refreshModelsInSettings: "请在设置中刷新模型",
    size: "尺寸",
    format: "格式",
    images: "图像数量",
    oneImage: "1 张图像",
    twoImages: "2 张图像",
    fourImages: "4 张图像",
    localLibrary: "本地图库",
    searchImageHistory: "搜索图像历史",
    noSavedImages: "暂无已保存图像",
    historyDescription: "生成的图像和可复用的元数据将保存在本地。",
    basicSettings: "基础设置",
    providerSettings: "供应商设置",
    appearance: "显示设置",
    language: "语言",
    languageDescription: "选择应用界面的显示语言。",
    displayTheme: "主题",
    themeDescription: "选择应用的外观，或让它跟随系统。",
    simplifiedChinese: "简体中文",
    english: "English",
    light: "浅色",
    dark: "深色",
    system: "跟随系统",
    saveChanges: "保存更改",
    settingsSaved: "设置已保存",
    unableToSave: "无法保存设置，请稍后重试。",
    openAiCompatibleProvider: "OPENAI 兼容供应商",
    credentialsDescription: "凭据仅存储在原生应用层，保存后不会再次显示。",
    providerName: "供应商名称",
    baseUrl: "基础 URL",
    apiKey: "API Key",
    apiKeyPlaceholder: "仅由桌面应用保存",
    revealApiKey: "显示 API Key",
    hideApiKey: "隐藏 API Key",
    protocolPriority: "协议优先级",
    imagesFirst: "优先 Images API",
    responsesFirst: "优先 Responses API",
    refreshModels: "刷新模型",
    refreshingModels: "正在刷新模型",
    modelsRefreshed: "模型已刷新",
    unableToRefreshModels: "无法刷新模型，请检查供应商地址和 API Key。",
    saveProvider: "保存供应商",
  },
  "en-US": {
    appName: "Ima2 Image Studio",
    create: "Create",
    history: "History",
    settings: "Settings",
    localImageStudio: "LOCAL IMAGE STUDIO",
    composition: "COMPOSITION",
    prompt: "Prompt",
    describeImage: "Describe the image",
    promptPlaceholder: "A quiet observatory above a frozen sea...",
    referenceImages: "Reference images",
    addReferenceImages: "Add reference images",
    generationCanvas: "GENERATION CANVAS",
    readyForPrompt: "Ready for a prompt",
    generatedImagesAppear: "Generated images will appear here.",
    parameters: "PARAMETERS",
    generate: "Generate",
    model: "Model",
    refreshModelsInSettings: "Refresh models in settings",
    size: "Size",
    format: "Format",
    images: "Images",
    oneImage: "1 image",
    twoImages: "2 images",
    fourImages: "4 images",
    localLibrary: "LOCAL LIBRARY",
    searchImageHistory: "Search image history",
    noSavedImages: "No saved images",
    historyDescription: "Your generated images and reusable metadata will be stored locally.",
    basicSettings: "Basic settings",
    providerSettings: "Provider settings",
    appearance: "Appearance",
    language: "Language",
    languageDescription: "Choose the language used across the application.",
    displayTheme: "Theme",
    themeDescription: "Choose an appearance or follow your system setting.",
    simplifiedChinese: "简体中文",
    english: "English",
    light: "Light",
    dark: "Dark",
    system: "System",
    saveChanges: "Save changes",
    settingsSaved: "Settings saved",
    unableToSave: "Unable to save settings. Please try again.",
    openAiCompatibleProvider: "OPENAI-COMPATIBLE PROVIDER",
    credentialsDescription: "Credentials remain in the native application layer and are never shown after saving.",
    providerName: "Provider name",
    baseUrl: "Base URL",
    apiKey: "API key",
    apiKeyPlaceholder: "Stored only by the desktop app",
    revealApiKey: "Reveal API key",
    hideApiKey: "Hide API key",
    protocolPriority: "Protocol priority",
    imagesFirst: "Images first",
    responsesFirst: "Responses first",
    refreshModels: "Refresh models",
    refreshingModels: "Refreshing models",
    modelsRefreshed: "Models refreshed",
    unableToRefreshModels: "Unable to refresh models. Check the provider URL and API key.",
    saveProvider: "Save provider",
  },
} as const;

/** 偏好上下文公开的状态与操作。 */
interface PreferencesContextValue {
  /** 当前持久化偏好。 */
  preferences: AppPreferences;
  /** 当前实际应用到页面的主题。 */
  resolvedTheme: Exclude<ThemePreference, "system">;
  /** 初始配置是否已读取。 */
  isReady: boolean;
  /** 翻译函数。 */
  t: (key: TranslationKey) => string;
  /** 更新并持久化偏好。 */
  updatePreferences: (preferences: AppPreferences) => Promise<void>;
}

/** 默认偏好，供配置尚未读取时安全渲染。 */
const defaultPreferences: AppPreferences = {
  locale: "zh-CN",
  theme: "system",
};

/** 偏好上下文实例。 */
const PreferencesContext = createContext<PreferencesContextValue | null>(null);

/** 根据系统媒体查询计算有效主题。 */
function getSystemTheme(): Exclude<ThemePreference, "system"> {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** 为子组件提供国际化、主题和持久化偏好。 */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  // 初始状态使用默认值，读取完成后再同步本地配置。
  const [preferences, setPreferences] = useState<AppPreferences>(defaultPreferences);
  // 有效主题独立保存，用于响应系统主题变化。
  const [resolvedTheme, setResolvedTheme] = useState<Exclude<ThemePreference, "system">>(getSystemTheme);
  // 控制首次配置读取状态。
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // 原生配置读取失败时继续使用默认偏好，避免阻塞主界面。
    void getAppConfig()
      .then((config) => setPreferences(config.preferences))
      .finally(() => setIsReady(true));
  }, []);

  useEffect(() => {
    // 跟随系统模式需要订阅系统主题变化。
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const syncTheme = () => {
      // 非跟随系统模式时，主题只由用户选择决定。
      const nextTheme = preferences.theme === "system"
        ? getSystemTheme()
        : preferences.theme;
      setResolvedTheme(nextTheme);
      document.documentElement.dataset.theme = nextTheme;
      document.documentElement.lang = preferences.locale;
    };

    syncTheme();
    mediaQuery.addEventListener("change", syncTheme);
    return () => mediaQuery.removeEventListener("change", syncTheme);
  }, [preferences]);

  const value = useMemo<PreferencesContextValue>(() => ({
    preferences,
    resolvedTheme,
    isReady,
    t: (key) => messages[preferences.locale][key],
    updatePreferences: async (nextPreferences) => {
      // 乐观更新保证语言与主题切换即时反馈。
      const previousPreferences = preferences;
      setPreferences(nextPreferences);

      try {
        await savePreferences(nextPreferences);
      } catch (error) {
        // 保存失败时回滚，保证界面与磁盘状态一致。
        setPreferences(previousPreferences);
        throw error;
      }
    },
  }), [isReady, preferences, resolvedTheme]);

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

/** 读取当前国际化与主题偏好上下文。 */
export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }

  return context;
}
