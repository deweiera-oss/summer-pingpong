<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { playBgm, stopBgm } from '@/composables/useBgm.js'
import bgImage from '@/assets/start/bg.png'
import afterBgImage from '@/assets/start/bg2.png'
import titleImage from '@/assets/start/title.png'
import keyIcon from '@/assets/sys/icon/key.png'

const router = useRouter()

const blackOpacity = ref(1)
const whiteOpacity = ref(1)
const keyOpacity = ref(1)
const bgPosition = ref(0)
const showTitle = ref(false)
const showMenu = ref(false)
const isClickable = ref(false)

const showExitWhite = ref(false)
const exitWhiteOpacity = ref(0)
const showTrueBG = ref(false)

const hoverSound = new Audio(import.meta.env.BASE_URL + 'audio/sys_hit/hover.ogg')
const startSound = new Audio(import.meta.env.BASE_URL + 'audio/sys_hit/start.ogg')
const decideSound = new Audio(import.meta.env.BASE_URL + 'audio/sys_hit/decide.ogg')

const menuItems = [
  { label: 'START', action: 'start' },
  { label: 'JUST FIGHT', action: 'fight' },
  { label: 'QUIT', action: 'quit' }
]

let animFrameId = null
let animStartTime = null

onMounted(() => {
  playBgm('/audio/bgm/start.ogg')
  animFrameId = requestAnimationFrame(tick)
})

onUnmounted(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
})

const tick = (timestamp) => {
  if (!animStartTime) animStartTime = timestamp
  const elapsed = timestamp - animStartTime
  const t = elapsed / 1000

  if (t < 2) {
    blackOpacity.value = 1 - (t / 2)
  } else {
    blackOpacity.value = 0
  }

  if (t < 5) {
    whiteOpacity.value = 1
  } else if (t < 8) {
    whiteOpacity.value = 1 - ((t - 5) / 3)
  } else {
    whiteOpacity.value = 0
  }

  if (t < 10) {
    keyOpacity.value = 1
  } else if (t < 12) {
    keyOpacity.value = 1 - ((t - 10) / 2)
  } else {
    keyOpacity.value = 0
  }

  if (t >= 5) {
    const bgProgress = Math.min((t - 5) / 15, 1)
    bgPosition.value = bgProgress * 100
  }

  if (t >= 20.5 && !showTitle.value) {
    showTitle.value = true
  }
  if (t >= 22 && !showMenu.value) {
    showMenu.value = true
    isClickable.value = true
  }

  if (!showMenu.value) {
    animFrameId = requestAnimationFrame(tick)
  }
}

const playHoverSound = () => {
  hoverSound.currentTime = 0
  hoverSound.play().catch(() => {})
}

const handleMenuClick = (action) => {
  if (!isClickable.value || showExitWhite.value) return
  stopBgm()
  showTrueBG.value = true

  switch(action) {
    case 'start':
      startSound.currentTime = 0
      startSound.play().catch(() => {})
      showExitWhite.value = true
      const exitStart = performance.now()
      const exitTick = (now) => {
        const p = Math.min((now - exitStart) / 2000, 1)
        exitWhiteOpacity.value = p
        if (p < 1) {
          requestAnimationFrame(exitTick)
        } else {
          setTimeout(() => {
            router.push('/say-screen')
          }, 1000)
        }
      }
      requestAnimationFrame(exitTick)
      break
    case 'fight':
      decideSound.currentTime = 0
      decideSound.play().catch(() => {})
      setTimeout(() => {
        router.push({ path: '/say-screen', query: { pass: 'true' } })
      }, 200)
      break
    case 'quit':
      window.close()
      break
  }
}
</script>

<template>
  <div class="start-container" :class="{ 'no-click': !isClickable || showExitWhite }">
    <div class="bg-wrapper">
      <img
        :src="showTrueBG? afterBgImage: bgImage"
        alt="Background"
        class="bg-image"
        :style="{ objectPosition: `center ${bgPosition}%` }"
      />
    </div>

    <div class="overlay black-overlay" :style="{ opacity: blackOpacity }"></div>
    <div class="overlay white-overlay" :style="{ opacity: whiteOpacity }"></div>

    <div class="key-wrapper" :style="{ opacity: keyOpacity }">
      <img :src="keyIcon" alt="Key" class="key-icon" />
    </div>

    <div class="content-overlay">
      <transition name="title-fade">
        <img
          v-if="showTitle"
          :src="titleImage"
          alt="Title"
          class="title-image"
        />
      </transition>

      <transition name="menu-fade">
        <div v-if="showMenu" class="menu-container">
          <span class="menu-separator">|</span>
          <template v-for="(item, index) in menuItems" :key="item.action">
            <button
              class="menu-item"
              @mouseenter="playHoverSound"
              @click="handleMenuClick(item.action)"
            >
              {{ item.label }}
            </button>
            <span class="menu-separator">|</span>
          </template>
        </div>
      </transition>
    </div>

    <div v-if="showExitWhite" class="overlay exit-white" :style="{ opacity: exitWhiteOpacity }"></div>
  </div>
</template>

<style scoped>
.start-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.start-container.no-click {
  pointer-events: none;
}

.bg-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.bg-image {
  width: 100%;
  height: 100vh;
  object-fit: cover;
  object-position: top center;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.black-overlay {
  background: #000;
  z-index: 30;
}

.white-overlay {
  background: #fff;
  z-index: 20;
}

.exit-white {
  background: #fff;
  z-index: 40;
}

.key-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  pointer-events: none;
  z-index: 25;
}

.key-icon {
  width: 100vw;
  height: auto;
  opacity: 0.85;
}

.content-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 2vh;
  pointer-events: none;
  z-index: 10;
}

.title-image {
  width: 50%;
  max-width: 800px;
  height: auto;
  pointer-events: auto;
}

.menu-container {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 5vh;
  pointer-events: auto;
}

.menu-item {
  background: transparent;
  border: none;
  color: white;
  font-size: 1.5rem;
  font-weight: 400;
  letter-spacing: 0.15em;
  padding: 0.5rem 1rem;
  transition: all 0.3s ease;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.7);
  font-family: 'Georgia', serif;
}

.menu-item:hover {
  color: lightblue;
  text-shadow: 0 0 10px rgba(135, 206, 235, 0.8);
  transform: scale(1.05);
}

.menu-separator {
  color: white;
  font-size: 1.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.7);
}

.title-fade-enter-active {
  animation: titleFadeIn 1.5s ease-out;
}

.menu-fade-enter-active {
  animation: menuFadeIn 1s ease-out;
}

@keyframes titleFadeIn {
  0% {
    opacity: 0;
    transform: translateY(-30px) scale(0.95);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes menuFadeIn {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>