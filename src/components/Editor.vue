<script setup>
import { ref, watch, onMounted } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'undo', 'redo'])

const textarea = ref(null)

const handleInput = (e) => {
  emit('update:modelValue', e.target.value)
}

const handleKeydown = (event) => {
  if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    emit('undo')
  }

  if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') || ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'z')) {
    event.preventDefault()
    emit('redo')
  }
}

// 自动调整高度
const autoResize = () => {
  if (textarea.value) {
    textarea.value.style.height = 'auto'
    textarea.value.style.height = textarea.value.scrollHeight + 'px'
  }
}

watch(() => props.modelValue, () => {
  autoResize()
})

onMounted(() => {
  autoResize()
})
</script>

<template>
  <div class="editor">
    <div class="editor-toolbar">
      <span class="toolbar-title">Markdown 源代码</span>
      <div class="toolbar-actions">
        <button class="toolbar-btn" @click="$emit('update:modelValue', '')">清空</button>
        <button class="toolbar-btn" @click="$emit('update:modelValue', props.modelValue + '\n\n')">换行</button>
      </div>
    </div>
    <textarea
      ref="textarea"
      class="editor-textarea"
      :value="modelValue"
      @input="handleInput"
      @keydown="handleKeydown"
      @scroll="autoResize"
      placeholder="在这里输入 Markdown 内容..."
      spellcheck="false"
    ></textarea>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--mdspark-shell-panel, #fff);
  border-radius: 14px;
  overflow: hidden;
}

.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: var(--mdspark-shell-panel-soft, #f8f8f8);
  border-bottom: 1px solid var(--mdspark-shell-border, #e0e0e0);
}

.toolbar-title {
  font-size: 12px;
  color: var(--mdspark-shell-muted, #666);
  font-weight: 500;
}

.toolbar-actions {
  display: flex;
  gap: 4px;
}

.toolbar-btn {
  background: var(--mdspark-shell-button, #fff);
  border: 1px solid var(--mdspark-shell-border, #d0d0d0);
  padding: 4px 8px;
  border-radius: 3px;
  cursor: pointer;
  font-size: 11px;
  color: var(--mdspark-shell-button-text, #111);
}

.toolbar-btn:hover {
  background: var(--mdspark-shell-button-hover, #f0f0f0);
}

.editor-textarea {
  flex: 1;
  border: none;
  outline: none;
  resize: none;
  padding: 16px;
  font-family: var(--mdspark-font-code, 'JetBrains Mono', monospace);
  font-weight: var(--mdspark-font-weight-code, 500);
  font-size: 14px;
  line-height: 1.6;
  background: var(--mdspark-shell-panel, #fff);
  color: var(--mdspark-shell-text, #333);
  min-height: 300px;
  overflow-y: auto;
}

.dark-mode .editor-textarea {
  background: #1e1e1e;
  color: #e0e0e0;
}

.editor-textarea::placeholder {
  color: #999;
}

.dark-mode .editor-textarea::placeholder {
  color: #666;
}
</style>
