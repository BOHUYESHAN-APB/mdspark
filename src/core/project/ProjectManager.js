/**
 * MDSpark 项目管理器
 * 负责创建、打开、保存项目文件夹，管理元数据
 */

export class ProjectManager {
  constructor() {
    this.currentProject = null
    this.projectPath = null
  }

  /**
   * 创建新项目
   * @param {string} title 项目标题
   * @param {string} author 作者
   * @returns {Promise<Object>} 项目配置对象
   */
  async createProject(title, author = 'Unknown') {
    const project = {
      title,
      author,
      created: new Date().toISOString(),
      modified: new Date().toISOString(),
      style: 'default',
      platforms: ['wechat', 'zhihu', 'juejin'],
      exportSettings: {
        imageHeight: 2000,
        quality: 0.9,
        includeBackground: true,
      },
      content: '# ' + title + '\n\n在此开始写作...',
      images: [],
      mermaidCache: [],
    }

    this.currentProject = project
    return project
  }

  /**
   * 保存项目到本地存储（简化版本，后续实现文件系统）
   */
  saveProject() {
    if (!this.currentProject) return

    this.currentProject.modified = new Date().toISOString()
    localStorage.setItem('mdspark-project', JSON.stringify(this.currentProject))
  }

  /**
   * 从本地存储加载项目
   */
  loadProject() {
    const saved = localStorage.getItem('mdspark-project')
    if (saved) {
      this.currentProject = JSON.parse(saved)
      return this.currentProject
    }
    return null
  }

  /**
   * 更新项目内容
   * @param {string} content Markdown 内容
   */
  updateContent(content) {
    if (this.currentProject) {
      this.currentProject.content = content
      this.currentProject.modified = new Date().toISOString()
    }
  }

  /**
   * 添加图片到项目
   * @param {Object} imageInfo 图片信息
   */
  addImage(imageInfo) {
    if (this.currentProject) {
      this.currentProject.images.push({
        ...imageInfo,
        addedAt: new Date().toISOString(),
      })
    }
  }

  /**
   * 获取项目元数据
   */
  getMetadata() {
    if (!this.currentProject) return null

    return {
      title: this.currentProject.title,
      author: this.currentProject.author,
      created: this.currentProject.created,
      modified: this.currentProject.modified,
      imageCount: this.currentProject.images.length,
    }
  }

  /**
   * 导出项目元数据为 JSON
   */
  exportMetadata() {
    return JSON.stringify(this.currentProject, null, 2)
  }
}

export default ProjectManager