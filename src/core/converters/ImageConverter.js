/**
 * 图片转换器
 * 将 SVG、Mermaid 等转换为图片格式
 */

import mermaid from 'mermaid'
import domtoimage from 'dom-to-image-more'

export class ImageConverter {
  constructor() {
    this.mermaidInitialized = false
    this.initMermaid()
  }

  /**
   * 初始化 Mermaid
   */
  initMermaid() {
    if (!this.mermaidInitialized) {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'loose',
        flowchart: {
          useMaxWidth: false,
          htmlLabels: true,
          curve: 'basis',
        },
      })
      this.mermaidInitialized = true
    }
  }

  /**
   * 将 Mermaid 代码转换为图片
   * @param {string} code Mermaid 代码
   * @param {Object} options 选项
   * @returns {Promise<string>} Base64 图片字符串
   */
  async mermaidToImage(code, options = {}) {
    const {
      theme = 'default',
      width = 800,
      height = 600,
      backgroundColor = 'white',
      handDrawn = false, // 手绘风格
    } = options

    try {
      // 设置主题
      const themeConfig = this.getThemeConfig(theme, handDrawn)
      mermaid.initialize({
        ...themeConfig,
        startOnLoad: false,
      })

      const id = `mermaid-${Date.now()}`
      const { svg } = await mermaid.render(id, code)
      
      // 将 SVG 转换为图片
      return await this.svgToImage(svg, { width, height, backgroundColor })
    } catch (error) {
      console.error('Mermaid 渲染失败:', error)
      throw error
    }
  }

  /**
   * 获取 Mermaid 主题配置
   */
  getThemeConfig(theme, handDrawn) {
    const baseConfig = {
      theme: 'default',
      themeVariables: {},
    }

    if (handDrawn) {
      // 手绘风格配置
      return {
        theme: 'base',
        themeVariables: {
          primaryColor: '#f5f5f5',
          primaryTextColor: '#333',
          primaryBorderColor: '#666',
          lineColor: '#333',
          secondaryColor: '#f0f0f0',
          tertiaryColor: '#f9f9f9',
          fontFamily: '"Comic Sans MS", "Chalkboard SE", "Comic Neue", sans-serif',
          fontSize: '14px',
        },
        flowchart: {
          useMaxWidth: false,
          htmlLabels: true,
          curve: 'basis',
        },
      }
    }

    switch (theme) {
      case 'minimal':
        return {
          theme: 'neutral',
          themeVariables: {
            primaryColor: '#f0f0f0',
            primaryTextColor: '#333',
            lineColor: '#666',
          },
        }
      case 'tech':
        return {
          theme: 'dark',
          themeVariables: {
            primaryColor: '#4a90e2',
            primaryTextColor: 'white',
            lineColor: '#4a90e2',
          },
        }
      default:
        return baseConfig
    }
  }

  /**
   * 将 SVG 元素转换为图片
   * @param {SVGElement|string} svg SVG 元素或字符串
   * @param {Object} options 选项
   * @returns {Promise<string>} Base64 图片字符串
   */
  async svgToImage(svg, options = {}) {
    const {
      width = 800,
      height = 600,
      backgroundColor = 'white',
      format = 'png', // png, jpeg, svg
    } = options

    try {
      // 创建临时容器
      const container = document.createElement('div')
      container.style.position = 'absolute'
      container.style.left = '-9999px'
      container.style.top = '-9999px'
      container.style.width = `${width}px`
      container.style.height = `${height}px`
      container.style.backgroundColor = backgroundColor
      container.style.overflow = 'hidden'

      // 如果是字符串，创建 SVG 元素
      if (typeof svg === 'string') {
        container.innerHTML = svg
      } else {
        container.appendChild(svg.cloneNode(true))
      }

      document.body.appendChild(container)

      let result
      if (format === 'svg') {
        // 直接返回 SVG 字符串
        result = container.innerHTML
      } else {
        // 转换为图片
        const dataUrl = await domtoimage.toPng(container, {
          quality: 0.9,
          bgcolor: backgroundColor,
        })
        result = dataUrl
      }

      document.body.removeChild(container)
      return result
    } catch (error) {
      console.error('SVG 转图片失败:', error)
      throw error
    }
  }

  /**
   * 将任意 DOM 元素转换为图片
   * @param {HTMLElement} element DOM 元素
   * @param {Object} options 选项
   * @returns {Promise<string>} Base64 图片字符串
   */
  async domToImage(element, options = {}) {
    const {
      format = 'png',
      quality = 0.9,
      backgroundColor = 'white',
      width = null,
      height = null,
    } = options

    try {
      const style = {}
      if (width) style.width = `${width}px`
      if (height) style.height = `${height}px`

      const dataUrl = await domtoimage.toPng(element, {
        quality,
        bgcolor: backgroundColor,
        style,
      })

      return dataUrl
    } catch (error) {
      console.error('DOM 转图片失败:', error)
      throw error
    }
  }

  /**
   * Base64 转 Blob
   */
  base64ToBlob(base64, mimeType = 'image/png') {
    const byteCharacters = atob(base64.split(',')[1])
    const byteNumbers = new Array(byteCharacters.length)
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    
    const byteArray = new Uint8Array(byteNumbers)
    return new Blob([byteArray], { type: mimeType })
  }
}

export default ImageConverter