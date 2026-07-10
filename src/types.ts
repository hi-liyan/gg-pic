/** 桌面工作台的顶层视图。 */
export type StudioView = "create" | "history" | "settings";

/** 供应商接口的优先调用顺序。 */
export type ProtocolPriority = "images-first" | "responses-first";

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
  /** 最近一次使用的生成参数。 */
  last_options: GenerationOptions;
  /** 可选的参考图字段名称。 */
  reference_image_field: string | null;
}
