//! OpenAI 兼容供应商方言与协议回退判定在此实现。

use crate::config::ProviderConfig;
use serde::Deserialize;
use thiserror::Error;

/// OpenAI 兼容模型列表接口的 JSON 响应。
#[derive(Debug, Deserialize)]
struct ModelsResponse {
    /// 模型记录数组。
    data: Vec<ModelRecord>,
}

/// OpenAI 兼容模型列表中的单个模型记录。
#[derive(Debug, Deserialize)]
struct ModelRecord {
    /// 供应商返回的稳定模型标识。
    id: String,
}

/// 拉取供应商模型时可能出现的可读错误。
#[derive(Debug, Error)]
pub enum ProviderError {
    /// 供应商基础地址尚未填写。
    #[error("请先填写供应商基础 URL")]
    MissingBaseUrl,
    /// 供应商 API Key 尚未填写。
    #[error("请先填写供应商 API Key")]
    MissingApiKey,
    /// 网络请求未成功完成。
    #[error("请求供应商模型列表失败: {0}")]
    Request(#[from] reqwest::Error),
    /// 供应商返回了不符合模型列表规范的数据。
    #[error("供应商返回的模型列表无效")]
    InvalidResponse,
}

/// 从 OpenAI 兼容服务的 `/models` 接口拉取并整理可用模型。
pub async fn fetch_models(provider: &ProviderConfig) -> Result<Vec<String>, ProviderError> {
    // 空地址不能构造有效请求。
    let base_url = provider.base_url.trim().trim_end_matches('/');
    if base_url.is_empty() {
        return Err(ProviderError::MissingBaseUrl);
    }

    // 未配置密钥时不发起无意义的匿名请求。
    let api_key = provider.api_key.trim();
    if api_key.is_empty() {
        return Err(ProviderError::MissingApiKey);
    }

    // 基础地址按 OpenAI 兼容约定包含版本路径，例如 https://example.com/v1。
    let endpoint = format!("{base_url}/models");
    let response = reqwest::Client::new()
        .get(endpoint)
        .bearer_auth(api_key)
        .send()
        .await?
        .error_for_status()?;
    // 先解析完整响应，以便忽略不含有效标识的异常记录。
    let payload = response.json::<ModelsResponse>().await?;
    let mut models = payload
        .data
        .into_iter()
        .map(|model| model.id.trim().to_owned())
        .filter(|model| !model.is_empty())
        .collect::<Vec<_>>();

    // 排序并去重，使模型下拉框的显示顺序稳定。
    models.sort_unstable();
    models.dedup();
    if models.is_empty() {
        return Err(ProviderError::InvalidResponse);
    }

    Ok(models)
}
