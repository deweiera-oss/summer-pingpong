<script setup>
import { computed, ref } from 'vue'
import tapIconUrl from '@/assets/match_playing/tap/tap_icon/tap_icon.png'
import yellowTapIconUrl from '@/assets/match_playing/tap/tap_icon/yellow_tap_icon.png'
import redTapIconUrl from '@/assets/match_playing/tap/tap_icon/red_tap_icon.png'
import purpleTapIconUrl from '@/assets/match_playing/tap/tap_icon/purple_tap_icon.png'
import superTapIconUrl from '@/assets/match_playing/tap/tap_icon/super_tap_icon.png'
import handIconUrl from '@/assets/match_playing/tap/hand/hand.png'
import yellowHandUrl from '@/assets/match_playing/tap/hand/yellow_hand.png'
import redHandUrl from '@/assets/match_playing/tap/hand/red_hand.png'
import purpleHandUrl from '@/assets/match_playing/tap/hand/purple_hand.png'
import superHandUrl from '@/assets/match_playing/tap/hand/super_hand.png'

const tapIcons = [tapIconUrl, yellowTapIconUrl, redTapIconUrl, purpleTapIconUrl, superTapIconUrl]
const handIcons = [handIconUrl, yellowHandUrl, redHandUrl, purpleHandUrl, superHandUrl]

const props = defineProps({
  active: {
    type: Boolean,
    default: false
  },
  iconType: {
    type: String,
    default: 'tap',
    validator: (value) => ['tap', 'hand'].includes(value)
  },
  iconStage: {
    type: Number,
    default: 0
  },
  iconScale: {
    type: Number,
    default: 1.0
  }
})

const emit = defineEmits(['click'])

const iconSrc = computed(() => {
  const icons = props.iconType === 'hand' ? handIcons : tapIcons
  return icons[Math.min(props.iconStage, icons.length - 1)]
})

// 技能触发的击球图标缩放（如魂传影念狮坐威炮使图标变小一半）
const hitPointStyle = computed(() => ({
  transform: `translate(-50%, -50%) scale(${props.iconScale})`
}))

const flipping = ref(false)

function handleClick() {
  emit('click')
  flipping.value = true
}

function onFlipEnd() {
  flipping.value = false
}
</script>

<template>
  <div class="hit-point" :style="hitPointStyle" @click.stop="handleClick">
    <img :src="iconSrc" alt="" class="hit-icon" :class="{ flipping }" @animationend="onFlipEnd" />
    <div v-if="active" class="ball-preview"></div>
  </div>
</template>

<style scoped>
.hit-point {
  position: absolute;
  width: 300px;
  height: 212px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: left 0.3s ease, top 0.3s ease;
  z-index: 4;
}

.hit-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
  filter: brightness(0.85) saturate(0.7);
  opacity: 0.8;
  transition: filter 0.2s ease, opacity 0.2s ease;
}

.hit-point:hover .hit-icon {
  filter: brightness(1.1) saturate(1);
  opacity: 1;
}

.hit-icon.flipping {
  animation: flip-horizontal-3d 0.6s ease-in-out;
}

@keyframes flip-horizontal-3d {
  0% { transform: scaleX(1); }
  25% { transform: scaleX(0); }
  50% { transform: scaleX(1); }
  75% { transform: scaleX(0); }
  100% { transform: scaleX(1); }
}

.ball-preview {
  position: absolute;
  top: 50%;
  left: 50%;
  
  height: 120%;
  aspect-ratio: 1 / 1;
  background: url('@/assets/match_playing/tap/skill/preview/ball_preview_sprite.png') 0 0;
  background-size: 1200% 100%;

  filter: brightness(1.5) saturate(1.5);
  
  animation:
    ball-preview-enter 0.4s ease-out forwards,
    ball-preview-sprite 0.8s steps(12) infinite;
  
  pointer-events: none;
  z-index: 1;
}

@keyframes ball-preview-enter {
  from {
    transform: translate(-50%, -50%) scale(1.8);
  }
  to {
    transform: translate(-50%, -50%) scale(1);
  }
}

@keyframes ball-preview-sprite {
  from { background-position: 0% 0; }
  to { background-position: -1200% 0; }
}
</style>
