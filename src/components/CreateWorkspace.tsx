import { ImagePlus, Paperclip, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button, Select } from "./ui";
import { usePreferences } from "../i18n";

/** 创作工作区，收集提示词、参考图和生成参数。 */
export function CreateWorkspace() {
  // 提示词为空时不允许提交，防止无效生成请求。
  const [prompt, setPrompt] = useState("");
  // 读取国际化文案，保证工作区随设置即时更新。
  const { t } = usePreferences();

  return (
    <form className="create-workspace" onSubmit={(event) => event.preventDefault()}>
      {/* 左侧面板承载创作输入。 */}
      <section aria-label={t("prompt")} className="workspace-panel compose-panel">
        <div className="panel-heading">
          <p className="eyebrow">{t("composition")}</p>
          <h2>{t("prompt")}</h2>
        </div>
        <label className="field-label" htmlFor="image-prompt">{t("describeImage")}</label>
        <textarea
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
        <Select defaultValue="" id="model">
          <option disabled value="">{t("refreshModelsInSettings")}</option>
        </Select>
        <label className="field-label" htmlFor="size">{t("size")}</label>
        <Select defaultValue="1024x1024" id="size">
          <option>1024x1024</option>
          <option>1536x1024</option>
          <option>1024x1536</option>
        </Select>
        <label className="field-label" htmlFor="format">{t("format")}</label>
        <Select defaultValue="png" id="format">
          <option value="png">PNG</option>
          <option value="webp">WebP</option>
          <option value="jpeg">JPEG</option>
        </Select>
        <label className="field-label" htmlFor="count">{t("images")}</label>
        <Select defaultValue="1" id="count">
          <option value="1">{t("oneImage")}</option>
          <option value="2">{t("twoImages")}</option>
          <option value="4">{t("fourImages")}</option>
        </Select>
        <Button className="generate-button" disabled={!prompt.trim()} type="submit">
          <Sparkles aria-hidden="true" size={17} />
          {t("generate")}
        </Button>
      </aside>
    </form>
  );
}
