class RuntimeBridge {
  getMode() {
    if (typeof window !== 'undefined' && window.mdsparkDesktop) return 'desktop'
    if (typeof window !== 'undefined' && 'showDirectoryPicker' in window) return 'web-fs'
    return 'web'
  }

  isDesktop() {
    return this.getMode() === 'desktop'
  }

  canOpenProjectFolder() {
    return this.isDesktop() || (typeof window !== 'undefined' && 'showDirectoryPicker' in window)
  }

  async openProjectFolder() {
    if (this.isDesktop() && typeof window.mdsparkDesktop?.openProjectFolder === 'function') {
      return window.mdsparkDesktop.openProjectFolder()
    }

    if (typeof window !== 'undefined' && 'showDirectoryPicker' in window) {
      return window.showDirectoryPicker({ mode: 'readwrite', startIn: 'documents' })
    }

    throw new Error('Project folder access is not available in current runtime')
  }

  async saveProjectFolder(project) {
    if (this.isDesktop() && typeof window.mdsparkDesktop?.saveProjectFolder === 'function') {
      return window.mdsparkDesktop.saveProjectFolder(project)
    }

    return null
  }

  async exportPDF(options = {}) {
    if (this.isDesktop()) {
      if (options?.html && typeof window.mdsparkDesktop?.exportDocumentPdf === 'function') {
        return window.mdsparkDesktop.exportDocumentPdf(options)
      }
      if (typeof window.mdsparkDesktop?.exportPDF === 'function') {
        return window.mdsparkDesktop.exportPDF(options)
      }
    }

    return null
  }

  async copyRichContent({ html = '', text = '' }) {
    if (typeof document === 'undefined' || typeof document.execCommand !== 'function') {
      return false
    }

    const input = document.createElement('textarea')
    input.value = text || 'copy'
    input.setAttribute('readonly', 'true')
    input.style.position = 'fixed'
    input.style.opacity = '0'
    input.style.pointerEvents = 'none'
    input.style.left = '-9999px'
    document.body.appendChild(input)
    input.focus()
    input.select()

    const listener = (event) => {
      event.preventDefault()
      event.clipboardData?.setData('text/plain', text || '')
      if (html) {
        event.clipboardData?.setData('text/html', html)
      }
    }

    document.addEventListener('copy', listener, { once: true })

    let succeeded = false
    try {
      succeeded = document.execCommand('copy')
    } catch {
      succeeded = false
    } finally {
      input.remove()
    }

    return succeeded
  }

  async writeClipboard({ html, text = '', imageDataUrl = '' }) {
    if (this.isDesktop() && typeof window.mdsparkDesktop?.writeClipboard === 'function') {
      return window.mdsparkDesktop.writeClipboard({ html, text, imageDataUrl })
    }

    if (!navigator.clipboard) {
      throw new Error('Clipboard API not available')
    }

    const items = {}
    items['text/plain'] = new Blob([text || ''], { type: 'text/plain' })
    if (html) {
      items['text/html'] = new Blob([html], { type: 'text/html' })
    }

    if (imageDataUrl) {
      const response = await fetch(imageDataUrl)
      items['image/png'] = await response.blob()
    }

    await navigator.clipboard.write([new ClipboardItem(items)])
    return true
  }
}

export default RuntimeBridge
