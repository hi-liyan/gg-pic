import { invoke } from "@tauri-apps/api/core";
import type { ProviderConfigView } from "./types";

/** 从原生层读取已脱敏的供应商配置。 */
export function getProviderConfig(): Promise<ProviderConfigView> {
  return invoke<ProviderConfigView>("get_provider_config");
}
