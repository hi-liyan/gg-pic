use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use thiserror::Error;

/// 供应商图片接口的尝试顺序。
#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "kebab-case")]
pub enum ProtocolPriority {
    /// 优先使用 Images API。
    ImagesFirst,
    /// 优先使用 Responses API。
    ResponsesFirst,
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
    /// 最近使用的生成参数。
    pub last_options: GenerationOptions,
    /// 可选的参考图字段名称覆盖。
    pub reference_image_field: Option<String>,
}

/// 发送给 WebView 的安全配置副本。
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
    /// 最近使用的生成参数。
    pub last_options: GenerationOptions,
    /// 可选的参考图字段名称覆盖。
    pub reference_image_field: Option<String>,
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
            last_options: GenerationOptions::default(),
            reference_image_field: None,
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
            last_options: self.last_options.clone(),
            reference_image_field: self.reference_image_field.clone(),
        }
    }
}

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

/// 负责应用数据目录下 config.json 的读写。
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

    pub async fn load(&self) -> Result<ProviderConfig, ConfigError> {
        // 首次运行没有配置文件时返回默认值。
        match tokio::fs::read_to_string(&self.path).await {
            Ok(raw) => Ok(serde_json::from_str(&raw)?),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(ProviderConfig::default()),
            Err(error) => Err(error.into()),
        }
    }

    pub async fn save(&self, config: &ProviderConfig) -> Result<(), ConfigError> {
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
