const { app, BrowserWindow, clipboard, nativeImage, dialog, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const isDev = !app.isPackaged
const rendererUrl = process.env.MDSPARK_RENDERER_URL || 'http://localhost:5173'

function createWindow() {
  const win = new BrowserWindow({
    width: 1600,
    height: 1000,
    minWidth: 1280,
    minHeight: 800,
    title: 'MDSpark',
    backgroundColor: '#f3f4f7',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  if (isDev) {
    win.loadURL(rendererUrl)
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  win.removeMenu()
}

function isImageFile(fileName) {
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(fileName)
}

function normalizeRelative(filePath) {
  return filePath.split(path.sep).join('/')
}

async function scanAssets(rootDir, currentDir = rootDir, result = {}) {
  const entries = await fs.readdir(currentDir, { withFileTypes: true })
  for (const entry of entries) {
    if (['node_modules', '.git', 'dist'].includes(entry.name)) continue
    const absolutePath = path.join(currentDir, entry.name)
    if (entry.isDirectory()) {
      await scanAssets(rootDir, absolutePath, result)
      continue
    }

    if (!isImageFile(entry.name)) continue
    const relativePath = normalizeRelative(path.relative(rootDir, absolutePath))
    result[relativePath] = pathToFileURL(absolutePath).href
  }
  return result
}

async function readJsonIfExists(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf8')
    return JSON.parse(content)
  } catch {
    return null
  }
}

async function readMarkdownFile(projectDir) {
  const preferred = [
    path.join(projectDir, 'content.md'),
    path.join(projectDir, 'README.md'),
  ]

  for (const candidate of preferred) {
    try {
      const content = await fs.readFile(candidate, 'utf8')
      return { filePath: candidate, markdown: content }
    } catch {}
  }

  const entries = await fs.readdir(projectDir, { withFileTypes: true })
  const fallback = entries.find((entry) => entry.isFile() && /\.md$/i.test(entry.name))
  if (!fallback) {
    return { filePath: path.join(projectDir, 'content.md'), markdown: '# 新项目\n' }
  }

  const filePath = path.join(projectDir, fallback.name)
  return {
    filePath,
    markdown: await fs.readFile(filePath, 'utf8'),
  }
}

async function buildProjectFromDirectory(projectDir) {
  const metadata =
    (await readJsonIfExists(path.join(projectDir, '.mdbe', 'project.json'))) ||
    (await readJsonIfExists(path.join(projectDir, 'project.json'))) ||
    {}

  const { markdown } = await readMarkdownFile(projectDir)
  const assetManifest = await scanAssets(projectDir)
  const images = Object.keys(assetManifest).map((relativePath) => ({
    filename: path.basename(relativePath),
    relativePath,
    path: relativePath,
    url: assetManifest[relativePath],
    type: isImageFile(relativePath) ? undefined : 'application/octet-stream',
  }))

  return {
    id: metadata.id || `desktop-${Date.now()}`,
    name: metadata.name || path.basename(projectDir),
    description: metadata.description || '',
    createdAt: metadata.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    markdown,
    settings: {
      theme: 'classicSerif',
      fontSize: 16,
      lineHeight: 1.75,
      fontFamily: 'inherit',
      diagramMode: 'rendered',
      svgMode: 'rendered',
      codeBlockStyle: 'window',
      ...(metadata.settings || {}),
    },
    metadata: metadata.metadata || {},
    images,
    assetManifest,
    formulas: metadata.formulas || [],
    directoryPath: projectDir,
  }
}

async function saveProjectToDirectory(project) {
  const projectDir = project?.directoryPath
  if (!projectDir) {
    throw new Error('Missing project directory path')
  }

  await fs.mkdir(path.join(projectDir, '.mdbe'), { recursive: true })
  await fs.writeFile(path.join(projectDir, 'content.md'), project.markdown || '', 'utf8')

  const metadata = {
    id: project.id,
    name: project.name,
    description: project.description,
    createdAt: project.createdAt,
    updatedAt: new Date().toISOString(),
    settings: project.settings || {},
    metadata: project.metadata || {},
    formulas: project.formulas || [],
  }

  await fs.writeFile(
    path.join(projectDir, '.mdbe', 'project.json'),
    JSON.stringify(metadata, null, 2),
    'utf8',
  )

  return { success: true, directoryPath: projectDir }
}

ipcMain.handle('mdspark:get-mode', () => 'desktop')

ipcMain.handle('mdspark:clipboard-write', async (_event, payload = {}) => {
  const { html = '', text = '', imageDataUrl = '' } = payload
  const clipboardPayload = {}
  if (text) clipboardPayload.text = text
  if (html) clipboardPayload.html = html
  if (imageDataUrl) {
    const image = nativeImage.createFromDataURL(imageDataUrl)
    if (!image.isEmpty()) clipboardPayload.image = image
  }
  clipboard.write(clipboardPayload)
  return true
})

ipcMain.handle('mdspark:open-project-folder', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory'],
  })

  if (result.canceled || !result.filePaths.length) return null
  return buildProjectFromDirectory(result.filePaths[0])
})

ipcMain.handle('mdspark:save-project-folder', async (_event, project) => {
  return saveProjectToDirectory(project)
})

ipcMain.handle('mdspark:export-pdf', async (_event, options = {}) => {
  const focusedWindow = BrowserWindow.getFocusedWindow()
  if (!focusedWindow) throw new Error('No active window')

  const result = await dialog.showSaveDialog({
    defaultPath: options.defaultPath || 'MDSpark-export.pdf',
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  })

  if (result.canceled || !result.filePath) return null
  const pdfBuffer = await focusedWindow.webContents.printToPDF({
    printBackground: true,
    landscape: Boolean(options.landscape),
    pageSize: options.pageSize || 'A4',
  })

  await fs.writeFile(result.filePath, pdfBuffer)
  return { success: true, filePath: result.filePath }
})

ipcMain.handle('mdspark:export-document-pdf', async (_event, payload = {}) => {
  const {
    html = '',
    title = 'MDSpark Export',
    defaultPath = 'MDSpark-export.pdf',
    landscape = false,
    pageSize = 'A4'
  } = payload

  if (!html) {
    throw new Error('Missing export document html')
  }

  const result = await dialog.showSaveDialog({
    defaultPath,
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  })

  if (result.canceled || !result.filePath) return null

  const printWindow = new BrowserWindow({
    show: false,
    width: 1280,
    height: 900,
    backgroundColor: '#ffffff',
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  const documentHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8" /><title>${title}</title><style>html,body{margin:0;padding:0;background:#fff;}body{font-family:Arial,"Noto Sans SC",sans-serif;}img{max-width:100%;height:auto;}.mdspark-export-root{width:1080px !important;max-width:none !important;margin:0 auto !important;}</style></head><body>${html}</body></html>`

  try {
    await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(documentHtml)}`)
    await printWindow.webContents.executeJavaScript('document.fonts ? document.fonts.ready.then(() => true) : true')
    const pdfBuffer = await printWindow.webContents.printToPDF({
      printBackground: true,
      landscape: Boolean(landscape),
      pageSize,
    })
    await fs.writeFile(result.filePath, pdfBuffer)
    return { success: true, filePath: result.filePath }
  } finally {
    printWindow.destroy()
  }
})

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
