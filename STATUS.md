# MDSpark 项目状态报告

## 当前阶段

MDSpark 已从“单页 Web Markdown 编辑器”进入 **桌面优先架构重构阶段**。

当前冻结路线：
- **主线运行时：Electron**
- **Web：兼容部署，不承诺与桌面等价能力**
- **图床：后置**
- **优先事项：本地相对资源、统一渲染、复制带图、六套风格、图表/代码块多态展示、正确导出链路**

## ✅ 本轮已完成

### 主题 / 字体一致性（最新）
1. **四层文档样式体系已落地**
   - `src/styles/basic-document.css`
   - `src/styles/font-theme.css`
   - `src/styles/markdown-theme.css`
   - `src/styles/code-theme.css`
   - `src/styles/document-surface.css` 仅作为组合入口
2. **DocumentThemeComposer 已接入平台导出链路**
   - 统一合成 `basicCss / markdownCss / codeCss / fontCss / mergedCss`
   - 平台复制不再直接依赖单份大样式文件
3. **主题默认 / 项目设置 / 手动字体覆写** 的优先级已收口
   - `App.vue` 初始化顺序已修正，避免项目显式字体被主题默认重新覆盖
   - `Settings.vue` 主题选择现在绑定 `App.vue` 中的 `selectedStyle` 作为单一数据源
   - 打开设置面板时不再因立即执行的主题 watcher 无条件重置字体设置
4. **classicSerif 标题层级结构已校准**
   - `markdown-theme.css` 显式定义 h1~h6 的字号层级
   - 文档根默认左对齐，正文走 body font token，标题走 heading font token
5. **知乎 / 掘金文本优先 profile 已落地**
   - `PlatformAdapter` 新增平台级 heading profile
   - 知乎继续收窄为更接近 markdown-nice 的最小模型，并新增 `window.__MDSparkLastCopy` 便于直接检查最终复制 HTML
   - 掘金保留 `h1~h6/body`，并在 UI 上改为 `掘金 / Markdown` 复制语义
   - 知乎 / 掘金图片改为“降级但不破坏正文”：非远程图片替换为手动上传提示文本，而不是继续用失效 data URL 污染正文
6. **平台按钮开始拆线**
   - App ribbon 已新增 `B站` 按钮
   - 微信按钮文案已收口为 `微信`
   - 掘金按钮已拆成 `掘金（富文本）` 与 `掘金 / Markdown`
   - `PlatformAdapter` 已新增 `bilibili` 与 `juejinRichtext` profile，B站与掘金富文本可复用同类底层路线但按钮语义分离
7. **微信标题层级与额外粗体已继续收口**
   - 微信 heading profile 已校准到 `24 / 22 / 18 / 16`
   - `h4~h6` 自动降级为 16px 正文样式
   - 平台复制链路中移除了多处默认补粗逻辑，避免“预览没加粗，复制后突然变粗”
8. **知乎 profile 正在继续单独打磨**
   - 当前保留 `h1/h2` 作为语义来源，但知乎最终输出已进一步收敛为更中性的 `div + span` 标题块模型，避免编辑器直接吞掉原始 heading 标签
   - 正文 / 列表 / 引用统一收口为 `16px / 1.8 / 左对齐`
   - 已把最终复制出的 HTML 暴露到 `window.__MDSparkLastCopy`，便于下一轮直接对照知乎实际输入结构排查
9. **掘金 SVG 已改为显式降级策略**
    - `掘金 / Markdown` 复制时，不再把 fenced SVG 直接展开为原始 `<svg>`
    - 当前会输出“请先导出 PNG 后手动上传”的明确提示，避免用户误以为掘金支持原生 SVG 粘贴
10. **设置面板已压缩重排**
    - 主题区改为窄列，字体与代码图表设置收拢到右侧主列
    - 降低 padding / gap / 控件高度，减少大面积空白并提升信息密度
11. **掘金富文本入口已单独拆出**
    - 平台按钮现为：`微信（新）`、`B站`、`知乎`、`掘金（富文本）`、`掘金 / Markdown`
    - `掘金（富文本）` 底层暂复用 B站富文本路线，但按钮和语义已分离
    - 首次点击掘金富文本会提示：`请确保你已在平台上使用了富文本模式`
12. **知乎链路当前重点转为最终 HTML 结构排查**
    - 当前应重点通过 `window.__MDSparkLastCopy` 检查知乎最终复制 HTML，而不是继续只调 token
    - 最新调试数据会同时保留 `htmlForAdapt`、`adaptedHtml`、`html` 三阶段内容
13. **调试导出 HTML / JSON 入口已加入**
     - 顶部新增 `导出调试HTML` 按钮
     - 平台复制后会把最后一次复制结果同时写到 `window.__MDSparkLastCopy` 和 `localStorage['mdspark-last-copy']`
     - 若存在阶段性调试数据，将导出为 JSON，便于直接对比知乎链路在 `htmlForAdapt -> adaptedHtml -> html` 哪一步把结构弄坏
14. **知乎结构污染已继续收口**
     - 图片降级提示节点已从 `<p>` 改为块级 `<div class="mdspark-image-note">`，避免生成非法 `p > p` 嵌套
     - 知乎平台下会移除标题装饰线相关节点，进一步贴近 `markdown-nice` 的极简结构
     - 当前保留标题时会输出更中性的块级结构，继续避免“全部正文 / 全部一级标题”两种极端误判
     - 当前下一步重点已明确为：继续检查知乎最终复制 HTML，而不是再盲调字号
15. **知乎输出结构继续极简化**
     - 知乎图片降级时，若图片位于 `p.mdspark-export-image-block` 中，会直接替换整个父容器，而不是只替换内部 `<img>`
     - 这样可进一步避免最终复制 HTML 中出现残留的块级嵌套污染
     - 同时会清理标题内部由装饰转出的空 `span`，减少知乎把整段误判为标题块的概率
16. **知乎复制根节点进一步贴近 markdown-nice**
     - 知乎复制时不再导出整棵根包装节点，而是优先使用导出根的 `innerHTML`
     - 这使最终复制结构更接近 `markdown-nice` 的 `solveHtml()` 输出方式，减少外层包装块对知乎编辑器解析的干扰
     - 当前知乎后续仍应优先继续检查最终复制 HTML，而不是继续放大主题 token 的影响

### 架构层
1. **统一渲染入口**：新增 `src/core/MarkdownRenderer.js`
   - Markdown 不再直接由 `App.vue` 内部裸 `markdown-it` 输出
   - Mermaid / SVG / 普通代码块统一进入自定义 fence 渲染链路
2. **资源解析层**：新增 `src/core/AssetResolver.js`
   - 为相对路径图片解析建立独立层
   - 支持项目图片资源映射、Blob/Object URL 注册、复制前转 Data URL
3. **运行时桥接层**：新增 `src/core/RuntimeBridge.js`
    - 把剪贴板能力从 Vue 组件里抽离
    - 兼容 Web Clipboard API，并已接入 Electron preload API 入口
4. **Electron 桌面壳**：新增 `electron/main.cjs` 与 `electron/preload.cjs`
   - 已接入 BrowserWindow / preload / IPC
   - 已支持桌面剪贴板 HTML/text/image 写入
   - 已支持“打开项目目录 / 保存当前项目目录 / printToPDF 导出”基础能力

### 主题与视觉系统
5. **重建主题系统**：`src/core/StyleTemplates.js`
   - 改为 token 化设计系统
   - 已定义 6 套富文本主题：
     - 古典衬线
     - 现代等线
     - 杂志卡片
     - 学术纸感
     - 午夜工作室
     - 贴纸公告板
6. **ThemeManager 收口**：`src/core/ThemeManager.js`
   - 主题状态与深色模式只做状态管理
   - 不再注入大段主题 CSS，与 token 系统职责分离
7. **全局外观修整**：`src/style.css`
   - 引入免版税 Web 字体（Noto Sans SC / Noto Serif SC / JetBrains Mono）
   - 重置应用层变量与按钮/面板配色基线

### 预览与交互
8. **Preview 重构**：`src/components/Preview.vue`
   - Mermaid 支持 渲染 / 源码 / 双栏
   - SVG 支持 图片 / 源码 / 双栏
   - 普通代码块支持统一视觉外壳
   - 标题装饰线、代码块外观、图表显示模式走实时设置
9. **Settings 重构**：`src/components/Settings.vue`
   - 主题切换、标题装饰线、Mermaid/SVG 默认显示模式、代码块视觉组件均可实时控制
10. **Editor 外观优化**：`src/components/Editor.vue`
   - 接入新的 shell token，按钮、背景、字体与整体界面统一
11. **App 接线完成**：`src/App.vue`
     - 接入 `MarkdownRenderer` / `AssetResolver` / `RuntimeBridge`
     - 项目切换时同步资源解析与预览参数
     - 风格切换自动保存到项目设置
     - 复制平台逻辑切换为从真实预览 DOM 导出，而不是仅复制原始 HTML 字符串
     - 已新增“打开目录 / 保存目录 / 运行模式状态”桌面入口

### 富文本复制与资源处理
12. **PlatformAdapter 扩展**：`src/core/PlatformAdapter.js`
    - 新增 `copyTo()`
    - 复制前会尝试把图片内联为 Data URL
    - 预留 HTML + plain text + preview image 的 runtime clipboard 写入链路

### 正确导出链路
13. **混合导出编排层**：新增 `src/core/ExportComposer.js`
    - 先把预览内容转成统一的导出 DOM
    - 普通 Markdown 结构保留为 HTML / 富文本
    - Mermaid / SVG / 公式按块转为图片节点
    - 代码块收敛为 `pre/code`，避免平台过滤时被自定义壳层破坏
14. **Word 导出初版**：新增 `src/core/WordExporter.js`
    - 走真正 `.docx` 导出，不再是按钮占位
    - 使用默认页边距
    - 标题 / 段落 / 列表 / 表格 / 代码块 / 图片分别映射为 Word 结构
    - 复杂块依赖 `ExportComposer` 提前图片化，优先保证视觉还原
15. **公式链路接活**：`src/core/MarkdownRenderer.js` + `src/components/Preview.vue`
    - Markdown 中的 `$...$` / `$$...$$` 已生成公式节点
    - Preview 中已接入 KaTeX 实际渲染
    - 复制 / Word / 长图可基于公式节点统一图片化
16. **长图导出重构**：`src/core/LongImageExporter.js`
    - 从“整页直接截图”转为“固定导出表面 + 安全切片点计算”
    - 支持单张超长图与自动切片两种模式
    - 目标宽度已固定为至少 1080px

### 文档
17. **根目录计划文档**：新增 `MDSpark-desktop-plan.md`
18. **README 更新**：明确“桌面优先 + Web 兼容”路线，并记录新渲染能力
19. **发布产物矩阵已扩展（配置层）**
    - Web：`mdspark-web-dist.tar.gz`
    - Windows：NSIS 安装包 `.exe` + 免安装 `.zip`
    - Linux：`AppImage` + `deb`
    - 架构目标：Windows `ia32/x64/arm64`，Linux `x64/arm64`
20. **GitHub Release workflow 已升级为多 job 发布**
    - Web / Windows / Linux 分开构建
    - 统一汇总到 GitHub Release

## 🧪 验证结果

- `lsp_diagnostics`
  - `src/App.vue`：No diagnostics found
  - `src/components/Preview.vue`：No diagnostics found
  - `src/components/Settings.vue`：No diagnostics found
- `npm install`：成功，新增 `docx` 依赖已安装
- `npm run build`：**成功**
- 最新主题/字体一致性修复后 `npm run build`：**成功**
- 最新知乎/掘金文本 profile 调整后 `npm run build`：**成功**
- 最新平台拆线（B站 / 微信新专线 / 掘金 Markdown）后 `npm run build`：**成功**
- 清理构建缓存后重新构建：**成功**
- 最新知乎结构 / 掘金 SVG 降级 / 设置面板重排后 `npm run build`：**成功**
- 最新掘金富文本入口拆分 / 知乎最小结构回退后 `npm run build`：**成功**
- 最新调试 HTML 导出入口 / 微信文案调整后 `npm run build`：**成功**
- 最新知乎调试阶段数据增强后 `npm run build`：**成功**
- 最新知乎结构污染修复后 `npm run build`：**成功**
- 最新知乎标题块模型收紧后 `npm run build`：**成功**
- 最新知乎父容器污染与装饰残留修复后 `npm run build`：**成功**
- 1.0.0 发布矩阵配置更新后 `npm run build`：**成功**
- `npm run dist:web`：**成功**，已生成 `release/mdspark-web-dist.tar.gz`

仍存在的非阻塞项：
- Mermaid / KaTeX 体积较大，仍有 chunk warning
- npm 仍提示 `.npmrc` 中 `electron_mirror / electron_custom_dir` 为 unknown project config（当前不影响运行）

## ⚠️ 当前仍在进行中

1. **桌面壳真正接入**
   - **已完成基础接入**，下一步是补强目录导入交互、桌面菜单与发布配置细节
2. **本地项目目录导入 UI**
    - 解析层已建好，缺少“选择目录 / 扫描资源 / 建立映射”的前端入口
3. **复制带图平台适配细化**
    - 当前已具备“普通 HTML + 复杂块图片化”的主链路，但不同平台的最终保真度还需逐平台打磨
4. **PDF / DOC 导出 runtime 化**
    - PDF 已有 Electron `printToPDF` 基础能力
    - DOCX 已具备首个可运行导出链路，接下来仍需补更多样式映射与复杂块细节

## 下一步执行顺序

1. 补强本地项目文件夹导入与相对路径资源扫描体验
2. 补强 clipboard：混合复制（HTML + 图片块）与平台降级策略
3. 继续完善 DOCX 样式映射与图片/表格/代码块细节
4. 补全 Electron 发布细节（图标、菜单、构建产物）
5. 扩展图片贴图模板（通知图、磁贴、横幅、边框装饰）
6. 如用户坚持，执行新的无历史 `main` 重建与远端替换
