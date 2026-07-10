<script setup>
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  damage: {
    type: Number,
    default: 0
  }
})
</script>

<template>
  <Transition name="miss-fade">
    <div v-if="show" class="miss-effect-overlay">
      <!-- 伤害数字 -->
      <div class="miss-damage">
        <span class="damage-text">{{ damage }}</span>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.miss-effect-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 27;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

/* ── 伤害数字动画 ── */
/* 向下浮出 → 停留 → 向上消失 */
.miss-damage {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: miss-damage-anim 2s ease-out forwards;
  z-index: 2;
}

.damage-text {
  font-size: 5rem;
  font-weight: 900;
  font-family: 'Impact', 'Arial Black', sans-serif;
  letter-spacing: 0.05em;
  /* 上红下黄渐变 */
  background: linear-gradient(180deg, #ff2a2a 0%, #ff5500 45%, #ffd700 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  /* 立体感阴影 */
  text-shadow:
    0 1px 0 #cc0000,
    0 2px 0 #aa0000,
    0 3px 0 #880000,
    0 4px 6px rgba(0, 0, 0, 0.6),
    0 0 20px rgba(255, 80, 0, 0.5);
  filter: drop-shadow(2px 2px 2px rgba(0, 0, 0, 0.5));
}

@keyframes miss-damage-anim {
  0% {
    transform: translate(-50%, -80%);
    opacity: 0;
  }
  15% {
    transform: translate(-50%, -50%);
    opacity: 1;
  }
  75% {
    transform: translate(-50%, -50%);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -120%);
    opacity: 0;
  }
}

/* ── 过渡 ── */
.miss-fade-enter-active {
  transition: opacity 0.2s ease;
}

.miss-fade-leave-active {
  transition: opacity 0.3s ease;
}

.miss-fade-enter-from,
.miss-fade-leave-to {
  opacity: 0;
}
</style>