import { Check, Eye, EyeOff, RefreshCw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { getAppConfig, refreshProviderModels, saveProviderConfig } from "../api";
import { usePreferences } from "../i18n";
import type { AppPreferences, ProviderConfigInput } from "../types";
import { Button, Select, Tabs } from "./ui";

/** 设置页可切换的标签值。 */
type SettingsTab = "general" | "provider";

/** 供应商表单的本地初始值。 */
const emptyProviderForm: ProviderConfigInput = {
  provider_name: "OpenAI-compatible provider",
  base_url: "",
  api_key: "",
  protocol_priority: "images-first",
};

/** 多标签设置工作区，包含基础偏好与供应商配置。 */
export function SettingsWorkspace() {
  // 默认打开基础设置，便于用户找到语言和主题。
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  // 保存供应商表单状态，切换标签时不丢弃未提交输入。
  const [providerForm, setProviderForm] = useState<ProviderConfigInput>(emptyProviderForm);
  // 控制 API Key 输入框的可见性。
  const [isApiKeyVisible, setIsApiKeyVisible] = useState(false);
  // 记录偏好保存反馈。
  const [preferenceStatus, setPreferenceStatus] = useState<"idle" | "saved" | "error">("idle");
  // 记录供应商保存反馈。
  const [providerStatus, setProviderStatus] = useState<"idle" | "saved" | "error">("idle");
  // 记录模型刷新过程，避免重复发起远程请求。
  const [modelsRefreshStatus, setModelsRefreshStatus] = useState<"idle" | "refreshing" | "saved" | "error">("idle");
  // 获取偏好操作及本地化文案。
  const { preferences, t, updatePreferences } = usePreferences();

  useEffect(() => {
    // 读取原生层的脱敏配置，用于初始化供应商表单。
    void getAppConfig().then((config) => {
      setProviderForm({
        provider_name: config.provider.provider_name,
        base_url: config.provider.base_url,
        api_key: "",
        protocol_priority: config.provider.protocol_priority,
      });
    });
  }, []);

  /** 立即保存基础偏好，并提示成功或失败状态。 */
  const handlePreferencesChange = async (nextPreferences: AppPreferences) => {
    setPreferenceStatus("idle");
    try {
      await updatePreferences(nextPreferences);
      setPreferenceStatus("saved");
    } catch {
      setPreferenceStatus("error");
    }
  };

  /** 保存供应商设置，密钥明文仅向原生层发送。 */
  const handleProviderSave = async () => {
    setProviderStatus("idle");
    try {
      await saveProviderConfig(providerForm);
      // 保存后清空密钥输入，避免明文长期停留在 WebView。
      setProviderForm((currentForm) => ({ ...currentForm, api_key: "" }));
      setProviderStatus("saved");
    } catch {
      setProviderStatus("error");
    }
  };

  /** 使用当前表单凭据向供应商请求并缓存真实模型列表。 */
  const handleModelsRefresh = async () => {
    setModelsRefreshStatus("refreshing");
    try {
      await refreshProviderModels(providerForm);
      // 刷新成功后同样清除密钥明文，减少其在 WebView 中的停留时间。
      setProviderForm((currentForm) => ({ ...currentForm, api_key: "" }));
      setModelsRefreshStatus("saved");
    } catch {
      setModelsRefreshStatus("error");
    }
  };

  return (
    <div className="settings-workspace">
      {/* 设置页标题介绍当前配置的作用范围。 */}
      <section className="settings-intro">
        <p className="eyebrow">{t("settings")}</p>
        <h2>{t("settings")}</h2>
      </section>

      {/* 玻璃分段标签在两个配置区域之间切换。 */}
      <Tabs
        ariaLabel={t("settings")}
        items={[
          { value: "general", label: t("basicSettings") },
          { value: "provider", label: t("providerSettings") },
        ]}
        onValueChange={setActiveTab}
        value={activeTab}
      />

      {/* 基础设置标签承载语言和主题。 */}
      {activeTab === "general" && (
        <section aria-label={t("basicSettings")} className="settings-card" role="tabpanel">
          <div className="settings-section-heading">
            <h3>{t("language")}</h3>
            <p>{t("languageDescription")}</p>
          </div>
          <Select
            aria-label={t("language")}
            onChange={(event) => void handlePreferencesChange({
              ...preferences,
              locale: event.target.value as AppPreferences["locale"],
            })}
            value={preferences.locale}
          >
            <option value="zh-CN">{t("simplifiedChinese")}</option>
            <option value="en-US">{t("english")}</option>
          </Select>

          <div className="settings-section-heading settings-section-heading-spaced">
            <h3>{t("appearance")}</h3>
            <p>{t("themeDescription")}</p>
          </div>
          <Select
            aria-label={t("displayTheme")}
            onChange={(event) => void handlePreferencesChange({
              ...preferences,
              theme: event.target.value as AppPreferences["theme"],
            })}
            value={preferences.theme}
          >
            <option value="light">{t("light")}</option>
            <option value="dark">{t("dark")}</option>
            <option value="system">{t("system")}</option>
          </Select>
          {preferenceStatus !== "idle" && (
            <p className={preferenceStatus === "saved" ? "form-status is-success" : "form-status is-error"}>
              {preferenceStatus === "saved" && <Check aria-hidden="true" size={15} />}
              {preferenceStatus === "saved" ? t("settingsSaved") : t("unableToSave")}
            </p>
          )}
        </section>
      )}

      {/* 供应商标签保留原有表单功能。 */}
      {activeTab === "provider" && (
        <section aria-label={t("providerSettings")} className="settings-card" role="tabpanel">
          <div className="settings-section-heading">
            <p className="eyebrow">{t("openAiCompatibleProvider")}</p>
            <h3>{t("providerSettings")}</h3>
            <p>{t("credentialsDescription")}</p>
          </div>
          <label className="field-label" htmlFor="provider-name">{t("providerName")}</label>
          <input
            id="provider-name"
            onChange={(event) => setProviderForm({ ...providerForm, provider_name: event.target.value })}
            type="text"
            value={providerForm.provider_name}
          />
          <label className="field-label" htmlFor="base-url">{t("baseUrl")}</label>
          <input
            id="base-url"
            onChange={(event) => setProviderForm({ ...providerForm, base_url: event.target.value })}
            placeholder="https://api.example.com/v1"
            type="url"
            value={providerForm.base_url}
          />
          <label className="field-label" htmlFor="api-key">{t("apiKey")}</label>
          <div className="secret-field">
            <input
              autoComplete="off"
              id="api-key"
              onChange={(event) => setProviderForm({ ...providerForm, api_key: event.target.value })}
              placeholder={t("apiKeyPlaceholder")}
              type={isApiKeyVisible ? "text" : "password"}
              value={providerForm.api_key}
            />
            <Button
              aria-label={isApiKeyVisible ? t("hideApiKey") : t("revealApiKey")}
              onClick={() => setIsApiKeyVisible((isVisible) => !isVisible)}
              title={isApiKeyVisible ? t("hideApiKey") : t("revealApiKey")}
              type="button"
              variant="icon"
            >
              {isApiKeyVisible ? <EyeOff aria-hidden="true" size={17} /> : <Eye aria-hidden="true" size={17} />}
            </Button>
          </div>
          <label className="field-label" htmlFor="protocol">{t("protocolPriority")}</label>
          <Select
            id="protocol"
            onChange={(event) => setProviderForm({
              ...providerForm,
              protocol_priority: event.target.value as ProviderConfigInput["protocol_priority"],
            })}
            value={providerForm.protocol_priority}
          >
            <option value="images-first">{t("imagesFirst")}</option>
            <option value="responses-first">{t("responsesFirst")}</option>
          </Select>
          <div className="settings-actions">
            {/* 刷新操作使用当前表单内容调用真实供应商接口。 */}
            <Button
              disabled={modelsRefreshStatus === "refreshing"}
              onClick={() => void handleModelsRefresh()}
              type="button"
              variant="secondary"
            >
              <RefreshCw aria-hidden="true" size={17} />
              {modelsRefreshStatus === "refreshing" ? t("refreshingModels") : t("refreshModels")}
            </Button>
            <Button onClick={() => void handleProviderSave()} type="button">
              <Save aria-hidden="true" size={17} />
              {t("saveProvider")}
            </Button>
          </div>
          {/* 模型刷新反馈独立展示，避免与供应商保存状态混淆。 */}
          {modelsRefreshStatus !== "idle" && (
            <p className={modelsRefreshStatus === "saved" ? "form-status is-success" : "form-status is-error"}>
              {modelsRefreshStatus === "saved"
                ? <><Check aria-hidden="true" size={15} />{t("modelsRefreshed")}</>
                : modelsRefreshStatus === "error"
                  ? t("unableToRefreshModels")
                  : null}
            </p>
          )}
          {providerStatus !== "idle" && (
            <p className={providerStatus === "saved" ? "form-status is-success" : "form-status is-error"}>
              {providerStatus === "saved" && <Check aria-hidden="true" size={15} />}
              {providerStatus === "saved" ? t("settingsSaved") : t("unableToSave")}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
