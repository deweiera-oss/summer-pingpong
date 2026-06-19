<script setup>
import { computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TopStatusBar from '@/components/play/TopStatusBar.vue'
import HitPoint from '@/components/play/HitPoint.vue'
import SuperHitTitle from '@/components/play/SuperHitTitle.vue'
import { useGameEngine } from '@/game/useGameEngine'
import { playBgm, stopBgm, isBgmExist } from '@/composables/useBgm'

import bgUrl from '@/assets/match_playing/bg/bg.png'
import domainBgUrl from '@/assets/match_playing/bg/domain_bg.png'
import tableUrl from '@/assets/match_playing/item/table.png'
import ballUrl from '@/assets/match_playing/item/ball.png'
import energyBarUrl from '@/assets/match_playing/status/energy_bar.png'
import energyBarContent from '@/assets/match_playing/status/energy_bar_content.png'
import dialogUrl from '@/assets/match_playing/item/dialog.png'
import redDialogUrl from '@/assets/match_playing/item/red_dialog.png'
import showingBgUrl from '@/assets/match_playing/bg/showing_bg.png'
import redShowingBgUrl from '@/assets/match_playing/bg/red_showing_bg.png'

const expressionImages = import.meta.glob('@/assets/character/*/play_dialog/*.png', { eager: true, import: 'default' })
const avatarLeftImages = import.meta.glob('@/assets/character/*/thumb_left.png', { eager: true, import: 'default' })
const avatarRightImages = import.meta.glob('@/assets/character/*/thumb_right.png', { eager: true, import: 'default' })

function getExpressionUrl(characterId, expression) {
  const key = `/src/assets/character/${characterId}/play_dialog/${expression}.png`
  return expressionImages[key] || ''
}

function getAvatarUrl(characterId, isPlayer) {
  const glob = isPlayer ? avatarLeftImages : avatarRightImages
  const suffix = isPlayer ? 'thumb_left' : 'thumb_right'
  const key = `/src/assets/character/${characterId}/${suffix}.png`
  return glob[key] || ''
}

const AUDIO_BASE = import.meta.env.BASE_URL + 'audio/pingpong/'

const playSound = (name) => {
  const audio = new Audio(AUDIO_BASE + name + '.ogg')
  audio.volume = 1
  audio.play().catch(() => {})
}

const route = useRoute()
const router = useRouter()

const mode = computed(() => route.query.mode || 'challenge')
const partner = computed(() => route.query.partner || 'TENZEN')

const rightAvatarSrc = computed(() => {
  return `${import.meta.env.BASE_URL}src/assets/character/${partner.value}/thumb_right.png`
})

const rightNameSrc = computed(() => {
  return `${import.meta.env.BASE_URL}src/assets/character/${partner.value}/name.png`
})

const {
  player,
  opponent,
  ball,
  hitPointCount,
  hitPointIconType,
  hitPointStages,
  activeHitIndex,
  feedbacks,
  domainActive,
  dialog,
  superHitTitle,
  showingEffect,
  showKo,
  playerWon,
  gameOver,
  init,
  serveBall,
  onHitPointClick,
  getKoRoute
} = useGameEngine(mode.value, partner.value)

const dialogAvatarSrc = computed(() => getAvatarUrl(dialog.characterId, dialog.isPlayer))
const dialogBoxSrc = computed(() => dialog.isPlayer ? dialogUrl : redDialogUrl)
const dialogExpressionSrc = computed(() => getExpressionUrl(dialog.characterId, dialog.expression))

const showingCharacterSrc = computed(() =>
  getExpressionUrl(showingEffect.isPlayer ? 'HAIRI' : opponent.id, 'showing')
)

const currentBgUrl = computed(() => {
  return domainActive.value ? domainBgUrl : bgUrl
})

const leftEnergyPercent = computed(() => player.energy)
const rightEnergyPercent = computed(() => opponent.energy)

const hitPointArray = computed(() => {
  return Array.from({ length: hitPointCount.value }, (_, i) => i)
})

const ballStyle = computed(() => ({
  left: ball.x + '%',
  top: ball.y + '%',
  transition: ball.transitionDuration > 0
    ? `left ${ball.transitionDuration}ms linear, top ${ball.transitionDuration}ms linear`
    : 'none',
  opacity: ball.visible ? 1 : 0,
  pointerEvents: 'none'
}))

onMounted(() => {
  init()
  playSound('game_stage/start_game')
  if(!isBgmExist) playBgm(import.meta.env.BASE_URL + 'audio/bgm/gaming.ogg')
  setTimeout(() => serveBall(), 800)
})

watch(gameOver, (val) => {
  if (val) {
    playSound('game_stage/finish_game')
    setTimeout(() => playSound('game_stage/finish_game_ko'), 1000)
    setTimeout(() => {
      router.push(getKoRoute())
    }, 4200)
  }
})

function handleHitPointClick(index) {
  onHitPointClick(index)
}
</script>

<template>
  <div class="play-screen">
    <img :src="currentBgUrl" alt="" class="background-image" />
    <img :src="tableUrl" alt="" class="background-image" />

    <div class="game-layer">
      <img :src="energyBarUrl" alt="" class="energy-bar-left" />
      <img :src="energyBarContent" alt="" class="energy-bar-left" :style="{ clipPath: `inset(${100 - leftEnergyPercent}% 0 0 0)` }" />
      <img :src="energyBarUrl" alt="" class="energy-bar-right" />
      <img :src="energyBarContent" alt="" class="energy-bar-right" :style="{ clipPath: `inset(${100 - rightEnergyPercent}% 0 0 0)` }" />

      <Transition name="title-fade">
      <div v-if="showingEffect.visible" class="showing-overlay">
        <img :src="showingEffect.isPlayer ? showingBgUrl : redShowingBgUrl" alt="" class="showing-bg" />
        <img
          v-if="showingCharacterSrc"
          :src="showingCharacterSrc"
          alt=""
          class="showing-bg"
        />
      </div>
    </Transition>

      <TopStatusBar
        :partner="partner"
        :right-avatar-src="rightAvatarSrc"
        :right-name-src="rightNameSrc"
        :left-hp="player.hp"
        :right-hp="opponent.hp"
        :left-break="player.breakGauge"
        :right-break="opponent.breakGauge"
      />

      <div class="center-area">
        <div class="hit-points">
          <HitPoint
            v-for="index in hitPointArray"
            :key="index"
            :active="activeHitIndex === index"
            :icon-type="hitPointIconType"
            :icon-stage="hitPointStages[index]"
            @click="handleHitPointClick(index)"
          />
        </div>
      </div>

      <img
        :src="ballUrl"
        alt="ball"
        class="ball-sprite"
        :style="ballStyle"
      />

      <img
        v-for="fb in feedbacks"
        :key="fb.id"
        :src="fb.src"
        alt=""
        class="feedback-image"
        :style="{ left: fb.x + '%', top: fb.y + '%' }"
      />

      <SuperHitTitle
        :show="superHitTitle.visible"
        :text="superHitTitle.text"
        :is-red-bg="superHitTitle.isRedBg"
      />

      <div v-if="showKo" class="ko-overlay">
        <div class="ko-text">K.O.</div>
      </div>

      <Transition name="dialog-slide">
        <div  class="hit-dialog">
          <img :src="dialogExpressionSrc" alt="" class="dialog-expression" />
          <div class="dialog-box">
            <img :src="dialogBoxSrc" alt="" class="dialog-box-bg" />
            <div class="dialog-content">
              <span class="dialog-text">{{ dialog.text }}</span>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.play-screen {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  font-family: 'Microsoft YaHei', sans-serif;
}

.background-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  z-index: 0;
}

.game-layer {
  position: relative;
  width: 100%;
  height: 100%;
  z-index: 10;
}

.energy-bar-left,
.energy-bar-right {
  position: fixed;
  top: 55%;
  transform: translateY(-50%);
  height: 80vh;
  width: auto;
  transition: clip-path 0.3s ease;
  z-index: 20;
  pointer-events: none;
}

.energy-bar-left {
  left: 1%;
}

.energy-bar-right {
  right: 1%;
  transform: translateY(-50%) scaleX(-1);
}

.center-area {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -42%);
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hit-points {
  display: flex;
  gap: 60px;
  margin-top: -10px;
  justify-content: space-between;
}

.ball-sprite {
  position: absolute;
  width: 200px;
  height: 200px;
  transform: translate(-50%, -50%);
  z-index: 25;
  pointer-events: none;
}

.feedback-image {
  position: absolute;
  transform: translate(-50%, -50%);
  width: auto;
  height: 2rem;
  z-index: 30;
  pointer-events: none;
  animation: feedback-float 1s ease-out forwards;
}

@keyframes feedback-float {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  30% {
    opacity: 1;
    transform: translate(-50%, -80%) scale(1.15);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -150%) scale(0.9);
  }
}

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
  background: rgba(0, 0, 0, 0.4);
  pointer-events: none;
}

.ko-text {
  font-size: 8rem;
  font-weight: 900;
  color: #ff1744;
  text-shadow:
    0 0 20px rgba(255, 23, 68, 0.8),
    0 0 40px rgba(255, 23, 68, 0.6),
    0 0 80px rgba(255, 23, 68, 0.4),
    4px 4px 0 rgba(0, 0, 0, 0.7);
  animation: ko-enter 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  letter-spacing: 0.1em;
  font-family: 'Impact', 'Arial Black', sans-serif;
}

@keyframes ko-enter {
  0% {
    transform: rotate(-720deg) scale(0);
    opacity: 0;
  }
  60% {
    transform: rotate(20deg) scale(1.2);
    opacity: 1;
  }
  80% {
    transform: rotate(-5deg) scale(0.95);
  }
  100% {
    transform: rotate(0deg) scale(1);
    opacity: 1;
  }
}

.hit-dialog {
  position: absolute;
  bottom: -5%;
  left: 38%;
  transform: translateX(-50%);
  display: flex;
  align-items: flex-end;
  gap: 8px;
  width: 80%;
  height: 50%;
  z-index: 40;
  pointer-events: none;
  align-items: center;
}

.dialog-box {
  position: relative;
  flex: 1;
  min-width: 0;
  margin-top: 10%;
  margin-left: -10%;
}

.dialog-box-bg {
  display: block;
  width: 100%;
  height: 1%;
  object-fit: contain;
}

.dialog-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  padding: 14px 10%;
  gap: 8px;
  box-sizing: border-box;
}

.dialog-expression {
  width: 35%;
  height: 100%;
  object-fit: contain;
  flex-shrink: 0;
}

.dialog-text {
  color: #fff;
  font-size: 2rem;
  text-shadow: 
  -1px -1px 0 #000,  
  1px -1px 0 #000,
  -1px 1px 0 #000,
  1px 1px 0 #000,
  0 -1px 0 #000,
  0 1px 0 #000,
  -1px 0 0 #000,
  1px 0 0 #000;
  white-space: nowrap;
}

.dialog-slide-enter-active {
  transition: all 0.3s ease-out;
}

.dialog-slide-leave-active {
  transition: all 0.2s ease-in;
}

.dialog-slide-enter-from,
.dialog-slide-leave-to {
  transform: translateX(-50%) translateY(100%);
  opacity: 0;
}

/* ── Showing Effect ── */
.showing-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.showing-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.title-fade-enter-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.title-fade-leave-active {
  transition: opacity 0.5s ease;
}

.title-fade-enter-from {
  opacity: 0;
  transform: scale(0.85);
}

.title-fade-leave-to {
  opacity: 0;
}
</style>
