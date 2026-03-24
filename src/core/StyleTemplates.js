class StyleTemplates {
  constructor() {
    this.themeDefaultPairings = {
      classicSerif: 'classicReading',
      modernSans: 'modernProduct',
      editorialCard: 'editorialMix',
      paperNote: 'paperDigest',
      midnightStudio: 'modernProduct',
      playfulBoard: 'creatorBoard'
    }

    this.fontOptions = {
      heading: [
        { id: 'noto-serif-sc', label: 'Noto Serif SC', value: '"Noto Serif SC", "Source Han Serif SC", serif' },
        { id: 'noto-sans-sc', label: 'Noto Sans SC', value: '"Noto Sans SC", "Source Han Sans SC", sans-serif' },
        { id: 'source-han-serif', label: 'Source Han Serif SC', value: '"Source Han Serif SC", "Noto Serif SC", serif' },
        { id: 'source-han-sans', label: 'Source Han Sans SC', value: '"Source Han Sans SC", "Noto Sans SC", sans-serif' },
        { id: 'system-ui', label: 'System UI', value: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif' }
      ],
      body: [
        { id: 'noto-serif-sc', label: 'Noto Serif SC', value: '"Noto Serif SC", "Source Han Serif SC", serif' },
        { id: 'noto-sans-sc', label: 'Noto Sans SC', value: '"Noto Sans SC", "Source Han Sans SC", sans-serif' },
        { id: 'source-han-serif', label: 'Source Han Serif SC', value: '"Source Han Serif SC", "Noto Serif SC", serif' },
        { id: 'source-han-sans', label: 'Source Han Sans SC', value: '"Source Han Sans SC", "Noto Sans SC", sans-serif' },
        { id: 'system-ui', label: 'System UI', value: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif' }
      ],
      code: [
        { id: 'jetbrains-mono', label: 'JetBrains Mono', value: '"JetBrains Mono", "Cascadia Code", monospace' },
        { id: 'ibm-plex-mono', label: 'IBM Plex Mono', value: '"IBM Plex Mono", "JetBrains Mono", monospace' },
        { id: 'cascadia-code', label: 'Cascadia Code', value: '"Cascadia Code", "JetBrains Mono", monospace' },
        { id: 'sf-mono', label: 'SF Mono 风格', value: '"SFMono-Regular", "Cascadia Code", "JetBrains Mono", monospace' },
        { id: 'system-mono', label: 'System Monospace', value: 'ui-monospace, "Cascadia Mono", "JetBrains Mono", monospace' }
      ]
    }

    this.fontPairings = {
      classicReading: {
        name: '经典阅读',
        description: '标题与正文都偏书卷气。',
        heading: 'noto-serif-sc',
        body: 'noto-serif-sc',
        code: 'jetbrains-mono',
        headingWeight: '700',
        bodyWeight: '400',
        codeWeight: '500'
      },
      modernProduct: {
        name: '现代产品',
        description: '适合桌面 UI 与知识文档。',
        heading: 'noto-sans-sc',
        body: 'noto-sans-sc',
        code: 'jetbrains-mono',
        headingWeight: '700',
        bodyWeight: '400',
        codeWeight: '500'
      },
      editorialMix: {
        name: '编辑混排',
        description: '标题衬线，正文无衬线。',
        heading: 'noto-serif-sc',
        body: 'noto-sans-sc',
        code: 'jetbrains-mono',
        headingWeight: '700',
        bodyWeight: '400',
        codeWeight: '500'
      },
      paperDigest: {
        name: '学术摘要',
        description: '正文偏纸感，代码更克制。',
        heading: 'source-han-serif',
        body: 'noto-serif-sc',
        code: 'ibm-plex-mono',
        headingWeight: '700',
        bodyWeight: '400',
        codeWeight: '400'
      },
      officeBrief: {
        name: '办公简报',
        description: '强调稳定、清晰、投屏友好。',
        heading: 'system-ui',
        body: 'noto-sans-sc',
        code: 'cascadia-code',
        headingWeight: '700',
        bodyWeight: '400',
        codeWeight: '500'
      },
      creatorBoard: {
        name: '创作贴板',
        description: '适合通知贴与一图流。',
        heading: 'noto-sans-sc',
        body: 'system-ui',
        code: 'sf-mono',
        headingWeight: '800',
        bodyWeight: '400',
        codeWeight: '500'
      }
    }

    this.templates = {
      classicSerif: {
        name: '古典衬线',
        description: '黑字白底，中文与西文统一衬线排版。',
        tokens: {
          '--mdspark-font-heading': '"Noto Serif SC", "Source Han Serif SC", serif',
          '--mdspark-font-body': '"Noto Serif SC", "Source Han Serif SC", serif',
          '--mdspark-font-code': '"JetBrains Mono", "Cascadia Code", monospace',
          '--mdspark-color-primary': '#111111',
          '--mdspark-color-secondary': '#2f2f2f',
          '--mdspark-color-accent': '#8f5c2c',
          '--mdspark-color-text': '#181818',
          '--mdspark-color-background': '#ffffff',
          '--mdspark-color-surface': '#fbfaf8',
          '--mdspark-color-border': '#d8d1c6',
          '--mdspark-color-code-bg': '#f5f1eb',
          '--mdspark-color-code-text': '#2b2118',
          '--mdspark-color-muted': '#6f6456',
          '--mdspark-heading-decoration': 'linear-gradient(90deg, #111111 0 76%, transparent 76% 100%)',
          '--mdspark-heading-decoration-height': '2px',
          '--mdspark-block-radius': '14px',
          '--mdspark-block-shadow': '0 14px 30px rgba(24, 24, 24, 0.06)',
          '--mdspark-shell-bg': '#f6f3ee',
          '--mdspark-shell-panel': '#ffffff',
          '--mdspark-shell-panel-soft': '#f8f6f2',
          '--mdspark-shell-text': '#191714',
          '--mdspark-shell-muted': '#6f6a62',
          '--mdspark-shell-border': '#ddd6ca',
          '--mdspark-shell-button': '#ffffff',
          '--mdspark-shell-button-hover': '#efe8dc',
          '--mdspark-shell-button-active': '#e1d4bf',
          '--mdspark-shell-button-text': '#1c1813',
          '--mdspark-shell-accent': '#8f5c2c',
          '--mdspark-shell-accent-strong': '#6f441d',
          '--mdspark-shell-accent-contrast': '#ffffff',
          '--mdspark-inline-code-radius': '8px',
          '--mdspark-code-shell': 'window',
          '--mdspark-code-shell-topbar': '#e8dfd0',
          '--mdspark-code-shell-dot-red': '#df6c5a',
          '--mdspark-code-shell-dot-yellow': '#d7a54d',
          '--mdspark-code-shell-dot-green': '#6eaa71'
        }
      },
      modernSans: {
        name: '现代等线',
        description: '黑白主轴，正文使用无衬线。',
        tokens: {
          '--mdspark-font-heading': '"Noto Sans SC", "Source Han Sans SC", sans-serif',
          '--mdspark-font-body': '"Noto Sans SC", "Source Han Sans SC", sans-serif',
          '--mdspark-font-code': '"JetBrains Mono", "Cascadia Code", monospace',
          '--mdspark-color-primary': '#111111',
          '--mdspark-color-secondary': '#333333',
          '--mdspark-color-accent': '#2563eb',
          '--mdspark-color-text': '#161616',
          '--mdspark-color-background': '#ffffff',
          '--mdspark-color-surface': '#f8fafc',
          '--mdspark-color-border': '#dbe2ea',
          '--mdspark-color-code-bg': '#f3f7fb',
          '--mdspark-color-code-text': '#10243d',
          '--mdspark-color-muted': '#627080',
          '--mdspark-heading-decoration': 'linear-gradient(90deg, #111111 0 24%, transparent 24% 100%)',
          '--mdspark-heading-decoration-height': '3px',
          '--mdspark-block-radius': '18px',
          '--mdspark-block-shadow': '0 18px 36px rgba(37, 99, 235, 0.08)',
          '--mdspark-shell-bg': '#eef3f8',
          '--mdspark-shell-panel': '#ffffff',
          '--mdspark-shell-panel-soft': '#f7f9fc',
          '--mdspark-shell-text': '#101828',
          '--mdspark-shell-muted': '#667085',
          '--mdspark-shell-border': '#d6dde6',
          '--mdspark-shell-button': '#ffffff',
          '--mdspark-shell-button-hover': '#e6eef8',
          '--mdspark-shell-button-active': '#dbe7f6',
          '--mdspark-shell-button-text': '#0f172a',
          '--mdspark-shell-accent': '#2563eb',
          '--mdspark-shell-accent-strong': '#1d4ed8',
          '--mdspark-shell-accent-contrast': '#ffffff',
          '--mdspark-inline-code-radius': '10px',
          '--mdspark-code-shell': 'ios',
          '--mdspark-code-shell-topbar': '#eef3f8',
          '--mdspark-code-shell-dot-red': '#ff5f57',
          '--mdspark-code-shell-dot-yellow': '#febc2e',
          '--mdspark-code-shell-dot-green': '#28c840'
        }
      },
      editorialCard: {
        name: '杂志卡片',
        description: '适合公众号与长图卡片排版。',
        tokens: {
          '--mdspark-font-heading': '"Noto Serif SC", serif',
          '--mdspark-font-body': '"Noto Sans SC", sans-serif',
          '--mdspark-font-code': '"JetBrains Mono", monospace',
          '--mdspark-color-primary': '#202124',
          '--mdspark-color-secondary': '#4b5563',
          '--mdspark-color-accent': '#d97706',
          '--mdspark-color-text': '#1f2937',
          '--mdspark-color-background': '#fffdf8',
          '--mdspark-color-surface': '#fff7e8',
          '--mdspark-color-border': '#f1d6a8',
          '--mdspark-color-code-bg': '#fff4df',
          '--mdspark-color-code-text': '#5b3714',
          '--mdspark-color-muted': '#7c6b55',
          '--mdspark-heading-decoration': 'linear-gradient(90deg, #d97706 0 18%, #202124 18% 42%, transparent 42% 100%)',
          '--mdspark-heading-decoration-height': '4px',
          '--mdspark-block-radius': '22px',
          '--mdspark-block-shadow': '0 18px 40px rgba(217, 119, 6, 0.12)',
          '--mdspark-shell-bg': '#fff7e8',
          '--mdspark-shell-panel': '#fffdf8',
          '--mdspark-shell-panel-soft': '#fff2da',
          '--mdspark-shell-text': '#2b2218',
          '--mdspark-shell-muted': '#8b6e4a',
          '--mdspark-shell-border': '#f1d6a8',
          '--mdspark-shell-button': '#fffdf8',
          '--mdspark-shell-button-hover': '#ffe6bf',
          '--mdspark-shell-button-active': '#ffd494',
          '--mdspark-shell-button-text': '#553514',
          '--mdspark-shell-accent': '#d97706',
          '--mdspark-shell-accent-strong': '#b45309',
          '--mdspark-shell-accent-contrast': '#ffffff',
          '--mdspark-inline-code-radius': '12px',
          '--mdspark-code-shell': 'card',
          '--mdspark-code-shell-topbar': '#fff0d2',
          '--mdspark-code-shell-dot-red': '#f97316',
          '--mdspark-code-shell-dot-yellow': '#facc15',
          '--mdspark-code-shell-dot-green': '#84cc16'
        }
      },
      paperNote: {
        name: '学术纸感',
        description: '适合论文摘要、说明文、知识卡片。',
        tokens: {
          '--mdspark-font-heading': '"Noto Serif SC", serif',
          '--mdspark-font-body': '"Noto Serif SC", serif',
          '--mdspark-font-code': '"IBM Plex Mono", "JetBrains Mono", monospace',
          '--mdspark-color-primary': '#1f1f1f',
          '--mdspark-color-secondary': '#3f3f46',
          '--mdspark-color-accent': '#7c3aed',
          '--mdspark-color-text': '#202020',
          '--mdspark-color-background': '#fffefb',
          '--mdspark-color-surface': '#f7f3ea',
          '--mdspark-color-border': '#ddd6c8',
          '--mdspark-color-code-bg': '#f2ede5',
          '--mdspark-color-code-text': '#2f2a25',
          '--mdspark-color-muted': '#6b6256',
          '--mdspark-heading-decoration': 'linear-gradient(90deg, #7c3aed 0 10%, #1f1f1f 10% 35%, transparent 35% 100%)',
          '--mdspark-heading-decoration-height': '2px',
          '--mdspark-block-radius': '10px',
          '--mdspark-block-shadow': '0 10px 24px rgba(31, 31, 31, 0.06)',
          '--mdspark-shell-bg': '#f3efe6',
          '--mdspark-shell-panel': '#fffefb',
          '--mdspark-shell-panel-soft': '#f7f3ea',
          '--mdspark-shell-text': '#1f1f1f',
          '--mdspark-shell-muted': '#6b6256',
          '--mdspark-shell-border': '#d6cfbf',
          '--mdspark-shell-button': '#fffefb',
          '--mdspark-shell-button-hover': '#efe7d8',
          '--mdspark-shell-button-active': '#e8dcc5',
          '--mdspark-shell-button-text': '#2c241d',
          '--mdspark-shell-accent': '#7c3aed',
          '--mdspark-shell-accent-strong': '#6d28d9',
          '--mdspark-shell-accent-contrast': '#ffffff',
          '--mdspark-inline-code-radius': '6px',
          '--mdspark-code-shell': 'paper',
          '--mdspark-code-shell-topbar': '#efe7d8',
          '--mdspark-code-shell-dot-red': '#d9485f',
          '--mdspark-code-shell-dot-yellow': '#d5a021',
          '--mdspark-code-shell-dot-green': '#5f9866'
        }
      },
      midnightStudio: {
        name: '午夜工作室',
        description: '深色阅读与代码展示并重。',
        tokens: {
          '--mdspark-font-heading': '"Noto Sans SC", sans-serif',
          '--mdspark-font-body': '"Noto Sans SC", sans-serif',
          '--mdspark-font-code': '"JetBrains Mono", monospace',
          '--mdspark-color-primary': '#f8fafc',
          '--mdspark-color-secondary': '#cbd5e1',
          '--mdspark-color-accent': '#38bdf8',
          '--mdspark-color-text': '#e2e8f0',
          '--mdspark-color-background': '#0f172a',
          '--mdspark-color-surface': '#111c32',
          '--mdspark-color-border': '#24324d',
          '--mdspark-color-code-bg': '#09101f',
          '--mdspark-color-code-text': '#dbeafe',
          '--mdspark-color-muted': '#91a0b7',
          '--mdspark-heading-decoration': 'linear-gradient(90deg, #38bdf8 0 18%, #f8fafc 18% 36%, transparent 36% 100%)',
          '--mdspark-heading-decoration-height': '3px',
          '--mdspark-block-radius': '18px',
          '--mdspark-block-shadow': '0 24px 48px rgba(2, 6, 23, 0.45)',
          '--mdspark-shell-bg': '#09111f',
          '--mdspark-shell-panel': '#111827',
          '--mdspark-shell-panel-soft': '#162033',
          '--mdspark-shell-text': '#edf2f7',
          '--mdspark-shell-muted': '#94a3b8',
          '--mdspark-shell-border': '#24324d',
          '--mdspark-shell-button': '#162033',
          '--mdspark-shell-button-hover': '#1f2d45',
          '--mdspark-shell-button-active': '#223555',
          '--mdspark-shell-button-text': '#e2e8f0',
          '--mdspark-shell-accent': '#38bdf8',
          '--mdspark-shell-accent-strong': '#0ea5e9',
          '--mdspark-shell-accent-contrast': '#04101c',
          '--mdspark-inline-code-radius': '10px',
          '--mdspark-code-shell': 'terminal',
          '--mdspark-code-shell-topbar': '#162033',
          '--mdspark-code-shell-dot-red': '#ef4444',
          '--mdspark-code-shell-dot-yellow': '#f59e0b',
          '--mdspark-code-shell-dot-green': '#22c55e'
        }
      },
      playfulBoard: {
        name: '贴纸公告板',
        description: '适合一图流、通知图、知识贴片。',
        tokens: {
          '--mdspark-font-heading': '"Noto Sans SC", sans-serif',
          '--mdspark-font-body': '"Noto Sans SC", sans-serif',
          '--mdspark-font-code': '"JetBrains Mono", monospace',
          '--mdspark-color-primary': '#14213d',
          '--mdspark-color-secondary': '#3b4a68',
          '--mdspark-color-accent': '#ef476f',
          '--mdspark-color-text': '#1b263b',
          '--mdspark-color-background': '#fffef8',
          '--mdspark-color-surface': '#fff0f4',
          '--mdspark-color-border': '#f3b8c7',
          '--mdspark-color-code-bg': '#fff7db',
          '--mdspark-color-code-text': '#5f4300',
          '--mdspark-color-muted': '#6f7287',
          '--mdspark-heading-decoration': 'linear-gradient(90deg, #ef476f 0 18%, #ffd166 18% 36%, #06d6a0 36% 54%, transparent 54% 100%)',
          '--mdspark-heading-decoration-height': '5px',
          '--mdspark-block-radius': '24px',
          '--mdspark-block-shadow': '0 18px 40px rgba(239, 71, 111, 0.12)',
          '--mdspark-shell-bg': '#fff7fb',
          '--mdspark-shell-panel': '#fffef8',
          '--mdspark-shell-panel-soft': '#fff0f4',
          '--mdspark-shell-text': '#1b263b',
          '--mdspark-shell-muted': '#70758c',
          '--mdspark-shell-border': '#f3b8c7',
          '--mdspark-shell-button': '#ffffff',
          '--mdspark-shell-button-hover': '#ffe0e9',
          '--mdspark-shell-button-active': '#ffc8d7',
          '--mdspark-shell-button-text': '#4b1830',
          '--mdspark-shell-accent': '#ef476f',
          '--mdspark-shell-accent-strong': '#db2777',
          '--mdspark-shell-accent-contrast': '#ffffff',
          '--mdspark-inline-code-radius': '14px',
          '--mdspark-code-shell': 'tile',
          '--mdspark-code-shell-topbar': '#ffe0e9',
          '--mdspark-code-shell-dot-red': '#ef476f',
          '--mdspark-code-shell-dot-yellow': '#ffd166',
          '--mdspark-code-shell-dot-green': '#06d6a0'
        }
      }
    }
  }

  getAllTemplates() {
    return this.templates
  }

  getTemplateNames() {
    return Object.entries(this.templates).map(([id, template]) => ({
      id,
      name: template.name,
      description: template.description
    }))
  }

  getTemplate(templateId) {
    return this.templates[templateId] || this.templates.classicSerif
  }

  getFontOptions() {
    return this.fontOptions
  }

  getFontPairings() {
    return Object.entries(this.fontPairings).map(([id, pairing]) => ({ id, ...pairing }))
  }

  getFontPairing(pairingId) {
    return this.fontPairings[pairingId] || this.fontPairings.editorialMix
  }

  getFontOptionById(group, optionId) {
    return this.fontOptions[group]?.find(option => option.id === optionId) || null
  }

  getThemeDefaultFontSelection(themeId) {
    const pairingId = this.themeDefaultPairings[themeId] || 'editorialMix'
    return this.resolveFontSelection({ pairingId })
  }

  resolveFontSelection(selection = {}) {
    const pairing = this.getFontPairing(selection.pairingId)

    const heading = this.getFontOptionById('heading', selection.headingId || pairing.heading) || this.fontOptions.heading[0]
    const body = this.getFontOptionById('body', selection.bodyId || pairing.body) || this.fontOptions.body[0]
    const code = this.getFontOptionById('code', selection.codeId || pairing.code) || this.fontOptions.code[0]

    return {
      pairingId: selection.pairingId || 'editorialMix',
      pairingName: pairing.name,
      headingId: heading.id,
      headingLabel: heading.label,
      headingValue: heading.value,
      bodyId: body.id,
      bodyLabel: body.label,
      bodyValue: body.value,
      codeId: code.id,
      codeLabel: code.label,
      codeValue: code.value,
      headingWeight: selection.headingWeight || pairing.headingWeight || '700',
      bodyWeight: selection.bodyWeight || pairing.bodyWeight || '400',
      codeWeight: selection.codeWeight || pairing.codeWeight || '500'
    }
  }

  buildFontTokens(selection = {}) {
    const resolved = this.resolveFontSelection(selection)
    return {
      '--mdspark-font-heading': resolved.headingValue,
      '--mdspark-font-body': resolved.bodyValue,
      '--mdspark-font-code': resolved.codeValue,
      '--mdspark-font-weight-heading': resolved.headingWeight,
      '--mdspark-font-weight-body': resolved.bodyWeight,
      '--mdspark-font-weight-code': resolved.codeWeight
    }
  }

  applyFontSelection(selection = {}, element = document.documentElement) {
    const tokens = this.buildFontTokens(selection)
    Object.entries(tokens).forEach(([key, value]) => {
      element.style.setProperty(key, value)
    })
    return this.resolveFontSelection(selection)
  }

  applyTemplate(templateId, element = document.documentElement) {
    const template = this.getTemplate(templateId)
    Object.entries(template.tokens).forEach(([key, value]) => {
      element.style.setProperty(key, value)
    })

    document.documentElement.dataset.mdsparkStyle = templateId
    return true
  }
}

export default StyleTemplates
