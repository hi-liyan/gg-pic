import { Eye, RefreshCw, Save } from "lucide-react";

/** 供应商配置工作区，密钥只由原生层保存。 */
export function SettingsWorkspace() {
  return (
    <form className="provider-workspace" onSubmit={(event) => event.preventDefault()}>
      {/* 安全边界说明放在表单之前，避免误解密钥处理方式。 */}
      <section className="settings-intro">
        <p className="eyebrow">OPENAI-COMPATIBLE PROVIDER</p>
        <h2>Provider settings</h2>
        <p>Credentials remain in the native application layer and are never shown after saving.</p>
      </section>
      {/* 使用原生表单控件保证键盘导航和语义标签。 */}
      <section className="settings-form" aria-label="Provider configuration">
        <label className="field-label" htmlFor="provider-name">Provider name</label>
        <input defaultValue="OpenAI-compatible provider" id="provider-name" type="text" />
        <label className="field-label" htmlFor="base-url">Base URL</label>
        <input id="base-url" placeholder="https://api.example.com/v1" type="url" />
        <label className="field-label" htmlFor="api-key">API key</label>
        <div className="secret-field">
          <input autoComplete="off" id="api-key" placeholder="Stored only by the desktop app" type="password" />
          <button aria-label="Reveal API key" className="icon-button" title="Reveal API key" type="button">
            <Eye aria-hidden="true" size={17} />
          </button>
        </div>
        <label className="field-label" htmlFor="protocol">Protocol priority</label>
        <select defaultValue="images-first" id="protocol">
          <option value="images-first">Images first</option>
          <option value="responses-first">Responses first</option>
        </select>
        <div className="settings-actions">
          <button className="secondary-button" type="button"><RefreshCw aria-hidden="true" size={17} />Refresh models</button>
          <button className="command-button" type="submit"><Save aria-hidden="true" size={17} />Save provider</button>
        </div>
      </section>
    </form>
  );
}
