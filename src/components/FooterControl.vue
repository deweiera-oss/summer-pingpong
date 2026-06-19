<script setup>
import { ref } from 'vue'
import autoIcon from '@/assets/sys/footer/AUTO.png'
import autoActiveIcon from '@/assets/sys/footer/AUTO_active.png'
import skipIcon from '@/assets/sys/footer/SKIP.png'
import skipActiveIcon from '@/assets/sys/footer/SKIP_active.png'
import titleIcon from '@/assets/sys/footer/TITLE.png'
import quitIcon from '@/assets/sys/footer/QUIT.png'

const emit = defineEmits(['auto-toggle', 'skip-toggle', 'title', 'quit'])

const isAutoActive = ref(false)
const isSkipActive = ref(false)

const handleAuto = () => {
  isAutoActive.value = !isAutoActive.value
  emit('auto-toggle', isAutoActive.value)
}

const handleSkip = () => {
  isSkipActive.value = !isSkipActive.value
  emit('skip-toggle', isSkipActive.value)
}

const handleTitle = () => {
  emit('title')
}

const handleQuit = () => {
  emit('quit')
}
</script>

<template>
  <div class="footer-control">
    <button class="footer-btn" @click="handleAuto" :class="{ active: isAutoActive }">
      <img :src="isAutoActive ? autoActiveIcon : autoIcon" alt="AUTO" />
    </button>
    <button class="footer-btn" @click="handleSkip" :class="{ active: isSkipActive }">
      <img :src="isSkipActive ? skipActiveIcon : skipIcon" alt="SKIP" />
    </button>
    <button class="footer-btn" @click="handleTitle">
      <img :src="titleIcon" alt="TITLE" />
    </button>
    <button class="footer-btn" @click="handleQuit">
      <img :src="quitIcon" alt="QUIT" />
    </button>
  </div>
</template>

<style scoped>
.footer-control {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  padding: 0 1.5rem;
}

.footer-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0.3rem;
  transition: all 0.2s ease;
  opacity: 0.85;
}

.footer-btn:hover {
  opacity: 1;
  transform: scale(1.05);
}

.footer-btn.active {
  opacity: 1;
}

.footer-btn img {
  height: 40px;
  width: auto;
  display: block;
  pointer-events: none;
}
</style>
