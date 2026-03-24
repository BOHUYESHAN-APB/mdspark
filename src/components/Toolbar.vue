<script setup>
import { ref, inject, computed } from 'vue'
import { PlatformAdapter, LongImageExporter, FormulaConverter } from '../core'

const emit = defineEmits(['toggle-settings'])

// 注入预览HTML和Markdown
const previewHTML = inject('previewHTML', ref(''))
const markdown = inject('markdown', ref(''))
const styleTemplates = inject('styleTemplates')

const platformAdapter = new PlatformAdapter()
const longImageExporter = new LongImageExporter()
const formulaConverter = new FormulaConverter()

// 应用风格模板
const applyStyle = () => {
  if (styleTemplates) {
    styleTemplates.applyTemplate(selectedStyle.value)
  }
}

// 风格选择
const selectedStyle = ref('default')
const styleOptions = computed(() => {
  if (!styleTemplates) return []
  return styleTemplates.getTemplateNames()
})

// 复制到平台
const copyToPlatform = async (platform) => {
  try {
    const html = previewHTML.value
    if (!html) {
      alert('没有内容可复制')
      return
    }
    
    // 适配平台
    const adaptedHTML = platformAdapter.adapt(html, platform)
    
    // 复制到剪贴板
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([adaptedHTML], { type: 'text/html' }),
        'text/plain': new Blob([adaptedHTML.replace(/<[^>]*>/g, '')], { type: 'text/plain' })
      })
    ])
    
    alert(`已复制到${platformAdapter.getPlatformName(platform)}`)
  } catch (error) {
    console.error('Copy error:', error)
    alert('复制失败: ' + error.message)
  }
}

// 导出长图
const exportLongImage = async () => {
  try {
    const previewElement = document.querySelector('.preview-content')
    if (!previewElement) {
      alert('找不到预览区域')
      return
    }
    
    const dataUrl = await longImageExporter.export(previewElement, {
      format: 'png',
      quality: 0.9,
      backgroundColor: '#ffffff'
    })
    
    // 下载图片
    const link = document.createElement('a')
    link.download = 'mdspark-long-image.png'
    link.href = dataUrl
    link.click()
    
    alert('长图导出成功')
  } catch (error) {
    console.error('Export long image error:', error)
    alert('长图导出失败: ' + error.message)
  }
}

// 导出 PDF
const exportPDF = async () => {
  try {
    const previewElement = document.querySelector('.preview-content')
    if (!previewElement) {
      alert('找不到预览区域')
      return
    }
    
    // 使用浏览器打印功能
    const printWindow = window.open('', '_blank')
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>MDSpark PDF Export</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 2rem; }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        ${previewElement.innerHTML}
      </body>
      </html>
    `)
    printWindow.document.close()
    
    // 等待加载完成后打印
    setTimeout(() => {
      printWindow.print()
    }, 500)
  } catch (error) {
    console.error('Export PDF error:', error)
    alert('PDF 导出失败: ' + error.message)
  }
}

// 导出 Word
const exportWord = () => {
  try {
    const html = previewHTML.value
    if (!html) {
      alert('没有内容可导出')
      return
    }
    
    // 创建 Word 文档（HTML 格式）
    const wordContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; }
          h1 { color: #333; }
          pre { background: #f5f5f5; padding: 1rem; }
          code { background: #f5f5f5; padding: 0.2rem; }
        </style>
      </head>
      <body>
        ${html}
      </body>
      </html>
    `
    
    const blob = new Blob([wordContent], { type: 'application/msword' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = 'mdspark-document.doc'
    link.href = url
    link.click()
    URL.revokeObjectURL(url)
    
    alert('Word 文档导出成功')
  } catch (error) {
    console.error('Export Word error:', error)
    alert('Word 导出失败: ' + error.message)
  }
}

// 导出纯文本
const exportPlainText = () => {
  try {
    const text = markdown.value
    if (!text) {
      alert('没有内容可导出')
      return
    }
    
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = 'mdspark-content.md'
    link.href = url
    link.click()
    URL.revokeObjectURL(url)
    
    alert('Markdown 文件导出成功')
  } catch (error) {
    console.error('Export plain text error:', error)
    alert('导出失败: ' + error.message)
  }
}
</script>

<template>
  <div class="toolbar">
    <div class="toolbar-group">
      <button @click="copyToPlatform('wechat')" title="复制到微信公众号">微信</button>
      <button @click="copyToPlatform('zhihu')" title="复制到知乎">知乎</button>
      <button @click="copyToPlatform('juejin')" title="复制到稀土掘金">掘金</button>
      <button @click="copyToPlatform('default')" title="复制到剪贴板">通用</button>
    </div>
    
    <div class="toolbar-group">
      <select v-model="selectedStyle" @change="applyStyle" class="style-select" title="选择风格模板">
        <option v-for="option in styleOptions" :key="option.id" :value="option.id">
          {{ option.name }}
        </option>
      </select>
    </div>
    
    <div class="toolbar-group">
      <button @click="exportLongImage" title="导出长图">长图</button>
      <button @click="exportPDF" title="导出 PDF">PDF</button>
      <button @click="exportWord" title="导出 Word">Word</button>
      <button @click="exportPlainText" title="导出 Markdown">MD</button>
    </div>
    
    <div class="toolbar-group">
      <button @click="$emit('toggle-settings')" title="设置">⚙️</button>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  gap: 1rem;
  padding: 0.5rem 1rem;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
  align-items: center;
}

.toolbar-group {
  display: flex;
  gap: 0.5rem;
  padding: 0 0.5rem;
  border-right: 1px solid #e0e0e0;
}

.toolbar-group:last-child {
  border-right: none;
  margin-left: auto;
}

button {
  padding: 0.5rem 1rem;
  background-color: #4a90e2;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background-color 0.2s;
  white-space: nowrap;
}

button:hover {
  background-color: #357abd;
}

button:active {
  background-color: #2a5c8a;
}

button[title] {
  position: relative;
}

button[title]:hover::after {
  content: attr(title);
  position: absolute;
  bottom: -30px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #333;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  z-index: 1000;
}

.style-select {
  padding: 0.5rem 1rem;
  background-color: #4a90e2;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background-color 0.2s;
  white-space: nowrap;
}

.style-select:hover {
  background-color: #357abd;
}

.style-select:focus {
  outline: 2px solid #357abd;
  outline-offset: 2px;
}
</style>