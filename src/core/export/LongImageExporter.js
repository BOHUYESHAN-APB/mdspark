/**
 * 长图导出器
 * 将预览区域渲染为长图，并支持智能切片
 */

import html2canvas from 'html2canvas'
import domtoimage from 'dom-to-image-more'

export class LongImageExporter {
  constructor(options = {}) {
    this.options = {
      maxImageHeight: 2000,
      imageQuality: 0.9,
      includeBackground: true,
      useDomToImage: true, // 优先使用 dom-to-image-more
      ...options,
    }
  }

  /**
   * 导出为单张长图
   * @param {HTMLElement} element 要导出的 DOM 元素
   * @returns {Promise<Blob>} 图片 Blob
   */
  async exportLongImage(element) {
    try {
      if (this.options.useDomToImage) {
        const dataUrl = await domtoimage.toPng(element, {
          quality: this.options.imageQuality,
          bgcolor: this.options.includeBackground ? null : 'transparent',
          style: {
            transform: 'scale(1)',
            transformOrigin: 'top left',
          },
        })
        return this.dataUrlToBlob(dataUrl)
      } else {
        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: this.options.includeBackground ? null : 'transparent',
          logging: false,
        })
        return new Promise((resolve) => {
          canvas.toBlob(resolve, 'image/png', this.options.imageQuality)
        })
      }
    } catch (error) {
      console.error('导出长图失败:', error)
      throw error
    }
  }

  /**
   * 导出为切片图片
   * @param {HTMLElement} element 要导出的 DOM 元素
   * @returns {Promise<Blob[]>} 图片 Blob 数组
   */
  async exportSlicedImage(element) {
    const fullImage = await this.exportLongImage(element)
    const img = new Image()
    
    return new Promise((resolve, reject) => {
      img.onload = () => {
        const slices = this.calculateSlices(img.width, img.height)
        const slicePromises = slices.map(slice => this.createSlice(img, slice))
        Promise.all(slicePromises).then(resolve).catch(reject)
      }
      img.onerror = reject
      img.src = URL.createObjectURL(fullImage)
    })
  }

  /**
   * 计算切片方案
   */
  calculateSlices(width, height) {
    const slices = []
    let y = 0
    let sliceIndex = 0

    while (y < height) {
      const sliceHeight = Math.min(this.options.maxImageHeight, height - y)
      
      // 寻找最佳切割点（避免切割文字）
      const optimalY = this.findOptimalCutPoint(y, sliceHeight, height)
      
      slices.push({
        x: 0,
        y: optimalY.start,
        width,
        height: optimalY.height,
        index: sliceIndex++,
      })
      
      y = optimalY.start + optimalY.height
    }

    return slices
  }

  /**
   * 寻找最佳切割点
   * 避免在文字、图片等元素中间切割
   */
  findOptimalCutPoint(startY, targetHeight, totalHeight) {
    const endY = Math.min(startY + targetHeight, totalHeight)
    const height = endY - startY

    // 这里应该基于 DOM 结构分析，简化版只返回目标高度
    // 实际实现需要遍历 DOM 元素，找到合适的切割点
    return {
      start: startY,
      height: height,
    }
  }

  /**
   * 创建切片图片
   */
  createSlice(img, slice) {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      canvas.width = slice.width
      canvas.height = slice.height
      
      const ctx = canvas.getContext('2d')
      ctx.drawImage(
        img,
        slice.x, slice.y, slice.width, slice.height,
        0, 0, slice.width, slice.height
      )
      
      canvas.toBlob(resolve, 'image/png', this.options.imageQuality)
    })
  }

  /**
   * Data URL 转 Blob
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
   * 下载单个图片
   */
  downloadImage(blob, filename = 'mdspark-export.png') {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  /**
   * 下载所有切片为 ZIP
   */
  async downloadAsZip(blobs, baseName = 'mdspark-slice') {
    const JSZip = (await import('jszip')).default
    const zip = new JSZip()
    
    blobs.forEach((blob, index) => {
      const filename = `${baseName}-${index + 1}.png`
      zip.file(filename, blob)
    })
    
    const content = await zip.generateAsync({ type: 'blob' })
    this.downloadImage(content, `${baseName}.zip`)
  }
}

export default LongImageExporter