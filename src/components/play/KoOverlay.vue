<script setup>
import { ref, watch, onUnmounted } from 'vue'
import kFontUrl from '@/assets/match_playing/font/k_font.png'
import oFontUrl from '@/assets/match_playing/font/o_font.png'
import finishFontUrl from '@/assets/match_playing/font/finish_font.png'

const props = defineProps({
  show: Boolean
})

const emit = defineEmits(['finish-show'])

// 阶段：0 隐藏 → 1 入场 → 2 弹跳 → 3 消失 → 4 finish显示 → 5 finish离开
const phase = ref(0)
let timers = []

watch(() => props.show, (val) => {
  timers.forEach(clearTimeout)
  timers = []
  if (val) {
    phase.value = 1
    timers.push(setTimeout(() => { phase.value = 2 }, 1500))
    timers.push(setTimeout(() => { phase.value = 3 }, 2100))
    // KO塌缩完成(2.6s)后再等0.5s显示finish
    timers.push(setTimeout(() => {
      phase.value = 4
      emit('finish-show')
    }, 3100))
    // finish显示0.3s入场 + 1.5s停留 = 1.8s后开始离开
    timers.push(setTimeout(() => { phase.value = 5 }, 4900))
  } else {
    phase.value = 0
  }
})

onUnmounted(() => {
  timers.forEach(clearTimeout)
})
</script>

<template>
  <div v-if="show" class="ko-overlay">
    <!-- 主 KO 字体层 -->
    <div class="ko-container" :class="{ collapsed: phase >= 3 }">
      <img :src="kFontUrl" alt="" class="ko-letter ko-k" />
      <img :src="oFontUrl" alt="" class="ko-letter ko-o" />
    </div>

    <!-- 弹跳复制层 -->
    <div class="ko-burst-layer" :class="{ active: phase >= 2 }">
      <img :src="kFontUrl" alt="" class="burst-letter" />
      <img :src="oFontUrl" alt="" class="burst-letter" />
    </div>

    <!-- finish 字体层 -->
    <div v-if="phase >= 4" class="finish-container" :class="{ leaving: phase >= 5 }">
      <img :src="finishFontUrl" alt="" class="finish-font" />
    </div>
  </div>
</template>

<style scoped>
.ko-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.ko-container {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  height: 220px;
  transition: height 0.5s cubic-bezier(0.55, 0.085, 0.68, 0.53);
}

.ko-container.collapsed {
  overflow: hidden;
  height: 0;
}

/* ── 字母通用样式 ── */
.ko-letter,
.burst-letter {
  height: 220px;
  width: auto;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
}

/* ── K 入场动画：1000% → 原始，旋转，0s 开始 ── */
.ko-k {
  animation: ko-enter 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

/* ── O 入场动画：延迟 0.3s，K 之后再入场 ── */
.ko-o {
  opacity: 0;
  animation: ko-enter 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s forwards;
}

@keyframes ko-enter {
  0% {
    transform: scale(10) rotate(-720deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.2) rotate(20deg);
    opacity: 1;
  }
  70% {
    transform: scale(0.9) rotate(-10deg);
    opacity: 1;
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

/* ── 快速放大 + 透明消失，起始透明度 0.5 ── */
.ko-burst-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  opacity: 0;
  pointer-events: none;
}

.ko-burst-layer.active {
  animation: ko-burst 0.6s ease-out forwards;
}

@keyframes ko-burst {
  0% {
    transform: scale(1);
    opacity: 0.5;
  }
  100% {
    transform: scale(3);
    opacity: 0;
  }
}

/* ── finish 字体层 ── */
.finish-container {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, calc(-50% - 140px));
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.finish-font {
  height: 120px;
  width: auto;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
  animation: finish-enter 0.3s ease-out forwards;
}

.finish-container.leaving .finish-font {
  animation: finish-leave 0.3s ease-in forwards;
}

/* finish 出现动画 */
@keyframes finish-enter {
  0% {
    height: 0;
    opacity: 0;
  }
  100% {
    height: 120px;
    opacity: 1;
  }
}

/* finish 消失动画 */
@keyframes finish-leave {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
</style>
