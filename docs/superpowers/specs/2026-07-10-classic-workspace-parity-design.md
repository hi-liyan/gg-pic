# 桌面经典创作工作区功能对齐设计

## 目标

将桌面端 `CreateWorkspace` 扩展为可独立完成经典图像创作的工作区：保持 OpenAI 兼容 Provider 直连，支持文本生图、最多四张参考图编辑、最多十二个并行任务、可取消队列和可继续创作的本地历史。

## 范围

- 仅覆盖 Web 项目的经典图像工作流；不迁入视频、画布、节点、Agent 或卡片新闻工作区。
- 保持单一 OpenAI 兼容 Provider 配置，不接入 Web 服务端、GPT OAuth、Grok、Gemini 或 Antigravity。
- 无参考图时调用 `/images/generations`；有参考图时调用 multipart `/images/edits`。
- 参考图最多四张。兼容 Provider 不支持多图或参数时，界面显示其原始响应错误。
- 支持模型、尺寸、数量、输出格式，以及 OpenAI Images 可选质量、压缩、透明背景参数。
- 支持最多十二个并行任务、任务状态、运行状态、取消和错误反馈。
- 支持查看大图与缩放、下载或另存、复制提示词、将图片加入下一次参考图，以及本地历史重新打开。

## 非目标

- 不实现服务端 SSE、多 Provider 路由、远程任务恢复或云端同步。
- 不为各个 OpenAI 兼容 Provider 推断模型能力；不支持的字段由 Provider 自行校验并返回错误。
- 不实现 Web 画布标注、蒙版绘制、图层编辑或视频结果操作。
- 不在 WebView 返回 API Key、原始请求授权头或参考图二进制内容。

## 原生架构

### 任务管理

新增原生 `GenerationTaskManager`，由 Tauri `State` 注入命令层。

- 使用 UUID 创建任务，状态只能按 `queued -> running -> completed | failed | cancelled` 转换。
- 信号量限制最多十二个运行任务；排队任务等待许可而不阻塞 WebView 命令。
- 每个任务持有取消令牌。取消排队任务时直接标记为 `cancelled`；取消运行任务时中止对应 `reqwest` 请求并不写入未完成结果。
- WebView 通过 `enqueue_generation` 获得任务 ID，通过 `list_generation_tasks` 每 500ms 读取安全快照，通过 `cancel_generation_task` 取消指定任务。前端不依赖 SSE。
- 进度仅表达可观察阶段：`queued`、`uploading_references`、`requesting_provider`、`saving_results`、终态。OpenAI Images API 不提供精确百分比，界面不伪造百分比进度。

### Provider 请求

`provider.rs` 保留 URL 标准化、认证、错误正文截断、Base64 与 URL 响应读取的现有职责，并扩展为两个明确入口：

- `generate_images` 构造 JSON 请求，发送到 `/images/generations`。
- `edit_images` 校验一至四个本地参考文件，读取文件字节并以 multipart 请求发送到 `/images/edits`。参考图片字段使用已配置的 `reference_image_field` 或默认 `image`，同名字段重复附加所有参考图。

两个入口都传递同一套参数：模型、尺寸、数量、输出格式，以及存在值时的质量、压缩、背景。HTTP 非成功响应继续通过现有的截断正文错误返回，保留 Provider 的校验详情。

### 本地历史

`library.rs` 成为本地图库的唯一读写边界。

- 每一个成功结果写入 `generated-images/<uuid>.<extension>`，并写入同 UUID 的 JSON 元数据文件。
- 元数据包含图片绝对路径、提示词、完整生成参数、参考图路径、所属任务 ID、创建时间和版本号。
- 写入图片与元数据必须按单个结果完成；元数据写入失败时任务标记失败并报告可读错误，避免历史中出现无法解释的条目。
- `list_history_items` 按创建时间倒序返回分页安全视图；`get_history_item` 返回一个条目的完整安全视图。历史不会返回 API Key。
- 用户选择历史项目时，主画布恢复图片、提示词和参数；“用作参考图”仅将该图片路径加入当前草稿，仍受四张上限约束。

## 前端架构

`CreateWorkspace` 拆分为专注组件，顶层只协调草稿、当前预览和任务快照：

- `CreateComposer`：提示词、最多四张本地参考图的选择/移除/预览，以及提交当前草稿。
- `GenerationSettingsPanel`：模型、尺寸、数量、格式、质量、压缩和透明背景。仅发送用户明确设置的可选字段。
- `GenerationQueue`：显示当前与近期任务的阶段、错误、完成缩略图和取消按钮；终态任务可以从列表移除但不删除历史。
- `ImagePreview`：显示当前或历史图片，提供稳定缩放、下载/另存、复制提示词与“用作参考图”图标按钮。
- `HistoryWorkspace`：读取并分页展示本地历史，点击项目恢复到创作视图；空状态只在确无历史时显示。

文件选择通过 Tauri 对话框获得本地绝对路径，原生层读取字节。下载/另存也由 Tauri 命令执行，避免 WebView 跨协议下载和权限差异。每一处异步调用均处理加载和失败状态；错误显示任务专属信息，不覆盖其他并行任务。

## 数据模型与兼容性

`GenerationOptions` 从现有字段扩展为可选 `quality`、`output_compression` 与 `background`，使已有配置 JSON 可利用 serde 默认值读取。`ImageGenerationInput` 扩展为 `reference_paths` 数组。安全配置视图仅暴露可展示的上次参数。

现有的 `generate_images` 命令替换为入队语义，避免命令调用期间独占 WebView。新历史与任务读取命令返回序列化数据，不暴露取消令牌、文件字节或密钥。旧 `generated-images` 中没有元数据的文件不会造成启动失败；它们不显示在新历史列表中。

## 错误处理

- 提交前在前端阻止空提示词、空模型与超过四张参考图。
- 原生层重复执行同样校验，防止绕过 WebView 调用。
- 不可读取的参考图、文件格式不支持、图片写入失败与取消均保存为任务终态错误或取消状态。
- Provider 4xx/5xx 保留现有 HTTP 状态和截断正文；取消错误使用可本地化的取消文案而不伪装成 Provider 失败。
- 单张结果写入失败不会删除同批已成功保存的结果，任务快照明确显示失败原因。

## 测试与验收标准

- Rust 单元测试覆盖任务状态转换、十二并发上限、排队与运行任务取消、参考图一至四张校验、JSON 与 multipart 请求字段、Provider 错误保留和本地历史元数据读写。
- 前端测试覆盖参数序列化、四张参考图上限、任务快照渲染、取消操作、历史恢复草稿以及预览动作调用正确的 Tauri API。
- 手工验证使用真实 OpenAI 兼容服务：无参考图生成、四参考图编辑、Provider 拒绝多图时的原始错误、十二个任务并行提交、运行任务取消、另存、复制提示词、历史重开和继续创作。
- `npm run build`、`npm test`、`cargo check` 与 Rust 测试全部通过。
