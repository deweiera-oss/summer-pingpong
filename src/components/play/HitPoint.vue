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
  }
})

const emit = defineEmits(['click'])

const iconSrc = computed(() => {
  const icons = props.iconType === 'hand' ? handIcons : tapIcons
  return icons[Math.min(props.iconStage, icons.length - 1)]
})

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
  <div class="hit-point" :class="{ active }" @click.stop="handleClick">
    <img :src="iconSrc" alt="" class="hit-icon" :class="{ flipping }" @animationend="onFlipEnd" />
  </div>
</template>

<style scoped>
.hit-point {
  width: 25%;
  height: 25%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  filter: brightness(0.85) saturate(0.7);
  opacity: 0.8;
}

.hit-point:hover {
  filter: brightness(1.1) saturate(1);
  opacity: 1;
  transform: scale(1.08);
}

.hit-point.active {
  filter: brightness(1.3) saturate(1.3);
  opacity: 1;
  animation: pulse-glow 0.8s ease-in-out infinite;
}

@keyframes pulse-glow {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1.3) saturate(1.3) drop-shadow(0 0 12px rgba(0, 229, 255, 0.8));
  }
  50% {
    transform: scale(1.12);
    filter: brightness(1.5) saturate(1.5) drop-shadow(0 0 24px rgba(0, 229, 255, 1));
  }
}

.hit-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.hit-icon.flipping {
  animation: flip-horizontal-3d 0.6s ease-in-out;
}

@keyframes flip-horizontal-3d {
  0% {
    transform: scaleX(1);
  }
  25% {
    transform: scaleX(0);
  }
  50% {
    transform: scaleX(1);
  }
  75% {
    transform: scaleX(0);
  }
  100% {
    transform: scaleX(1);
  }
}
</style>
