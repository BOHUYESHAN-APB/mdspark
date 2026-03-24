/**
 * Mermaid 手绘风格渲染器
 * 使用 SVG 滤镜模拟手绘效果
 */

class MermaidHandDrawn {
  constructor() {
    // 手绘风格预设
    this.presets = {
      default: {
        name: '默认手绘',
        turbulence: { baseFrequency: '0.02', numOctaves: '3', seed: '1' },
        displacement: { scale: '2', xChannelSelector: 'R', yChannelSelector: 'G' },
        lineStyle: {
          strokeWidth: '2',
          strokeColor: '#333333',
          strokeDasharray: 'none',
          strokeLinecap: 'round'
        },
        nodeStyle: {
          fill: '#ffffff',
          stroke: '#333333',
          strokeWidth: '2',
          borderRadius: '8px'
        }
      },
      
      sketch: {
        name: '草图风格',
        turbulence: { baseFrequency: '0.03', numOctaves: '2', seed: '2' },
        displacement: { scale: '3', xChannelSelector: 'R', yChannelSelector: 'G' },
        lineStyle: {
          strokeWidth: '1.5',
          strokeColor: '#2c3e50',
          strokeDasharray: '5,3',
          strokeLinecap: 'round'
        },
        nodeStyle: {
          fill: '#ecf0f1',
          stroke: '#2c3e50',
          strokeWidth: '1.5',
          borderRadius: '12px'
        }
      },
      
      colorful: {
        name: '彩色手绘',
        turbulence: { baseFrequency: '0.015', numOctaves: '4', seed: '3' },
        displacement: { scale: '2.5', xChannelSelector: 'R', yChannelSelector: 'G' },
        lineStyle: {
          strokeWidth: '2.5',
          strokeColor: '#e74c3c',
          strokeDasharray: 'none',
          strokeLinecap: 'round'
        },
        nodeStyle: {
          fill: '#3498db',
          stroke: '#e74c3c',
          strokeWidth: '2',
          borderRadius: '10px'
        }
      },
      
      vintage: {
        name: '复古风格',
        turbulence: { baseFrequency: '0.025', numOctaves: '3', seed: '4' },
        displacement: { scale: '1.5', xChannelSelector: 'R', yChannelSelector: 'G' },
        lineStyle: {
          strokeWidth: '1',
          strokeColor: '#8b4513',
          strokeDasharray: '2,2',
          strokeLinecap: 'round'
        },
        nodeStyle: {
          fill: '#f5deb3',
          stroke: '#8b4513',
          strokeWidth: '1',
          borderRadius: '4px'
        }
      }
    }
    
    // 滤镜ID计数器
    this.filterCounter = 0
  }
  
  /**
   * 生成手绘风格 SVG 滤镜
   * @param {Object} preset - 预设配置
   * @returns {string} SVG 滤镜定义
   */
  generateFilter(preset) {
    const filterId = `hand-drawn-filter-${this.filterCounter++}`
    
    return `
      <defs>
        <filter id="${filterId}" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence 
            type="fractalNoise" 
            baseFrequency="${preset.turbulence.baseFrequency}" 
            numOctaves="${preset.turbulence.numOctaves}" 
            seed="${preset.turbulence.seed}" 
            result="noise" />
          <feDisplacementMap 
            in="SourceGraphic" 
            in2="noise" 
            scale="${preset.displacement.scale}" 
            xChannelSelector="${preset.displacement.xChannelSelector}" 
            yChannelSelector="${preset.displacement.yChannelSelector}" 
            result="displaced" />
          <feGaussianBlur in="displaced" stdDeviation="0.5" result="blurred" />
          <feColorMatrix in="blurred" type="saturate" values="0.8" />
        </filter>
      </defs>
    `
  }
  
  /**
   * 生成手绘风格的 Mermaid 主题 CSS
   * @param {Object} preset - 预设配置
   * @returns {string} CSS 样式字符串
   */
  generateThemeCSS(preset) {
    return `
      .mermaid-hand-drawn {
        font-family: 'Comic Sans MS', 'cursive', sans-serif;
      }
      
      .mermaid-hand-drawn .node rect,
      .mermaid-hand-drawn .node circle,
      .mermaid-hand-drawn .node polygon {
        fill: ${preset.nodeStyle.fill};
        stroke: ${preset.nodeStyle.stroke};
        stroke-width: ${preset.nodeStyle.strokeWidth};
        rx: ${preset.nodeStyle.borderRadius};
        ry: ${preset.nodeStyle.borderRadius};
      }
      
      .mermaid-hand-drawn .edgePath path {
        stroke: ${preset.lineStyle.strokeColor};
        stroke-width: ${preset.lineStyle.strokeWidth};
        stroke-dasharray: ${preset.lineStyle.strokeDasharray};
        stroke-linecap: ${preset.lineStyle.strokeLinecap};
      }
      
      .mermaid-hand-drawn .edgeLabel {
        font-family: 'Comic Sans MS', 'cursive', sans-serif;
        color: ${preset.lineStyle.strokeColor};
      }
      
      .mermaid-hand-drawn .nodeLabel {
        font-family: 'Comic Sans MS', 'cursive', sans-serif;
      }
      
      .mermaid-hand-drawn .cluster rect {
        fill: ${preset.nodeStyle.fill}90;
        stroke: ${preset.nodeStyle.stroke};
        stroke-width: 1;
        rx: 4;
        ry: 4;
      }
      
      .mermaid-hand-drawn .cluster text {
        font-family: 'Comic Sans MS', 'cursive', sans-serif;
        fill: ${preset.lineStyle.strokeColor};
      }
    `
  }
  
  /**
   * 将 Mermaid 代码转换为手绘风格 SVG
   * @param {string} mermaidCode - Mermaid 代码
   * @param {string} presetName - 预设名称
   * @returns {Promise<string>} 手绘风格 SVG 字符串
   */
  async renderHandDrawn(mermaidCode, presetName = 'default') {
    try {
      // 动态导入 mermaid
      const mermaid = await import('mermaid')
      
      // 配置 mermaid 使用手绘主题
      const preset = this.presets[presetName] || this.presets.default
      
      // 生成主题 ID
      const themeId = `hand-drawn-theme-${this.filterCounter}`
      
      // 设置 mermaid 配置
      mermaid.default.initialize({
        startOnLoad: false,
        theme: 'base',
        themeVariables: {
          primaryColor: preset.nodeStyle.fill,
          primaryTextColor: preset.lineStyle.strokeColor,
          primaryBorderColor: preset.nodeStyle.stroke,
          lineColor: preset.lineStyle.strokeColor,
          secondaryColor: preset.nodeStyle.fill + '90',
          tertiaryColor: '#f5f5f5',
          fontFamily: 'Comic Sans MS, cursive, sans-serif',
          fontSize: '14px'
        }
      })
      
      // 渲染 Mermaid
      const { svg } = await mermaid.default.render(
        `mermaid-hand-drawn-${this.filterCounter++}`,
        mermaidCode
      )
      
      // 添加手绘滤镜
      const filterDef = this.generateFilter(preset)
      const styledSvg = svg.replace(
        '<svg',
        `<svg class="mermaid-hand-drawn" style="filter: url(#hand-drawn-filter-${this.filterCounter - 1})"`
      ).replace('</svg>', `${filterDef}</svg>`)
      
      // 添加手绘主题 CSS
      const themeCSS = this.generateThemeCSS(preset)
      const svgWithStyle = styledSvg.replace(
        '</svg>',
        `<style>${themeCSS}</style></svg>`
      )
      
      return svgWithStyle
    } catch (error) {
      console.error('Hand-drawn Mermaid render error:', error)
      throw error
    }
  }
  
  /**
   * 获取所有预设
   * @returns {Array} 预设列表
   */
  getPresets() {
    return Object.keys(this.presets).map(key => ({
      id: key,
      name: this.presets[key].name
    }))
  }
  
  /**
   * 添加自定义预设
   * @param {string} presetId - 预设ID
   * @param {Object} preset - 预设配置
   */
  addPreset(presetId, preset) {
    this.presets[presetId] = preset
  }
  
  /**
   * 生成 SVG 手绘滤镜独立文件
   * @param {string} presetName - 预设名称
   * @returns {string} SVG 文件内容
   */
  generateStandaloneFilter(presetName = 'default') {
    const preset = this.presets[presetName] || this.presets.default
    
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" version="1.1">
  <defs>
    <filter id="hand-drawn-filter" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence 
        type="fractalNoise" 
        baseFrequency="${preset.turbulence.baseFrequency}" 
        numOctaves="${preset.turbulence.numOctaves}" 
        seed="${preset.turbulence.seed}" 
        result="noise" />
      <feDisplacementMap 
        in="SourceGraphic" 
        in2="noise" 
        scale="${preset.displacement.scale}" 
        xChannelSelector="${preset.displacement.xChannelSelector}" 
        yChannelSelector="${preset.displacement.yChannelSelector}" 
        result="displaced" />
      <feGaussianBlur in="displaced" stdDeviation="0.5" result="blurred" />
      <feColorMatrix in="blurred" type="saturate" values="0.8" />
    </filter>
  </defs>
</svg>`
  }
  
  /**
   * 应用手绘效果到现有 SVG
   * @param {string} svgString - SVG 字符串
   * @param {string} presetName - 预设名称
   * @returns {string} 应用手绘效果后的 SVG
   */
  applyToSVG(svgString, presetName = 'default') {
    const preset = this.presets[presetName] || this.presets.default
    const filterId = `hand-drawn-filter-${this.filterCounter++}`
    
    // 添加滤镜定义
    const filterDef = this.generateFilter(preset)
    const svgWithFilter = svgString.replace(
      '</svg>',
      `${filterDef}</svg>`
    )
    
    // 应用滤镜
    return svgWithFilter.replace(
      '<svg',
      `<svg style="filter: url(#${filterId})"`
    )
  }
}

export default MermaidHandDrawn