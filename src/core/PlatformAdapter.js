import juice from 'juice'
import DocumentThemeComposer from './DocumentThemeComposer.js'

class PlatformAdapter {
  constructor({ runtimeBridge = null, assetResolver = null, imageConverter = null, styleTemplates = null } = {}) {
    this.runtimeBridge = runtimeBridge
    this.assetResolver = assetResolver
    this.imageConverter = imageConverter
    this.documentThemeComposer = new DocumentThemeComposer({ styleTemplates })
    this.platforms = {
      wechat: {
        name: '微信公众号',
        description: '微信公众号专线',
        filters: {
          allowedTags: ['div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'br', 'hr'],
          allowedAttributes: {
            '*': ['style'],
            'a': ['href', 'title'],
            'img': ['src', 'alt', 'title', 'width', 'height'],
            'div': ['style'],
            'span': ['style'],
            'table': ['border', 'cellpadding', 'cellspacing'],
            'th': ['colspan', 'rowspan'],
            'td': ['colspan', 'rowspan']
          },
          allowedStyles: {
            '*': {
              'color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'text-align': [/^left$/, /^center$/, /^right$/, /^justify$/],
              'font-size': [/^\d+(?:px|em|%)$/],
              'font-family': [/^[\w\s\-",']+(?:\s*,\s*[\w\s\-",']+)*$/],
              'font-weight': [/^bold$/, /^\d{3}$/],
              'font-style': [/^italic$/],
              'text-decoration': [/^none$/, /^underline$/],
              'line-height': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin': [/^-?\d+(?:\.\d+)?(?:px|em|%)?(?:\s+-?\d+(?:\.\d+)?(?:px|em|%)?){0,3}$/],
              'margin-top': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin-right': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin-bottom': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin-left': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding': [/^\d+(?:\.\d+)?(?:px|em|%)?(?:\s+\d+(?:\.\d+)?(?:px|em|%)?){0,3}$/],
              'padding-top': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding-right': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding-bottom': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding-left': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'border': [/^\d+px\s+\w+\s+(?:#[0-9a-f]+|rgb\([^\)]+\)|rgba\([^\)]+\))$/i],
              'border-top': [/^\d+px\s+\w+\s+(?:#[0-9a-f]+|rgb\([^\)]+\)|rgba\([^\)]+\))$/i],
              'border-right': [/^\d+px\s+\w+\s+(?:#[0-9a-f]+|rgb\([^\)]+\)|rgba\([^\)]+\))$/i],
              'border-bottom': [/^\d+px\s+\w+\s+(?:#[0-9a-f]+|rgb\([^\)]+\)|rgba\([^\)]+\))$/i],
              'border-left': [/^\d+px\s+\w+\s+(?:#[0-9a-f]+|rgb\([^\)]+\)|rgba\([^\)]+\))$/i],
              'border-radius': [/^\d+(?:\.\d+)?px(?:\s+\d+(?:\.\d+)?px){0,3}$/],
              'background-color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'width': [/^\d+(?:px|%)$/],
              'height': [/^\d+(?:px|%)$/],
              'max-width': [/^\d+(?:px|%)$/],
              'display': [/^block$/, /^inline$/, /^inline-block$/, /^flex$/],
              'overflow': [/^hidden$/, /^auto$/, /^visible$/],
              'border-collapse': [/^collapse$/, /^separate$/],
              'box-shadow': [/^.+$/]
            }
          }
        }
      },
      bilibili: {
        name: 'Bilibili 专栏',
        description: 'B站专栏文章',
        filters: {
          allowedTags: ['div', 'span', 'p', 'h1', 'h2', 'h3', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'br', 'hr'],
          allowedAttributes: {
            '*': ['style'],
            'a': ['href', 'title'],
            'img': ['src', 'alt', 'title', 'width', 'height'],
            'div': ['style'],
            'span': ['style'],
            'table': ['border', 'cellpadding', 'cellspacing'],
            'th': ['colspan', 'rowspan'],
            'td': ['colspan', 'rowspan']
          },
          allowedStyles: {
            '*': {
              'color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'text-align': [/^left$/, /^center$/, /^right$/, /^justify$/],
              'font-size': [/^\d+(?:px|em|%)$/],
              'font-family': [/^[\w\s\-",']+(?:\s*,\s*[\w\s\-",']+)*$/],
              'font-weight': [/^bold$/, /^\d{3}$/],
              'font-style': [/^italic$/],
              'text-decoration': [/^none$/, /^underline$/],
              'line-height': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin': [/^-?\d+(?:\.\d+)?(?:px|em|%)?(?:\s+-?\d+(?:\.\d+)?(?:px|em|%)?){0,3}$/],
              'margin-top': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin-right': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin-bottom': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin-left': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding': [/^\d+(?:\.\d+)?(?:px|em|%)?(?:\s+\d+(?:\.\d+)?(?:px|em|%)?){0,3}$/],
              'padding-top': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding-right': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding-bottom': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding-left': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'border': [/^\d+px\s+\w+\s+(?:#[0-9a-f]+|rgb\([^\)]+\)|rgba\([^\)]+\))$/i],
              'border-radius': [/^\d+(?:\.\d+)?px(?:\s+\d+(?:\.\d+)?px){0,3}$/],
              'background-color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'width': [/^\d+(?:px|%)$/],
              'height': [/^\d+(?:px|%)$/],
              'max-width': [/^\d+(?:px|%)$/],
              'display': [/^block$/, /^inline$/, /^inline-block$/],
              'overflow': [/^hidden$/, /^auto$/, /^visible$/]
            }
          }
        }
      },
      juejinRichtext: {
        name: '稀土掘金（富文本）',
        description: '掘金富文本模式',
        filters: {
          allowedTags: ['div', 'span', 'p', 'h1', 'h2', 'h3', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'br', 'hr'],
          allowedAttributes: {
            '*': ['style'],
            'a': ['href', 'title'],
            'img': ['src', 'alt', 'title', 'width', 'height'],
            'div': ['style'],
            'span': ['style'],
            'table': ['border', 'cellpadding', 'cellspacing'],
            'th': ['colspan', 'rowspan'],
            'td': ['colspan', 'rowspan']
          },
          allowedStyles: {
            '*': {
              'color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'text-align': [/^left$/, /^center$/, /^right$/, /^justify$/],
              'font-size': [/^\d+(?:px|em|%)$/],
              'font-family': [/^[\w\s\-",']+(?:\s*,\s*[\w\s\-",']+)*$/],
              'font-weight': [/^bold$/, /^\d{3}$/],
              'font-style': [/^italic$/],
              'text-decoration': [/^none$/, /^underline$/],
              'line-height': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin': [/^-?\d+(?:\.\d+)?(?:px|em|%)?(?:\s+-?\d+(?:\.\d+)?(?:px|em|%)?){0,3}$/],
              'margin-top': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin-right': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin-bottom': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin-left': [/^-?\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding': [/^\d+(?:\.\d+)?(?:px|em|%)?(?:\s+\d+(?:\.\d+)?(?:px|em|%)?){0,3}$/],
              'padding-top': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding-right': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding-bottom': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'padding-left': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'border': [/^\d+px\s+\w+\s+(?:#[0-9a-f]+|rgb\([^\)]+\)|rgba\([^\)]+\))$/i],
              'border-radius': [/^\d+(?:\.\d+)?px(?:\s+\d+(?:\.\d+)?px){0,3}$/],
              'background-color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'width': [/^\d+(?:px|%)$/],
              'height': [/^\d+(?:px|%)$/],
              'max-width': [/^\d+(?:px|%)$/],
              'display': [/^block$/, /^inline$/, /^inline-block$/],
              'overflow': [/^hidden$/, /^auto$/, /^visible$/]
            }
          }
        }
      },
      zhihu: {
        name: '知乎',
        description: '知乎专栏文章',
        filters: {
          allowedTags: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'br', 'hr', 'span', 'div'],
          allowedAttributes: {
            'a': ['href', 'title', 'target'],
            'img': ['src', 'alt', 'title', 'width', 'height', 'data-src'],
            'span': ['class', 'style'],
            'div': ['class', 'style'],
            'table': ['border', 'cellpadding', 'cellspacing', 'class'],
            'th': ['colspan', 'rowspan'],
            'td': ['colspan', 'rowspan']
          },
          allowedStyles: {
            '*': {
              'color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'text-align': [/^left$/, /^center$/, /^right$/, /^justify$/],
              'font-size': [/^\d+(?:px|em|%)$/],
              'font-family': [/^[\w\s\-",']+(?:\s*,\s*[\w\s\-",']+)*$/],
              'font-weight': [/^bold$/, /^\d{3}$/],
              'font-style': [/^italic$/],
              'text-decoration': [/^none$/, /^underline$/],
              'line-height': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin': [/^\d+(?:px|em|%)?$/],
              'padding': [/^\d+(?:px|em|%)?$/],
              'border': [/^\d+px\s+\w+\s+#[0-9a-f]+$/i],
              'background-color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'width': [/^\d+(?:px|%)$/],
              'height': [/^\d+(?:px|%)$/],
              'display': [/^block$/, /^inline$/, /^inline-block$/]
            }
          }
        }
      },
      juejin: {
        name: '稀土掘金',
        description: '掘金社区文章',
        filters: {
          allowedTags: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'br', 'hr', 'span', 'div'],
          allowedAttributes: {
            'a': ['href', 'title', 'target'],
            'img': ['src', 'alt', 'title', 'width', 'height', 'data-src'],
            'span': ['class', 'style'],
            'div': ['class', 'style'],
            'table': ['border', 'cellpadding', 'cellspacing', 'class'],
            'th': ['colspan', 'rowspan'],
            'td': ['colspan', 'rowspan']
          },
          allowedStyles: {
            '*': {
              'color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'text-align': [/^left$/, /^center$/, /^right$/, /^justify$/],
              'font-size': [/^\d+(?:px|em|%)$/],
              'font-family': [/^[\w\s\-",']+(?:\s*,\s*[\w\s\-",']+)*$/],
              'font-weight': [/^bold$/, /^\d{3}$/],
              'font-style': [/^italic$/],
              'text-decoration': [/^none$/, /^underline$/],
              'line-height': [/^\d+(?:\.\d+)?(?:px|em|%)?$/],
              'margin': [/^\d+(?:px|em|%)?$/],
              'padding': [/^\d+(?:px|em|%)?$/],
              'border': [/^\d+px\s+\w+\s+#[0-9a-f]+$/i],
              'background-color': [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i],
              'width': [/^\d+(?:px|%)$/],
              'height': [/^\d+(?:px|%)$/]
            }
          }
        }
      },
      default: {
        name: '通用',
        description: '通用剪贴板格式',
        filters: {
          allowedTags: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'br', 'hr'],
          allowedAttributes: {
            'a': ['href', 'title'],
            'img': ['src', 'alt', 'title'],
            'table': ['border'],
            'th': ['colspan', 'rowspan'],
            'td': ['colspan', 'rowspan']
          },
          allowedStyles: {}
        }
      }
    }
    this.headingProfiles = {
      wechat: {
        keep: ['h1', 'h2', 'h3'],
        downgradeTo: 'p',
        headingStyles: {
          h1: { fontSize: '24px', lineHeight: '1.5', marginTop: '30px', marginBottom: '16px', fontWeight: '700' },
          h2: { fontSize: '22px', lineHeight: '1.5', marginTop: '26px', marginBottom: '14px', fontWeight: '700' },
          h3: { fontSize: '18px', lineHeight: '1.6', marginTop: '22px', marginBottom: '12px', fontWeight: '700' }
        },
        bodyStyle: { fontSize: '16px', lineHeight: '1.8', marginBottom: '14px' }
      },
      bilibili: {
        keep: ['h1', 'h2', 'h3'],
        downgradeTo: 'p',
        headingStyles: {
          h1: { fontSize: '26px', lineHeight: '1.45', marginTop: '28px', marginBottom: '16px', fontWeight: '700' },
          h2: { fontSize: '22px', lineHeight: '1.5', marginTop: '24px', marginBottom: '14px', fontWeight: '700' },
          h3: { fontSize: '18px', lineHeight: '1.6', marginTop: '20px', marginBottom: '12px', fontWeight: '700' }
        },
        bodyStyle: { fontSize: '16px', lineHeight: '1.85', marginBottom: '14px' }
      },
      juejinRichtext: {
        keep: ['h1', 'h2', 'h3'],
        downgradeTo: 'p',
        headingStyles: {
          h1: { fontSize: '26px', lineHeight: '1.45', marginTop: '28px', marginBottom: '16px', fontWeight: '700' },
          h2: { fontSize: '22px', lineHeight: '1.5', marginTop: '24px', marginBottom: '14px', fontWeight: '700' },
          h3: { fontSize: '18px', lineHeight: '1.6', marginTop: '20px', marginBottom: '12px', fontWeight: '700' }
        },
        bodyStyle: { fontSize: '16px', lineHeight: '1.85', marginBottom: '14px' }
      },
      zhihu: {
        keep: ['h1', 'h2'],
        downgradeTo: 'p',
        headingStyles: {
          h1: { fontSize: '24px', lineHeight: '1.5', marginTop: '28px', marginBottom: '16px', fontWeight: '700' },
          h2: { fontSize: '20px', lineHeight: '1.5', marginTop: '22px', marginBottom: '14px', fontWeight: '700' }
        },
        bodyStyle: { fontSize: '16px', lineHeight: '1.8', marginBottom: '14px', fontWeight: '400' }
      },
      juejin: {
        keep: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
        downgradeTo: 'p',
        headingStyles: {
          h1: { fontSize: '28px', lineHeight: '1.35', marginTop: '32px', marginBottom: '18px', fontWeight: '700' },
          h2: { fontSize: '24px', lineHeight: '1.4', marginTop: '28px', marginBottom: '16px', fontWeight: '700' },
          h3: { fontSize: '20px', lineHeight: '1.5', marginTop: '22px', marginBottom: '14px', fontWeight: '700' },
          h4: { fontSize: '18px', lineHeight: '1.55', marginTop: '20px', marginBottom: '12px', fontWeight: '700' },
          h5: { fontSize: '16px', lineHeight: '1.6', marginTop: '18px', marginBottom: '10px', fontWeight: '700' },
          h6: { fontSize: '15px', lineHeight: '1.6', marginTop: '16px', marginBottom: '10px', fontWeight: '700' }
        },
        bodyStyle: { fontSize: '16px', lineHeight: '1.8', marginBottom: '14px' }
      },
      default: {
        keep: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
        downgradeTo: 'p',
        headingStyles: {},
        bodyStyle: { fontSize: '16px', lineHeight: '1.8', marginBottom: '14px' }
      }
    }
  }

  getPreservedStyleProperties() {
    return [
      'color',
      'background-color',
      'font-family',
      'font-size',
      'font-weight',
      'font-style',
      'line-height',
      'letter-spacing',
      'text-align',
      'text-decoration',
      'text-transform',
      'white-space',
      'word-break',
      'margin-top',
      'margin-right',
      'margin-bottom',
      'margin-left',
      'padding-top',
      'padding-right',
      'padding-bottom',
      'padding-left',
      'border',
      'border-top',
      'border-right',
      'border-bottom',
      'border-left',
      'border-color',
      'border-radius',
      'display',
      'width',
      'height',
      'max-width'
    ]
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

  setStyleTemplates(styleTemplates) {
    this.documentThemeComposer = new DocumentThemeComposer({ styleTemplates })
  }

  buildInlineThemeCss(platform) {
    const { mergedCss } = this.documentThemeComposer.buildCssLayers({ platform })
    return mergedCss
  }

  inlineThemeStyles(html, platform) {
    try {
      const themeCss = this.buildInlineThemeCss(platform)
      return juice.inlineContent(html, themeCss, {
        inlinePseudoElements: true,
        preserveImportant: true,
      })
    } catch (error) {
      console.warn('Inline theme styles failed:', error)
      return html
    }
  }

  inlineComputedStyles(sourceRoot, targetRoot) {
    const sourceNodes = [sourceRoot, ...sourceRoot.querySelectorAll('*')]
    const targetNodes = [targetRoot, ...targetRoot.querySelectorAll('*')]
    const properties = this.getPreservedStyleProperties()

    for (let index = 0; index < Math.min(sourceNodes.length, targetNodes.length); index += 1) {
      const sourceNode = sourceNodes[index]
      const targetNode = targetNodes[index]

      if (!(sourceNode instanceof HTMLElement) || !(targetNode instanceof HTMLElement)) continue

      const computed = window.getComputedStyle(sourceNode)
      const styleText = properties
        .map((property) => {
          const value = computed.getPropertyValue(property)
          return value ? `${property}: ${value};` : ''
        })
        .filter(Boolean)
        .join(' ')

      if (styleText) {
        targetNode.setAttribute('style', styleText)
      }
    }
  }

  setRuntimeBridge(runtimeBridge) {
    this.runtimeBridge = runtimeBridge
  }

  setAssetResolver(assetResolver) {
    this.assetResolver = assetResolver
  }

  setImageConverter(imageConverter) {
    this.imageConverter = imageConverter
  }

  mapFontFamilyForPlatform(fontFamily, platform) {
    const value = String(fontFamily || '').toLowerCase()

    const isCode = /jetbrains mono|ibm plex mono|cascadia|sfmono|monospace/.test(value)
    const isSerif = /serif|source han serif|noto serif|simsun|stsong/.test(value)
    const isSans = /sans|source han sans|noto sans|pingfang|microsoft yahei|system-ui/.test(value)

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

  normalizeFontStyles(root, platform) {
    root.querySelectorAll('[style]').forEach((node) => {
      if (!(node instanceof HTMLElement)) return

      const fontFamily = node.style.fontFamily
      if (fontFamily) {
        node.style.fontFamily = this.mapFontFamilyForPlatform(fontFamily, platform)
      }

    })
  }

  getHeadingProfile(platform) {
    return this.headingProfiles[platform] || this.headingProfiles.default
  }

  applyHeadingProfile(root, platform) {
    const profile = this.getHeadingProfile(platform)
    const keepSet = new Set(profile.keep)
    const headings = root.querySelectorAll('h1, h2, h3, h4, h5, h6')

    headings.forEach((heading) => {
      const tag = heading.tagName.toLowerCase()
      const style = profile.headingStyles[tag]

      if (!keepSet.has(tag)) {
        const replacement = document.createElement(profile.downgradeTo || 'p')
        replacement.innerHTML = heading.innerHTML
        replacement.style.fontSize = profile.bodyStyle.fontSize
        replacement.style.lineHeight = profile.bodyStyle.lineHeight
        replacement.style.marginBottom = profile.bodyStyle.marginBottom
        replacement.style.fontWeight = profile.bodyStyle.fontWeight || '400'
        replacement.style.textAlign = 'left'
        heading.replaceWith(replacement)
        return
      }

      if (style) {
        Object.entries(style).forEach(([key, value]) => {
          heading.style[key] = value
        })
      }
    })

    root.querySelectorAll('p, li, blockquote').forEach((node) => {
      if (!(node instanceof HTMLElement)) return
      node.style.fontSize = profile.bodyStyle.fontSize
      node.style.lineHeight = profile.bodyStyle.lineHeight
      if (!node.style.marginBottom) {
        node.style.marginBottom = profile.bodyStyle.marginBottom
      }
      if (!node.style.fontWeight) {
        node.style.fontWeight = profile.bodyStyle.fontWeight || '400'
      }
    })
  }

  async handlePlatformImages(root, platform) {
    if (platform === 'wechat' || platform === 'bilibili' || platform === 'juejinRichtext') {
      await this.inlineImages(root)
      return
    }

    const images = Array.from(root.querySelectorAll('img'))
    for (const img of images) {
      const src = img.getAttribute('src') || ''
      const isRemote = /^https?:\/\//i.test(src)

      if (isRemote) continue

      const alt = img.getAttribute('alt') || img.getAttribute('title') || '图片'
      const note = document.createElement('div')
      note.className = 'mdspark-image-note'
      note.textContent = `【${alt}：当前平台复制时未附带图片，请手动上传】`
      note.style.fontSize = '14px'
      note.style.lineHeight = '1.7'
      note.style.color = '#6b7280'
      note.style.margin = '12px 0'
      note.style.display = 'block'
      note.style.textAlign = 'left'

      const parent = img.parentElement
      const shouldReplaceParent = parent
        && parent.tagName?.toLowerCase() === 'p'
        && (parent.classList.contains('mdspark-export-image-block') || parent.childElementCount === 1)

      if (shouldReplaceParent) {
        parent.replaceWith(note)
      } else {
        img.replaceWith(note)
      }
    }
  }

  /**
   * 适配HTML到指定平台
   * @param {string} html - 原始HTML
   * @param {string} platform - 目标平台
   * @returns {string} 适配后的HTML
   */
  adapt(html, platform = 'default') {
    const platformConfig = this.platforms[platform] || this.platforms.default
    
    // 创建临时DOM进行处理
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = html
    
    // 应用过滤器
    this.applyFilters(tempDiv, platformConfig.filters)
    
    // 特殊处理
    this.specialHandling(tempDiv, platform)
    this.normalizeFontStyles(tempDiv, platform)
    this.applyHeadingProfile(tempDiv, platform)
    
    return tempDiv.innerHTML
  }

  /**
   * 应用过滤器
   * @param {HTMLElement} element - DOM元素
   * @param {object} filters - 过滤器配置
   */
  applyFilters(element, filters) {
    // 移除不允许的标签
    const allElements = element.querySelectorAll('*')
    for (const el of allElements) {
      const tagName = el.tagName.toLowerCase()
      if (!filters.allowedTags.includes(tagName)) {
        // 将内容替换为文本节点
        const textNode = document.createTextNode(el.textContent)
        el.parentNode.replaceChild(textNode, el)
        continue
      }
      
      // 移除不允许的属性
      const attributes = Array.from(el.attributes)
      const globalAttrs = filters.allowedAttributes['*'] || []
      for (const attr of attributes) {
        const attrName = attr.name.toLowerCase()
        const allowedAttrs = [...globalAttrs, ...(filters.allowedAttributes[tagName] || [])]
        if (!allowedAttrs.includes(attrName)) {
          el.removeAttribute(attr.name)
        }
      }
      
      // 处理样式
      if (el.style && filters.allowedStyles) {
        const allowedStyles = filters.allowedStyles['*'] || {}
        const style = el.getAttribute('style') || ''
        
        // 解析样式
        const styleProps = style.split(';').filter(s => s.trim())
        let newStyle = ''
        
        for (const prop of styleProps) {
          const [property, value] = prop.split(':').map(s => s.trim())
          if (property && value && allowedStyles[property]) {
            const patterns = allowedStyles[property]
            const matches = patterns.some(pattern => pattern.test(value))
            if (matches) {
              newStyle += `${property}: ${value}; `
            }
          }
        }
        
        if (newStyle) {
          el.setAttribute('style', newStyle.trim())
        } else {
          el.removeAttribute('style')
        }
      }
    }
  }

  /**
   * 特殊处理
   * @param {HTMLElement} element - DOM元素
   * @param {string} platform - 平台
   */
  specialHandling(element, platform) {
    switch (platform) {
      case 'wechat':
        this.wechatSpecialHandling(element)
        break
      case 'zhihu':
        this.zhihuSpecialHandling(element)
        break
      case 'bilibili':
        this.bilibiliSpecialHandling(element)
        break
      case 'juejinRichtext':
        this.bilibiliSpecialHandling(element)
        break
      case 'juejin':
        this.juejinSpecialHandling(element)
        break
      default:
        break
    }
  }

  /**
   * 微信特殊处理
   * @param {HTMLElement} element - DOM元素
   */
  wechatSpecialHandling(element) {
    // 微信公众号不支持某些标签，需要特殊处理
    const codeBlocks = element.querySelectorAll('pre')
    for (const block of codeBlocks) {
      // 微信代码块样式
      block.style.backgroundColor = '#f6f8fa'
      block.style.padding = '16px'
      block.style.borderRadius = '6px'
      block.style.overflow = 'auto'
      if (!block.style.fontFamily) {
        block.style.fontFamily = 'var(--mdspark-font-code, "JetBrains Mono", "IBM Plex Mono", monospace)'
      }
      if (!block.style.fontWeight) {
        block.style.fontWeight = 'var(--mdspark-font-weight-code, 500)'
      }
    }
    
    // 表格处理
    const tables = element.querySelectorAll('table')
    for (const table of tables) {
      table.style.width = '100%'
      table.style.borderCollapse = 'collapse'
      table.style.margin = '16px 0'
    }
    
    // 图片处理
    const images = element.querySelectorAll('img')
    for (const img of images) {
      img.style.maxWidth = '100%'
      img.style.height = 'auto'
      img.style.display = 'block'
      img.style.margin = '16px auto'
    }
  }

  /**
   * 知乎特殊处理
   * @param {HTMLElement} element - DOM元素
   */
  zhihuSpecialHandling(element) {
    // 知乎更接近 markdown-like rich text：尽量保留干净 heading + 段落结构
    element.querySelectorAll('.mdspark-heading-decoration-line').forEach((line) => line.remove())
    element.querySelectorAll('.mdspark-heading-decoration').forEach((line) => line.remove())
    element.querySelectorAll('h1 > span, h2 > span').forEach((span) => {
      const text = (span.textContent || '').trim()
      const style = span.getAttribute('style') || ''
      const isDecoration = !text && /display\s*:\s*block/i.test(style) && /height\s*:\s*[23]px/i.test(style)
      if (isDecoration) span.remove()
    })

    const headings = element.querySelectorAll('h1, h2')
    for (const heading of headings) {
      heading.style.marginTop = '24px'
      heading.style.marginBottom = '16px'
      heading.style.textAlign = heading.style.textAlign || 'left'
      heading.style.display = 'block'
    }

    const paragraphs = element.querySelectorAll('p, li, blockquote')
    for (const node of paragraphs) {
      node.style.fontSize = node.style.fontSize || '16px'
      node.style.lineHeight = node.style.lineHeight || '1.8'
      node.style.marginBottom = node.style.marginBottom || '14px'
      node.style.textAlign = node.style.textAlign || 'left'
    }
    
    // 知乎代码块
    const codeBlocks = element.querySelectorAll('pre')
    for (const block of codeBlocks) {
      block.style.backgroundColor = '#f6f8fa'
      block.style.padding = '16px'
      block.style.borderRadius = '6px'
      block.style.overflow = 'auto'
      if (!block.style.fontFamily) {
        block.style.fontFamily = 'var(--mdspark-font-code, "JetBrains Mono", "IBM Plex Mono", monospace)'
      }
    }
  }

  bilibiliSpecialHandling(element) {
    const headings = element.querySelectorAll('h1, h2, h3')
    for (const heading of headings) {
      heading.style.textAlign = heading.style.textAlign || 'left'
    }

    const paragraphs = element.querySelectorAll('p')
    for (const p of paragraphs) {
      p.style.lineHeight = '1.85'
      if (!p.style.marginBottom) {
        p.style.marginBottom = '14px'
      }
    }

    const codeBlocks = element.querySelectorAll('pre')
    for (const block of codeBlocks) {
      block.style.backgroundColor = '#f6f8fa'
      block.style.padding = '16px'
      block.style.borderRadius = '6px'
      block.style.overflow = 'auto'
      if (!block.style.fontFamily) {
        block.style.fontFamily = 'var(--mdspark-font-code, "JetBrains Mono", "IBM Plex Mono", monospace)'
      }
    }
  }

  /**
   * 掘金特殊处理
   * @param {HTMLElement} element - DOM元素
   */
  juejinSpecialHandling(element) {
    // 掘金文本优先：保留 markdown 风格标题层级和正文节奏
    const paragraphs = element.querySelectorAll('p')
    for (const p of paragraphs) {
      p.style.lineHeight = '1.8'
      p.style.marginBottom = '16px'
    }
    
    const headings = element.querySelectorAll('h1, h2, h3, h4, h5, h6')
    for (const heading of headings) {
      heading.style.textAlign = heading.style.textAlign || 'left'
    }
  }

  /**
   * 获取平台名称
   * @param {string} platform - 平台ID
   * @returns {string} 平台名称
   */
  getPlatformName(platform) {
    const platformConfig = this.platforms[platform] || this.platforms.default
    return platformConfig.name
  }

  /**
   * 获取所有平台
   * @returns {Array<{id: string, name: string, description: string}>} 平台列表
   */
  getPlatforms() {
    return Object.keys(this.platforms).map(key => ({
      id: key,
      name: this.platforms[key].name,
      description: this.platforms[key].description
    }))
  }

  /**
   * 检查平台是否支持某种特性
   * @param {string} platform - 平台ID
   * @param {string} feature - 特性名称
   * @returns {boolean} 是否支持
   */
  supportsFeature(platform, feature) {
    const platformConfig = this.platforms[platform] || this.platforms.default
    
    switch (feature) {
      case 'tables':
        return platformConfig.filters.allowedTags.includes('table')
      case 'code-blocks':
        return platformConfig.filters.allowedTags.includes('pre')
      case 'math-formulas':
        return platform === 'zhihu' || platform === 'juejin'
      case 'svg-images':
        return platform === 'zhihu' || platform === 'juejin'
      default:
        return false
    }
  }

  async inlineImages(root) {
    const images = root.querySelectorAll('img')

    for (const img of images) {
      const originalSrc = img.getAttribute('src') || img.getAttribute('data-origin-src') || ''
      if (!originalSrc) continue

      try {
        const dataUrl = this.assetResolver
          ? await this.assetResolver.toDataUrl(originalSrc)
          : await this.fetchAsDataUrl(originalSrc)
        if (dataUrl) {
          img.setAttribute('src', dataUrl)
        }
      } catch (error) {
        console.warn('Inline image failed:', originalSrc, error)
      }
    }
  }

  async fetchAsDataUrl(src) {
    if (src.startsWith('data:')) return src
    const response = await fetch(src)
    const blob = await response.blob()

    return await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  }

  async copyTo(platform, htmlOrElement, options = {}) {
    const mergedOptions = {
      includePreviewImage: false,
      ...options
    }

    const sourceHtml = typeof htmlOrElement === 'string'
      ? htmlOrElement
      : htmlOrElement?.innerHTML || ''

    let htmlForAdapt = sourceHtml
    if (htmlOrElement instanceof HTMLElement) {
      const clonedRoot = htmlOrElement.cloneNode(true)
      this.inlineComputedStyles(htmlOrElement, clonedRoot)
      htmlForAdapt = platform === 'zhihu' ? clonedRoot.innerHTML : clonedRoot.outerHTML
    }

    htmlForAdapt = this.inlineThemeStyles(htmlForAdapt, platform)

    const adapted = this.adapt(htmlForAdapt, platform)
    const wrapper = document.createElement('div')
    wrapper.innerHTML = adapted
    await this.handlePlatformImages(wrapper, platform)

    let imageDataUrl = ''
    if (mergedOptions.includePreviewImage && htmlOrElement instanceof HTMLElement && this.imageConverter) {
      try {
        imageDataUrl = await this.imageConverter.elementToImage(htmlOrElement, { format: 'png', scale: 2 })
      } catch (error) {
        console.warn('Clipboard preview image generation failed:', error)
      }
    }

      const finalHtml = wrapper.innerHTML
      const finalText = wrapper.textContent || ''

      if (typeof window !== 'undefined') {
        window.__MDSparkLastCopy = {
          platform,
          htmlForAdapt,
          adaptedHtml: adapted,
          html: finalHtml,
          text: finalText,
          at: new Date().toISOString()
        }
      try {
        window.localStorage?.setItem('mdspark-last-copy', JSON.stringify(window.__MDSparkLastCopy))
      } catch {}
    }

    if (this.runtimeBridge?.copyRichContent && !imageDataUrl) {
      try {
        const copied = await this.runtimeBridge.copyRichContent({ html: finalHtml, text: finalText })
        if (copied) {
          return true
        }
      } catch (error) {
        console.warn('Rich clipboard copy fallback failed:', error)
      }
    }

    if (this.runtimeBridge) {
      await this.runtimeBridge.writeClipboard({ html: finalHtml, text: finalText, imageDataUrl })
      return true
    }

    await navigator.clipboard.write([
      new ClipboardItem({
        'text/plain': new Blob([finalText], { type: 'text/plain' }),
        'text/html': new Blob([finalHtml], { type: 'text/html' })
      })
    ])

    return true
  }
}

export default PlatformAdapter
