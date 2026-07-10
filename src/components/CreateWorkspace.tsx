import { ImagePlus, Paperclip, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { getAppConfig } from "../api";
import { usePreferences } from "../i18n";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";

/** 创作工作区，收集提示词、参考图和生成参数。 */
export function CreateWorkspace() {
  // 提示词为空时不允许提交，防止无效生成请求。
  const [prompt, setPrompt] = useState("");
  // 缓存原生层返回的真实模型列表。
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  // 保存用户当前选择的模型。
  const [model, setModel] = useState("");
  // 读取国际化文案，保证工作区随设置即时更新。
  const { t } = usePreferences();

  useEffect(() => {
    // 工作区挂载时读取最近一次刷新并持久化的模型列表。
    void getAppConfig().then((config) => {
      setAvailableModels(config.provider.available_models);
      setModel(config.provider.last_options.model);
    });
  }, []);

  return (
    <form className="create-workspace" onSubmit={(event) => event.preventDefault()}>
      {/* 左侧面板承载创作输入。 */}
      <section aria-label={t("prompt")} className="workspace-panel compose-panel">
        <div className="panel-heading">
          <p className="eyebrow">{t("composition")}</p>
          <h2>{t("prompt")}</h2>
        </div>
        <label className="field-label" htmlFor="image-prompt">{t("describeImage")}</label>
        {/* 提示词使用 Shadcn 文本域，保持受控输入状态。 */}
        <Textarea
          id="image-prompt"
          onChange={(event) => setPrompt(event.target.value)}
          placeholder={t("promptPlaceholder")}
          value={prompt}
        />
        <div className="reference-dropzone">
          <ImagePlus aria-hidden="true" size={22} strokeWidth={1.5} />
          <p>{t("referenceImages")}</p>
          <Button aria-label={t("addReferenceImages")} title={t("addReferenceImages")} type="button" variant="icon">
            <Paperclip aria-hidden="true" size={17} />
          </Button>
        </div>
      </section>

      {/* 中间区域显示生成结果或等待状态。 */}
      <section aria-label={t("generationCanvas")} className="result-stage">
        <div aria-hidden="true" className="result-grid-mark"><Sparkles size={28} strokeWidth={1.25} /></div>
        <div className="result-copy">
          <p className="eyebrow">{t("generationCanvas")}</p>
          <h2>{t("readyForPrompt")}</h2>
          <p>{t("generatedImagesAppear")}</p>
        </div>
      </section>

      {/* 右侧面板固定展示生成参数和提交操作。 */}
      <aside aria-label={t("parameters")} className="workspace-panel settings-panel">
        <div className="panel-heading">
          <p className="eyebrow">{t("parameters")}</p>
          <h2>{t("generate")}</h2>
        </div>
        <label className="field-label" htmlFor="model">{t("model")}</label>
        {/* 模型下拉框仅展示供应商刷新后返回的真实模型。 */}
        <Select onValueChange={setModel} value={model}>
          {/* 触发器保留标签关联，便于辅助技术识别字段。 */}
          <SelectTrigger id="model">
            <SelectValue placeholder={t("refreshModelsInSettings")} />
          </SelectTrigger>
          <SelectContent>
            {availableModels.map((availableModel) => (
              <SelectItem key={availableModel} value={availableModel}>{availableModel}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label className="field-label" htmlFor="size">{t("size")}</label>
        <Select defaultValue="1024x1024">
          {/* 尺寸选择沿用现有默认尺寸。 */}
          <SelectTrigger id="size">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1024x1024">1024x1024</SelectItem>
            <SelectItem value="1536x1024">1536x1024</SelectItem>
            <SelectItem value="1024x1536">1024x1536</SelectItem>
          </SelectContent>
        </Select>
        <label className="field-label" htmlFor="format">{t("format")}</label>
        <Select defaultValue="png">
          {/* 输出格式选择保持原有格式选项。 */}
          <SelectTrigger id="format">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="png">PNG</SelectItem>
            <SelectItem value="webp">WebP</SelectItem>
            <SelectItem value="jpeg">JPEG</SelectItem>
          </SelectContent>
        </Select>
        <label className="field-label" htmlFor="count">{t("images")}</label>
        <Select defaultValue="1">
          {/* 生成数量保持原有枚举值。 */}
          <SelectTrigger id="count">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">{t("oneImage")}</SelectItem>
            <SelectItem value="2">{t("twoImages")}</SelectItem>
            <SelectItem value="4">{t("fourImages")}</SelectItem>
          </SelectContent>
        </Select>
        <Button className="generate-button" disabled={!prompt.trim()} type="submit">
          <Sparkles aria-hidden="true" size={17} />
          {t("generate")}
        </Button>
      </aside>
    </form>
  );
}
