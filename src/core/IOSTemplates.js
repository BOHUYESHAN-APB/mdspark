/**
 * iOS 风格导出模板
 * 提供多种窗口样式，使导出的图片更美观
 */

class IOSTemplates {
  constructor() {
    this.templates = {
      'macos-window': {
        name: 'macOS 窗口',
        description: '带有圆角、阴影和标题栏的 macOS 窗口样式',
        width: 800,
        padding: 40,
        borderRadius: 12,
        shadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
        background: '#ffffff',
        titleBar: {
          height: 38,
          background: 'linear-gradient(180deg, #f8f8f8 0%, #e8e8e8 100%)',
          buttons: {
            close: '#ff5f56',
            minimize: '#ffbd2e',
            maximize: '#27c93f'
          },
          font: 'system-ui, -apple-system, sans-serif',
          fontSize: 13,
          color: '#4a4a4a'
        }
      },
      
      'iphone-screen': {
        name: 'iPhone 屏幕',
        description: 'iPhone 手机屏幕样式，带有状态栏和圆角',
        width: 375,
        height: 812,
        padding: 0,
        borderRadius: 40,
        shadow: '0 20px 60px rgba(0, 0, 0, 0.4)',
        background: '#ffffff',
        statusBar: {
          height: 44,
          background: '#000000',
          color: '#ffffff',
          font: 'system-ui, -apple-system, sans-serif',
          fontSize: 14,
          fontWeight: '600'
        },
        notch: {
          width: 158,
          height: 30,
          background: '#000000',
          borderRadius: '0 0 20px 20px'
        }
      },
      
      'ipad-screen': {
        name: 'iPad 屏幕',
        description: 'iPad 平板屏幕样式',
        width: 768,
        height: 1024,
        padding: 0,
        borderRadius: 20,
        shadow: '0 25px 80px rgba(0, 0, 0, 0.35)',
        background: '#ffffff',
        statusBar: {
          height: 24,
          background: '#f8f8f8',
          color: '#000000',
          font: 'system-ui, -apple-system, sans-serif',
          fontSize: 12
        }
      },
      
      'terminal-window': {
        name: '终端窗口',
        description: 'macOS 终端窗口样式',
        width: 700,
        padding: 0,
        borderRadius: 8,
        shadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
        background: '#1e1e1e',
        titleBar: {
          height: 38,
          background: 'linear-gradient(180deg, #3c3c3c 0%, #2c2c2c 100%)',
          buttons: {
            close: '#ff5f56',
            minimize: '#ffbd2e',
            maximize: '#27c93f'
          },
          font: 'monaco, monospace',
          fontSize: 13,
          color: '#ffffff'
        },
        terminalContent: {
          background: '#1e1e1e',
          color: '#ffffff',
          font: 'monaco, monospace',
          fontSize: 14,
          lineHeight: 1.5
        }
      },
      
      'glassmorphism': {
        name: '玻璃拟态',
        description: '半透明模糊效果的现代设计',
        width: 600,
        padding: 0,
        borderRadius: 24,
        shadow: '0 30px 60px rgba(0, 0, 0, 0.2)',
        background: 'rgba(255, 255, 255, 0.7)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.5)',
        contentPadding: 40
      }
    }
  }

  async ensureFontsReady() {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      try {
        await document.fonts.ready
      } catch (error) {
        console.warn('Waiting for fonts failed:', error)
      }
    }
  }

  /**
   * 获取所有模板
   * @returns {Array} 模板列表
   */
  getTemplates() {
    return Object.entries(this.templates).map(([id, template]) => ({
      id,
      name: template.name,
      description: template.description
    }))
  }

  /**
   * 获取模板配置
   * @param {string} templateId - 模板ID
   * @returns {object|null} 模板配置
   */
  getTemplate(templateId) {
    return this.templates[templateId] || null
  }

  /**
   * 应用模板到DOM元素
   * @param {HTMLElement} element - 要应用模板的DOM元素
   * @param {string} templateId - 模板ID
   * @returns {HTMLElement} 应用模板后的元素
   */
  applyTemplate(element, templateId) {
    const template = this.getTemplate(templateId)
    if (!template) return element

    const container = document.createElement('div')
    container.style.cssText = `
      position: relative;
      width: ${template.width || 'auto'}px;
      padding: ${template.padding || 0}px;
      border-radius: ${template.borderRadius || 0}px;
      box-shadow: ${template.shadow || 'none'};
      background: ${template.background || '#ffffff'};
      ${template.backdropFilter ? `backdrop-filter: ${template.backdropFilter};` : ''}
      ${template.border ? `border: ${template.border};` : ''}
      margin: 20px auto;
      overflow: hidden;
    `

    // 添加标题栏（如果需要）
    if (template.titleBar) {
      const titleBar = this.createTitleBar(template.titleBar)
      container.appendChild(titleBar)
    }

    // 添加状态栏（如果需要）
    if (template.statusBar) {
      const statusBar = this.createStatusBar(template.statusBar)
      container.appendChild(statusBar)
    }

    // 添加内容区域
    const content = document.createElement('div')
    content.style.cssText = `
      padding: ${template.contentPadding || 20}px;
      ${template.terminalContent ? `
        background: ${template.terminalContent.background};
        color: ${template.terminalContent.color};
        font-family: ${template.terminalContent.font};
        font-size: ${template.terminalContent.fontSize}px;
        line-height: ${template.terminalContent.lineHeight};
      ` : ''}
    `
    const clonedContent = element.cloneNode(true)
    content.innerHTML = clonedContent.innerHTML
    container.appendChild(content)

    return container
  }

  /**
   * 创建标题栏
   * @param {object} config - 标题栏配置
   * @returns {HTMLElement} 标题栏元素
   */
  createTitleBar(config) {
    const titleBar = document.createElement('div')
    titleBar.style.cssText = `
      height: ${config.height}px;
      background: ${config.background};
      display: flex;
      align-items: center;
      padding: 0 12px;
      gap: 8px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.1);
    `

    // 添加窗口按钮
    if (config.buttons) {
      const buttons = document.createElement('div')
      buttons.style.cssText = `
        display: flex;
        gap: 8px;
      `

      Object.values(config.buttons).forEach(color => {
        const button = document.createElement('div')
        button.style.cssText = `
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: ${color};
        `
        buttons.appendChild(button)
      })

      titleBar.appendChild(buttons)
    }

    // 添加标题
    const title = document.createElement('div')
    title.style.cssText = `
      flex: 1;
      text-align: center;
      font-family: ${config.font};
      font-size: ${config.fontSize}px;
      color: ${config.color};
    `
    title.textContent = 'MDSpark'
    titleBar.appendChild(title)

    return titleBar
  }

  /**
   * 创建状态栏
   * @param {object} config - 状态栏配置
   * @returns {HTMLElement} 状态栏元素
   */
  createStatusBar(config) {
    const statusBar = document.createElement('div')
    statusBar.style.cssText = `
      height: ${config.height}px;
      background: ${config.background};
      color: ${config.color};
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 16px;
      font-family: ${config.font};
      font-size: ${config.fontSize}px;
      font-weight: ${config.fontWeight || 'normal'};
    `

    const time = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    })
    statusBar.innerHTML = `
      <div>9:41</div>
      <div style="display: flex; gap: 4px;">
        <span>📶</span>
        <span>📶</span>
        <span>🔋</span>
      </div>
    `

    return statusBar
  }

  /**
   * 生成带模板的图片
   * @param {HTMLElement} contentElement - 内容元素
   * @param {string} templateId - 模板ID
   * @returns {Promise<string>} 图片Data URL
   */
  async generateTemplateImage(contentElement, templateId) {
    await this.ensureFontsReady()
    // 动态导入 dom-to-image-more
    const domToImage = await import('dom-to-image-more')
    
    const template = this.getTemplate(templateId)
    if (!template) {
      throw new Error(`Template ${templateId} not found`)
    }

    // 应用模板
    const templateElement = this.applyTemplate(contentElement, templateId)
    
    // 临时添加到DOM
    templateElement.style.position = 'absolute'
    templateElement.style.left = '-9999px'
    document.body.appendChild(templateElement)

    try {
      // 生成图片
      const dataUrl = await domToImage.toPng(templateElement, {
        quality: 0.95,
        backgroundColor: 'transparent',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        }
      })
      return dataUrl
    } finally {
      // 清理
      document.body.removeChild(templateElement)
    }
  }
}

export default IOSTemplates
