/** 桌面工作台的顶层视图。 */
export type StudioView = "create" | "history" | "settings";

/** 供应商接口的优先调用顺序。 */
export type ProtocolPriority = "images-first" | "responses-first";

/** 应用界面支持的语言。 */
export type Locale = "zh-CN" | "en-US";

/** 应用显示主题偏好。 */
export type ThemePreference = "light" | "dark" | "system";

/** 持久化的界面偏好。 */
export interface AppPreferences {
  /** 当前界面语言。 */
  locale: Locale;
  /** 当前主题偏好。 */
  theme: ThemePreference;
}

/** 一次图片生成可复用的参数。 */
export interface GenerationOptions {
  /** 远程模型标识。 */
  model: string;
  /** 图片尺寸。 */
  size: string;
  /** 本地保存的输出格式。 */
  output_format: string;
  /** 请求的结果数量。 */
  count: number;
}

/** 仅包含安全字段的供应商配置视图。 */
export interface ProviderConfigView {
  /** 供应商显示名称。 */
  provider_name: string;
  /** OpenAI 兼容服务的基础地址。 */
  base_url: string;
  /** 供 UI 展示的脱敏密钥。 */
  masked_api_key: string;
  /** 图片协议优先级。 */
  protocol_priority: ProtocolPriority;
  /** 从供应商接口刷新并缓存的可用模型标识。 */
  available_models: string[];
  /** 最近一次使用的生成参数。 */
  last_options: GenerationOptions;
  /** 可选的参考图字段名称。 */
  reference_image_field: string | null;
}

/** 从设置表单提交到原生层的供应商字段。 */
export interface ProviderConfigInput {
  /** 供应商显示名称。 */
  provider_name: string;
  /** OpenAI 兼容服务的基础地址。 */
  base_url: string;
  /** 新 API Key；为空时保留本地已保存的密钥。 */
  api_key: string;
  /** 图片协议优先级。 */
  protocol_priority: ProtocolPriority;
}

/** WebView 可安全读取的完整应用配置。 */
export interface AppConfigView {
  /** 用户界面偏好。 */
  preferences: AppPreferences;
  /** 脱敏后的供应商配置。 */
  provider: ProviderConfigView;
}
