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

const hoverSound = new Audio(import.meta.env.BASE_URL + 'audio/sys_hit/hover.ogg')
const decideSound = new Audio(import.meta.env.BASE_URL + 'audio/sys_hit/decide.ogg')

const playHoverSound = () => {
  hoverSound.currentTime = 0
  hoverSound.play().catch(() => {})
}

const playDecideSound = () => {
  decideSound.currentTime = 0
  decideSound.play().catch(() => {})
}

const handleAuto = () => {
  isAutoActive.value = !isAutoActive.value
  emit('auto-toggle', isAutoActive.value)
  playDecideSound()
}

const handleSkip = () => {
  isSkipActive.value = !isSkipActive.value
  emit('skip-toggle', isSkipActive.value)
  playDecideSound()
}

const handleTitle = () => {
  emit('title')
  playDecideSound()
}

const handleQuit = () => {
  emit('quit')
  playDecideSound()
}
</script>

<template>
  <div class="footer-control">
    <button class="footer-btn" @click="handleAuto" @mouseenter="playHoverSound" :class="{ active: isAutoActive }">
      <img :src="isAutoActive ? autoActiveIcon : autoIcon" alt="AUTO" />
    </button>
    <button class="footer-btn" @click="handleSkip" @mouseenter="playHoverSound" :class="{ active: isSkipActive }">
      <img :src="isSkipActive ? skipActiveIcon : skipIcon" alt="SKIP" />
    </button>
    <button class="footer-btn" @click="handleTitle" @mouseenter="playHoverSound">
      <img :src="titleIcon" alt="TITLE" />
    </button>
    <button class="footer-btn" @click="handleQuit" @mouseenter="playHoverSound">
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
