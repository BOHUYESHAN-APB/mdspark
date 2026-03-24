<script setup>
import { computed, inject, ref, watch } from 'vue'

defineEmits(['close'])

const themeManager = inject('themeManager')
const styleTemplates = inject('styleTemplates')
const previewOptions = inject('previewOptions')
const fontSettings = inject('fontSettings')
const selectedStyleModel = inject('selectedStyle', null)

const availableThemes = computed(() => styleTemplates?.getTemplateNames?.() || [])
const availableFontPairings = computed(() => styleTemplates?.getFontPairings?.() || [])
const fontOptions = computed(() => styleTemplates?.getFontOptions?.() || { heading: [], body: [], code: [] })

const selectedTheme = selectedStyleModel || ref(themeManager?.getCurrentTheme?.() || 'classicSerif')
const codeBlockStyle = ref(previewOptions?.value?.codeBlockStyle || 'window')
const diagramMode = ref(previewOptions?.value?.diagramMode || 'rendered')
const svgMode = ref(previewOptions?.value?.svgMode || 'rendered')
const headingDecoration = ref(previewOptions?.value?.headingDecoration ?? true)

const selectedFontPairing = ref(fontSettings?.value?.pairingId || 'editorialMix')
const headingFont = ref(fontSettings?.value?.headingId || 'noto-serif-sc')
const bodyFont = ref(fontSettings?.value?.bodyId || 'noto-sans-sc')
const codeFont = ref(fontSettings?.value?.codeId || 'jetbrains-mono')
const headingWeight = ref(fontSettings?.value?.headingWeight || '700')
const bodyWeight = ref(fontSettings?.value?.bodyWeight || '400')
const codeWeight = ref(fontSettings?.value?.codeWeight || '500')

const currentFontSummary = computed(() => styleTemplates?.resolveFontSelection?.({
  pairingId: selectedFontPairing.value,
  headingId: headingFont.value,
  bodyId: bodyFont.value,
  codeId: codeFont.value,
  headingWeight: headingWeight.value,
  bodyWeight: bodyWeight.value,
  codeWeight: codeWeight.value
}) || null)

watch(selectedTheme, (themeId, previousThemeId) => {
  themeManager?.applyTheme?.(themeId)
  themeManager?.saveTheme?.()
  styleTemplates?.applyTemplate?.(themeId)

  if (previousThemeId == null || previousThemeId === themeId) {
    return
  }

  const defaults = styleTemplates?.getThemeDefaultFontSelection?.(themeId)
  if (defaults) {
    selectedFontPairing.value = defaults.pairingId
    headingFont.value = defaults.headingId
    bodyFont.value = defaults.bodyId
    codeFont.value = defaults.codeId
    headingWeight.value = defaults.headingWeight
    bodyWeight.value = defaults.bodyWeight
    codeWeight.value = defaults.codeWeight
  }
}, { immediate: true })

watch(fontSettings, (value) => {
  if (!value) return

  if (selectedFontPairing.value !== value.pairingId) selectedFontPairing.value = value.pairingId
  if (headingFont.value !== value.headingId) headingFont.value = value.headingId
  if (bodyFont.value !== value.bodyId) bodyFont.value = value.bodyId
  if (codeFont.value !== value.codeId) codeFont.value = value.codeId
  if (headingWeight.value !== value.headingWeight) headingWeight.value = value.headingWeight
  if (bodyWeight.value !== value.bodyWeight) bodyWeight.value = value.bodyWeight
  if (codeWeight.value !== value.codeWeight) codeWeight.value = value.codeWeight
}, { deep: true, immediate: true })

watch([codeBlockStyle, diagramMode, svgMode, headingDecoration], () => {
  if (!previewOptions?.value) return
  previewOptions.value = {
    ...previewOptions.value,
    codeBlockStyle: codeBlockStyle.value,
    diagramMode: diagramMode.value,
    svgMode: svgMode.value,
    headingDecoration: headingDecoration.value
  }
}, { immediate: true })

watch(selectedFontPairing, (pairingId) => {
  const pairing = styleTemplates?.getFontPairing?.(pairingId)
  if (!pairing) return

  headingFont.value = pairing.heading
  bodyFont.value = pairing.body
  codeFont.value = pairing.code
  headingWeight.value = pairing.headingWeight
  bodyWeight.value = pairing.bodyWeight
  codeWeight.value = pairing.codeWeight
})

watch([selectedFontPairing, headingFont, bodyFont, codeFont, headingWeight, bodyWeight, codeWeight], () => {
  if (!fontSettings?.value) return
  fontSettings.value = {
    pairingId: selectedFontPairing.value,
    headingId: headingFont.value,
    bodyId: bodyFont.value,
    codeId: codeFont.value,
    headingWeight: headingWeight.value,
    bodyWeight: bodyWeight.value,
    codeWeight: codeWeight.value
  }
}, { immediate: true })
</script>

<template>
  <div class="settings-overlay">
    <div class="settings-panel">
      <div class="settings-header">
        <h2>排版与渲染设置</h2>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <div class="settings-grid">
        <section class="setting-section setting-section-theme">
          <h3>主题风格</h3>
          <label class="field-label">富文本风格</label>
          <select v-model="selectedTheme">
            <option v-for="theme in availableThemes" :key="theme.id" :value="theme.id">
              {{ theme.name }}
            </option>
          </select>

          <label class="checkbox-row">
            <input v-model="headingDecoration" type="checkbox">
            <span>标题下方显示装饰线</span>
          </label>

          <p class="field-hint">主题只负责提供默认视觉基线，下面的字体和字重都可以手动覆写。</p>
        </section>

        <section class="setting-section setting-section-fonts">
          <h3>高级字体设置</h3>
          <label class="field-label">字体配对方案</label>
          <select v-model="selectedFontPairing">
            <option v-for="pairing in availableFontPairings" :key="pairing.id" :value="pairing.id">
              {{ pairing.name }}
            </option>
          </select>

          <label class="field-label">标题字体</label>
          <select v-model="headingFont">
            <option v-for="font in fontOptions.heading" :key="font.id" :value="font.id">{{ font.label }}</option>
          </select>

          <label class="field-label">正文字体</label>
          <select v-model="bodyFont">
            <option v-for="font in fontOptions.body" :key="font.id" :value="font.id">{{ font.label }}</option>
          </select>

          <label class="field-label">代码字体</label>
          <select v-model="codeFont">
            <option v-for="font in fontOptions.code" :key="font.id" :value="font.id">{{ font.label }}</option>
          </select>

          <div class="weight-grid">
            <label>
              <span class="field-label">标题字重</span>
              <select v-model="headingWeight">
                <option value="400">400</option>
                <option value="500">500</option>
                <option value="600">600</option>
                <option value="700">700</option>
                <option value="800">800</option>
                <option value="900">900</option>
              </select>
            </label>
            <label>
              <span class="field-label">正文粗细</span>
              <select v-model="bodyWeight">
                <option value="300">300</option>
                <option value="400">400</option>
                <option value="500">500</option>
                <option value="600">600</option>
                <option value="700">700</option>
              </select>
            </label>
            <label>
              <span class="field-label">代码粗细</span>
              <select v-model="codeWeight">
                <option value="400">400</option>
                <option value="500">500</option>
                <option value="600">600</option>
                <option value="700">700</option>
              </select>
            </label>
          </div>

          <div v-if="currentFontSummary" class="font-summary">
            <div><strong>当前标题字体：</strong>{{ currentFontSummary.headingLabel }} / {{ currentFontSummary.headingWeight }}</div>
            <div><strong>当前正文字体：</strong>{{ currentFontSummary.bodyLabel }} / {{ currentFontSummary.bodyWeight }}</div>
            <div><strong>当前代码字体：</strong>{{ currentFontSummary.codeLabel }} / {{ currentFontSummary.codeWeight }}</div>
          </div>
        </section>

        <section class="setting-section setting-section-code">
          <h3>代码块与图表</h3>
          <label class="field-label">代码块视觉组件</label>
          <select v-model="codeBlockStyle">
            <option value="window">macOS 窗口</option>
            <option value="ios">iOS 卡片</option>
            <option value="terminal">终端</option>
            <option value="card">卡片</option>
            <option value="paper">纸张注释</option>
            <option value="tile">磁贴</option>
          </select>

          <label class="field-label">Mermaid 显示模式</label>
          <select v-model="diagramMode">
            <option value="rendered">默认渲染</option>
            <option value="source">默认源码</option>
            <option value="split">默认双栏</option>
          </select>

          <label class="field-label">SVG 显示模式</label>
          <select v-model="svgMode">
            <option value="rendered">默认图片</option>
            <option value="source">默认源码</option>
            <option value="split">默认双栏</option>
          </select>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.settings-panel {
  width: min(960px, calc(100vw - 40px));
  background: var(--mdspark-shell-panel, #fff);
  color: var(--mdspark-shell-text, #111);
  border: 1px solid var(--mdspark-shell-border, #ddd);
  border-radius: 20px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.18);
  padding: 18px;
}

.settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.settings-header h2,
.setting-section h3 {
  margin: 0;
}

.settings-grid {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.setting-section {
  padding: 14px;
  border-radius: 14px;
  background: var(--mdspark-shell-panel-soft, #f8f8f8);
  border: 1px solid var(--mdspark-shell-border, #ddd);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.setting-section-theme {
  grid-column: 1;
  grid-row: 1 / span 2;
}

.setting-section-fonts {
  grid-column: 2;
  grid-row: 1;
}

.setting-section-code {
  grid-column: 2;
  grid-row: 2;
}

.field-label {
  font-size: 12px;
  color: var(--mdspark-shell-muted, #666);
  margin-bottom: -2px;
}

.field-hint {
  margin: 0;
  font-size: 12px;
  color: var(--mdspark-shell-muted, #666);
  line-height: 1.55;
}

select {
  width: 100%;
  min-height: 36px;
  border-radius: 10px;
  border: 1px solid var(--mdspark-shell-border, #ddd);
  background: var(--mdspark-shell-button, #fff);
  color: var(--mdspark-shell-button-text, #111);
  padding: 0 10px;
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: 1px solid var(--mdspark-shell-border, #ddd);
  border-radius: 999px;
  background: var(--mdspark-shell-button, #fff);
  color: var(--mdspark-shell-button-text, #111);
  cursor: pointer;
}

.weight-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.weight-grid label {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.font-summary {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--mdspark-shell-button, #fff);
  border: 1px solid var(--mdspark-shell-border, #ddd);
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
}

@media (max-width: 768px) {
  .settings-grid,
  .weight-grid {
    grid-template-columns: 1fr;
  }

  .setting-section-theme,
  .setting-section-fonts,
  .setting-section-code {
    grid-column: auto;
    grid-row: auto;
  }
}
</style>
