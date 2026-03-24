const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('mdsparkDesktop', {
  getMode: () => ipcRenderer.invoke('mdspark:get-mode'),
  writeClipboard: (payload) => ipcRenderer.invoke('mdspark:clipboard-write', payload),
  openProjectFolder: () => ipcRenderer.invoke('mdspark:open-project-folder'),
  saveProjectFolder: (project) => ipcRenderer.invoke('mdspark:save-project-folder', project),
  exportPDF: (options) => ipcRenderer.invoke('mdspark:export-pdf', options),
  exportDocumentPdf: (payload) => ipcRenderer.invoke('mdspark:export-document-pdf', payload),
})
