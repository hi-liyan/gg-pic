use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use thiserror::Error;

/// 供应商图片接口的调用优先级。
#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "kebab-case")]
pub enum ProtocolPriority {
    /// 优先使用 Images API。
    ImagesFirst,
    /// 优先使用 Responses API。
    ResponsesFirst,
}

/// 应用界面支持的语言。
#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
pub enum Locale {
    /// 简体中文界面。
    #[serde(rename = "zh-CN")]
    ZhCn,
    /// 英文界面。
    #[serde(rename = "en-US")]
    EnUs,
}

/// 应用显示主题偏好。
#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "kebab-case")]
pub enum ThemePreference {
    /// 强制使用浅色主题。
    Light,
    /// 强制使用深色主题。
    Dark,
    /// 跟随操作系统主题。
    System,
}

/// 用户界面偏好设置。
#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
pub struct AppPreferences {
    /// 当前界面语言。
    pub locale: Locale,
    /// 当前主题偏好。
    pub theme: ThemePreference,
}

/// 需要随历史保存的图片生成参数。
#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
pub struct GenerationOptions {
    /// 已选择的远程模型。
    pub model: String,
    /// 图片输出尺寸。
    pub size: String,
    /// 图片输出格式。
    pub output_format: String,
    /// 单次请求的图片数量。
    pub count: u8,
}

/// 仅存于原生层的完整供应商配置。
#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
pub struct ProviderConfig {
    /// 供应商显示名称。
    pub provider_name: String,
    /// OpenAI 兼容 API 的基础地址。
    pub base_url: String,
    /// 仅落盘于配置文件的 API Key。
    pub api_key: String,
    /// 接口协议调用优先级。
    pub protocol_priority: ProtocolPriority,
    /// 最近一次从供应商接口成功刷新到的模型标识。
    #[serde(default)]
    pub available_models: Vec<String>,
    /// 最近使用的生成参数。
    pub last_options: GenerationOptions,
    /// 可选的参考图字段名称覆盖。
    pub reference_image_field: Option<String>,
}

/// 写入应用数据目录的完整配置。
#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
pub struct AppConfig {
    /// 用户界面偏好。
    pub preferences: AppPreferences,
    /// 原生层管理的供应商配置。
    pub provider: ProviderConfig,
}

/// 发送给 WebView 的安全供应商配置副本。
#[derive(Clone, Debug, Serialize, PartialEq, Eq)]
pub struct ProviderConfigView {
    /// 供应商显示名称。
    pub provider_name: String,
    /// OpenAI 兼容 API 的基础地址。
    pub base_url: String,
    /// 仅显示尾部字符的脱敏 API Key。
    pub masked_api_key: String,
    /// 接口协议调用优先级。
    pub protocol_priority: ProtocolPriority,
    /// 最近一次从供应商接口成功刷新到的模型标识。
    pub available_models: Vec<String>,
    /// 最近使用的生成参数。
    pub last_options: GenerationOptions,
    /// 可选的参考图字段名称覆盖。
    pub reference_image_field: Option<String>,
}

/// 发送给 WebView 的完整应用安全视图。
#[derive(Clone, Debug, Serialize, PartialEq, Eq)]
pub struct AppConfigView {
    /// 用户界面偏好。
    pub preferences: AppPreferences,
    /// 脱敏后的供应商配置。
    pub provider: ProviderConfigView,
}

/// 从 WebView 接收的供应商可编辑字段。
#[derive(Clone, Debug, Deserialize)]
pub struct ProviderConfigInput {
    /// 供应商显示名称。
    pub provider_name: String,
    /// OpenAI 兼容 API 的基础地址。
    pub base_url: String,
    /// 新 API Key；为空时保留当前已保存的密钥。
    pub api_key: String,
    /// 接口协议调用优先级。
    pub protocol_priority: ProtocolPriority,
}

/// 配置持久化的可读错误类型。
#[derive(Debug, Error)]
pub enum ConfigError {
    /// 配置 JSON 结构不合法。
    #[error("configuration file is invalid: {0}")]
    Invalid(#[from] serde_json::Error),
    /// 本地文件系统操作失败。
    #[error("unable to access configuration: {0}")]
    Io(#[from] std::io::Error),
}

impl Default for Locale {
    /// 返回简体中文作为默认语言。
    fn default() -> Self {
        Self::ZhCn
    }
}

impl Default for ThemePreference {
    /// 返回跟随系统作为默认主题偏好。
    fn default() -> Self {
        Self::System
    }
}

impl Default for AppPreferences {
    /// 返回首次启动使用的界面偏好。
    fn default() -> Self {
        Self {
            locale: Locale::default(),
            theme: ThemePreference::default(),
        }
    }
}

impl Default for GenerationOptions {
    /// 返回首选的图片生成参数。
    fn default() -> Self {
        Self {
            model: String::new(),
            size: "1024x1024".into(),
            output_format: "png".into(),
            count: 1,
        }
    }
}

impl Default for ProviderConfig {
    /// 返回未配置供应商时的安全初始值。
    fn default() -> Self {
        Self {
            provider_name: "OpenAI-compatible provider".into(),
            base_url: String::new(),
            api_key: String::new(),
            protocol_priority: ProtocolPriority::ImagesFirst,
            available_models: Vec::new(),
            last_options: GenerationOptions::default(),
            reference_image_field: None,
        }
    }
}

impl Default for AppConfig {
    /// 返回首次启动时的完整应用配置。
    fn default() -> Self {
        Self {
            preferences: AppPreferences::default(),
            provider: ProviderConfig::default(),
        }
    }
}

impl ProviderConfig {
    /// 返回绝不包含原始 API Key 的 UI 视图。
    pub fn masked_view(&self) -> ProviderConfigView {
        ProviderConfigView {
            provider_name: self.provider_name.clone(),
            base_url: self.base_url.clone(),
            masked_api_key: mask_secret(&self.api_key),
            protocol_priority: self.protocol_priority.clone(),
            available_models: self.available_models.clone(),
            last_options: self.last_options.clone(),
            reference_image_field: self.reference_image_field.clone(),
        }
    }

    /// 将 WebView 的可编辑字段写入原生供应商配置。
    pub fn apply_input(&mut self, input: ProviderConfigInput) {
        // API Key 输入为空时保留旧值，避免脱敏占位符覆盖真实密钥。
        if !input.api_key.trim().is_empty() {
            self.api_key = input.api_key;
        }

        // 其余字段可直接由设置表单覆盖。
        self.provider_name = input.provider_name;
        self.base_url = input.base_url;
        self.protocol_priority = input.protocol_priority;
    }
}

impl AppConfig {
    /// 返回供 WebView 使用且不含密钥明文的应用配置。
    pub fn masked_view(&self) -> AppConfigView {
        AppConfigView {
            preferences: self.preferences.clone(),
            provider: self.provider.masked_view(),
        }
    }
}

/// 返回用于 UI 展示的 API Key 脱敏文本。
pub fn mask_secret(value: &str) -> String {
    // 空值不添加掩码，便于 UI 区分未配置状态。
    if value.is_empty() {
        return String::new();
    }

    // 短密钥不能安全展示任何有效前缀或后缀。
    if value.len() <= 4 {
        return "****".into();
    }

    // 仅保留末尾四个字符用于用户识别当前密钥。
    let suffix = &value[value.len() - 4..];
    format!("****{suffix}")
}

/// 负责应用数据目录中 config.json 的读写。
#[derive(Clone, Debug)]
pub struct ConfigRepository {
    /// 配置文件的完整路径。
    path: PathBuf,
}

impl ConfigRepository {
    /// 将应用数据目录转换为固定配置文件路径。
    pub fn new(app_data_dir: impl AsRef<Path>) -> Self {
        Self {
            path: app_data_dir.as_ref().join("config.json"),
        }
    }

    /// 读取完整应用配置，并兼容旧版根级供应商配置。
    pub async fn load(&self) -> Result<AppConfig, ConfigError> {
        match tokio::fs::read_to_string(&self.path).await {
            Ok(raw) => {
                // 先检查新版 provider 容器，避免 serde 默认字段掩盖旧版配置。
                let value: serde_json::Value = serde_json::from_str(&raw)?;
                if value.get("provider").is_some() {
                    Ok(serde_json::from_value(value)?)
                } else {
                    Ok(AppConfig {
                        preferences: AppPreferences::default(),
                        provider: serde_json::from_value(value)?,
                    })
                }
            }
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(AppConfig::default()),
            Err(error) => Err(error.into()),
        }
    }

    /// 原子写入完整应用配置。
    pub async fn save(&self, config: &AppConfig) -> Result<(), ConfigError> {
        // 先创建应用数据目录，确保首次保存可以完成。
        if let Some(parent) = self.path.parent() {
            tokio::fs::create_dir_all(parent).await?;
        }

        // 临时文件写入完成后再替换，避免中断时留下半份 JSON。
        let temporary_path = self.path.with_extension("json.tmp");
        let content = serde_json::to_vec_pretty(config)?;
        tokio::fs::write(&temporary_path, content).await?;
        tokio::fs::rename(temporary_path, &self.path).await?;
        Ok(())
    }
}
