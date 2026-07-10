<script setup>
import showingTitleBgUrl from '@/assets/match_playing/bg/showing_title_bg.png'
import redShowingTitleBgUrl from '@/assets/match_playing/bg/red_showing_title_bg.png'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  text: {
    type: String,
    default: 'super Hit！'
  },
  isRedBg: {
    type: Boolean,
    default: true
  }
})
</script>

<template>
  <Transition name="title-fade">
    <div v-if="show" class="super-hit-title">
      <img :src="isRedBg ? redShowingTitleBgUrl: showingTitleBgUrl" alt="" class="title-bg" />
      <span class="title-text">{{ text }}</span>
    </div>
  </Transition>
</template>

<style scoped>
.super-hit-title {
  position: absolute;
  top: 15%;
  left: 50%;
  transform: translateX(-50%);
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.title-bg {
  width: 100vw;
  height: auto;
  object-fit: contain;
  display: block;
  animation: shining 0.5s linear infinite;
}

.title-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #fff;
  font-size: 2rem;
  font-family: 'Impact', 'Arial Black', sans-serif;
  text-shadow:
    0 0 12px rgba(255, 255, 255, 0.8),
    2px 2px 4px rgba(0, 0, 0, 0.7);
  white-space: nowrap;
  letter-spacing: 0.06em;
}

.title-fade-enter-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.title-fade-leave-active {
  transition: opacity 0.5s ease, transform 0.5s ease;
}

@keyframes shining {
  0% {
    filter: brightness(0.9) saturate(0.9);
  }
  50% {
    filter: brightness(1.5) saturate(1);
  }
}
</style>