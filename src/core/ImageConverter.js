class ImageConverter {
  constructor() {
    this.defaultOptions = {
      format: 'png',
      quality: 0.9,
      scale: 2,
      backgroundColor: '#ffffff'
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
   * 将DOM元素转换为图片
   * @param {HTMLElement} element - DOM元素
   * @param {object} options - 转换选项
   * @returns {Promise<string>} 图片Data URL
   */
  async elementToImage(element, options = {}) {
    const mergedOptions = { ...this.defaultOptions, ...options }
    
    try {
      await this.ensureFontsReady()
      const domToImage = await import('dom-to-image-more')
      
      let conversionFunction
      switch (mergedOptions.format) {
        case 'png':
          conversionFunction = domToImage.toPng
          break
        case 'jpeg':
        case 'jpg':
          conversionFunction = domToImage.toJpeg
          break
        case 'svg':
          conversionFunction = domToImage.toSvg
          break
        default:
          conversionFunction = domToImage.toPng
      }
      
      const rect = element.getBoundingClientRect()
      const width = Math.max(Math.ceil(rect.width || element.scrollWidth || element.offsetWidth || 1), 1)
      const height = Math.max(Math.ceil(rect.height || element.scrollHeight || element.offsetHeight || 1), 1)

      const dataUrl = await conversionFunction(element, {
        quality: mergedOptions.quality,
        backgroundColor: mergedOptions.backgroundColor,
        width,
        height,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
          width: `${width}px`,
          height: `${height}px`
        }
      })
      
      return dataUrl
    } catch (error) {
      console.error('Element to image error:', error)
      throw error
    }
  }

  async svgElementToPng(element, options = {}) {
    const mergedOptions = { ...this.defaultOptions, ...options }
    await this.ensureFontsReady()

    if (!(element instanceof SVGElement)) {
      throw new Error('svgElementToPng requires an SVGElement')
    }

    const cloned = element.cloneNode(true)
    if (!cloned.getAttribute('xmlns')) {
      cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    }

    const rect = element.getBoundingClientRect()
    const width = Math.max(Math.ceil(rect.width || Number(element.getAttribute('width')) || 1), 1)
    const height = Math.max(Math.ceil(rect.height || Number(element.getAttribute('height')) || 1), 1)

    if (!cloned.getAttribute('width')) cloned.setAttribute('width', String(width))
    if (!cloned.getAttribute('height')) cloned.setAttribute('height', String(height))
    if (!cloned.getAttribute('viewBox')) cloned.setAttribute('viewBox', `0 0 ${width} ${height}`)

    const serialized = new XMLSerializer().serializeToString(cloned)
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    try {
      return await new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => {
          const canvas = document.createElement('canvas')
          canvas.width = width * mergedOptions.scale
          canvas.height = height * mergedOptions.scale
          const ctx = canvas.getContext('2d')
          ctx.fillStyle = mergedOptions.backgroundColor || '#ffffff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          ctx.scale(mergedOptions.scale, mergedOptions.scale)
          ctx.drawImage(image, 0, 0, width, height)
          resolve(canvas.toDataURL('image/png', mergedOptions.quality))
        }
        image.onerror = reject
        image.src = url
      })
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  /**
   * 将图片URL转换为Data URL
   * @param {string} url - 图片URL
   * @returns {Promise<string>} Data URL
   */
  async urlToDataUrl(url) {
    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`)
      }
      
      const blob = await response.blob()
      return await this.blobToDataUrl(blob)
    } catch (error) {
      console.error('URL to Data URL error:', error)
      throw error
    }
  }

  /**
   * 将Blob转换为Data URL
   * @param {Blob} blob - Blob对象
   * @returns {Promise<string>} Data URL
   */
  blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  }

  /**
   * 将Data URL转换为Blob
   * @param {string} dataUrl - Data URL
   * @returns {Blob} Blob对象
   */
  dataUrlToBlob(dataUrl) {
    const arr = dataUrl.split(',')
    const mime = arr[0].match(/:(.*?);/)[1]
    const bstr = atob(arr[1])
    let n = bstr.length
    const u8arr = new Uint8Array(n)
    
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n)
    }
    
    return new Blob([u8arr], { type: mime })
  }

  /**
   * 下载图片
   * @param {string} dataUrl - Data URL
   * @param {string} filename - 文件名
   */
  downloadImage(dataUrl, filename = 'image.png') {
    const link = document.createElement('a')
    link.download = filename
    link.href = dataUrl
    link.click()
  }

  /**
   * 调整图片大小
   * @param {string} dataUrl - 原始图片Data URL
   * @param {number} maxWidth - 最大宽度
   * @param {number} maxHeight - 最大高度
   * @returns {Promise<string>} 调整后的图片Data URL
   */
  async resizeImage(dataUrl, maxWidth = 800, maxHeight = 600) {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        
        let width = img.width
        let height = img.height
        
        // 计算新的尺寸
        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }
        
        if (height > maxHeight) {
          width = (width * maxHeight) / height
          height = maxHeight
        }
        
        canvas.width = width
        canvas.height = height
        
        // 绘制调整后的图片
        ctx.drawImage(img, 0, 0, width, height)
        
        resolve(canvas.toDataURL('image/png'))
      }
      
      img.onerror = reject
      img.src = dataUrl
    })
  }

  /**
   * 将图片转换为Base64
   * @param {File} file - 图片文件
   * @returns {Promise<string>} Base64字符串
   */
  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  /**
   * 批量转换图片
   * @param {Array<HTMLElement>} elements - DOM元素数组
   * @param {object} options - 转换选项
   * @returns {Promise<Array<string>>} 图片Data URL数组
   */
  async batchConvert(elements, options = {}) {
    const promises = elements.map(element => this.elementToImage(element, options))
    return await Promise.all(promises)
  }

  /**
   * 创建图片缩略图
   * @param {string} dataUrl - 原始图片Data URL
   * @param {number} size - 缩略图尺寸
   * @returns {Promise<string>} 缩略图Data URL
   */
  async createThumbnail(dataUrl, size = 200) {
    return await this.resizeImage(dataUrl, size, size)
  }

  /**
   * 获取图片信息
   * @param {string} dataUrl - 图片Data URL
   * @returns {Promise<object>} 图片信息
   */
  async getImageInfo(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        resolve({
          width: img.width,
          height: img.height,
          aspectRatio: img.width / img.height,
          size: Math.round((dataUrl.length * 3) / 4) // 估算大小（字节）
        })
      }
      img.onerror = reject
      img.src = dataUrl
    })
  }

  /**
   * 转换图片格式
   * @param {string} dataUrl - 原始图片Data URL
   * @param {string} format - 目标格式 ('png', 'jpeg', 'webp')
   * @param {number} quality - 质量 (0-1)
   * @returns {Promise<string>} 转换后的图片Data URL
   */
  async convertFormat(dataUrl, format = 'png', quality = 0.9) {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        
        canvas.width = img.width
        canvas.height = img.height
        
        // 绘制图片
        ctx.drawImage(img, 0, 0)
        
        // 转换为指定格式
        let mimeType
        switch (format.toLowerCase()) {
          case 'jpeg':
          case 'jpg':
            mimeType = 'image/jpeg'
            break
          case 'webp':
            mimeType = 'image/webp'
            break
          case 'png':
          default:
            mimeType = 'image/png'
        }
        
        resolve(canvas.toDataURL(mimeType, quality))
      }
      
      img.onerror = reject
      img.src = dataUrl
    })
  }

  /**
   * 压缩图片
   * @param {string} dataUrl - 原始图片Data URL
   * @param {number} maxWidth - 最大宽度
   * @param {number} maxHeight - 最大高度
   * @param {number} quality - 压缩质量 (0-1)
   * @returns {Promise<string>} 压缩后的图片Data URL
   */
  async compressImage(dataUrl, maxWidth = 1200, maxHeight = 1200, quality = 0.7) {
    const resized = await this.resizeImage(dataUrl, maxWidth, maxHeight)
    return await this.convertFormat(resized, 'jpeg', quality)
  }
}

export default ImageConverter
