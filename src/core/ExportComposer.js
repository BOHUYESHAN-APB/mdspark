class ExportComposer {
  constructor({ imageConverter } = {}) {
    this.imageConverter = imageConverter
  }

  async waitForStableBlocks(sourceRoot) {
    if (!(sourceRoot instanceof HTMLElement)) return
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      try {
        await document.fonts.ready
      } catch {}
    }

    await new Promise((resolve) => requestAnimationFrame(() => resolve()))
    await new Promise((resolve) => requestAnimationFrame(() => resolve()))

    const dynamicTargets = sourceRoot.querySelectorAll('.mdspark-mermaid-target, .mdspark-svg-target, .mdspark-formula')
    dynamicTargets.forEach((target) => {
      if (target instanceof HTMLElement) {
        target.style.minWidth = `${Math.max(target.offsetWidth || target.scrollWidth || 1, 1)}px`
        target.style.minHeight = `${Math.max(target.offsetHeight || target.scrollHeight || 1, 1)}px`
      }
    })
  }

  async buildMixedExport(sourceRoot, options = {}) {
    if (!(sourceRoot instanceof HTMLElement)) {
      throw new Error('buildMixedExport requires a preview root HTMLElement')
    }

    const merged = {
      rasterizeDiagrams: true,
      rasterizeSvg: true,
      rasterizeMindmaps: true,
      rasterizeFormulas: true,
      unwrapCodeBlocks: true,
      targetWidth: 1080,
      ...options
    }

    await this.waitForStableBlocks(sourceRoot)
    const cloneRoot = sourceRoot.cloneNode(true)
    this.prepareCloneRoot(cloneRoot, merged)
    await this.rasterizeSpecialBlocks(sourceRoot, cloneRoot, merged)
    await this.rasterizeInlineSvg(sourceRoot, cloneRoot)
    await this.rasterizeSvgImages(sourceRoot, cloneRoot)
    this.unwrapImages(cloneRoot)
    this.unwrapCodeBlocks(cloneRoot, merged)
    this.materializeHeadingDecorations(cloneRoot)
    this.cleanupClone(cloneRoot)
    return cloneRoot
  }

  prepareCloneRoot(cloneRoot, options) {
    cloneRoot.classList.add('mdspark-export-root')
    cloneRoot.classList.add('mdspark-document-surface')
    cloneRoot.style.maxWidth = 'none'
    cloneRoot.style.width = `${options.targetWidth}px`
    cloneRoot.style.margin = '0'
    cloneRoot.style.boxSizing = 'border-box'
    cloneRoot.style.background = '#ffffff'
    cloneRoot.style.color = '#111111'
  }

  async rasterizeSpecialBlocks(sourceRoot, cloneRoot, options) {
    if (options.rasterizeDiagrams) {
      await this.replaceBlocksWithImages(
        sourceRoot,
        cloneRoot,
        '.mdspark-diagram-block[data-diagram-kind="mermaid"]',
        {
          sourceTargetSelector: '.mdspark-mermaid-target',
          inline: false,
          className: 'mdspark-export-diagram-image',
          alt: 'Mermaid diagram'
        }
      )
    }

    if (options.rasterizeSvg || options.rasterizeMindmaps) {
      await this.replaceBlocksWithImages(
        sourceRoot,
        cloneRoot,
        '.mdspark-diagram-block[data-diagram-kind="svg"]',
        {
          sourceTargetSelector: '.mdspark-svg-target',
          inline: false,
          className: 'mdspark-export-svg-image',
          alt: 'SVG graphic'
        }
      )
    }

    if (options.rasterizeFormulas) {
      await this.replaceBlocksWithImages(
        sourceRoot,
        cloneRoot,
        '.mdspark-formula-block',
        {
          inline: false,
          className: 'mdspark-export-formula-image',
          alt: 'Formula'
        }
      )

      await this.replaceBlocksWithImages(
        sourceRoot,
        cloneRoot,
        '.mdspark-formula-inline',
        {
          inline: true,
          className: 'mdspark-export-formula-inline-image',
          alt: 'Inline formula'
        }
      )
    }
  }

  async rasterizeInlineSvg(sourceRoot, cloneRoot) {
    const sourceNodes = Array.from(sourceRoot.querySelectorAll('svg')).filter((node) => !node.closest('.mdspark-diagram-block'))
    const cloneNodes = Array.from(cloneRoot.querySelectorAll('svg')).filter((node) => !node.closest('.mdspark-diagram-block'))

    for (let index = 0; index < Math.min(sourceNodes.length, cloneNodes.length); index += 1) {
      const sourceNode = sourceNodes[index]
      const cloneNode = cloneNodes[index]

      try {
        await this.waitForStableBlocks(sourceNode)
        const dataUrl = await this.imageConverter.svgElementToPng(sourceNode, {
          scale: 3,
          quality: 1,
          backgroundColor: '#ffffff'
        })
        const replacement = this.createImageReplacement(dataUrl, {
          inline: false,
          className: 'mdspark-export-inline-svg-image',
          alt: 'SVG graphic',
          sourceNode
        })
        cloneNode.replaceWith(replacement)
      } catch (error) {
        console.warn('Rasterize inline SVG failed:', error)
      }
    }
  }

  async rasterizeSvgImages(sourceRoot, cloneRoot) {
    const sourceImages = Array.from(sourceRoot.querySelectorAll('img')).filter((img) => {
      const src = img.getAttribute('src') || img.getAttribute('data-origin-src') || ''
      return /^data:image\/svg\+xml/i.test(src) || /\.svg(?:$|[?#])/i.test(src)
    })
    const cloneImages = Array.from(cloneRoot.querySelectorAll('img')).filter((img) => {
      const src = img.getAttribute('src') || img.getAttribute('data-origin-src') || ''
      return /^data:image\/svg\+xml/i.test(src) || /\.svg(?:$|[?#])/i.test(src)
    })

    for (let index = 0; index < Math.min(sourceImages.length, cloneImages.length); index += 1) {
      const sourceImage = sourceImages[index]
      const cloneImage = cloneImages[index]
      try {
        const dataUrl = await this.imageConverter.elementToImage(sourceImage, {
          format: 'png',
          scale: 3,
          quality: 1,
          backgroundColor: '#ffffff'
        })
        cloneImage.setAttribute('src', dataUrl)
        cloneImage.setAttribute('data-export-image', 'true')
      } catch (error) {
        console.warn('Rasterize SVG image failed:', error)
      }
    }
  }

  async replaceBlocksWithImages(sourceRoot, cloneRoot, selector, config = {}) {
    const sourceNodes = Array.from(sourceRoot.querySelectorAll(selector))
    const cloneNodes = Array.from(cloneRoot.querySelectorAll(selector))

    for (let index = 0; index < Math.min(sourceNodes.length, cloneNodes.length); index += 1) {
      const sourceNode = sourceNodes[index]
      const cloneNode = cloneNodes[index]
      const renderTarget = config.sourceTargetSelector
        ? sourceNode.querySelector(config.sourceTargetSelector) || sourceNode
        : sourceNode

      try {
        await this.waitForStableBlocks(sourceNode)
        const dataUrl = await this.imageConverter.elementToImage(renderTarget, {
          format: 'png',
          scale: 3,
          quality: 1,
          backgroundColor: '#ffffff'
        })

        const replacement = this.createImageReplacement(dataUrl, {
          inline: config.inline,
          className: config.className,
          alt: config.alt,
          sourceNode: renderTarget
        })

        cloneNode.replaceWith(replacement)
      } catch (error) {
        console.warn(`Rasterize block failed for ${selector}:`, error)
      }
    }
  }

  createImageReplacement(dataUrl, { inline = false, className = '', alt = '', sourceNode = null } = {}) {
    const image = document.createElement('img')
    image.src = dataUrl
    image.alt = alt
    image.className = className
    image.setAttribute('data-export-image', 'true')
    image.style.maxWidth = '100%'
    image.style.height = 'auto'

    if (sourceNode instanceof HTMLElement) {
      const rect = sourceNode.getBoundingClientRect()
      if (rect.width > 0) {
        image.width = Math.round(rect.width)
      }
      if (rect.height > 0) {
        image.height = Math.round(rect.height)
      }
    }

    if (inline) {
      image.style.display = 'inline-block'
      image.style.verticalAlign = 'middle'
      return image
    }

    const wrapper = document.createElement('p')
    wrapper.className = 'mdspark-export-image-block'
    wrapper.style.textAlign = 'center'
    wrapper.style.margin = '1rem 0'
    wrapper.appendChild(image)
    return wrapper
  }

  unwrapImages(root) {
    root.querySelectorAll('figure.mdspark-image-block').forEach((figure) => {
      const image = figure.querySelector('img')
      if (!image) return

      const wrapper = document.createElement('p')
      wrapper.className = 'mdspark-export-image-block'
      wrapper.style.textAlign = 'center'
      wrapper.style.margin = '1rem 0'
      wrapper.appendChild(image.cloneNode(true))
      figure.replaceWith(wrapper)
    })
  }

  unwrapCodeBlocks(root, options) {
    if (!options.unwrapCodeBlocks) return

    root.querySelectorAll('.mdspark-code-shell').forEach((shell) => {
      const pre = shell.querySelector('pre')
      if (!pre) return
      shell.replaceWith(pre.cloneNode(true))
    })
  }

  materializeHeadingDecorations(root) {
    if (!root.classList.contains('has-heading-decoration')) return

    root.querySelectorAll('h1, h2, h3').forEach((heading) => {
      const next = heading.nextElementSibling
      if (next?.classList?.contains('mdspark-heading-decoration-line')) return

      const line = document.createElement('div')
      line.className = 'mdspark-heading-decoration-line'
      line.style.width = '100%'
      line.style.maxWidth = '220px'
      line.style.height = '3px'
      line.style.margin = '-0.2rem 0 1rem'
      line.style.borderRadius = '999px'
      line.style.backgroundColor = 'currentColor'
      line.style.opacity = '0.88'
      heading.insertAdjacentElement('afterend', line)
    })
  }

  cleanupClone(root) {
    root.querySelectorAll('.mdspark-fence-toolbar, .mdspark-fence-actions, .mdspark-toggle-btn').forEach((node) => node.remove())
    root.querySelectorAll('.mdspark-source-panel').forEach((panel) => panel.remove())
    root.querySelectorAll('[data-render-mode]').forEach((node) => node.removeAttribute('data-render-mode'))
    root.querySelectorAll('.mdspark-diagram-block').forEach((block) => {
      if (!block.querySelector('img')) {
        const renderPanel = block.querySelector('.mdspark-render-panel')
        if (renderPanel) {
          block.replaceWith(renderPanel)
        }
      }
    })
  }
}

export default ExportComposer
