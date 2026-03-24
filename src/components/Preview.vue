<script setup>
import { computed, inject, onMounted, ref, unref, watch } from 'vue'
import DocumentSurfaceRenderer from '../core/DocumentSurfaceRenderer.js'
import '../styles/document-surface.css'

const previewHTML = inject('previewHTML', ref(''))
const mermaidHandDrawn = inject('mermaidHandDrawn')
const previewOptions = inject('previewOptions', ref({
  diagramMode: 'rendered',
  svgMode: 'rendered',
  codeBlockStyle: 'window',
  headingDecoration: true
}))

const previewRoot = ref(null)
const documentRenderer = new DocumentSurfaceRenderer({ mermaidHandDrawn })

const safePreviewHTML = computed(() => {
  const value = unref(previewHTML)
  return typeof value === 'string' ? value : String(value ?? '')
})

const renderDynamicContent = async () => {
  if (!previewRoot.value) return
  await documentRenderer.renderInto(previewRoot.value, safePreviewHTML.value, previewOptions.value)
}

const handlePreviewClick = (event) => {
  const button = event.target.closest('.mdspark-toggle-btn')
  if (!button) return

  const block = button.closest('.mdspark-diagram-block')
  if (!block) return
  documentRenderer.updateDiagramMode(block, button.dataset.mode || 'rendered')
}

watch([safePreviewHTML, previewOptions], () => {
  renderDynamicContent()
}, { deep: true })

onMounted(() => {
  renderDynamicContent()
})
</script>

<template>
  <div ref="previewRoot" class="preview-content mdspark-preview mdspark-document-surface" @click="handlePreviewClick"></div>
</template>

<style scoped>
.preview-content {
  max-width: 880px;
  margin: 0 auto;
}
</style>
