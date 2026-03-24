import katex from 'katex'
import 'katex/dist/katex.min.css'

class FormulaConverter {
  constructor() {
    // 平台支持矩阵
    this.platformSupport = {
      wechat: { mathml: false, katexHtml: false, image: true },
      zhihu: { mathml: true, katexHtml: true, image: true },
      juejin: { mathml: false, katexHtml: true, image: true },
      default: { mathml: true, katexHtml: true, image: true }
    }
  }

  /**
   * 转换 LaTeX 公式为指定平台支持的格式
   * @param {string} latex - LaTeX 公式字符串
   * @param {string} platform - 目标平台
   * @returns {object} 包含格式和内容的对象
   */
  convert(latex, platform = 'default') {
    const support = this.platformSupport[platform] || this.platformSupport.default
    const options = {
      throwOnError: false,
      displayMode: latex.includes('\\displaystyle') || latex.includes('$$')
    }

    try {
      // 如果平台支持 KaTeX HTML，优先使用
      if (support.katexHtml) {
        const html = katex.renderToString(latex, options)
        return {
          format: 'katex-html',
          content: html,
          fallback: support.image ? this.toImage(latex) : null
        }
      }

      // 如果平台支持 MathML
      if (support.mathml) {
        const mathml = this.toMathML(latex)
        return {
          format: 'mathml',
          content: mathml,
          fallback: support.image ? this.toImage(latex) : null
        }
      }

      // 默认转为图片
      if (support.image) {
        return {
          format: 'image',
          content: this.toImage(latex),
          fallback: null
        }
      }

      // 如果都不支持，返回原始 LaTeX
      return {
        format: 'latex',
        content: latex,
        fallback: null
      }
    } catch (error) {
      console.error('Formula conversion error:', error)
      return {
        format: 'latex',
        content: latex,
        fallback: null
      }
    }
  }

  /**
   * 将 LaTeX 转换为 MathML
   * @param {string} latex - LaTeX 公式字符串
   * @returns {string} MathML 字符串
   */
  toMathML(latex) {
    // 使用 KaTeX 的 mathml 输出
    const html = katex.renderToString(latex, {
      output: 'mathml',
      throwOnError: false
    })
    return html
  }

  /**
   * 将 LaTeX 转换为图片 Data URL
   * @param {string} latex - LaTeX 公式字符串
   * @param {object} options - 转换选项
   * @returns {string} 图片 Data URL
   */
  toImage(latex, options = {}) {
    const {
      fontSize = 24,
      color = '#000000',
      background = '#ffffff',
      scale = 2
    } = options

    // 创建临时元素渲染 KaTeX
    const tempDiv = document.createElement('div')
    tempDiv.style.position = 'absolute'
    tempDiv.style.left = '-9999px'
    tempDiv.style.fontSize = `${fontSize}px`
    tempDiv.style.color = color
    tempDiv.style.backgroundColor = background
    tempDiv.style.padding = '10px'
    tempDiv.style.visibility = 'hidden'
    document.body.appendChild(tempDiv)

    try {
      // 渲染 KaTeX
      katex.render(latex, tempDiv, {
        throwOnError: false,
        displayMode: true
      })

      // 使用 dom-to-image-more 转换为图片
      // 注意：这里需要异步处理，但为了简化，我们返回一个占位符
      // 实际实现中，应该使用 dom-to-image-more
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tempDiv.offsetWidth}" height="${tempDiv.offsetHeight}">
        <foreignObject width="100%" height="100%">
          <div xmlns="http://www.w3.org/1999/xhtml" style="font-size:${fontSize}px;color:${color};background:${background};padding:10px;">
            ${tempDiv.innerHTML}
          </div>
        </foreignObject>
      </svg>`
      
      const dataUrl = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
      return dataUrl
    } finally {
      document.body.removeChild(tempDiv)
    }
  }

  /**
   * 检测字符串中是否包含 LaTeX 公式
   * @param {string} text - 文本内容
   * @returns {boolean} 是否包含公式
   */
  hasFormula(text) {
    // 检测行内公式 $...$ 和块级公式 $$...$$
    const inlineFormulaRegex = /\$[^$\n]+\$/g
    const blockFormulaRegex = /\$\$[\s\S]+?\$\$/g
    return inlineFormulaRegex.test(text) || blockFormulaRegex.test(text)
  }

  /**
   * 提取文本中的所有 LaTeX 公式
   * @param {string} text - 文本内容
   * @returns {Array<{latex: string, position: number, type: 'inline'|'block'}>}
   */
  extractFormulas(text) {
    const formulas = []
    let match

    // 提取块级公式
    const blockRegex = /\$\$([\s\S]+?)\$\$/g
    while ((match = blockRegex.exec(text)) !== null) {
      formulas.push({
        latex: match[1],
        position: match.index,
        type: 'block'
      })
    }

    // 提取行内公式
    const inlineRegex = /\$([^$\n]+)\$/g
    while ((match = inlineRegex.exec(text)) !== null) {
      formulas.push({
        latex: match[1],
        position: match.index,
        type: 'inline'
      })
    }

    return formulas.sort((a, b) => a.position - b.position)
  }
}

export default FormulaConverter