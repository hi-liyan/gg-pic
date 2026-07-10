import { ImagePlus, Paperclip, Sparkles } from "lucide-react";
import { useState } from "react";

/** 创作工作区：收集提示词、参考图和生成参数。 */
export function CreateWorkspace() {
  // 提示词为空时不允许提交，防止无效生成请求。
  const [prompt, setPrompt] = useState("");

  return (
    <form className="create-workspace" onSubmit={(event) => event.preventDefault()}>
      {/* 左侧仅承载创作输入，避免与结果画布混合。 */}
      <section aria-label="Prompt and reference images" className="workspace-panel compose-panel">
        <div className="panel-heading">
          <p className="eyebrow">COMPOSITION</p>
          <h2>Prompt</h2>
        </div>
        <label className="field-label" htmlFor="image-prompt">Describe the image</label>
        <textarea
          id="image-prompt"
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="A quiet observatory above a frozen sea..."
          value={prompt}
        />
        <div className="reference-dropzone">
          <ImagePlus aria-hidden="true" size={22} strokeWidth={1.5} />
          <p>Reference images</p>
          <button aria-label="Add reference images" className="icon-button" title="Add reference images" type="button">
            <Paperclip aria-hidden="true" size={17} />
          </button>
        </div>
      </section>

      {/* 中央区域为固定尺寸的结果画布与空状态。 */}
      <section aria-label="Generated image" className="result-stage">
        <div className="result-grid-mark" aria-hidden="true"><Sparkles size={28} strokeWidth={1.25} /></div>
        <div className="result-copy">
          <p className="eyebrow">GENERATION CANVAS</p>
          <h2>Ready for a prompt</h2>
          <p>Generated images will appear here.</p>
        </div>
      </section>

      {/* 右侧参数面板保持生成操作在可预测的位置。 */}
      <aside aria-label="Generation settings" className="workspace-panel settings-panel">
        <div className="panel-heading">
          <p className="eyebrow">PARAMETERS</p>
          <h2>Generate</h2>
        </div>
        <label className="field-label" htmlFor="model">Model</label>
        <select defaultValue="" id="model">
          <option disabled value="">Refresh models in settings</option>
        </select>
        <label className="field-label" htmlFor="size">Size</label>
        <select defaultValue="1024x1024" id="size">
          <option>1024x1024</option>
          <option>1536x1024</option>
          <option>1024x1536</option>
        </select>
        <label className="field-label" htmlFor="format">Format</label>
        <select defaultValue="png" id="format">
          <option value="png">PNG</option>
          <option value="webp">WebP</option>
          <option value="jpeg">JPEG</option>
        </select>
        <label className="field-label" htmlFor="count">Images</label>
        <select defaultValue="1" id="count">
          <option value="1">1 image</option>
          <option value="2">2 images</option>
          <option value="4">4 images</option>
        </select>
        <button className="command-button" disabled={!prompt.trim()} type="submit">
          <Sparkles aria-hidden="true" size={17} />
          Generate
        </button>
      </aside>
    </form>
  );
}
