class ProjectManager {
  constructor() {
    this.currentProject = null
    this.projects = []
    this.directoryHandle = null
  }

  /**
   * 初始化项目管理器
   */
  init() {
    // 从本地存储加载项目列表
    this.loadProjects()
    
    // 创建默认项目
    if (this.projects.length === 0) {
      this.createProject('默认项目')
    }
    
    // 加载当前项目
    const savedProjectId = localStorage.getItem('mdspark-current-project')
    if (savedProjectId) {
      this.loadProject(savedProjectId)
    } else {
      this.loadProject(this.projects[0].id)
    }
  }

  /**
   * 创建新项目
   * @param {string} name - 项目名称
   * @param {string} description - 项目描述
   * @returns {object} 项目对象
   */
  createProject(name, description = '') {
    const project = {
      id: `project-${Date.now()}`,
      name,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      markdown: `# MDSpark 测试文档

这是一个简短的测试文档，用于验证平台复制功能。

## 文本内容

MDSpark 是一款 Markdown 美化工具，支持一键复制到微信公众号、知乎、掘金等平台。

## Mermaid 流程图

\`\`\`mermaid
graph TD
    A[开始] --> B{是否有内容?}
    B -->|是| C[渲染为图片]
    B -->|否| D[显示提示]
    C --> E[复制到剪贴板]
    E --> F[粘贴到目标平台]
    D --> G[结束]
\`\`\`

## SVG 图形（测试）

这里有一个简单的 SVG 图形：

<svg width="100" height="100">
  <circle cx="50" cy="50" r="40" stroke="black" stroke-width="3" fill="red" />
</svg>

## 测试复制

请使用工具栏上的平台复制按钮测试复制功能。`,
      settings: {
        theme: 'classicSerif',
        fontPairing: 'editorialMix',
        headingFont: 'noto-serif-sc',
        bodyFont: 'noto-sans-sc',
        codeFont: 'jetbrains-mono',
        headingWeight: '700',
        bodyWeight: '400',
        codeWeight: '500',
        fontSize: 16,
        lineHeight: 1.6,
        fontFamily: 'inherit',
        diagramMode: 'rendered',
        svgMode: 'rendered',
        codeBlockStyle: 'window'
      },
      metadata: {
        author: '',
        tags: [],
        category: ''
      },
      images: [],
      assetManifest: {},
      formulas: []
    }
    
    this.projects.push(project)
    this.saveProjects()
    this.currentProject = project
    
    return project
  }

  /**
   * 加载项目
   * @param {string} projectId - 项目ID
   * @returns {boolean} 是否成功
   */
  loadProject(projectId) {
    const project = this.projects.find(p => p.id === projectId)
    if (project) {
      this.currentProject = project
      localStorage.setItem('mdspark-current-project', projectId)
      return true
    }
    return false
  }

  /**
   * 保存当前项目
   * @param {object} updates - 更新内容
   */
  saveProject(updates = {}) {
    if (!this.currentProject) return
    
    // 更新项目
    Object.assign(this.currentProject, updates, {
      updatedAt: new Date().toISOString()
    })
    
    // 保存到本地存储
    this.saveProjects()
  }

  /**
   * 删除项目
   * @param {string} projectId - 项目ID
   * @returns {boolean} 是否成功
   */
  deleteProject(projectId) {
    const index = this.projects.findIndex(p => p.id === projectId)
    if (index > -1) {
      this.projects.splice(index, 1)
      this.saveProjects()
      
      // 如果删除的是当前项目，切换到第一个项目
      if (this.currentProject?.id === projectId && this.projects.length > 0) {
        this.loadProject(this.projects[0].id)
      }
      
      return true
    }
    return false
  }

  /**
   * 获取所有项目
   * @returns {Array} 项目列表
   */
  getProjects() {
    return this.projects.map(project => ({
      id: project.id,
      name: project.name,
      description: project.description,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt
    }))
  }

  /**
   * 获取当前项目
   * @returns {object|null} 当前项目
   */
  getCurrentProject() {
    return this.currentProject
  }

  /**
   * 导出项目为JSON
   * @returns {string} JSON字符串
   */
  exportProject() {
    if (!this.currentProject) return null
    return JSON.stringify(this.currentProject, null, 2)
  }

  /**
   * 导入项目从JSON
   * @param {string} jsonString - JSON字符串
   * @returns {boolean} 是否成功
   */
  importProject(jsonString) {
    try {
      const project = JSON.parse(jsonString)
      
      // 验证项目结构
      if (!project.id || !project.name || !project.markdown) {
        throw new Error('Invalid project structure')
      }
      
      // 更新时间戳
      project.importedAt = new Date().toISOString()
      project.updatedAt = new Date().toISOString()
      
      // 添加到项目列表
      this.projects.push(project)
      this.saveProjects()
      this.loadProject(project.id)
      
      return true
    } catch (error) {
      console.error('Import project error:', error)
      return false
    }
  }

  /**
   * 保存项目到本地存储
   */
  saveProjects() {
    try {
      localStorage.setItem('mdspark-projects', JSON.stringify(this.projects))
    } catch (error) {
      console.error('Save projects error:', error)
    }
  }

  /**
   * 从本地存储加载项目
   */
  loadProjects() {
    try {
      const saved = localStorage.getItem('mdspark-projects')
      if (saved) {
        this.projects = JSON.parse(saved)
      }
    } catch (error) {
      console.error('Load projects error:', error)
      this.projects = []
    }
  }

  /**
   * 清除所有数据
   */
  clearAllData() {
    localStorage.removeItem('mdspark-projects')
    localStorage.removeItem('mdspark-current-project')
    this.projects = []
    this.currentProject = null
  }

  /**
   * 获取项目统计信息
   * @returns {object} 统计信息
   */
  getProjectStats() {
    if (!this.currentProject) return null
    
    const markdown = this.currentProject.markdown
    const words = markdown.trim().split(/\s+/).filter(word => word.length > 0).length
    const characters = markdown.length
    const lines = markdown.split('\n').length
    const paragraphs = markdown.split(/\n\s*\n/).filter(para => para.trim().length > 0).length
    
    return {
      words,
      characters,
      lines,
      paragraphs,
      lastModified: this.currentProject.updatedAt
    }
  }

  /**
   * 搜索项目
   * @param {string} query - 搜索关键词
   * @returns {Array} 匹配的项目
   */
  searchProjects(query) {
    if (!query) return this.getProjects()
    
    const lowerQuery = query.toLowerCase()
    return this.projects.filter(project => 
      project.name.toLowerCase().includes(lowerQuery) ||
      project.description.toLowerCase().includes(lowerQuery) ||
      project.markdown.toLowerCase().includes(lowerQuery)
    ).map(project => ({
      id: project.id,
      name: project.name,
      description: project.description,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt
    }))
  }

  /**
   * 初始化文件系统访问
   * @returns {Promise<boolean>} 是否支持文件系统访问
   */
  async initFileSystem() {
    if (!('showDirectoryPicker' in window)) {
      console.warn('File System Access API not supported')
      return false
    }
    
    try {
      // 请求用户选择项目目录
      this.directoryHandle = await window.showDirectoryPicker({
        mode: 'readwrite',
        startIn: 'documents'
      })
      
      // 保存目录句柄
      localStorage.setItem('mdspark-directory-handle', this.directoryHandle.name)
      return true
    } catch (error) {
      console.error('Failed to initialize file system:', error)
      return false
    }
  }

  /**
   * 保存项目到文件系统
   * @param {object} project - 项目对象
   * @returns {Promise<boolean>} 是否成功
   */
  async saveToFileSystem(project) {
    if (!this.directoryHandle) {
      throw new Error('File system not initialized')
    }
    
    try {
      // 创建 .mdbe 目录
      const mdbeHandle = await this.directoryHandle.getDirectoryHandle('.mdbe', {
        create: true
      })
      
      // 保存 content.md
      const contentHandle = await this.directoryHandle.getFileHandle('content.md', {
        create: true
      })
      const contentWritable = await contentHandle.createWritable()
      await contentWritable.write(project.markdown)
      await contentWritable.close()
      
      // 保存 project.json
      const projectHandle = await mdbeHandle.getFileHandle('project.json', {
        create: true
      })
      const projectWritable = await projectHandle.createWritable()
      await projectWritable.write(JSON.stringify({
        ...project,
        markdown: undefined // 避免重复存储
      }, null, 2))
      await projectWritable.close()
      
      // 保存图片到 images 目录
      if (project.images && project.images.length > 0) {
        const imagesDirHandle = await mdbeHandle.getDirectoryHandle('images', {
          create: true
        })
        
        for (const image of project.images) {
          const imageHandle = await imagesDirHandle.getFileHandle(image.filename, {
            create: true
          })
          const imageWritable = await imageHandle.createWritable()
          await imageWritable.write(image.data)
          await imageWritable.close()
        }
      }
      
      return true
    } catch (error) {
      console.error('Failed to save project to file system:', error)
      return false
    }
  }

  /**
   * 从文件系统加载项目
   * @param {string} projectId - 项目ID（可选）
   * @returns {Promise<object|null>} 项目对象
   */
  async loadFromFileSystem(projectId = null) {
    if (!this.directoryHandle) {
      throw new Error('File system not initialized')
    }
    
    try {
      // 读取 project.json
      const mdbeHandle = await this.directoryHandle.getDirectoryHandle('.mdbe')
      const projectHandle = await mdbeHandle.getFileHandle('project.json')
      const projectFile = await projectHandle.getFile()
      const projectJson = await projectFile.text()
      const projectData = JSON.parse(projectJson)
      
      // 读取 content.md
      const contentHandle = await this.directoryHandle.getFileHandle('content.md')
      const contentFile = await contentHandle.getFile()
      const markdown = await contentFile.text()
      
      // 读取图片
      const images = []
      try {
        const imagesDirHandle = await mdbeHandle.getDirectoryHandle('images')
        for await (const entry of imagesDirHandle.values()) {
          if (entry.kind === 'file' && entry.name.match(/\.(png|jpg|jpeg|gif|svg)$/i)) {
            const file = await entry.getFile()
            const data = await file.arrayBuffer()
            images.push({
              filename: entry.name,
              data: new Uint8Array(data),
              type: file.type
            })
          }
        }
      } catch (error) {
        // images 目录可能不存在
        console.warn('No images directory found')
      }
      
      // 合并项目
      const project = {
        ...projectData,
        markdown,
        images,
        id: projectId || projectData.id || `project-${Date.now()}`,
        updatedAt: new Date().toISOString()
      }
      
      // 添加到项目列表
      this.projects.push(project)
      this.saveProjects()
      this.currentProject = project
      
      return project
    } catch (error) {
      console.error('Failed to load project from file system:', error)
      return null
    }
  }

  /**
   * 获取文件系统目录句柄
   * @returns {object|null} 目录句柄
   */
  getDirectoryHandle() {
    return this.directoryHandle
  }

  /**
   * 设置文件系统目录句柄
   * @param {object} handle - 目录句柄
   */
  setDirectoryHandle(handle) {
    this.directoryHandle = handle
  }

  importProjectData(projectData) {
    if (!projectData?.id || !projectData?.name) {
      throw new Error('Invalid project data')
    }

    const existingIndex = this.projects.findIndex(project => project.id === projectData.id)
    const normalizedProject = {
      ...projectData,
      updatedAt: new Date().toISOString(),
    }

    if (existingIndex >= 0) {
      this.projects.splice(existingIndex, 1, normalizedProject)
    } else {
      this.projects.push(normalizedProject)
    }

    this.currentProject = normalizedProject
    this.saveProjects()
    localStorage.setItem('mdspark-current-project', normalizedProject.id)
    return normalizedProject
  }

  async openProjectFolder(runtimeBridge) {
    if (!runtimeBridge || typeof runtimeBridge.openProjectFolder !== 'function') {
      throw new Error('Runtime bridge is required')
    }

    const result = await runtimeBridge.openProjectFolder()
    if (!result) return null

    if (typeof FileSystemDirectoryHandle !== 'undefined' && result instanceof FileSystemDirectoryHandle) {
      this.directoryHandle = result
      return this.loadFromFileSystem()
    }

    return this.importProjectData(result)
  }

  async saveCurrentProjectToDirectory(runtimeBridge) {
    if (!this.currentProject) {
      throw new Error('No current project')
    }

    if (runtimeBridge?.isDesktop?.()) {
      return runtimeBridge.saveProjectFolder(this.currentProject)
    }

    if (this.directoryHandle) {
      return this.saveToFileSystem(this.currentProject)
    }

    if (runtimeBridge?.canOpenProjectFolder?.()) {
      await this.initFileSystem()
      if (this.directoryHandle) {
        return this.saveToFileSystem(this.currentProject)
      }
    }

    throw new Error('Directory saving is not available')
  }
}

export default ProjectManager
