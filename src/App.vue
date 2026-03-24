<script setup>
import { ref, computed, onMounted, provide, watch } from 'vue'
import Editor from './components/Editor.vue'
import Preview from './components/Preview.vue'
import Settings from './components/Settings.vue'
import ThemeManager from './core/ThemeManager.js'
import ProjectManager from './core/ProjectManager.js'
import StyleTemplates from './core/StyleTemplates.js'
import MermaidHandDrawn from './core/MermaidHandDrawn.js'
import PlatformAdapter from './core/PlatformAdapter.js'
import LongImageExporter from './core/LongImageExporter.js'
import IOSTemplates from './core/IOSTemplates.js'
import AssetResolver from './core/AssetResolver.js'
import RuntimeBridge from './core/RuntimeBridge.js'
import MarkdownRenderer from './core/MarkdownRenderer.js'
import ImageConverter from './core/ImageConverter.js'
import ExportComposer from './core/ExportComposer.js'
import WordExporter from './core/WordExporter.js'
import FormulaConverter from './core/FormulaConverter.js'
import DocumentSurfaceRenderer from './core/DocumentSurfaceRenderer.js'
import './styles/document-surface.css'

const markdown = ref('# Hello MDSpark\n\n这是一个 MDSpark 示例。\n\n## 功能特点\n\n- 支持 Markdown 语法\n- 实时预览\n- 一键复制到多平台\n- 长图导出\n- 主题切换\n\n## 代码示例\n\n```javascript\nconsole.log("Hello MDSpark")\n```\n\n## 公式示例\n\n行内公式：$E = mc^2$\n\n块级公式：\n$$\n\\int_{a}^{b} f(x)dx = F(b) - F(a)\n$$\n\n## 表格\n\n| 功能 | 状态 |\n|------|------|\n| Markdown 编辑 | ✅ |\n| 实时预览 | ✅ |\n| 平台复制 | 🚧 |\n| 长图导出 | 🚧 |')

// UI 状态
const showSettings = ref(false)
const isDarkMode = ref(false)
const projectName = ref('未命名项目')
const projects = ref([])
const currentProjectId = ref('')
const selectedStyle = ref('classicSerif')
const sidebarCollapsed = ref(false)
const previewWidth = ref('50%')
const currentPlatform = ref('wechat')
const selectedTemplate = ref('macos-window')
const longImageMode = ref('single')
const availableTemplates = ref([])
const availableStyles = ref([])
const runtimeMode = ref('web')
const historyStack = ref([])
const futureStack = ref([])
const isApplyingHistory = ref(false)
const isHydratingProject = ref(false)
const previewOptions = ref({
  diagramMode: 'rendered',
  svgMode: 'rendered',
  codeBlockStyle: 'window',
  headingDecoration: true,
  handDrawn: false,
  handDrawnPreset: 'default'
})
const copyFeedback = ref({
  visible: false,
  message: '',
  tone: 'success'
})
let copyFeedbackTimer = null
const juejinRichtextHintSeen = ref(false)
const fontSettings = ref({
  pairingId: 'editorialMix',
  headingId: 'noto-serif-sc',
  bodyId: 'noto-sans-sc',
  codeId: 'jetbrains-mono',
  headingWeight: '700',
  bodyWeight: '400',
  codeWeight: '500'
})

// 实例化核心模块
const themeManager = new ThemeManager()
const projectManager = new ProjectManager()
const styleTemplates = new StyleTemplates()
const mermaidHandDrawn = new MermaidHandDrawn()
const runtimeBridge = new RuntimeBridge()
const assetResolver = new AssetResolver(runtimeBridge)
const imageConverter = new ImageConverter()
const platformAdapter = new PlatformAdapter({ runtimeBridge, assetResolver, imageConverter, styleTemplates })
const longImageExporter = new LongImageExporter()
const iosTemplates = new IOSTemplates()
const exportComposer = new ExportComposer({ imageConverter })
const wordExporter = new WordExporter()
const formulaConverter = new FormulaConverter()
const markdownRenderer = new MarkdownRenderer({ assetResolver, formulaConverter })
const documentSurfaceRenderer = new DocumentSurfaceRenderer({ mermaidHandDrawn })

const hasThemeMethod = (methodName) => {
  return typeof themeManager?.[methodName] === 'function'
}

const applyDarkModeFallback = (enabled) => {
  const value = Boolean(enabled)
  document.documentElement.classList.toggle('mdspark-dark', value)
  document.body?.classList.toggle('mdspark-dark', value)
  localStorage.setItem('mdspark-dark-mode', JSON.stringify(value))
}

// 计算属性
const markdownSource = computed(() => String(markdown.value ?? ''))

const previewHTML = computed(() => {
  return markdownRenderer.render(markdownSource.value)
})

const wordCount = computed(() => {
  const text = markdownSource.value.trim()
  return text ? text.split(/\s+/).length : 0
})

const currentStyleName = computed(() => {
  const matched = availableStyles.value.find(style => style.id === selectedStyle.value)
  return matched?.name || '默认'
})

const showCopyFeedback = (message, tone = 'success') => {
  copyFeedback.value = {
    visible: true,
    message,
    tone
  }
  if (copyFeedbackTimer) {
    clearTimeout(copyFeedbackTimer)
  }
  copyFeedbackTimer = setTimeout(() => {
    copyFeedback.value.visible = false
  }, 2200)
}

const runtimeModeLabel = computed(() => {
  return {
    desktop: '桌面模式',
    'web-fs': 'Web 文件夹模式',
    web: 'Web 模式'
  }[runtimeMode.value] || 'Web 模式'
})

const createExportDocument = async (options = {}) => {
  const merged = {
    targetWidth: 1080,
    className: 'mdspark-export-root',
    ...options
  }

  const { root, cleanup } = documentSurfaceRenderer.createDetachedRoot({
    width: merged.targetWidth,
    className: merged.className
  })

  try {
    await documentSurfaceRenderer.renderInto(root, previewHTML.value, previewOptions.value)
    const exportRoot = await exportComposer.buildMixedExport(root, merged)
    return { exportRoot, cleanup }
  } catch (error) {
    cleanup()
    throw error
  }
}

const createInlineStyledExportHtml = (exportRoot) => {
  const clone = exportRoot.cloneNode(true)
  platformAdapter.inlineComputedStyles(exportRoot, clone)
  return clone.outerHTML
}

// Provide 给子组件
provide('markdown', markdown)
provide('previewHTML', previewHTML)
provide('themeManager', themeManager)
provide('projectManager', projectManager)
provide('styleTemplates', styleTemplates)
provide('mermaidHandDrawn', mermaidHandDrawn)
provide('platformAdapter', platformAdapter)
provide('longImageExporter', longImageExporter)
provide('previewOptions', previewOptions)
provide('fontSettings', fontSettings)
provide('selectedStyle', selectedStyle)

// 方法
const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
  if (hasThemeMethod('setDarkMode')) {
    themeManager.setDarkMode(isDarkMode.value)
  } else {
    applyDarkModeFallback(isDarkMode.value)
  }
}

const toggleSettings = () => {
  showSettings.value = !showSettings.value
}

const togglePreview = () => {
  previewWidth.value = previewWidth.value === '50%' ? '100%' : '50%'
}

const copyToPlatform = async (platform) => {
  currentPlatform.value = platform
  const { exportRoot, cleanup } = await createExportDocument({ targetWidth: 1080 })
  try {
    await platformAdapter.copyTo(platform, exportRoot, { includePreviewImage: false })
    showCopyFeedback(`已复制到${platformAdapter.getPlatformName(platform)}，请直接去目标平台粘贴`, 'success')
  } catch (error) {
    showCopyFeedback(`复制失败：${error?.message || '未知错误'}`, 'error')
    throw error
  } finally {
    cleanup()
  }
}

const copyJuejinRichtext = async () => {
  const hintKey = 'mdspark-juejin-richtext-hint-seen'
  if (!juejinRichtextHintSeen.value) {
    const alreadySeen = localStorage.getItem(hintKey) === 'true'
    if (!alreadySeen) {
      showCopyFeedback('请确保你已在平台上使用了富文本模式', 'success')
      localStorage.setItem(hintKey, 'true')
    }
    juejinRichtextHintSeen.value = true
  }

  await copyToPlatform('juejinRichtext')
}

const copyMarkdownOnly = async (platform = 'markdown') => {
  currentPlatform.value = platform
  const text = platform === 'juejin-markdown'
    ? markdownSource.value.replace(/```svg\s*([\s\S]*?)```/g, () => '\n> [SVG 图当前不支持直接粘贴到掘金，请先导出 PNG 后手动上传]\n')
    : markdownSource.value

  if (runtimeBridge?.copyRichContent) {
    const copied = await runtimeBridge.copyRichContent({ text })
    if (copied) {
      showCopyFeedback('已复制 Markdown，请去掘金直接粘贴', 'success')
      return
    }
  }

  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    showCopyFeedback('已复制 Markdown，请去掘金直接粘贴', 'success')
    return
  }

  showCopyFeedback('复制失败：当前环境不支持剪贴板', 'error')
  throw new Error('Clipboard API not available')
}

const exportLastCopyDebug = () => {
  let payload = null
  if (typeof window !== 'undefined') {
    payload = window.__MDSparkLastCopy
    if (!payload) {
      try {
        payload = JSON.parse(window.localStorage?.getItem('mdspark-last-copy') || 'null')
      } catch {
        payload = null
      }
    }
  }

  if (!payload?.html) {
    showCopyFeedback('当前还没有可导出的复制调试内容，请先点击一次平台复制', 'error')
    return
  }

  const serialized = payload?.htmlForAdapt || payload?.adaptedHtml
    ? JSON.stringify(payload, null, 2)
    : payload.html
  const blob = new Blob([serialized], { type: payload?.htmlForAdapt || payload?.adaptedHtml ? 'application/json' : 'text/html' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = payload?.htmlForAdapt || payload?.adaptedHtml
    ? `mdspark-copy-debug-${payload.platform || 'unknown'}.json`
    : `mdspark-copy-debug-${payload.platform || 'unknown'}.html`
  link.click()
  URL.revokeObjectURL(url)
  showCopyFeedback('已导出最后一次复制的 HTML 调试文件', 'success')
}

const exportLongImage = async () => {
  const { exportRoot, cleanup } = await createExportDocument({ targetWidth: 1080 })
  try {
    let result
    if (selectedTemplate.value && selectedTemplate.value !== 'default') {
      result = await longImageExporter.exportWithTemplate(exportRoot, selectedTemplate.value, { targetWidth: 1080 })
    } else if (longImageMode.value === 'sliced') {
      result = await longImageExporter.exportSliced(exportRoot, { ...longImageExporter.defaultOptions, targetWidth: 1080 })
    } else {
      result = await longImageExporter.export(exportRoot, { targetWidth: 1080 })
    }

    const dataUrls = Array.isArray(result) ? result : [result]
    dataUrls.forEach((dataUrl, index) => {
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = dataUrls.length > 1 ? `长图导出-${index + 1}.png` : '长图导出.png'
      link.click()
    })
  } finally {
    cleanup()
  }
}

const exportPDF = async () => {
  const { exportRoot, cleanup } = await createExportDocument({ targetWidth: 1080 })
  try {
    const exportHtml = createInlineStyledExportHtml(exportRoot)
    const result = await runtimeBridge.exportPDF({
      defaultPath: `${projectName.value || 'MDSpark-export'}.pdf`,
      html: exportHtml,
      title: projectName.value || 'MDSpark Export'
    })
    if (result?.success) return

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>${projectName.value || 'MDSpark Export'}</title>
          <style>
            html, body { margin: 0; padding: 0; background: #fff; }
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            img { max-width: 100%; height: auto; }
            pre { background: #f6f8fa; padding: 16px; border-radius: 6px; overflow-x: auto; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          </style>
        </head>
        <body>${exportHtml}</body>
        </html>
      `)
      printWindow.document.close()
      printWindow.onload = () => {
        printWindow.print()
      }
    }
  } finally {
    cleanup()
  }
}

const exportWord = async () => {
  const { exportRoot, cleanup } = await createExportDocument({ targetWidth: 1080 })
  try {
    await wordExporter.export(exportRoot, {
      fileName: `${projectName.value || 'MDSpark-export'}.docx`,
      title: projectName.value || 'MDSpark Export'
    })
  } finally {
    cleanup()
  }
}

const exportMarkdown = () => {
  const blob = new Blob([markdownSource.value], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = '导出.md'
  link.click()
  URL.revokeObjectURL(url)
}

const applyCurrentFonts = () => {
  styleTemplates.applyFontSelection(fontSettings.value)
}

const applyThemeDefaultFonts = (themeId) => {
  const defaults = styleTemplates.getThemeDefaultFontSelection(themeId)
  fontSettings.value = {
    pairingId: defaults.pairingId,
    headingId: defaults.headingId,
    bodyId: defaults.bodyId,
    codeId: defaults.codeId,
    headingWeight: defaults.headingWeight,
    bodyWeight: defaults.bodyWeight,
    codeWeight: defaults.codeWeight
  }
}

const pushHistory = (value) => {
  if (isApplyingHistory.value) return
  const stack = historyStack.value
  if (stack[stack.length - 1] === value) return
  historyStack.value = [...stack.slice(-99), value]
}

const undoEdit = () => {
  if (historyStack.value.length <= 1) return
  isApplyingHistory.value = true
  const stack = [...historyStack.value]
  const current = stack.pop()
  futureStack.value = [current, ...futureStack.value].slice(0, 100)
  const previous = stack[stack.length - 1] ?? ''
  historyStack.value = stack
  markdown.value = previous
  queueMicrotask(() => {
    isApplyingHistory.value = false
  })
}

const redoEdit = () => {
  if (!futureStack.value.length) return
  isApplyingHistory.value = true
  const [next, ...rest] = futureStack.value
  futureStack.value = rest
  markdown.value = next
  historyStack.value = [...historyStack.value, next].slice(-100)
  queueMicrotask(() => {
    isApplyingHistory.value = false
  })
}

const formatBold = () => {
  // TODO: 实现格式化
  console.log('加粗')
}

const formatItalic = () => {
  console.log('斜体')
}

const formatCode = () => {
  console.log('代码')
}

const zoomIn = () => {
  // TODO: 实现缩放
  console.log('放大')
}

const zoomOut = () => {
  console.log('缩小')
}

const startResize = (e) => {
  // TODO: 实现面板大小调整
  console.log('开始调整大小')
}

const selectProject = (projectId) => {
  isHydratingProject.value = true
  const loaded = projectManager.loadProject(projectId)
  const project = loaded ? projectManager.getCurrentProject() : null

  if (project) {
    currentProjectId.value = project.id
    markdown.value = String(project.markdown ?? '')
    projectName.value = project.name
    selectedStyle.value = project.settings?.theme || selectedStyle.value
    previewOptions.value = {
      ...previewOptions.value,
      diagramMode: project.settings?.diagramMode || previewOptions.value.diagramMode,
      svgMode: project.settings?.svgMode || previewOptions.value.svgMode,
      codeBlockStyle: project.settings?.codeBlockStyle || previewOptions.value.codeBlockStyle
    }
    const hasExplicitFonts = Boolean(
      project.settings?.fontPairing ||
      project.settings?.headingFont ||
      project.settings?.bodyFont ||
      project.settings?.codeFont
    )

    if (hasExplicitFonts) {
      fontSettings.value = {
        pairingId: project.settings?.fontPairing || fontSettings.value.pairingId,
        headingId: project.settings?.headingFont || fontSettings.value.headingId,
        bodyId: project.settings?.bodyFont || fontSettings.value.bodyId,
        codeId: project.settings?.codeFont || fontSettings.value.codeId,
        headingWeight: project.settings?.headingWeight || fontSettings.value.headingWeight,
        bodyWeight: project.settings?.bodyWeight || fontSettings.value.bodyWeight,
        codeWeight: project.settings?.codeWeight || fontSettings.value.codeWeight
      }
    } else {
      applyThemeDefaultFonts(selectedStyle.value)
    }
    applyCurrentFonts()
    historyStack.value = [markdown.value]
    futureStack.value = []
    assetResolver.setCurrentProject(project)
  }

  queueMicrotask(() => {
    isHydratingProject.value = false
  })
}

const createNewProject = () => {
  const newProject = projectManager.createProject('新项目')
  projects.value = projectManager.getProjects()
  selectProject(newProject.id)
}

const openProjectFolder = async () => {
  try {
    const project = await projectManager.openProjectFolder(runtimeBridge)
    if (!project) return

    projects.value = projectManager.getProjects()
    selectProject(project.id)
    runtimeMode.value = runtimeBridge.getMode()
  } catch (error) {
    console.error('打开项目目录失败:', error)
  }
}

const saveProjectFolder = async () => {
  try {
    await projectManager.saveCurrentProjectToDirectory(runtimeBridge)
  } catch (error) {
    console.error('保存项目目录失败:', error)
  }
}

// 初始化
onMounted(() => {
  runtimeMode.value = runtimeBridge.getMode()

  if (hasThemeMethod('loadDarkMode')) {
    isDarkMode.value = Boolean(themeManager.loadDarkMode())
  } else {
    isDarkMode.value = false
    applyDarkModeFallback(false)
  }

  // 加载主题设置
  if (hasThemeMethod('loadTheme')) {
    selectedStyle.value = themeManager.loadTheme()
  }

  juejinRichtextHintSeen.value = localStorage.getItem('mdspark-juejin-richtext-hint-seen') === 'true'

  availableTemplates.value = iosTemplates.getTemplates()
  availableStyles.value = styleTemplates.getTemplateNames()
  platformAdapter.setStyleTemplates(styleTemplates)
  styleTemplates.applyTemplate(selectedStyle.value)

  // 初始化项目管理器
  projectManager.init()
  
  // 加载项目列表
  projects.value = projectManager.getProjects()
  
  // 设置当前项目
  if (projects.value.length > 0) {
    selectProject(projects.value[0].id)
  } else {
    applyThemeDefaultFonts(selectedStyle.value)
    applyCurrentFonts()
    pushHistory(markdownSource.value)
  }
})

watch(selectedStyle, (styleId) => {
  styleTemplates.applyTemplate(styleId)
  if (!isHydratingProject.value) {
    applyThemeDefaultFonts(styleId)
  }
  applyCurrentFonts()
  themeManager.applyTheme(styleId)
  themeManager.saveTheme()

  const project = projectManager.getCurrentProject()
  if (project) {
    projectManager.saveProject({
      settings: {
        ...project.settings,
        theme: styleId
      }
    })
  }
})

watch(markdownSource, (value) => {
  pushHistory(value)
  if (!isApplyingHistory.value) {
    futureStack.value = []
  }
  if (projectManager.getCurrentProject()) {
    projectManager.saveProject({ markdown: value })
  }
})

watch(fontSettings, (value) => {
  applyCurrentFonts()

  const project = projectManager.getCurrentProject()
  if (project) {
    projectManager.saveProject({
      settings: {
        ...project.settings,
        fontPairing: value.pairingId,
        headingFont: value.headingId,
        bodyFont: value.bodyId,
        codeFont: value.codeId,
        headingWeight: value.headingWeight,
        bodyWeight: value.bodyWeight,
        codeWeight: value.codeWeight
      }
    })
  }
}, { deep: true })

watch(previewOptions, (value) => {
  const project = projectManager.getCurrentProject()
  if (project) {
    projectManager.saveProject({
      settings: {
        ...project.settings,
        diagramMode: value.diagramMode,
        svgMode: value.svgMode,
        codeBlockStyle: value.codeBlockStyle
      }
    })
  }
}, { deep: true })

watch(isDarkMode, (value) => {
  document.documentElement.dataset.mdsparkMode = value ? 'dark' : 'light'
})
</script>

<template>
  <div class="app" :class="{ 'dark-mode': isDarkMode }">
    <transition name="copy-feedback-fade">
      <div v-if="copyFeedback.visible" class="copy-feedback" :class="`copy-feedback--${copyFeedback.tone}`">
        {{ copyFeedback.message }}
      </div>
    </transition>

    <!-- 标题栏 -->
    <header class="title-bar">
      <div class="title-left">
        <span class="app-icon">⚡</span>
        <span class="app-name">MDSpark</span>
        <span class="project-name">{{ projectName }}</span>
      </div>
      <div class="title-menu">
        <span class="menu-badge">{{ runtimeModeLabel }}</span>
      </div>
      <div class="title-right">
        <button class="theme-toggle" @click="toggleDarkMode">
          {{ isDarkMode ? '☀️' : '🌙' }}
        </button>
      </div>
    </header>

    <!-- 功能区 -->
    <div class="ribbon">
      <div class="ribbon-group ribbon-group-project">
        <span class="group-title">项目文件</span>
        <div class="group-content">
          <button class="ribbon-btn" @click="createNewProject">新建</button>
          <button class="ribbon-btn" @click="openProjectFolder" :disabled="!runtimeBridge.canOpenProjectFolder()">打开目录</button>
          <button class="ribbon-btn" @click="saveProjectFolder">保存目录</button>
        </div>
      </div>

      <div class="ribbon-group">
        <span class="group-title">编辑</span>
        <div class="group-content">
          <button class="ribbon-btn" @click="undoEdit" :disabled="historyStack.length <= 1">撤回</button>
          <button class="ribbon-btn" @click="redoEdit" :disabled="!futureStack.length">重做</button>
        </div>
      </div>

      <div class="ribbon-group ribbon-group-platforms">
        <span class="group-title">发布 / 复制</span>
        <div class="group-content">
          <button class="ribbon-btn ribbon-btn-platform" @click="copyToPlatform('wechat')">微信</button>
          <button class="ribbon-btn ribbon-btn-platform" @click="copyToPlatform('bilibili')">B站</button>
          <button class="ribbon-btn ribbon-btn-platform" @click="copyToPlatform('zhihu')">知乎</button>
          <button class="ribbon-btn ribbon-btn-platform" @click="copyJuejinRichtext">掘金（富文本）</button>
          <button class="ribbon-btn ribbon-btn-markdown" @click="copyMarkdownOnly('juejin-markdown')">掘金 / Markdown</button>
          <button class="ribbon-btn" @click="exportLastCopyDebug">导出调试HTML</button>
        </div>
      </div>
      
      <div class="ribbon-group ribbon-group-export">
        <span class="group-title">导出文件</span>
        <div class="group-content">
          <button class="ribbon-btn" @click="exportLongImage">长图</button>
          <button class="ribbon-btn" @click="exportPDF">PDF</button>
          <button class="ribbon-btn" @click="exportWord">Word</button>
          <button class="ribbon-btn" @click="exportMarkdown">Markdown</button>
        </div>
      </div>
      
      <div class="ribbon-group">
        <span class="group-title">长图模式</span>
        <div class="group-content">
          <select v-model="longImageMode" class="ribbon-select">
            <option value="single">单张长图</option>
            <option value="sliced">自动切片</option>
          </select>
        </div>
      </div>

      <div class="ribbon-group">
        <span class="group-title">风格</span>
        <div class="group-content">
            <select v-model="selectedStyle" class="ribbon-select">
              <option v-for="style in availableStyles" :key="style.id" :value="style.id">
                {{ style.name }}
              </option>
            </select>
        </div>
      </div>
      
      <div class="ribbon-group">
        <span class="group-title">导出模板</span>
        <div class="group-content">
          <select v-model="selectedTemplate" class="ribbon-select">
            <option value="default">默认</option>
            <option v-for="template in availableTemplates" :key="template.id" :value="template.id">
              {{ template.name }}
            </option>
          </select>
        </div>
      </div>
      
      <div class="ribbon-group">
        <span class="group-title">视图</span>
        <div class="group-content">
          <button class="ribbon-btn" @click="toggleSettings">设置</button>
          <button class="ribbon-btn" @click="togglePreview">预览</button>
        </div>
      </div>
    </div>

    <!-- 主体区域 -->
    <div class="workspace">
      <!-- 侧边栏 -->
      <aside class="sidebar" :class="{ collapsed: sidebarCollapsed }">
        <div class="sidebar-header">
          <h3>项目</h3>
          <button class="collapse-btn" @click="sidebarCollapsed = !sidebarCollapsed">
            {{ sidebarCollapsed ? '▶' : '◀' }}
          </button>
        </div>
        <div class="sidebar-content" v-if="!sidebarCollapsed">
          <div class="project-list">
            <div 
              v-for="project in projects" 
              :key="project.id" 
              class="project-item"
              :class="{ active: project.id === currentProjectId }"
              @click="selectProject(project.id)"
            >
              {{ project.name }}
            </div>
          </div>
          <button class="new-project-btn" @click="createNewProject">+ 新建项目</button>
        </div>
      </aside>

      <!-- 编辑器 -->
      <div class="editor-panel">
        <div class="panel-header">
          <span>编辑器</span>
          <div class="panel-tools">
            <button class="panel-tool-btn" @click="undoEdit" :disabled="historyStack.length <= 1">↶</button>
            <button class="panel-tool-btn" @click="redoEdit" :disabled="!futureStack.length">↷</button>
            <button class="panel-tool-btn" @click="formatBold">B</button>
            <button class="panel-tool-btn" @click="formatItalic">I</button>
            <button class="panel-tool-btn" @click="formatCode">{'<>'}</button>
          </div>
        </div>
        <div class="editor-content">
          <Editor v-model="markdown" @undo="undoEdit" @redo="redoEdit" />
        </div>
      </div>

      <!-- 分割线 -->
      <div class="resizer" @mousedown="startResize"></div>

      <!-- 预览面板 -->
      <div class="preview-panel" :style="{ width: previewWidth }">
        <div class="panel-header">
          <span>预览</span>
          <div class="panel-tools">
            <button class="panel-tool-btn" @click="zoomIn">+</button>
            <button class="panel-tool-btn" @click="zoomOut">-</button>
          </div>
        </div>
        <div class="preview-content">
          <Preview />
        </div>
      </div>

      <!-- 设置面板 -->
      <Settings v-if="showSettings" @close="showSettings = false" />
    </div>

    <!-- 状态栏 -->
    <footer class="status-bar">
      <div class="status-left">
        <span>就绪</span>
        <span class="status-divider">|</span>
        <span>字数: {{ wordCount }}</span>
        <span class="status-divider">|</span>
        <span>{{ runtimeModeLabel }}</span>
      </div>
      <div class="status-right">
        <span>MDSpark v1.0.0</span>
        <span class="status-divider">|</span>
        <span>风格: {{ currentStyleName }}</span>
        <span class="status-divider">|</span>
        <span>字体可手动覆写</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
   font-family: var(--mdspark-font-body, 'Noto Sans SC', sans-serif);
   background: var(--mdspark-shell-bg, #f5f5f5);
   color: var(--mdspark-shell-text, #333);
}

.app.dark-mode {
   background: var(--mdspark-shell-bg, #1e1e1e);
   color: var(--mdspark-shell-text, #e0e0e0);
}

.copy-feedback {
  position: fixed;
  top: 52px;
  right: 20px;
  z-index: 1200;
  min-width: 280px;
  max-width: 420px;
  padding: 12px 14px;
  border-radius: 12px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
  backdrop-filter: blur(10px);
}

.copy-feedback--success {
  background: rgba(16, 185, 129, 0.94);
  color: #fff;
}

.copy-feedback--error {
  background: rgba(220, 38, 38, 0.94);
  color: #fff;
}

.copy-feedback-fade-enter-active,
.copy-feedback-fade-leave-active {
  transition: all 0.2s ease;
}

.copy-feedback-fade-enter-from,
.copy-feedback-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* 标题栏 */
.title-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 32px;
   background: var(--mdspark-shell-accent, #0078d4);
   color: var(--mdspark-shell-accent-contrast, white);
  padding: 0 12px;
}

.title-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.app-icon {
  font-size: 16px;
}

.app-name {
  font-weight: 600;
}

.project-name {
  margin-left: 16px;
  opacity: 0.8;
}

.title-menu {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-badge {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  color: inherit;
  font-size: 12px;
  letter-spacing: 0.04em;
}

.title-right {
  display: flex;
  align-items: center;
}

.theme-toggle {
  background: none;
  border: none;
   color: inherit;
  font-size: 16px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 3px;
}

.theme-toggle:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* 功能区 */
.ribbon {
  background: var(--mdspark-shell-panel, #fff);
  border-bottom: 1px solid var(--mdspark-shell-border, #e0e0e0);
  padding: 10px 16px;
  display: flex;
  gap: 16px;
  overflow-x: auto;
  flex-wrap: wrap;
}

.dark-mode .ribbon {
   background: var(--mdspark-shell-panel, #2d2d30);
   border-bottom: 1px solid var(--mdspark-shell-border, #404040);
}

.ribbon-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: max-content;
  padding-right: 14px;
  border-right: 1px solid var(--mdspark-shell-border, #e0e0e0);
}

.ribbon-group:last-child {
  border-right: none;
  padding-right: 0;
}

.group-title {
   font-size: 12px;
   color: var(--mdspark-shell-muted, #666);
  font-weight: 500;
}

.dark-mode .group-title {
  color: #aaa;
}

.group-content {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.ribbon-btn {
  background: var(--mdspark-shell-button, #f3f3f3);
  border: 1px solid var(--mdspark-shell-border, #d0d0d0);
  padding: 7px 12px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  color: var(--mdspark-shell-button-text, #111);
  font-weight: 600;
}

.ribbon-btn-platform {
  background: color-mix(in srgb, var(--mdspark-shell-accent, #0078d4) 10%, var(--mdspark-shell-panel, #fff));
}

.ribbon-btn-markdown {
  border-style: dashed;
}

.ribbon-btn:disabled,
.panel-tool-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.dark-mode .ribbon-btn {
   background: var(--mdspark-shell-button, #3e3e42);
   border: 1px solid var(--mdspark-shell-border, #555);
   color: var(--mdspark-shell-button-text, #e0e0e0);
}

.ribbon-btn:hover {
   background: var(--mdspark-shell-button-hover, #e0e0e0);
}

.dark-mode .ribbon-btn:hover {
   background: var(--mdspark-shell-button-hover, #505055);
}

.ribbon-select {
  padding: 6px 8px;
  border: 1px solid var(--mdspark-shell-border, #d0d0d0);
  border-radius: 10px;
  background: var(--mdspark-shell-button, white);
  font-size: 13px;
  color: var(--mdspark-shell-button-text, #111);
}

.dark-mode .ribbon-select {
  background: #3e3e42;
  border: 1px solid #555;
  color: #e0e0e0;
}

/* 工作区 */
.workspace {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}

/* 侧边栏 */
.sidebar {
   width: 200px;
   background: var(--mdspark-shell-panel, #fff);
   border-right: 1px solid var(--mdspark-shell-border, #e0e0e0);
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
}

.dark-mode .sidebar {
  background: #252526;
  border-right: 1px solid #404040;
}

.sidebar.collapsed {
  width: 40px;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
   border-bottom: 1px solid var(--mdspark-shell-border, #e0e0e0);
}

.dark-mode .sidebar-header {
  border-bottom: 1px solid #404040;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 14px;
}

.collapse-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  font-size: 10px;
}

.sidebar-content {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
}

.project-item {
  padding: 8px;
  border-radius: 3px;
  cursor: pointer;
  font-size: 13px;
}

.project-item:hover {
   background: var(--mdspark-shell-button-hover, #f0f0f0);
}

.dark-mode .project-item:hover {
  background: #3e3e42;
}

.project-item.active {
   background: var(--mdspark-shell-accent, #0078d4);
   color: var(--mdspark-shell-accent-contrast, white);
}

.new-project-btn {
  width: 100%;
  padding: 8px;
   background: var(--mdspark-shell-button, #f3f3f3);
   border: 1px dashed var(--mdspark-shell-border, #d0d0d0);
   border-radius: 3px;
   cursor: pointer;
   color: var(--mdspark-shell-button-text, #111);
}

.dark-mode .new-project-btn {
  background: #3e3e42;
  border-color: #555;
  color: #e0e0e0;
}

/* 面板 */
.editor-panel, .preview-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 300px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
   background: var(--mdspark-shell-panel-soft, #f8f8f8);
   border-bottom: 1px solid var(--mdspark-shell-border, #e0e0e0);
  font-size: 13px;
  font-weight: 500;
}

.dark-mode .panel-header {
  background: #2d2d30;
  border-bottom: 1px solid #404040;
}

.panel-tools {
  display: flex;
  gap: 4px;
}

.panel-tool-btn {
   background: var(--mdspark-shell-button, #f3f3f3);
   border: 1px solid var(--mdspark-shell-border, #d0d0d0);
  padding: 4px 8px;
  border-radius: 3px;
  cursor: pointer;
  font-size: 12px;
   color: var(--mdspark-shell-button-text, #111);
}

.dark-mode .panel-tool-btn {
  background: #3e3e42;
  border-color: #555;
  color: #e0e0e0;
}

.editor-content, .preview-content {
  flex: 1;
  overflow: auto;
   background: var(--mdspark-shell-panel, white);
  padding: 20px;
}

.dark-mode .editor-content,
.dark-mode .preview-content {
  background: #1e1e1e;
}

/* 分割线 */
.resizer {
  width: 4px;
  background: #e0e0e0;
  cursor: col-resize;
}

.dark-mode .resizer {
  background: #404040;
}

.resizer:hover {
   background: var(--mdspark-shell-accent, #0078d4);
}

/* 状态栏 */
.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 24px;
   background: var(--mdspark-shell-accent, #0078d4);
   color: var(--mdspark-shell-accent-contrast, white);
  padding: 0 12px;
  font-size: 12px;
}

.status-left, .status-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-divider {
  opacity: 0.5;
}
</style>
