import { invoke } from "@tauri-apps/api/core";
import type {
  AppConfigView,
  AppPreferences,
  ProviderConfigInput,
} from "./types";

/** 从原生层读取偏好与脱敏后的供应商配置。 */
export function getAppConfig(): Promise<AppConfigView> {
  return invoke<AppConfigView>("get_app_config");
}

/** 持久化当前语言与主题偏好。 */
export function savePreferences(preferences: AppPreferences): Promise<AppConfigView> {
  return invoke<AppConfigView>("save_preferences", { preferences });
}

/** 持久化供应商设置，原生层不会回传 API Key 明文。 */
export function saveProviderConfig(provider: ProviderConfigInput): Promise<AppConfigView> {
  return invoke<AppConfigView>("save_provider_config", { provider });
}
