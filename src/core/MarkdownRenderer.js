import MarkdownIt from 'markdown-it'

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

class MarkdownRenderer {
  constructor({ assetResolver, formulaConverter } = {}) {
    this.assetResolver = assetResolver
    this.formulaConverter = formulaConverter
    this.md = this.createRenderer()
  }

  createRenderer() {
    const md = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      breaks: true
    })

    const defaultImageRule = md.renderer.rules.image || ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options))

    md.renderer.rules.image = (tokens, idx, options, env, self) => {
      const token = tokens[idx]
      const src = token.attrGet('src') || ''
      const resolved = this.assetResolver?.resolveAssetPath(src) || src
      token.attrSet('src', resolved)
      token.attrSet('data-origin-src', src)
      token.attrSet('loading', 'lazy')
      return `<figure class="mdspark-image-block">${defaultImageRule(tokens, idx, options, env, self)}</figure>`
    }

    md.renderer.rules.fence = (tokens, idx) => this.renderFence(tokens[idx])

    return md
  }

  protectCodeSegments(markdown) {
    const segments = []
    const protectedMarkdown = String(markdown).replace(/```[\s\S]*?```|`[^`\n]+`/g, (match) => {
      const token = `@@MDSPARK_CODE_${segments.length}@@`
      segments.push(match)
      return token
    })

    return {
      protectedMarkdown,
      restore: (value) => segments.reduce((output, segment, index) => output.replace(`@@MDSPARK_CODE_${index}@@`, segment), value)
    }
  }

  injectFormulaPlaceholders(markdown) {
    const { protectedMarkdown, restore } = this.protectCodeSegments(markdown)

    let withBlocks = protectedMarkdown.replace(/\$\$([\s\S]+?)\$\$/g, (_match, latex) => {
      const normalized = String(latex || '').trim()
      return `\n<div class="mdspark-formula mdspark-formula-block" data-latex="${escapeHtml(encodeURIComponent(normalized))}" data-display-mode="block"></div>\n`
    })

    withBlocks = withBlocks.replace(/(^|[^$\\])\$([^$\n]+)\$/g, (_match, prefix, latex) => {
      const normalized = String(latex || '').trim()
      return `${prefix}<span class="mdspark-formula mdspark-formula-inline" data-latex="${escapeHtml(encodeURIComponent(normalized))}" data-display-mode="inline"></span>`
    })

    return restore(withBlocks)
  }

  renderFence(token) {
    const info = String(token.info || '').trim()
    const language = info.split(/\s+/)[0].toLowerCase()
    const source = String(token.content || '')
    const escaped = escapeHtml(source)

    if (language === 'mermaid') {
      return `
        <section class="mdspark-fence mdspark-diagram-block" data-diagram-kind="mermaid" data-render-mode="rendered">
          <header class="mdspark-fence-toolbar">
            <span class="mdspark-fence-label">Mermaid 图表</span>
            <div class="mdspark-fence-actions">
              <button type="button" class="mdspark-toggle-btn is-active" data-mode="rendered">渲染</button>
              <button type="button" class="mdspark-toggle-btn" data-mode="source">源码</button>
              <button type="button" class="mdspark-toggle-btn" data-mode="split">双栏</button>
            </div>
          </header>
          <div class="mdspark-diagram-panels">
            <pre class="mdspark-source-panel"><code class="language-mermaid">${escaped}</code></pre>
            <div class="mdspark-render-panel mdspark-mermaid-target" data-mermaid-source="${escapeHtml(encodeURIComponent(source))}"></div>
          </div>
        </section>
      `
    }

    if (language === 'svg') {
      return `
        <section class="mdspark-fence mdspark-diagram-block" data-diagram-kind="svg" data-render-mode="rendered">
          <header class="mdspark-fence-toolbar">
            <span class="mdspark-fence-label">SVG 图形</span>
            <div class="mdspark-fence-actions">
              <button type="button" class="mdspark-toggle-btn is-active" data-mode="rendered">图片</button>
              <button type="button" class="mdspark-toggle-btn" data-mode="source">源码</button>
              <button type="button" class="mdspark-toggle-btn" data-mode="split">双栏</button>
            </div>
          </header>
          <div class="mdspark-diagram-panels">
            <pre class="mdspark-source-panel"><code class="language-svg">${escaped}</code></pre>
            <div class="mdspark-render-panel mdspark-svg-target" data-svg-source="${escapeHtml(encodeURIComponent(source))}"></div>
          </div>
        </section>
      `
    }

    return `
      <section class="mdspark-code-shell" data-code-language="${escapeHtml(language || 'text')}">
        <header class="mdspark-code-shell__header">
          <span class="mdspark-code-shell__traffic">
            <i></i><i></i><i></i>
          </span>
          <span class="mdspark-code-shell__title">${escapeHtml(language || 'code')}</span>
        </header>
        <pre><code class="language-${escapeHtml(language || 'text')}">${escaped}</code></pre>
      </section>
    `
  }

  render(markdown) {
    const prepared = this.injectFormulaPlaceholders(String(markdown ?? ''))
    return this.md.render(prepared)
  }
}

export default MarkdownRenderer
