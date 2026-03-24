/**
 * 平台适配器
 * 为不同平台生成优化的富文本内容
 */

import juice from 'juice'

export class PlatformAdapter {
  constructor() {
    this.platforms = {
      wechat: this.createWechatAdapter(),
      zhihu: this.createZhihuAdapter(),
      juejin: this.createJuejinAdapter(),
      default: this.createDefaultAdapter(),
    }
  }

  /**
   * 为指定平台适配 HTML
   * @param {string} html 原始 HTML
   * @param {string} platform 平台名称
   * @returns {string} 适配后的 HTML
   */
  adapt(html, platform = 'default') {
    const adapter = this.platforms[platform] || this.platforms.default
    return adapter(html)
  }

  /**
   * 微信公众号适配器
   */
  createWechatAdapter() {
    return (html) => {
      // 1. 内联样式
      let adapted = juice(html, {
        applyStyleTags: true,
        removeStyleTags: false,
        preserveFontFaces: true,
      })

      // 2. 过滤不支持的 CSS 属性
      adapted = this.filterUnsupportedCSS(adapted, ['position', 'float', 'display:flex'])
      
      // 3. 处理代码块
      adapted = this.processCodeBlocks(adapted, {
        backgroundColor: '#f5f5f5',
        padding: '1em',
        borderRadius: '4px',
        overflow: 'auto',
      })

      // 4. 优化链接显示
      adapted = this.optimizeLinks(adapted)

      // 5. 处理图片（微信需要先上传）
      adapted = this.processImages(adapted)

      return adapted
    }
  }

  /**
   * 知乎适配器
   */
  createZhihuAdapter() {
    return (html) => {
      let adapted = juice(html, {
        applyStyleTags: true,
        removeStyleTags: false,
      })

      // 知乎支持更多 CSS，但需要特定格式
      adapted = this.processCodeBlocks(adapted, {
        backgroundColor: '#f6f8fa',
        padding: '1em',
        borderRadius: '3px',
        border: '1px solid #e1e4e8',
      })

      return adapted
    }
  }

  /**
   * 掘金适配器
   */
  createJuejinAdapter() {
    return (html) => {
      // 掘金支持大部分标准 CSS
      return juice(html, {
        applyStyleTags: true,
        removeStyleTags: false,
      })
    }
  }

  /**
   * 默认适配器
   */
  createDefaultAdapter() {
    return (html) => {
      return juice(html, {
        applyStyleTags: true,
        removeStyleTags: false,
      })
    }
  }

  /**
   * 过滤不支持的 CSS 属性
   */
  filterUnsupportedCSS(html, unsupportedProps) {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const elements = doc.querySelectorAll('*')

    elements.forEach(el => {
      const style = el.getAttribute('style')
      if (style) {
        unsupportedProps.forEach(prop => {
          const regex = new RegExp(`${prop}\\s*:[^;]+;?`, 'gi')
          style.replace(regex, '')
        })
        el.setAttribute('style', style)
      }
    })

    return doc.body.innerHTML
  }

  /**
   * 处理代码块
   */
  processCodeBlocks(html, styles) {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const codeBlocks = doc.querySelectorAll('pre code, pre')

    codeBlocks.forEach(block => {
      const style = block.getAttribute('style') || ''
      const newStyle = Object.entries(styles)
        .map(([key, value]) => `${key}: ${value}`)
        .join('; ')
      
      block.setAttribute('style', `${style}; ${newStyle}`.trim())
    })

    return doc.body.innerHTML
  }

  /**
   * 优化链接显示
   */
  optimizeLinks(html) {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const links = doc.querySelectorAll('a')

    links.forEach(link => {
      // 微信公众号中链接需要特殊处理
      link.setAttribute('target', '_blank')
      link.setAttribute('rel', 'noopener noreferrer')
      
      // 添加样式
      const style = link.getAttribute('style') || ''
      link.setAttribute('style', `${style}; color: #3f51b5; text-decoration: none;`.trim())
    })

    return doc.body.innerHTML
  }

  /**
   * 处理图片
   */
  processImages(html) {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const images = doc.querySelectorAll('img')

    images.forEach(img => {
      // 确保图片有 alt 属性
      if (!img.getAttribute('alt')) {
        img.setAttribute('alt', '图片')
      }
      
      // 添加样式
      const style = img.getAttribute('style') || ''
      img.setAttribute('style', `${style}; max-width: 100%; height: auto;`.trim())
    })

    return doc.body.innerHTML
  }

  /**
   * 获取平台支持矩阵
   */
  getPlatformSupportMatrix() {
    return {
      wechat: {
        images: '需要先上传',
        formulas: '仅图片',
        svg: '仅图片',
        mermaid: '仅图片',
        codeBlocks: '支持',
        links: '支持',
      },
      zhihu: {
        images: '支持',
        formulas: '支持 MathML',
        svg: '支持',
        mermaid: '不支持',
        codeBlocks: '支持',
        links: '支持',
      },
      juejin: {
        images: '支持',
        formulas: '支持 KaTeX',
        svg: '支持',
        mermaid: '不支持',
        codeBlocks: '支持',
        links: '支持',
      },
    }
  }
}

export default PlatformAdapter