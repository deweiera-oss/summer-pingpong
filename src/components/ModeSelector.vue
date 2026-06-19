<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    default: 'challenge'
  }
})

const emit = defineEmits(['update:modelValue'])

const modes = [
  { key: 'free', label: '无双模式' },
  { key: 'challenge', label: '挑战模式' },
  { key: 'despair', label: '绝望模式' }
]

const selectMode = (key) => {
  emit('update:modelValue', key)
}
</script>

<template>
  <div class="mode-selector">
    <button
      v-for="mode in modes"
      :key="mode.key"
      class="mode-btn"
      :class="{ active: modelValue === mode.key }"
      @click="selectMode(mode.key)"
    >
      <span class="mode-btn-inner">{{ mode.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.mode-selector {
  display: flex;
  gap: 2rem;
  justify-content: center;
  align-items: center;
}

.mode-btn {
  position: relative;
  width: 180px;
  height: 52px;
  background: linear-gradient(180deg, #3a3a3a 0%, #1a1a1a 50%, #0a0a0a 100%);
  clip-path: polygon(15% 0%, 85% 0%, 100% 50%, 85% 100%, 15% 100%, 0% 50%);
  border: none;
  cursor: pointer;
  padding: 0;
  transition: all 0.3s ease;
  box-shadow:
    0 2px 4px rgba(0, 0, 0, 0.6),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.mode-btn::before {
  content: '';
  position: absolute;
  inset: 2px;
  clip-path: polygon(14% 0%, 86% 0%, 100% 50%, 86% 100%, 14% 100%, 0% 50%);
  background: linear-gradient(180deg, #2a2a2a 0%, #151515 50%, #080808 100%);
  z-index: 0;
  border: 1px solid rgba(180, 170, 140, 0.25);
}

.mode-btn-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #c8b890;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
  font-family: 'Microsoft YaHei', sans-serif;
}

.mode-btn:hover:not(.active) .mode-btn-inner {
  color: #e0d8b0;
  text-shadow: 0 0 8px rgba(200, 184, 144, 0.3);
}

.mode-btn.active {
  background: linear-gradient(180deg, #5a4a20 0%, #3a2a10 50%, #1a1008 100%);
  box-shadow:
    0 0 20px rgba(255, 200, 60, 0.35),
    0 0 40px rgba(255, 200, 60, 0.15),
    inset 0 1px 0 rgba(255, 220, 100, 0.2);
}

.mode-btn.active::before {
  background: linear-gradient(180deg, #4a3a18 0%, #2e200c 50%, #160c04 100%);
  border-color: rgba(255, 200, 60, 0.45);
  box-shadow: inset 0 0 15px rgba(255, 200, 60, 0.1);
}

.mode-btn.active .mode-btn-inner {
  color: #ffd54f;
  text-shadow:
    0 0 6px rgba(255, 213, 79, 0.6),
    0 0 16px rgba(255, 200, 60, 0.3),
    0 1px 2px rgba(0, 0, 0, 0.9);
}
</style>
