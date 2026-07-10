//! Tauri command 边界，只暴露面向 WebView 的最小 API。

use crate::config::{
    AppConfigView, AppPreferences, ConfigRepository, ProviderConfigInput,
};
use crate::provider::fetch_models;
use tauri::State;

/// 获取包含偏好与脱敏供应商信息的应用配置。
#[tauri::command]
pub async fn get_app_config(
    repository: State<'_, ConfigRepository>,
) -> Result<AppConfigView, String> {
    // 配置只在原生层读取，并在返回前移除 API Key 明文。
    let config = repository.load().await.map_err(|error| error.to_string())?;
    Ok(config.masked_view())
}

/// 保存语言与主题偏好，并返回最新安全配置视图。
#[tauri::command]
pub async fn save_preferences(
    preferences: AppPreferences,
    repository: State<'_, ConfigRepository>,
) -> Result<AppConfigView, String> {
    // 先载入完整配置，确保保存偏好不会覆盖供应商信息。
    let mut config = repository.load().await.map_err(|error| error.to_string())?;
    config.preferences = preferences;
    repository.save(&config).await.map_err(|error| error.to_string())?;
    Ok(config.masked_view())
}

/// 保存供应商表单字段，并返回最新安全配置视图。
#[tauri::command]
pub async fn save_provider_config(
    provider: ProviderConfigInput,
    repository: State<'_, ConfigRepository>,
) -> Result<AppConfigView, String> {
    // API Key 的合并规则由配置模型统一处理，避免 WebView 读取旧密钥。
    let mut config = repository.load().await.map_err(|error| error.to_string())?;
    config.provider.apply_input(provider);
    repository.save(&config).await.map_err(|error| error.to_string())?;
    Ok(config.masked_view())
}

/// 使用当前供应商设置请求真实模型列表，并持久化刷新结果。
#[tauri::command]
pub async fn refresh_provider_models(
    provider: ProviderConfigInput,
    repository: State<'_, ConfigRepository>,
) -> Result<AppConfigView, String> {
    // 先合并表单输入，使未点击保存的新地址和密钥也能用于刷新。
    let mut config = repository.load().await.map_err(|error| error.to_string())?;
    config.provider.apply_input(provider);
    // 网络请求仅在原生层执行，避免将 API Key 暴露给 WebView 以外的环境。
    config.provider.available_models = fetch_models(&config.provider)
        .await
        .map_err(|error| error.to_string())?;
    repository.save(&config).await.map_err(|error| error.to_string())?;
    Ok(config.masked_view())
}
