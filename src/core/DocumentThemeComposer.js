import basicDocumentCss from '../styles/basic-document.css?inline'
import markdownThemeCss from '../styles/markdown-theme.css?inline'
import codeThemeCss from '../styles/code-theme.css?inline'
import fontThemeCss from '../styles/font-theme.css?inline'

class DocumentThemeComposer {
  constructor({ styleTemplates = null } = {}) {
    this.styleTemplates = styleTemplates
  }

  getCssVariableValue(variableName, fallback = '') {
    if (typeof window === 'undefined' || typeof document === 'undefined') return fallback
    const value = getComputedStyle(document.documentElement).getPropertyValue(variableName).trim()
    return value || fallback
  }

  resolveCssVariables(cssText) {
    return String(cssText || '').replace(/var\((--[\w-]+)(?:,\s*([^\)]+))?\)/g, (_match, variableName, fallback) => {
      const resolved = this.getCssVariableValue(variableName, (fallback || '').trim())
      return resolved || (fallback || '').trim()
    })
  }

  mapFontFamilyForPlatform(fontFamily, platform) {
    const value = String(fontFamily || '').toLowerCase()

    const isCode = /jetbrains mono|ibm plex mono|cascadia|sfmono|monospace/.test(value)
    const isSerif = /serif|source han serif|noto serif|simsun|stsong|georgia|times new roman/.test(value)
    const isSans = /sans|source han sans|noto sans|pingfang|microsoft yahei|system-ui|arial/.test(value)

    if (platform === 'wechat') {
      if (isCode) return 'Consolas, "SFMono-Regular", Menlo, monospace'
      if (isSerif) return 'Georgia, "Times New Roman", SimSun, STSong, serif'
      if (isSans) return 'BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif'
    }

    if (platform === 'zhihu' || platform === 'juejin' || platform === 'bilibili') {
      if (isCode) return '"JetBrains Mono", Consolas, "SFMono-Regular", Menlo, monospace'
      if (isSerif) return '"Noto Serif SC", "Source Han Serif SC", Georgia, "Times New Roman", SimSun, serif'
      if (isSans) return '"Noto Sans SC", "Source Han Sans SC", BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", Arial, sans-serif'
    }

    return fontFamily
  }

  normalizeFontStyles(cssText, platform) {
    return cssText.replace(/font-family:\s*([^;]+);/gi, (_match, fontFamily) => {
      const mapped = this.mapFontFamilyForPlatform(fontFamily.trim(), platform)
      return `font-family: ${mapped};`
    })
  }

  buildCssLayers({ platform = 'default' } = {}) {
    const basicCss = this.resolveCssVariables(basicDocumentCss)
    const markdownCss = this.resolveCssVariables(markdownThemeCss)
    const codeCss = this.resolveCssVariables(codeThemeCss)
    const fontCss = this.normalizeFontStyles(this.resolveCssVariables(fontThemeCss), platform)

    return {
      basicCss,
      markdownCss,
      codeCss,
      fontCss,
      mergedCss: [basicCss, markdownCss, codeCss, fontCss].join('\n')
    }
  }
}

export default DocumentThemeComposer
