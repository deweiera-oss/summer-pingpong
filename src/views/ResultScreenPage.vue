<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { playBgm } from '@/composables/useBgm'
import { CHARACTER_NAME } from '@/game/Character.js'
import resultBg from '@/assets/match_result/result_bg.png'
import winnerFont from '@/assets/match_result/font/winner_font.png'
import finishShotFont from '@/assets/match_result/font/finish_shot_font.png'
import remainingHpFont from '@/assets/match_result/font/remaining_hp_font.png'

const characterModules = import.meta.glob('@/assets/character/**/*.png', {
  eager: true,
  import: 'default'
})

const route = useRoute()
const router = useRouter()

const winner = computed(() => route.query.winner || '')
const emoji = computed(() => route.query.emoji || '')
const finishShot = computed(() => route.query.finish_shot || '')
const remainingHp = computed(() => route.query.remaining_hp || '')
const chapter = computed(() => route.query.chapter || '') // 用于中转chapter.json参数

const characterImageSrc = computed(() => {
  if (!winner.value || !emoji.value) return ''
  const imageName = emoji.value.endsWith('.png') ? emoji.value : `${emoji.value}.png`
  const key = `/src/assets/character/${winner.value}/${imageName}`
  return characterModules[key] || ''
})

const isAnimating = ref(true)
const characterEntered = ref(false)
const statRevealed = ref([false, false, false])
const blindsActive = ref(false)

const BLINDS_COLUMNS = 90
const BLINDS_DURATION = 800
const BLINDS_PER_STRIP = 300

const blindsBlocks = computed(() => {
  const totalStagger = Math.max(BLINDS_DURATION - BLINDS_PER_STRIP, 0)
  const blocks = []
  for (let c = 0; c < BLINDS_COLUMNS; c++) {
    const delay = BLINDS_COLUMNS > 1 ? (c / (BLINDS_COLUMNS - 1)) * totalStagger : 0
    blocks.push({ delay })
  }
  return blocks
})

const blindsGridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${BLINDS_COLUMNS}, 1fr)`,
  gridTemplateRows: '1fr'
}))

const STAT_CONFIG = [
  { key: 'winner', fontImg: winnerFont, valueGetter: () => CHARACTER_NAME[winner.value] || 'winner.value', small: false },
  { key: 'finish_shot', fontImg: finishShotFont, valueGetter: () => finishShot.value, small: true },
  { key: 'remaining_hp', fontImg: remainingHpFont, valueGetter: () => remainingHp.value, small: true }
]

const stats = computed(() =>
  STAT_CONFIG.map((config) => ({
    fontImg: config.fontImg,
    value: config.valueGetter(),
    small: config.small
  }))
)

let characterTimer = null
let statTimers = []

function clearAllTimers() {
  if (characterTimer) {
    clearTimeout(characterTimer)
    characterTimer = null
  }
  statTimers.forEach((t) => clearTimeout(t))
  statTimers = []
}

function finishAllAnimations() {
  clearAllTimers()
  isAnimating.value = false
  characterEntered.value = true
  statRevealed.value = [true, true, true]
}

function startStatAnimations() {
  stats.value.forEach((stat, index) => {
    const revealTimer = setTimeout(() => {
      statRevealed.value[index] = true
      if (index === stats.value.length - 1) {
        const doneTimer = setTimeout(() => {
          isAnimating.value = false
        }, 700)
        statTimers.push(doneTimer)
      }
    }, index * 350)
    statTimers.push(revealTimer)
  })
}

function startAnimations() {
  characterEntered.value = false
  statRevealed.value = [false, false, false]
  isAnimating.value = true

  characterTimer = setTimeout(() => {
    characterEntered.value = true
    characterTimer = null
    startStatAnimations()
  }, 100)
}

let blindsTimer = null

function handleScreenClick() {
  if (isAnimating.value) {
    finishAllAnimations()
  } else if (!blindsActive.value) {
    startBlindsTransition()
  }
}

function startBlindsTransition() {
  blindsActive.value = true
  blindsTimer = setTimeout(() => {
    blindsTimer = null
    router.push(chapter.value ? '/say-screen?chapter=' + chapter.value : '/start-screen')
  }, BLINDS_DURATION + BLINDS_PER_STRIP + 100)
}

onMounted(() => {
  playBgm(`${import.meta.env.BASE_URL}audio/bgm/relax.ogg`)
  let sfx = new Audio(`${import.meta.env.BASE_URL}audio/pingpong/game_stage/winner_decide.ogg`)
  sfx.volume = 1
  sfx.play()
  startAnimations()
})
</script>

<template>
  <div class="result-screen" @click="handleScreenClick">
    <img :src="resultBg" alt="Result Background" class="bg-image" />

    <div class="left-panel">
      <div
        v-for="(stat, index) in stats"
        :key="index"
        class="stat-row"
        :class="{ revealed: statRevealed[index] }"
      >
        <div class="stat-label">
          <span class="bracket-line"></span>
          <img
            :src="stat.fontImg"
            alt="label"
            class="label-font-img"
            :class="{ small: stat.small }"
          />
        </div>
        <div class="stat-value-area">
          <div style="width: 5vw;" />
          <div class="stat-value">{{ stat.value }}</div>
        </div>
      </div>
    </div>

    <div class="character-layer" :class="{ entered: characterEntered }">
      <img
        v-if="characterImageSrc"
        :src="characterImageSrc"
        alt="Winner Character"
        class="character-image"
      />
    </div>

    <div v-if="!isAnimating && !blindsActive" class="continue-hint">CLICK TO CONTINUE</div>

    <div
      v-if="blindsActive"
      class="blinds-overlay"
      :style="blindsGridStyle"
    >
      <div
        v-for="(block, i) in blindsBlocks"
        :key="i"
        class="blinds-strip"
        :style="{
          animationDelay: block.delay + 'ms',
          animationDuration: BLINDS_PER_STRIP + 'ms'
        }"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.result-screen {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  cursor: pointer;
  user-select: none;
  font-family: 'Impact', 'Arial Black', sans-serif;
}

.bg-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
  pointer-events: none;
}

.left-panel {
  position: absolute;
  top: 50%;
  left: 5vw;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 5vh;
  z-index: 5;
  width: 38vw;
  pointer-events: none;
}

.stat-row {
  opacity: 0;
  transform: translateX(-80px) scale(0.9);
  transition: none;
}

.stat-row.revealed {
  animation: stat-pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes stat-pop {
  0% {
    opacity: 0;
    transform: translateX(-80px) scale(0.9);
  }
  60% {
    opacity: 1;
    transform: translateX(10px) scale(1.02);
  }
  100% {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

.stat-label {
  display: flex;
  align-items: center;
  gap: 1vw;
  margin-bottom: 1vh;
}

.bracket-line {
  position: relative;
  width: 4vw;
  height: 3px;
  background: linear-gradient(90deg, #4db8ff 0%, rgba(77, 184, 255, 0.2) 100%);
  flex-shrink: 0;
}

.bracket-line::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4db8ff;
  box-shadow: 0 0 8px #4db8ff;
}

.label-font-img {
  height: clamp(2rem, 4.5vw, 4.5rem);
  width: auto;
  object-fit: contain;
}

.label-font-img.small {
  height: clamp(1rem, 1.5vw, 3rem);
}

.stat-value-area {
  display: flex;
  align-items: center;
  gap: 1.5vw;
  padding-left: 5vw;
  padding-top: 2vh;
}

.stat-value {
  font-size: clamp(1.6rem, 3vw, 3rem);
  color: #ffffff;
  letter-spacing: 0.05em;
  line-height: 0.8;
  text-shadow: 
  -1px -1px 0 #000,  
  1px -1px 0 #000,
  -1px 1px 0 #000,
  1px 1px 0 #000,
  0 -1px 0 #000,
  0 1px 0 #000,
  -1px 0 0 #000,
  1px 0 0 #000;
  min-width: 4ch;
  text-align: right;
}

.character-layer {
  position: absolute;
  right: -10vw;
  bottom: 0;
  height: 95vh;
  z-index: 4;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  opacity: 0;
  transform: translateX(20vw);
  pointer-events: none;
  transition:
    transform 0.7s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.5s ease;
}

.character-layer.entered {
  opacity: 1;
  transform: translateX(0);
  right: 12vw;
}

.character-image {
  height: 100%;
  max-width: 55vw;
  object-fit: contain;
  object-position: bottom right;
}

.continue-hint {
  position: absolute;
  bottom: 4vh;
  left: 50%;
  transform: translateX(-50%);
  font-size: clamp(1rem, 2vw, 1.5rem);
  color: rgba(255, 255, 255, 0.8);
  letter-spacing: 0.2em;
  text-shadow: 0 0 10px rgba(77, 184, 255, 0.6);
  animation: pulse 1.5s ease-in-out infinite;
  z-index: 6;
  pointer-events: none;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
}

.blinds-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  display: grid;
  gap: 0;
  pointer-events: none;
}

.blinds-strip {
  background: #000000;
  transform: scaleX(0);
  transform-origin: left center;
  animation-name: blindsStripClose;
  animation-timing-function: ease-in-out;
  animation-fill-mode: forwards;
}

@keyframes blindsStripClose {
  0% {
    transform: scaleX(0);
  }
  100% {
    transform: scaleX(1);
  }
}
</style>
