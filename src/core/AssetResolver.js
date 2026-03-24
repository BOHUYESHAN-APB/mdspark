class AssetResolver {
  constructor(runtimeBridge = null) {
    this.runtimeBridge = runtimeBridge
    this.currentProject = null
    this.assetMap = new Map()
    this.objectUrls = new Set()
  }

  dispose() {
    this.objectUrls.forEach(url => URL.revokeObjectURL(url))
    this.objectUrls.clear()
  }

  setCurrentProject(project) {
    this.currentProject = project || null
    this.rebuildAssetMap()
  }

  rebuildAssetMap() {
    this.dispose()
    this.assetMap.clear()

    if (!this.currentProject) return

    const register = (key, value) => {
      if (!key || !value) return
      this.assetMap.set(this.normalizePath(key), value)
    }

    const images = Array.isArray(this.currentProject.images) ? this.currentProject.images : []
    images.forEach((image) => {
      const path = image.path || image.relativePath || image.filename || image.name
      if (!path) return

      if (typeof image.url === 'string') {
        register(path, image.url)
        register(`./${path}`, image.url)
        return
      }

      if (image.data) {
        const blob = image.data instanceof Blob
          ? image.data
          : new Blob([image.data], { type: image.type || this.getMimeType(path) })
        const objectUrl = URL.createObjectURL(blob)
        this.objectUrls.add(objectUrl)
        register(path, objectUrl)
        register(`./${path}`, objectUrl)
      }
    })

    const imageManifest = this.currentProject.assetManifest || this.currentProject.imageManifest || {}
    Object.entries(imageManifest).forEach(([key, value]) => {
      if (typeof value === 'string') {
        register(key, value)
        register(`./${key}`, value)
      }
    })
  }

  normalizePath(path) {
    return String(path || '')
      .replace(/\\/g, '/')
      .replace(/^\.\//, '')
      .replace(/\/+/g, '/')
  }

  isExternalUrl(path) {
    return /^(https?:|data:|blob:|file:)/i.test(path)
  }

  resolveAssetPath(src) {
    if (!src) return ''
    if (this.isExternalUrl(src)) return src

    const normalized = this.normalizePath(src)

    if (this.assetMap.has(normalized)) {
      return this.assetMap.get(normalized)
    }

    if (this.assetMap.has(`./${normalized}`)) {
      return this.assetMap.get(`./${normalized}`)
    }

    const fileName = normalized.split('/').pop()
    for (const [key, value] of this.assetMap.entries()) {
      if (key.endsWith(`/${fileName}`) || key === fileName) {
        return value
      }
    }

    return src
  }

  async toDataUrl(src) {
    const resolved = this.resolveAssetPath(src)
    if (!resolved) return ''
    if (resolved.startsWith('data:')) return resolved

    const response = await fetch(resolved)
    const blob = await response.blob()
    return await this.blobToDataUrl(blob)
  }

  blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  }

  getMimeType(path) {
    if (/\.svg$/i.test(path)) return 'image/svg+xml'
    if (/\.png$/i.test(path)) return 'image/png'
    if (/\.jpe?g$/i.test(path)) return 'image/jpeg'
    if (/\.gif$/i.test(path)) return 'image/gif'
    if (/\.webp$/i.test(path)) return 'image/webp'
    return 'application/octet-stream'
  }
}

export default AssetResolver
