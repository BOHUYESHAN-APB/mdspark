# MDSpark

MDSpark 是一个 **桌面优先、Web 兼容** 的 Markdown 排版与发布工具。

它的目标不是单纯“写 Markdown”，而是把一篇内容稳定地变成：

- 可复制到不同内容平台的发布结果
- 可导出的长图 / PDF / Word
- 可管理的本地项目文件夹
- 可统一渲染的 Mermaid / SVG / 公式 / 代码块

当前项目重点在于：**统一渲染、平台复制、结构化导出、主题与字体控制**。

---

## 核心能力

### 1. 平台发布复制

MDSpark 不是把所有平台当成同一种编辑器处理，而是按平台能力拆分：

- **微信**：富文本专线
- **B站**：独立富文本 profile
- **知乎**：更接近 markdown-like 的干净 HTML
- **掘金（富文本）**：独立入口
- **掘金 / Markdown**：直接复制 Markdown

复制链路会根据平台做：

- HTML 清洗
- 样式压平
- 标题层级映射
- 图片策略处理
- 复杂块降级

### 2. 统一内容渲染

Markdown 源码是唯一真源，预览、复制、长图、PDF、Word 共用统一渲染模型。

支持内容包括：

- 普通 Markdown 文本
- 表格 / 引用 / 列表 / 分割线
- 代码块与行内代码
- Mermaid
- SVG
- LaTeX / KaTeX 公式
- 本地相对路径图片

### 3. 长图与文档导出

- **长图**：支持超长单图与自动安全切片
- **PDF**：桌面模式优先使用 Electron `printToPDF`
- **Word**：输出 `.docx`，复杂块优先图片化保证视觉一致
- **Markdown**：导出原始内容

### 4. 主题、字体与视觉系统

项目已经实现统一的 token 化设计系统：

- 6 套预设主题
- 主题默认字体方案
- 标题 / 正文 / 代码独立字体选择
- 标题装饰线与代码块视觉壳
- 深色 / 浅色界面模式

主题不是死样式，而是可继续人工微调的基线。

### 5. 本地项目模型

MDSpark 面向“项目文件夹”工作流：

- Markdown 内容
- 项目配置
- 相对路径图片资源
- 导出与复制配置

桌面模式已经接入 Electron 的基础能力，包括：

- 剪贴板 HTML / text / image 写入
- 打开目录
- 保存目录
- PDF 导出

---

## 当前平台策略

这是当前仓库最重要的设计原则之一：**不同平台不共享同一条复制逻辑**。

| 平台 | 当前策略 |
|---|---|
| 微信 | 富文本专线，强调标题层级与图片保留 |
| B站 | 富文本 profile，接近旧微信路线 |
| 知乎 | 极简、干净、markdown-like HTML |
| 掘金（富文本） | 独立富文本入口 |
| 掘金 / Markdown | 直接复制 Markdown |

其中知乎当前文本结构已经基本收敛，后续重点将转向图片远程化策略。

---

## 快速开始

### 环境要求

- Node.js 18+
- npm 9+

### 安装依赖

```bash
npm install
```

### Web 开发模式

```bash
npm run dev
```

默认地址：`http://localhost:5173`

### 桌面开发模式

```bash
npm run desktop
```

### 构建 Web

```bash
npm run build
```

### 桌面打包

```bash
npm run build:desktop
```

### 分平台产物构建

```bash
npm run dist:web
npm run dist:win
npm run dist:linux
```

当前发布矩阵目标：

- **Web**：线上部署压缩包 `mdspark-web-dist.tar.gz`
- **Windows**：安装版 `.exe`（NSIS）+ 免安装 `.zip`
- **Linux**：`AppImage` + `deb`
- **架构**：
  - Windows：`ia32` / `x64` / `arm64`
  - Linux：`x64` / `arm64`

---

## 常用测试路径

建议优先验证：

1. 微信复制
2. B站复制
3. 知乎复制
4. 掘金富文本复制
5. 掘金 Markdown 复制
6. 长图导出
7. PDF / Word 导出

如果需要定位复制问题，可使用界面里的 **“导出调试HTML”** 按钮。

当前会保存最后一次复制的调试数据：

- `window.__MDSparkLastCopy`
- `localStorage['mdspark-last-copy']`

便于直接分析：

- `htmlForAdapt`
- `adaptedHtml`
- `html`

---

## 项目结构

```text
mdspark/
├─ electron/                 # Electron main / preload
├─ src/
│  ├─ components/            # Vue 组件
│  ├─ core/                  # 核心渲染、平台、导出、运行时桥接
│  ├─ styles/                # 四层文档样式与应用样式
│  └─ main.js
├─ package.json
├─ STATUS.md
└─ README.md
```

### 关键核心模块

- `MarkdownRenderer.js`：统一 Markdown 渲染入口
- `DocumentSurfaceRenderer.js`：预览与导出共享的内容表面渲染器
- `ExportComposer.js`：复制 / 长图 / Word / PDF 的统一导出编排层
- `PlatformAdapter.js`：平台适配与剪贴板输出
- `DocumentThemeComposer.js`：合成 basic / markdown / code / font 四层样式
- `AssetResolver.js`：本地资源与相对路径解析
- `RuntimeBridge.js`：Web / Electron 运行时能力桥

---

## 当前实现重点

已经落地的关键设计：

- 桌面优先架构
- 统一导出文档模型
- 四层文档样式体系
- 主题 / 字体 / 项目设置的优先级收口
- 平台按钮与复制链路拆线
- 调试 HTML / JSON 导出能力

仍在继续打磨的部分：

- 知乎图片远程化策略
- 富文本平台图片上传 / 接管链路
- B站 / 掘金富文本细节
- 桌面壳与项目目录体验

---

## 开发说明

### 平台复制实现原则

参考 `markdown-nice` 的成熟经验，但不直接复用其代码。

当前实现原则：

1. Markdown 为真源
2. 预览与导出共用同一渲染模型
3. 平台复制前做样式压平
4. 平台按真实能力拆线
5. 复杂块允许降级，但不能破坏正文结构

### 调试建议

若某个平台复制效果异常：

1. 先在 MDSpark 中点击对应平台复制
2. 点击“导出调试HTML”
3. 对比：
   - `htmlForAdapt`
   - `adaptedHtml`
   - `html`

---

## 许可证

本项目采用 **Apache License 2.0**。

详见 [LICENSE](LICENSE)。

---

## 致谢

- [Vue](https://vuejs.org/)
- [Vite](https://vitejs.dev/)
- [markdown-it](https://github.com/markdown-it/markdown-it)
- [Mermaid](https://mermaid.js.org/)
- [KaTeX](https://katex.org/)
- [Tiptap](https://tiptap.dev/)
- [juice](https://github.com/Automattic/juice)
- [docx](https://github.com/dolanmiu/docx)

---

## 项目状态

当前为 **Beta / 架构完善阶段**。

最新实现进度见：[STATUS.md](STATUS.md)
