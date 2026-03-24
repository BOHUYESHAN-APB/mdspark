class DocumentSurfaceRenderer {
  constructor({ mermaidHandDrawn = null } = {}) {
    this.mermaidHandDrawn = mermaidHandDrawn
  }

  async waitForNextFrame() {
    await new Promise((resolve) => requestAnimationFrame(() => resolve()))
  }

  async waitForStableLayout() {
    await this.waitForNextFrame()
    await this.waitForNextFrame()
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      try {
        await document.fonts.ready
      } catch {}
    }
  }

  updateDiagramMode(block, mode) {
    if (!(block instanceof HTMLElement)) return
    block.dataset.renderMode = mode
    block.querySelectorAll('.mdspark-toggle-btn').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.mode === mode)
    })
  }

  async renderMermaidBlocks(root, previewOptions = {}) {
    const mermaidModule = await import('mermaid')
    mermaidModule.default.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose' })

    const blocks = root.querySelectorAll('.mdspark-mermaid-target')
    for (const block of blocks) {
      const encoded = block.dataset.mermaidSource || ''
      const source = decodeURIComponent(encoded)
      const parent = block.closest('.mdspark-diagram-block')
      if (!source) continue

      try {
        if (this.mermaidHandDrawn && previewOptions.handDrawn) {
          block.innerHTML = await this.mermaidHandDrawn.renderHandDrawn(source, previewOptions.handDrawnPreset || 'default')
        } else {
          const id = `mermaid-${Math.random().toString(36).slice(2, 9)}`
          const { svg } = await mermaidModule.default.render(id, source)
          block.innerHTML = svg
        }

        if (parent) {
          this.updateDiagramMode(parent, previewOptions.diagramMode || 'rendered')
        }
      } catch (error) {
        block.innerHTML = `<pre class="mdspark-render-error">${String(error.message || error)}</pre>`
      }
    }
  }

  renderSvgBlocks(root, previewOptions = {}) {
    const blocks = root.querySelectorAll('.mdspark-svg-target')
    for (const block of blocks) {
      const encoded = block.dataset.svgSource || ''
      const source = decodeURIComponent(encoded)
      if (!source) continue

      block.innerHTML = `<div class="mdspark-svg-stage">${source}</div>`
      const parent = block.closest('.mdspark-diagram-block')
      if (parent) {
        this.updateDiagramMode(parent, previewOptions.svgMode || 'rendered')
      }
    }
  }

  async renderFormulaBlocks(root) {
    const katexModule = await import('katex')
    const blocks = root.querySelectorAll('.mdspark-formula')

    for (const block of blocks) {
      const latex = decodeURIComponent(block.dataset.latex || '')
      const displayMode = block.dataset.displayMode === 'block'
      if (!latex) continue

      try {
        katexModule.default.render(latex, block, {
          throwOnError: false,
          displayMode
        })
      } catch {
        block.textContent = latex
        block.classList.add('mdspark-formula-error')
      }
    }
  }

  applyCodeShellStyle(root, previewOptions = {}) {
    root.querySelectorAll('.mdspark-code-shell').forEach((block) => {
      block.dataset.shell = previewOptions.codeBlockStyle || 'window'
    })
  }

  applyHeadingDecoration(root, previewOptions = {}) {
    root.classList.toggle('has-heading-decoration', previewOptions.headingDecoration !== false)
  }

  async renderInto(root, html, previewOptions = {}) {
    if (!(root instanceof HTMLElement)) {
      throw new Error('renderInto requires a root HTMLElement')
    }

    root.innerHTML = typeof html === 'string' ? html : String(html ?? '')
    this.applyCodeShellStyle(root, previewOptions)
    this.applyHeadingDecoration(root, previewOptions)
    await this.renderFormulaBlocks(root)
    await this.renderMermaidBlocks(root, previewOptions)
    this.renderSvgBlocks(root, previewOptions)
    await this.waitForStableLayout()
    return root
  }

  createDetachedRoot({ width = 1080, className = '' } = {}) {
    const host = document.createElement('div')
    host.style.position = 'absolute'
    host.style.left = '-30000px'
    host.style.top = '0'
    host.style.opacity = '0'
    host.style.pointerEvents = 'none'
    host.style.width = `${width}px`
    host.style.overflow = 'hidden'

    const root = document.createElement('div')
    root.className = `mdspark-preview mdspark-document-surface ${className}`.trim()
    root.style.width = `${width}px`
    root.style.maxWidth = 'none'
    root.style.margin = '0'
    root.style.background = '#ffffff'
    host.appendChild(root)
    document.body.appendChild(host)

    return {
      host,
      root,
      cleanup: () => host.remove()
    }
  }
}

export default DocumentSurfaceRenderer
