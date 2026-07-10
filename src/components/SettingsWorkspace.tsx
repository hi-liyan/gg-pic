import { Check, Eye, EyeOff, RefreshCw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { getAppConfig, refreshProviderModels, saveProviderConfig } from "../api";
import { usePreferences } from "../i18n";
import type { AppPreferences, ProviderConfigInput } from "../types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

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
      <Tabs onValueChange={(value) => setActiveTab(value as SettingsTab)} value={activeTab}>
        {/* 玻璃分段标签在两个配置区域之间切换。 */}
        <TabsList aria-label={t("settings")}>
          <TabsTrigger value="general">{t("basicSettings")}</TabsTrigger>
          <TabsTrigger value="provider">{t("providerSettings")}</TabsTrigger>
        </TabsList>

        {/* 基础设置标签承载语言和主题。 */}
        <TabsContent value="general">
          <section aria-label={t("basicSettings")} className="settings-card">
          <div className="settings-section-heading">
            <h3>{t("language")}</h3>
            <p>{t("languageDescription")}</p>
          </div>
          <Select
            onValueChange={(value) => void handlePreferencesChange({
              ...preferences,
              locale: value as AppPreferences["locale"],
            })}
            value={preferences.locale}
          >
            {/* 语言选择使用 Shadcn 下拉框，保持偏好即时持久化。 */}
            <SelectTrigger aria-label={t("language")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="zh-CN">{t("simplifiedChinese")}</SelectItem>
              <SelectItem value="en-US">{t("english")}</SelectItem>
            </SelectContent>
          </Select>

          <div className="settings-section-heading settings-section-heading-spaced">
            <h3>{t("appearance")}</h3>
            <p>{t("themeDescription")}</p>
          </div>
          <Select
            onValueChange={(value) => void handlePreferencesChange({
              ...preferences,
              theme: value as AppPreferences["theme"],
            })}
            value={preferences.theme}
          >
            {/* 主题选择保持浅色、深色与系统跟随三种选项。 */}
            <SelectTrigger aria-label={t("displayTheme")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">{t("light")}</SelectItem>
              <SelectItem value="dark">{t("dark")}</SelectItem>
              <SelectItem value="system">{t("system")}</SelectItem>
            </SelectContent>
          </Select>
          {preferenceStatus !== "idle" && (
            <p className={preferenceStatus === "saved" ? "form-status is-success" : "form-status is-error"}>
              {preferenceStatus === "saved" && <Check aria-hidden="true" size={15} />}
              {preferenceStatus === "saved" ? t("settingsSaved") : t("unableToSave")}
            </p>
          )}
          </section>
        </TabsContent>

        {/* 供应商标签保留原有表单功能。 */}
        <TabsContent value="provider">
          <section aria-label={t("providerSettings")} className="settings-card">
          <div className="settings-section-heading">
            <p className="eyebrow">{t("openAiCompatibleProvider")}</p>
            <h3>{t("providerSettings")}</h3>
            <p>{t("credentialsDescription")}</p>
          </div>
          <label className="field-label" htmlFor="provider-name">{t("providerName")}</label>
          {/* 供应商名称通过 Shadcn 输入框更新本地表单。 */}
          <Input
            id="provider-name"
            onChange={(event) => setProviderForm({ ...providerForm, provider_name: event.target.value })}
            type="text"
            value={providerForm.provider_name}
          />
          <label className="field-label" htmlFor="base-url">{t("baseUrl")}</label>
          {/* 基础地址通过 Shadcn 输入框更新本地表单。 */}
          <Input
            id="base-url"
            onChange={(event) => setProviderForm({ ...providerForm, base_url: event.target.value })}
            placeholder="https://api.example.com/v1"
            type="url"
            value={providerForm.base_url}
          />
          <label className="field-label" htmlFor="api-key">{t("apiKey")}</label>
          <div className="secret-field">
            {/* API Key 仅以受控状态短暂存在于 WebView。 */}
            <Input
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
            onValueChange={(value) => setProviderForm({
              ...providerForm,
              protocol_priority: value as ProviderConfigInput["protocol_priority"],
            })}
            value={providerForm.protocol_priority}
          >
            {/* 协议优先级沿用原有两种供应商请求顺序。 */}
            <SelectTrigger id="protocol">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="images-first">{t("imagesFirst")}</SelectItem>
              <SelectItem value="responses-first">{t("responsesFirst")}</SelectItem>
            </SelectContent>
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
