<script setup>
import { computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TopStatusBar from '@/components/play/TopStatusBar.vue'
import HitPoint from '@/components/play/HitPoint.vue'
import SuperHitTitle from '@/components/play/SuperHitTitle.vue'
import MissEffect from '@/components/play/MissEffect.vue'
import KoOverlay from '@/components/play/KoOverlay.vue'
import { useGameEngine } from '@/game/useGameEngine'
import { playBgm, stopBgm, isBgmExist } from '@/composables/useBgm'

import bgUrl from '@/assets/match_playing/bg/bg.png'
import domainBgUrl from '@/assets/match_playing/bg/domain_bg.png'
import redDomainBgUrl from '@/assets/match_playing/bg/red_domain_bg.png'
import yellowDomainBgUrl from '@/assets/match_playing/bg/yellow_domain_bg.png'
import tableUrl from '@/assets/match_playing/item/table.png'
import ballUrl from '@/assets/match_playing/item/ball.png'
import energyBarUrl from '@/assets/match_playing/status/energy_bar.png'
import energyBarContent from '@/assets/match_playing/status/energy_bar_content.png'
import dialogUrl from '@/assets/match_playing/item/dialog.png'
import redDialogUrl from '@/assets/match_playing/item/red_dialog.png'
import showingBgUrl from '@/assets/match_playing/bg/showing_bg.png'
import redShowingBgUrl from '@/assets/match_playing/bg/red_showing_bg.png'
import serveFontUrl from '@/assets/match_playing/font/serve_font.png'
import breakFontUrl from '@/assets/match_playing/font/break_font.png'
import smashFontUrl from '@/assets/match_playing/font/smash_font.png'
import chanceFontUrl from '@/assets/match_playing/font/chance_font.png'
import counterFontUrl from '@/assets/match_playing/font/counter_font.png'
import desperationBgSpriteUrl from '@/assets/match_playing/bg/desperation_bg_sprites.png'
import smashBgSpriteUrl from '@/assets/match_playing/bg/smash_bg_sprites.png'
import { SKILL_BALL_SPIN_AMPLITUDE, SKILL_BALL_SWING_AMPLITUDE } from '@/game/constants'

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
  hitPointIconScale,
  activeHitIndex,
  feedbacks,
  playerDomainActive,
  opponentDomainActive,
  dialog,
  centerTitle,
  showingEffect,
  missEffect,
  domainShowingEffect,
  desperationShowingEffect,
  breakShowingEffect,
  breakRecoverEffect,
  smashChanceEffect,
  excellentPromptEffect,
  playerServeEffect,
  playerSmashChanceMode,
  showKo,
  playerWon,
  gameOver,
  init,
  serveBall,
  onHitPointClick,
  getHitPointX,
  getHitPointY,
  getKoRoute
} = useGameEngine(mode.value, partner.value)

const dialogAvatarSrc = computed(() => getAvatarUrl(dialog.characterId, dialog.isPlayer))
const dialogBoxSrc = computed(() => dialog.isPlayer ? dialogUrl : redDialogUrl)
const dialogExpressionSrc = computed(() => getExpressionUrl(dialog.characterId, dialog.expression))

const showingCharacterSrc = computed(() =>
  getExpressionUrl(showingEffect.characterId, showingEffect.expression)
)

const missPortraitSrc = computed(() =>
  getExpressionUrl(missEffect.characterId, missEffect.expression)
)

const domainPortraitSrc = computed(() =>
  getExpressionUrl(domainShowingEffect.characterId, domainShowingEffect.expression)
)

const desperationPortraitSrc = computed(() =>
  getExpressionUrl(desperationShowingEffect.characterId, desperationShowingEffect.expression)
)

const breakPortraitSrc = computed(() =>
  getExpressionUrl(breakShowingEffect.characterId, breakShowingEffect.expression)
)

const breakRecoverPortraitSrc = computed(() =>
  getExpressionUrl(breakRecoverEffect.characterId, breakRecoverEffect.expression)
)

const smashChancePortraitSrc = computed(() =>
  getExpressionUrl(smashChanceEffect.characterId, smashChanceEffect.expression)
)

const smashChanceFontBrSrc = computed(() =>
  smashChanceEffect.isCounter ? counterFontUrl : chanceFontUrl
)

const currentBgUrl = computed(() => {
  if (playerDomainActive.value && opponentDomainActive.value) return yellowDomainBgUrl
  if (playerDomainActive.value) return domainBgUrl
  if (opponentDomainActive.value) return redDomainBgUrl
  return bgUrl
})

const leftEnergyPercent = computed(() => player.energy)
const rightEnergyPercent = computed(() => opponent.energy)

const hitPointArray = computed(() => {
  return Array.from({ length: hitPointCount.value }, (_, i) => i)
})

const BALL_BASE_SIZE = 200 // 与引擎 BALL_BASE_SIZE 保持一致
const BALL_SCALE_FAR = 0.35
const BALL_SCALE_NEAR = 1.0

const ballStyle = computed(() => {
  // 由引擎驱动的 scale 直接决定球大小，近大远小
  const size = Math.round(BALL_BASE_SIZE * ball.scale)
  // scale 越小（越远）越模糊，制造空气透视感
  const farProgress = (BALL_SCALE_NEAR - ball.scale) / (BALL_SCALE_NEAR - BALL_SCALE_FAR)
  const blur = Math.max(0, farProgress * 3)
  return {
    left: ball.x + '%',
    top: ball.y + '%',
    width: size + 'px',
    height: size + 'px',
    transform: 'translate(-50%, -50%)',
    filter: blur > 0 ? `blur(${blur}px)` : 'none',
    opacity: ball.visible ? 1 : 0,
    pointerEvents: 'none'
  }
})

// 球技能动画 class（spin/swing/none），由引擎通过 ball.animationMode 驱动
const ballAnimClass = computed(() => {
  if (!ball.visible || ball.animationMode === 'none') return ''
  return 'ball-anim-' + ball.animationMode
})

// 球技能动画 CSS 变量（时长 + 幅度），传给 keyframes 使用
const ballAnimVars = computed(() => {
  const amp = ball.animationMode === 'spin' ? SKILL_BALL_SPIN_AMPLITUDE
    : ball.animationMode === 'swing' ? SKILL_BALL_SWING_AMPLITUDE : 0
  return {
    '--ball-amp': amp + 'px',
    '--ball-anim-duration': (ball.animationDuration || 1000) + 'ms'
  }
})

const shadowStyle = computed(() => {
  if (!ball.visible) {
    return { opacity: 0 }
  }
  // 阴影贴桌面（shadowY 为线性轨迹），随球缩放变化大小与浓度
  const farProgress = (BALL_SCALE_NEAR - ball.scale) / (BALL_SCALE_NEAR - BALL_SCALE_FAR)
  const shadowW = Math.round(110 * ball.scale)
  const shadowH = Math.round(38 * ball.scale)
  const shadowBlur = 16 - farProgress * 8
  const shadowOpacity = 0.12 + (1 - farProgress) * 0.33
  return {
    left: ball.x + '%',
    top: (ball.shadowY + 2) + '%',
    width: shadowW + 'px',
    height: shadowH + 'px',
    opacity: shadowOpacity,
    filter: `blur(${shadowBlur}px)`,
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none'
  }
})

onMounted(() => {
  init()
  playSound('game_stage/start_game')
  if(!isBgmExist) playBgm(import.meta.env.BASE_URL + 'audio/bgm/gaming.ogg')
  setTimeout(() => serveBall(), 800)
})

watch(gameOver, (val) => {
  if (val) {
    // KO 动画在 fail 特写结束后才显示，音效与跳转也相应延后
    const FAIL_DURATION = 2000
    // finish_game 音效由 KoOverlay 的 finish-show 事件触发
    setTimeout(() => playSound('game_stage/finish_game_ko'), FAIL_DURATION)
    setTimeout(() => {
      router.push(getKoRoute())
    }, FAIL_DURATION + 6000)
  }
})

function handleHitPointClick(index) {
  onHitPointClick(index)
}

function hitPointStyle(index) {
  return {
    left: getHitPointX(index) + '%',
    top: getHitPointY(index) + '%'
  }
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
            class="showing-portrait"
            :class="{ 'from-right': !showingEffect.isPlayer }"
          />
        </div>
      </Transition>

      <Transition name="title-fade">
        <div v-if="missEffect.visible" class="miss-portrait-overlay">
          <img
            v-if="missPortraitSrc"
            :src="missPortraitSrc"
            alt=""
            class="miss-portrait"
            :class="{ 'from-right': !missEffect.isPlayer }"
          />
        </div>
      </Transition>

      <Transition name="title-fade">
        <div v-if="domainShowingEffect.visible" class="domain-showing-overlay">
          <img
            :src="domainShowingEffect.isPlayer ? showingBgUrl : redShowingBgUrl"
            alt=""
            class="domain-showing-bg"
          />
          <div class="domain-showing-mask"></div>
          <img
            v-if="domainPortraitSrc"
            :src="domainPortraitSrc"
            alt=""
            class="domain-showing-portrait"
            :class="{ 'from-right': !domainShowingEffect.isPlayer }"
          />
        </div>
      </Transition>

      <Transition name="title-fade">
        <div v-if="desperationShowingEffect.visible" class="desperation-showing-overlay">
          <div
            class="showing-sprite-bg"
            :style="{ backgroundImage: `url(${desperationBgSpriteUrl})` }"
          ></div>
          <div class="domain-showing-mask"></div>
          <img
            v-if="desperationPortraitSrc"
            :src="desperationPortraitSrc"
            alt=""
            class="desperation-showing-portrait"
            :class="{ 'from-right': !desperationShowingEffect.isPlayer }"
          />
        </div>
      </Transition>

      <Transition name="title-fade">
        <div v-if="breakShowingEffect.visible" class="break-showing-overlay">
          <img
            v-if="breakPortraitSrc"
            :src="breakPortraitSrc"
            alt=""
            class="break-showing-portrait"
            :class="{ 'from-right': !breakShowingEffect.isPlayer }"
          />
          <img v-if="!breakShowingEffect.hideFont" :src="breakFontUrl" alt="" class="break-font" />
        </div>
      </Transition>

      <Transition name="title-fade">
        <div v-if="breakRecoverEffect.visible" class="break-recover-overlay">
          <img
            v-if="breakRecoverPortraitSrc"
            :src="breakRecoverPortraitSrc"
            alt=""
            class="break-recover-portrait"
            :class="{ 'from-right': !breakRecoverEffect.isPlayer }"
          />
        </div>
      </Transition>

      <Transition name="title-fade">
        <div v-if="smashChanceEffect.visible" class="smash-chance-overlay">
          <div
            class="showing-sprite-bg"
            :style="{ backgroundImage: `url(${smashBgSpriteUrl})` }"
          ></div>
          <img
            v-if="smashChancePortraitSrc"
            :src="smashChancePortraitSrc"
            alt=""
            class="smash-chance-portrait"
            :class="{ 'from-right': !smashChanceEffect.isPlayer }"
          />
          <img :src="smashFontUrl" alt="" class="smash-font-tl" />
          <img :src="smashChanceFontBrSrc" alt="" class="chance-font-br" />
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

      <HitPoint
        v-for="index in hitPointArray"
        :key="index"
        :active="activeHitIndex === index"
        :icon-type="hitPointIconType"
        :icon-stage="hitPointStages[index]"
        :icon-scale="hitPointIconScale"
        :style="hitPointStyle(index)"
        @click="handleHitPointClick(index)"
      />

      <Transition name="serve-fade">
        <img
          v-if="playerServeEffect.visible"
          :src="serveFontUrl"
          alt=""
          class="serve-font"
        />
      </Transition>

      <div class="ball-shadow" :style="shadowStyle"></div>

      <img
        :src="ballUrl"
        alt="ball"
        class="ball-sprite"
        :class="ballAnimClass"
        :style="[ballStyle, ballAnimVars]"
      />

      <Transition name="prompt-fade">
        <img
          v-if="excellentPromptEffect.visible"
          :src="excellentPromptEffect.src"
          alt=""
          class="excellent-prompt-font"
        />
      </Transition>

      <MissEffect
        :show="missEffect.visible"
        :damage="missEffect.damage"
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
        :show="centerTitle.visible"
        :text="centerTitle.text"
        :is-red-bg="centerTitle.isRedBg"
      />

      <KoOverlay :show="showKo" @finish-show="playSound('game_stage/finish_game')" />

      <Transition name="dialog-slide">
        <div v-show="dialog.text" class="hit-dialog">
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
  z-index: 40;
  pointer-events: none;
}

.energy-bar-left {
  left: 1%;
}

.energy-bar-right {
  right: 1%;
  transform: translateY(-50%) scaleX(-1);
}

/* ── 玩家发球 serve 图标 ── */
/* 从右淡入 → 停留 → 往左淡出（参照 showing-portrait from-right） */
.serve-font {
  position: absolute;
  top: 15%;
  left: 50%;
  transform: translateX(-50%);
  width: 60%;
  height: auto;
  object-fit: contain;
  z-index: 55;
  pointer-events: none;
  animation: serve-font-slide 2s ease-out forwards;
}

@keyframes serve-font-slide {
  0% { transform: translateX(-50%) translateX(100%); opacity: 0; }
  15% { transform: translateX(-50%) translateX(0); opacity: 1; }
  85% { transform: translateX(-50%) translateX(0); opacity: 1; }
  100% { transform: translateX(-50%) translateX(-100%); opacity: 0; }
}

.serve-fade-enter-active {
  transition: opacity 0.2s ease;
}

.serve-fade-leave-active {
  transition: opacity 0.3s ease;
}

.serve-fade-enter-from,
.serve-fade-leave-to {
  opacity: 0;
}

.ball-sprite {
  position: absolute;
  z-index: 25;
  pointer-events: none;
  will-change: left, top, width, height, filter, opacity, transform;
}

/* —— 技能触发的球 CSS 叠加动画 —— */
/* 旋转回球：绕基础轨迹做圆周运动，两端偏差 0，中段幅度最大 */
/* 幅度系数 4*t*(1-t)：t=0/1 时为 0，t=0.5 时为 1（最大） */
.ball-anim-spin {
  animation: ball-spin var(--ball-anim-duration, 1000ms) linear forwards;
}

@keyframes ball-spin {
  0%   { transform: translate(-50%, -50%) translate(0px, 0px); }
  12.5% { transform: translate(-50%, -50%) translate(calc(0.3093 * var(--ball-amp)), calc(0.3093 * var(--ball-amp))); }
  25%  { transform: translate(-50%, -50%) translate(0px, calc(0.5303 * var(--ball-amp))); }
  37.5% { transform: translate(-50%, -50%) translate(calc(-0.6624 * var(--ball-amp)), calc(0.6624 * var(--ball-amp))); }
  50%  { transform: translate(-50%, -50%) translate(calc(-0.7071 * var(--ball-amp)), 0px); }
  62.5% { transform: translate(-50%, -50%) translate(calc(-0.6624 * var(--ball-amp)), calc(-0.6624 * var(--ball-amp))); }
  75%  { transform: translate(-50%, -50%) translate(0px, calc(-0.5303 * var(--ball-amp))); }
  87.5% { transform: translate(-50%, -50%) translate(calc(0.3093 * var(--ball-amp)), calc(-0.3093 * var(--ball-amp))); }
  100% { transform: translate(-50%, -50%) translate(0px, 0px); }
}

/* 左右摆动：x 方向左右摇摆，两端偏差 0，中段幅度最大 */
/* 幅度系数 4*t*(1-t)，方向 sin(2π*2*t)（一个飞行周期摆动 2 次） */
.ball-anim-swing {
  animation: ball-swing var(--ball-anim-duration, 1000ms) linear forwards;
}

@keyframes ball-swing {
  0%   { transform: translate(-50%, -50%) translate(0px, 0px); }
  12.5% { transform: translate(-50%, -50%) translate(calc(0.4375 * var(--ball-amp)), 0px); }
  25%  { transform: translate(-50%, -50%) translate(0px, 0px); }
  37.5% { transform: translate(-50%, -50%) translate(calc(-0.9375 * var(--ball-amp)), 0px); }
  50%  { transform: translate(-50%, -50%) translate(0px, 0px); }
  62.5% { transform: translate(-50%, -50%) translate(calc(0.9375 * var(--ball-amp)), 0px); }
  75%  { transform: translate(-50%, -50%) translate(0px, 0px); }
  87.5% { transform: translate(-50%, -50%) translate(calc(-0.4375 * var(--ball-amp)), 0px); }
  100% { transform: translate(-50%, -50%) translate(0px, 0px); }
}

/* —— excellent_prompt 中央提示图片 —— */
.excellent-prompt-font {
  position: absolute;
  top: 50%;
  left: 50%;
  width: auto;
  height: 6rem;
  z-index: 35;
  pointer-events: none;
}

/* 出现：4倍缩放 → 原大小 */
.prompt-fade-enter-active {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease;
}

.prompt-fade-enter-from {
  transform: translate(-50%, -50%) scale(4);
  opacity: 0;
}

.prompt-fade-enter-to {
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
}

/* 消失：透明度逐渐降低至0 */
.prompt-fade-leave-active {
  transition: opacity 0.4s ease;
}

.prompt-fade-leave-to {
  opacity: 0;
}

.ball-shadow {
  position: absolute;
  z-index: 24;
  border-radius: 50%;
  background: #000;
  pointer-events: none;
  will-change: left, top, width, height, opacity, filter;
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

/* superHit 人物肖像：从左滑入 → 停留 → 往右滑出（无弹跳无变白） */
.showing-portrait {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: superhit-slide 2s ease-out forwards;
}

.showing-portrait.from-right {
  animation-name: superhit-slide-mirror;
}

@keyframes superhit-slide {
  0% { transform: translateX(-20%); opacity: 0; }
  15% { transform: translateX(0); opacity: 1; }
  85% { transform: translateX(0); opacity: 1; }
  100% { transform: translateX(20%); opacity: 0; }
}

@keyframes superhit-slide-mirror {
  0% { transform: translateX(20%); opacity: 0; }
  15% { transform: translateX(0); opacity: 1; }
  85% { transform: translateX(0); opacity: 1; }
  100% { transform: translateX(-20%); opacity: 0; }
}

/* ── Miss Portrait Overlay ── */
.miss-portrait-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 26;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

/* miss 人物肖像：从左滑入 → 上下弹跳 → 变白一瞬间 → 往右滑出 */
.miss-portrait {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: miss-portrait-anim 2s ease-out forwards;
}

.miss-portrait.from-right {
  animation-name: miss-portrait-anim-mirror;
}

@keyframes miss-portrait-anim {
  0% { transform: translateX(-20%); opacity: 0; filter: none; }
  12% { transform: translateX(0); opacity: 1; filter: none; }
  22% { transform: translate(0, -5%); opacity: 1; filter: none; }
  32% { transform: translate(0, 5%); opacity: 1; filter: none; }
  40% { transform: translateX(0); opacity: 1; filter: none; }
  50% { transform: translateX(0); opacity: 1; filter: brightness(3) invert(1); }
  56% { transform: translateX(0); opacity: 1; filter: none; }
  70% { transform: translateX(0); opacity: 1; filter: none; }
  100% { transform: translateX(20%); opacity: 0; filter: none; }
}

@keyframes miss-portrait-anim-mirror {
  0% { transform: translateX(20%); opacity: 0; filter: none; }
  12% { transform: translateX(0); opacity: 1; filter: none; }
  22% { transform: translate(0, -5%); opacity: 1; filter: none; }
  32% { transform: translate(0, 5%); opacity: 1; filter: none; }
  40% { transform: translateX(0); opacity: 1; filter: none; }
  50% { transform: translateX(0); opacity: 1; filter: brightness(3) invert(1); }
  56% { transform: translateX(0); opacity: 1; filter: none; }
  70% { transform: translateX(0); opacity: 1; filter: none; }
  100% { transform: translateX(20%); opacity: 0; filter: none; }
}

/* ── Domain Showing Effect ── */
/* 领域展开特写：bg 缓慢放大 100%→110%，白色蒙层同步淡入后淡出，肖像沿用 super hit 滑入滑出 */
.domain-showing-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 28;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  overflow: hidden;
}

.domain-showing-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: domain-bg-zoom 1.5s ease-out forwards;
}

@keyframes domain-bg-zoom {
  0% { transform: scale(1); }
  100% { transform: scale(1.1); }
}

/* 白色蒙层：与 bg 缩放同步淡入(透明→不透明)，bg 动画结束后慢慢淡出直至消失 */
.domain-showing-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #fff;
  pointer-events: none;
  animation: domain-mask-fade 4s ease-out forwards;
}

@keyframes domain-mask-fade {
  0% { opacity: 0; }
  75% { opacity: 1; }
  100% { opacity: 0; }
}

/* 肖像动画与 super hit 一致 */
.domain-showing-portrait {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: superhit-slide 2s ease-out forwards;
}

.domain-showing-portrait.from-right {
  animation-name: superhit-slide-mirror;
}

/* ── Desperation Showing Effect ── */
/* 残血增强特写：背景为 CSS sprite 逐帧动画（玩家/对方共用），肖像沿用 super hit 滑入滑出 */
.desperation-showing-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 28;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  overflow: hidden;
}

/* sprite 逐帧动画（残血增强 / smash chance 共用） */
.showing-sprite-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: 100% 1900%;
  background-position: 0% 0;
  animation: showing-sprite 1.5s steps(19) forwards;
}

@keyframes showing-sprite {
  from { background-position: 0 0; }
  to { background-position: 0 -1900%; }
}

/* 肖像动画与 super hit 一致 */
.desperation-showing-portrait {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: superhit-slide 2s ease-out forwards;
}

.desperation-showing-portrait.from-right {
  animation-name: superhit-slide-mirror;
}

/* ── Break Showing Effect ── */
/* break 特写：对话框 + 中央标题 + 屏幕中间肖像 + break_font（位于屏幕中心偏下，对话框上方） */
.break-showing-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 28;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  overflow: hidden;
}

/* 肖像动画与 super hit 一致 */
.break-showing-portrait {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: superhit-slide 2s ease-out forwards;
}

.break-showing-portrait.from-right {
  animation-name: superhit-slide-mirror;
}

/* break_font：位于屏幕中心偏下（视觉上在对话框上方），高度从 0 增长到 20vh */
.break-font {
  position: absolute;
  left: 50%;
  bottom: 20%;
  transform: translateX(-50%);
  width: auto;
  object-fit: contain;
  z-index: 29;
  animation: break-enter 0.5s ease-out forwards;
}

@keyframes break-enter {
  0% {
    height: 0;
    opacity: 0;
  }
  100% {
    height: 20vh;
    opacity: 1;
  }
}

@keyframes break-leave {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

/* ── Break Recover Effect ── */
/* break 恢复特写：对话框 + 中央标题 + 屏幕中间肖像（无字体图片） */
.break-recover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 28;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  overflow: hidden;
}

.break-recover-portrait {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: superhit-slide 2s ease-out forwards;
}

.break-recover-portrait.from-right {
  animation-name: superhit-slide-mirror;
}

/* ── Smash Chance Showing Effect ── */
/* smash chance 特写：对话框 + 屏幕中间肖像 + smash_font(左上) + chance_font(右下) + sprite 背景 */
.smash-chance-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 28;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  overflow: hidden;
}

/* 肖像动画与 super hit 一致 */
.smash-chance-portrait {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: superhit-slide 2s ease-out forwards;
}

.smash-chance-portrait.from-right {
  animation-name: superhit-slide-mirror;
}

/* smash_font：位于左上角，覆盖在中间肖像上面 */
.smash-font-tl {
  position: absolute;
  top: 15%;
  left: 15%;
  width: 40%;
  height: auto;
  object-fit: contain;
  z-index: 29;
  pointer-events: none;
}

/* chance_font：位于右下角，覆盖在中间肖像上面 */
.chance-font-br {
  position: absolute;
  bottom: 15%;
  right: 15%;
  width: 40%;
  height: auto;
  object-fit: contain;
  z-index: 29;
  pointer-events: none;
}

.title-fade-enter-active {
  transition: opacity 0.3s ease;
}

.title-fade-leave-active {
  transition: opacity 0.5s ease;
}
</style>
