import { saveAs } from 'file-saver'

class WordExporter {
  async export(rootElement, options = {}) {
    if (!(rootElement instanceof HTMLElement)) {
      throw new Error('Word export requires an HTMLElement export root')
    }

    const {
      fileName = 'MDSpark-export.docx',
      title = 'MDSpark Export'
    } = options

    const docx = await import('docx')
    const children = await this.convertChildren(Array.from(rootElement.childNodes), docx)

    const doc = new docx.Document({
      title,
      creator: 'MDSpark',
      description: 'Exported from MDSpark',
      numbering: {
        config: [
          {
            reference: 'mdspark-ordered',
            levels: Array.from({ length: 6 }).map((_, level) => ({
              level,
              format: 'decimal',
              text: `%${level + 1}.`,
              alignment: docx.AlignmentType.START,
              style: {
                paragraph: {
                  indent: { left: 720 * (level + 1), hanging: 360 }
                }
              }
            }))
          }
        ]
      },
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1440,
                right: 1440,
                bottom: 1440,
                left: 1440
              }
            }
          },
          children
        }
      ]
    })

    const blob = await docx.Packer.toBlob(doc)
    saveAs(blob, fileName)
    return blob
  }

  async convertChildren(nodes, docx, context = {}) {
    const results = []

    for (const node of nodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = String(node.textContent || '').trim()
        if (text) {
          results.push(new docx.Paragraph({ children: [new docx.TextRun(text)] }))
        }
        continue
      }

      if (!(node instanceof HTMLElement)) continue
      const converted = await this.convertElement(node, docx, context)
      if (Array.isArray(converted)) {
        results.push(...converted)
      } else if (converted) {
        results.push(converted)
      }
    }

    return results
  }

  async convertElement(element, docx, context = {}) {
    const tag = element.tagName.toLowerCase()

    if (/^h[1-6]$/.test(tag)) {
      const levelMap = {
        h1: docx.HeadingLevel.HEADING_1,
        h2: docx.HeadingLevel.HEADING_2,
        h3: docx.HeadingLevel.HEADING_3,
        h4: docx.HeadingLevel.HEADING_4,
        h5: docx.HeadingLevel.HEADING_5,
        h6: docx.HeadingLevel.HEADING_6
      }

      return new docx.Paragraph({
        heading: levelMap[tag],
        children: await this.convertInlineRuns(element, docx)
      })
    }

    if (tag === 'p') {
      const image = element.querySelector(':scope > img[data-export-image], :scope > img')
      if (image && element.childNodes.length === 1) {
        return new docx.Paragraph({
          alignment: docx.AlignmentType.CENTER,
          children: [await this.createImageRun(image, docx)]
        })
      }

      return new docx.Paragraph({
        spacing: { after: 200 },
        children: await this.convertInlineRuns(element, docx)
      })
    }

    if (tag === 'blockquote') {
      return new docx.Paragraph({
        spacing: { after: 200 },
        border: {
          left: { color: '999999', space: 1, size: 18, style: docx.BorderStyle.SINGLE }
        },
        indent: { left: 320 },
        children: await this.convertInlineRuns(element, docx)
      })
    }

    if (tag === 'ul' || tag === 'ol') {
      const items = []
      const listItems = Array.from(element.children).filter((child) => child.tagName?.toLowerCase() === 'li')
      for (const item of listItems) {
        items.push(new docx.Paragraph({
          children: await this.convertInlineRuns(item, docx),
          bullet: tag === 'ul' ? { level: 0 } : undefined,
          numbering: tag === 'ol' ? { reference: 'mdspark-ordered', level: 0 } : undefined,
          spacing: { after: 120 }
        }))
      }
      return items
    }

    if (tag === 'pre') {
      return new docx.Paragraph({
        spacing: { after: 240 },
        shading: { fill: 'F5F5F5' },
        border: {
          top: { color: 'DDDDDD', size: 6, style: docx.BorderStyle.SINGLE },
          right: { color: 'DDDDDD', size: 6, style: docx.BorderStyle.SINGLE },
          bottom: { color: 'DDDDDD', size: 6, style: docx.BorderStyle.SINGLE },
          left: { color: 'DDDDDD', size: 6, style: docx.BorderStyle.SINGLE }
        },
        children: [new docx.TextRun({
          text: element.textContent || '',
          font: 'JetBrains Mono',
          size: 20
        })]
      })
    }

    if (tag === 'table') {
      const rows = []
      const rowElements = Array.from(element.querySelectorAll(':scope > thead > tr, :scope > tbody > tr, :scope > tr'))
      for (const rowElement of rowElements) {
        const cells = []
        const cellElements = Array.from(rowElement.children).filter((child) => ['th', 'td'].includes(child.tagName.toLowerCase()))
        for (const cell of cellElements) {
          cells.push(new docx.TableCell({
            children: [new docx.Paragraph({ children: await this.convertInlineRuns(cell, docx) })]
          }))
        }
        rows.push(new docx.TableRow({ children: cells }))
      }

      return new docx.Table({
        width: { size: 100, type: docx.WidthType.PERCENTAGE },
        rows
      })
    }

    if (tag === 'hr') {
      return new docx.Paragraph({
        thematicBreak: true
      })
    }

    if (tag === 'img') {
      return new docx.Paragraph({
        alignment: docx.AlignmentType.CENTER,
        children: [await this.createImageRun(element, docx)]
      })
    }

    if (tag === 'div' || tag === 'section' || tag === 'figure') {
      return await this.convertChildren(Array.from(element.childNodes), docx, context)
    }

    return new docx.Paragraph({ children: await this.convertInlineRuns(element, docx) })
  }

  async convertInlineRuns(element, docx, marks = {}) {
    const runs = []

    for (const node of Array.from(element.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || ''
        if (text) {
          runs.push(new docx.TextRun({
            text,
            bold: marks.bold,
            italics: marks.italics,
            underline: marks.underline ? {} : undefined,
            font: marks.code ? 'JetBrains Mono' : undefined,
            shading: marks.code ? { fill: 'F5F5F5' } : undefined
          }))
        }
        continue
      }

      if (!(node instanceof HTMLElement)) continue
      const tag = node.tagName.toLowerCase()

      if (tag === 'img') {
        runs.push(await this.createImageRun(node, docx, { inline: true }))
        continue
      }

      const nextMarks = {
        ...marks,
        bold: marks.bold || tag === 'strong' || tag === 'b',
        italics: marks.italics || tag === 'em' || tag === 'i',
        underline: marks.underline || tag === 'a',
        code: marks.code || tag === 'code'
      }

      const nested = await this.convertInlineRuns(node, docx, nextMarks)
      runs.push(...nested)
    }

    return runs.length ? runs : [new docx.TextRun('')]
  }

  async createImageRun(image, docx, options = {}) {
    const source = image.getAttribute('src') || ''
    const { data, type } = await this.imageSourceToUint8Array(source)
    const width = Number(image.getAttribute('width')) || image.width || 640
    const height = Number(image.getAttribute('height')) || image.height || 360

    return new docx.ImageRun({
      data,
      transformation: {
        width,
        height
      },
      type
    })
  }

  async imageSourceToUint8Array(src) {
    if (!src) {
      return { data: new Uint8Array(), type: 'png' }
    }

    if (this.isSvgSource(src)) {
      const pngDataUrl = await this.rasterizeSvgToPng(src)
      return this.imageSourceToUint8Array(pngDataUrl)
    }

    if (src.startsWith('data:')) {
      const type = this.imageTypeFromDataUrl(src)
      const [, dataPart = ''] = src.split(',')
      const binary = atob(dataPart)
      const bytes = new Uint8Array(binary.length)
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index)
      }
      return { data: bytes, type }
    }

    const response = await fetch(src)
    const mimeType = response.headers.get('content-type') || ''
    const buffer = await response.arrayBuffer()
    return {
      data: new Uint8Array(buffer),
      type: this.imageTypeFromMime(mimeType)
    }
  }

  isSvgSource(src) {
    return /^data:image\/svg\+xml/i.test(src) || /\.svg(?:$|[?#])/i.test(src)
  }

  imageTypeFromDataUrl(src) {
    const mime = src.match(/^data:(.*?);/i)?.[1] || 'image/png'
    return this.imageTypeFromMime(mime)
  }

  imageTypeFromMime(mime) {
    const normalized = String(mime || '').toLowerCase()
    if (normalized.includes('jpeg') || normalized.includes('jpg')) return 'jpg'
    if (normalized.includes('gif')) return 'gif'
    return 'png'
  }

  async rasterizeSvgToPng(src) {
    return await new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(img.width, 1)
        canvas.height = Math.max(img.height, 1)
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = reject
      img.src = src
    })
  }
}

export default WordExporter
