import IOSTemplates from './IOSTemplates.js'

class LongImageExporter {
  constructor() {
    this.defaultOptions = {
      format: 'png',
      quality: 1.0,
      backgroundColor: '#ffffff',
      scale: 3,
      pixelRatio: 3,
      maxSliceHeight: 2400,
      minSliceHeight: 1200,
      targetWidth: 1080,
      includeBackground: true
    }
  }

  createRenderSurface(element, options) {
    const surface = element.cloneNode(true)
    surface.style.width = `${Math.max(options.targetWidth || 1080, 1080)}px`
    surface.style.maxWidth = 'none'
    surface.style.height = 'auto'
    surface.style.maxHeight = 'none'
    surface.style.overflow = 'visible'
    surface.style.margin = '0'
    surface.style.boxSizing = 'border-box'
    surface.style.background = options.backgroundColor || '#ffffff'

    const host = document.createElement('div')
    host.style.position = 'absolute'
    host.style.left = '-20000px'
    host.style.top = '0'
    host.style.opacity = '0'
    host.style.pointerEvents = 'none'
    host.appendChild(surface)
    document.body.appendChild(host)

    return {
      host,
      surface,
      cleanup: () => {
        host.remove()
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
   * 导出长图
   * @param {HTMLElement} element - 要导出的DOM元素
   * @param {object} options - 导出选项
   * @returns {Promise<string>} 图片Data URL
   */
  async export(element, options = {}) {
    const mergedOptions = { ...this.defaultOptions, ...options }
    
    try {
      await this.ensureFontsReady()
      // 动态导入 dom-to-image-more
      const domToImage = await import('dom-to-image-more')
      
      const { surface, cleanup } = this.createRenderSurface(element, mergedOptions)
      
      try {
        const dataUrl = await domToImage.toPng(surface, {
          quality: mergedOptions.quality,
          backgroundColor: mergedOptions.backgroundColor,
          pixelRatio: mergedOptions.pixelRatio,
          width: surface.scrollWidth,
          height: surface.scrollHeight,
          style: {
            transform: 'scale(1)',
            transformOrigin: 'top left'
          }
        })
        return dataUrl
      } finally {
        cleanup()
      }
    } catch (error) {
      console.error('Long image export error:', error)
      throw error
    }
  }

  /**
   * 导出切片长图
   * @param {HTMLElement} element - 要导出的DOM元素
   * @param {object} options - 导出选项
   * @returns {Promise<string>} 图片Data URL
   */
  async exportSliced(element, options) {
    await this.ensureFontsReady()
    const domToImage = await import('dom-to-image-more')
    const { surface, cleanup } = this.createRenderSurface(element, options)
    
    try {
      const slicePoints = this.calculateSlicePoints(surface, options.maxSliceHeight, options.minSliceHeight)
      
      if (slicePoints.length <= 1) {
        return await domToImage.toPng(surface, {
          quality: options.quality,
          backgroundColor: options.backgroundColor,
          pixelRatio: options.pixelRatio,
          width: surface.scrollWidth,
          height: surface.scrollHeight
        })
      }

      const slices = []
      for (let i = 0; i < slicePoints.length - 1; i++) {
        const startY = slicePoints[i]
        const endY = slicePoints[i + 1]
        const height = endY - startY
        const sliceElement = this.createSliceElement(surface, startY, height)
        document.body.appendChild(sliceElement)

        try {
          const dataUrl = await domToImage.toPng(sliceElement, {
            quality: options.quality,
            backgroundColor: options.backgroundColor,
            pixelRatio: options.pixelRatio,
            width: surface.scrollWidth,
            height
          })
          slices.push(dataUrl)
        } finally {
          document.body.removeChild(sliceElement)
        }
      }

      return slices
    } finally {
      cleanup()
    }
  }

  /**
   * 计算切片点
   * @param {HTMLElement} element - DOM元素
   * @param {number} maxHeight - 最大高度
   * @returns {number[]} 切片点Y坐标数组
   */
  calculateSlicePoints(element, maxHeight, minHeight = Math.floor(maxHeight * 0.5)) {
    const totalHeight = Math.ceil(element.scrollHeight)
    const safePoints = this.collectSafeBoundaries(element)
    const slicePoints = [0]
    let cursor = 0

    while (cursor + maxHeight < totalHeight) {
      const lowerBound = cursor + minHeight
      const upperBound = cursor + maxHeight
      const candidates = safePoints.filter((point) => point > lowerBound && point <= upperBound)
      const nextPoint = candidates.length ? candidates[candidates.length - 1] : upperBound
      slicePoints.push(nextPoint)
      cursor = nextPoint
    }

    if (slicePoints[slicePoints.length - 1] !== totalHeight) {
      slicePoints.push(totalHeight)
    }

    return slicePoints
  }

  collectSafeBoundaries(element) {
    const rootRect = element.getBoundingClientRect()
    const safePoints = new Set([0, Math.ceil(element.scrollHeight)])
    const blockSelectors = [
      ':scope > h1', ':scope > h2', ':scope > h3', ':scope > h4', ':scope > h5', ':scope > h6',
      ':scope > p', ':scope > ul', ':scope > ol', ':scope > blockquote', ':scope > table', ':scope > hr',
      ':scope > .mdspark-export-image-block', ':scope > pre'
    ]

    blockSelectors.forEach((selector) => {
      element.querySelectorAll(selector).forEach((node) => {
        const rect = node.getBoundingClientRect()
        safePoints.add(Math.round(rect.top - rootRect.top))
        safePoints.add(Math.round(rect.bottom - rootRect.top))

        if (['P', 'LI', 'TD', 'TH', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(node.tagName)) {
          const range = document.createRange()
          range.selectNodeContents(node)
          Array.from(range.getClientRects()).forEach((lineRect) => {
            safePoints.add(Math.round(lineRect.bottom - rootRect.top))
          })
        }
      })
    })

    return Array.from(safePoints).filter((value) => value >= 0).sort((a, b) => a - b)
  }

  /**
   * 创建切片元素
   * @param {HTMLElement} element - 原始元素
   * @param {number} startY - 起始Y坐标
   * @param {number} height - 高度
   * @returns {HTMLElement} 切片元素
   */
  createSliceElement(element, startY, height) {
    const viewport = document.createElement('div')
    viewport.style.position = 'absolute'
    viewport.style.left = '-9999px'
    viewport.style.top = '0'
    viewport.style.width = `${element.scrollWidth}px`
    viewport.style.height = `${height}px`
    viewport.style.overflow = 'hidden'
    viewport.style.background = '#ffffff'

    const clone = element.cloneNode(true)
    clone.style.transform = `translateY(-${startY}px)`
    clone.style.transformOrigin = 'top left'
    clone.style.width = `${element.scrollWidth}px`
    clone.style.maxWidth = 'none'
    clone.style.margin = '0'
    viewport.appendChild(clone)
    return viewport
  }

  /**
   * 合并切片图片
   * @param {string[]} dataUrls - 切片图片Data URL数组
   * @returns {Promise<string>} 合并后的图片Data URL
   */
  async mergeSlices(dataUrls) {
    if (dataUrls.length === 0) {
      throw new Error('No slices to merge')
    }
    
    if (dataUrls.length === 1) {
      return dataUrls[0]
    }
    
    // 创建Canvas合并图片
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    // 加载所有图片
    const images = await Promise.all(
      dataUrls.map(url => {
        return new Promise((resolve, reject) => {
          const img = new Image()
          img.onload = () => resolve(img)
          img.onerror = reject
          img.src = url
        })
      })
    )
    
    // 计算总尺寸
    const maxWidth = Math.max(...images.map(img => img.width))
    const totalHeight = images.reduce((sum, img) => sum + img.height, 0)
    
    canvas.width = maxWidth
    canvas.height = totalHeight
    
    // 填充背景色
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, maxWidth, totalHeight)
    
    // 绘制每个切片
    let currentY = 0
    for (const img of images) {
      ctx.drawImage(img, 0, currentY)
      currentY += img.height
    }
    
    return canvas.toDataURL('image/png')
  }

  /**
   * 检测是否需要切片
   * @param {HTMLElement} element - DOM元素
   * @param {number} maxHeight - 最大高度
   * @returns {boolean} 是否需要切片
   */
  needsSlice(element, maxHeight) {
    return element.scrollHeight > maxHeight
  }

  /**
   * 获取元素尺寸信息
   * @param {HTMLElement} element - DOM元素
   * @returns {object} 尺寸信息
   */
  getElementSize(element) {
    return {
      width: element.offsetWidth,
      height: element.offsetHeight,
      scrollWidth: element.scrollWidth,
      scrollHeight: element.scrollHeight
    }
  }

  /**
   * 使用模板导出图片
   * @param {HTMLElement} element - 要导出的DOM元素
   * @param {string} templateId - 模板ID
   * @param {object} options - 导出选项
   * @returns {Promise<string>} 图片Data URL
   */
  async exportWithTemplate(element, templateId, options = {}) {
    try {
      await this.ensureFontsReady()
      const iosTemplates = new IOSTemplates()
      
      // 生成带模板的图片
      return await iosTemplates.generateTemplateImage(element, templateId)
    } catch (error) {
      console.error('Template export error:', error)
      // 降级到普通导出
      return await this.export(element, options)
    }
  }
}

export default LongImageExporter
