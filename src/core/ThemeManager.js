class ThemeManager {
  constructor() {
    this.currentTheme = 'classicSerif'
    this.isDarkMode = false
  }

  getThemes() {
    return [
      { id: 'classicSerif', name: '古典衬线', description: '黑字白底衬线排版' },
      { id: 'modernSans', name: '现代等线', description: '黑白无衬线' },
      { id: 'editorialCard', name: '杂志卡片', description: '卡片式富文本' },
      { id: 'paperNote', name: '学术纸感', description: '论文/注释风格' },
      { id: 'midnightStudio', name: '午夜工作室', description: '深色展示风格' },
      { id: 'playfulBoard', name: '贴纸公告板', description: '适合通知图/贴图' }
    ]
  }

  applyTheme(themeId) {
    this.currentTheme = themeId || 'classicSerif'
    document.documentElement.dataset.mdsparkTheme = this.currentTheme
    return { id: this.currentTheme }
  }

  getCurrentTheme() {
    return this.currentTheme
  }

  saveTheme() {
    localStorage.setItem('mdspark-theme', this.currentTheme)
  }

  loadTheme() {
    const saved = localStorage.getItem('mdspark-theme') || 'classicSerif'
    this.applyTheme(saved)
    return saved
  }

  setDarkMode(enabled) {
    this.isDarkMode = Boolean(enabled)
    document.documentElement.classList.toggle('mdspark-dark', this.isDarkMode)
    document.body?.classList.toggle('mdspark-dark', this.isDarkMode)
    localStorage.setItem('mdspark-dark-mode', JSON.stringify(this.isDarkMode))
    return this.isDarkMode
  }

  loadDarkMode() {
    try {
      const saved = JSON.parse(localStorage.getItem('mdspark-dark-mode') || 'false')
      return this.setDarkMode(saved)
    } catch {
      return this.setDarkMode(false)
    }
  }
}

export default ThemeManager
