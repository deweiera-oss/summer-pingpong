<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute, onBeforeRouteLeave } from 'vue-router'
import ModeSelector from '@/components/ModeSelector.vue'
import HexagonAvatar from '@/components/HexagonAvatar.vue'
import { playBgm, stopBgm } from '@/composables/useBgm'

const router = useRouter()
const route = useRoute()

import soloBgUrl from '@/assets/match_preparation/solo_bg.png'
import twoBgUrl from '@/assets/match_preparation/two_bg.png'
import hairiSpriteUrl from '@/assets/character/HAIRI/ch_normal.png'

import thumbAO from '@/assets/character/AO/thumb_left.png'
import thumbCHIBUSASAN from '@/assets/character/CHIBUSASAN/thumb_left.png'
import thumbKAMOME from '@/assets/character/KAMOME/thumb_left.png'
import thumbKDWAMOTE from '@/assets/character/KDWAMOTE/thumb_left.png'
import thumbKYOKO from '@/assets/character/KYOKO/thumb_left.png'
import thumbMIKI from '@/assets/character/MIKI/thumb_left.png'
import thumbRYOICHI from '@/assets/character/RYOICHI/thumb_left.png'
import thumbSHIKI from '@/assets/character/SHIKI/thumb_left.png'
import thumbSHIROHA from '@/assets/character/SHIROHA/thumb_left.png'
import thumbTENZEN from '@/assets/character/TENZEN/thumb_left.png'
import thumbTSUMUGI from '@/assets/character/TSUMUGI/thumb_left.png'
import thumbUMI from '@/assets/character/UMI/thumb_left.png'

import tenzenSprite from '@/assets/character/TENZEN/ch_normal.png'
import aoSprite from '@/assets/character/AO/ch_normal.png'
import chibusasanSprite from '@/assets/character/CHIBUSASAN/ch_normal.png'
import kamomeSprite from '@/assets/character/KAMOME/ch_normal.png'
import kdwamoteSprite from '@/assets/character/KDWAMOTE/ch_normal.png'
import kyokoSprite from '@/assets/character/KYOKO/ch_normal.png'
import mikiSprite from '@/assets/character/MIKI/ch_normal.png'
import ryoichiSprite from '@/assets/character/RYOICHI/ch_normal.png'
import shikiSprite from '@/assets/character/SHIKI/ch_normal.png'
import shirohaSprite from '@/assets/character/SHIROHA/ch_normal.png'
import tsumugiSprite from '@/assets/character/TSUMUGI/ch_normal.png'
import umiSprite from '@/assets/character/UMI/ch_normal.png'

const soloBg = soloBgUrl
const twoBg = twoBgUrl
const hairiSprite = hairiSpriteUrl

const isDoubles = computed(() => route.query.mode === 'doubles')
const pageTitle = computed(() => isDoubles.value ? 'DOUBLES PARTNER SELECT' : 'SINGLES SELECT')
const bgImage = computed(() => isDoubles.value ? twoBg : soloBg)

const currentMode = ref('challenge')

const characters = [
  { id: 'AO', name: 'AO', thumb: thumbAO },
  { id: 'CHIBUSASAN', name: 'CHIBUSASAN', thumb: thumbCHIBUSASAN },
  { id: 'KAMOME', name: 'KAMOME', thumb: thumbKAMOME },
  { id: 'KDWAMOTE', name: 'KDWAMOTE', thumb: thumbKDWAMOTE },
  { id: 'KYOKO', name: 'KYOKO', thumb: thumbKYOKO },
  { id: 'MIKI', name: 'MIKI', thumb: thumbMIKI },
  { id: 'RYOICHI', name: 'RYOICHI', thumb: thumbRYOICHI },
  { id: 'SHIKI', name: 'SHIKI', thumb: thumbSHIKI },
  { id: 'SHIROHA', name: 'SHIROHA', thumb: thumbSHIROHA },
  { id: 'TENZEN', name: 'TENZEN', thumb: thumbTENZEN },
  { id: 'TSUMUGI', name: 'TSUMUGI', thumb: thumbTSUMUGI },
  { id: 'UMI', name: 'UMI', thumb: thumbUMI }
]

const charSpriteMap = {
  AO: aoSprite,
  CHIBUSASAN: chibusasanSprite,
  KAMOME: kamomeSprite,
  KDWAMOTE: kdwamoteSprite,
  KYOKO: kyokoSprite,
  MIKI: mikiSprite,
  RYOICHI: ryoichiSprite,
  SHIKI: shikiSprite,
  SHIROHA: shirohaSprite,
  TENZEN: tenzenSprite,
  TSUMUGI: tsumugiSprite,
  UMI: umiSprite
}

const selectedChar = ref(null)

const selectCharacter = (charId) => {
  if (selectedChar.value === charId) {
    selectedChar.value = null
  } else {
    selectedChar.value = charId
  }
}

const selectedSprite = computed(() => {
  if (!selectedChar.value) return null
  return charSpriteMap[selectedChar.value] || null
})

const handleStart = () => {
  const query = {
    mode: currentMode.value,
    type: isDoubles.value ? 'doubles' : 'singles'
  }
  if (selectedChar.value) {
    const done = ['TENZEN', 'SHIROHA']
    if(!done.includes(selectedChar.value)) { // 未开发角色进行拦截
      window.alert('现在只做了天善还有白羽的嘻嘻')
      return
    }
    query.partner = selectedChar.value
  }
  router.push({ path: '/play-screen', query })
}

onMounted(() => {
  playBgm(import.meta.env.BASE_URL + 'audio/bgm/gaming.ogg')
})

onBeforeRouteLeave((to, from, next) => {
  if (to.path !== '/play-screen') {
    stopBgm()
  }
  next()
})
</script>

<template>
  <div class="prepare-container">
    <img :src="bgImage" alt="" class="bg-image" />

    <div class="character-layer">
      <div class="left-character">
        <img :src="hairiSprite" alt="" class="character-portrait" />
      </div>
      <transition name="slide-right">
        <div v-if="selectedChar && selectedSprite" :key="selectedChar" class="right-character">
          <img :src="selectedSprite" alt="" class="character-portrait" />
        </div>
      </transition>
    </div>

    <div class="ui-layer">
      <div class="top-bar">
        <ModeSelector v-model="currentMode" />
      </div>

      <h1 class="page-title">{{ pageTitle }}</h1>

      <div class="avatar-grid">
        <HexagonAvatar
          v-for="char in characters"
          :key="char.id"
          :src="char.thumb"
          :selected="selectedChar === char.id"
          @click="selectCharacter(char.id)"
        />
      </div>

      <transition name="btn-appear">
        <button v-if="selectedChar" class="start-btn" @click="handleStart">
          START！
        </button>
      </transition>
    </div>
  </div>
</template>

<style scoped>
.prepare-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  font-family: 'Microsoft YaHei', sans-serif;
}

.bg-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
}

.character-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  pointer-events: none;
}

.left-character {
  position: absolute;
  bottom: -2vh;
  left: 2vw;
  width: 36vw;
  height: 95vh;
}

/* .right-character {
  position: absolute;
  bottom: -2vh;
  right: 2vw;
  width: 36vw;
  height: 95vh;
} */

.right-character {
  position: absolute;
  bottom: -4vh;
  right: 1vw;
  width: 42vw;
  height: 95vh;
}

.character-portrait {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}

.slide-right-enter-active {
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease;
}

.slide-right-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.slide-right-enter-to {
  transform: translateX(0);
  opacity: 1;
}

.ui-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  pointer-events: none;
}

.top-bar {
  position: absolute;
  top: 2.5vh;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  pointer-events: auto;
}

.pause-btn {
  position: absolute;
  right: 1.5vw;
  top: 0;
  width: 52px;
  height: 58px;
  background: linear-gradient(180deg, #3a3a3a 0%, #1a1a1a 50%, #0a0a0a 100%);
  clip-path: polygon(15% 0%, 85% 0%, 100% 50%, 85% 100%, 15% 100%, 0% 50%);
  border: none;
  box-shadow:
    0 2px 6px rgba(0, 0, 0, 0.6),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  transition: transform 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.pause-btn:hover {
  transform: scale(1.05);
}

.pause-btn::before {
  content: '';
  position: absolute;
  inset: 2px;
  clip-path: polygon(14% 0%, 86% 0%, 100% 50%, 86% 100%, 14% 100%, 0% 50%);
  border: 1px solid rgba(180, 170, 140, 0.25);
}

.pause-icon {
  position: relative;
  z-index: 1;
  color: #c8b890;
  font-size: 1.2rem;
  font-weight: 900;
  letter-spacing: 0.05em;
}

.page-title {
  position: absolute;
  top: 11vh;
  left: 50%;
  transform: translateX(-50%);
  font-size: clamp(1.8rem, 4vw, 3rem);
  font-weight: 900;
  letter-spacing: 0.08em;
  color: #ffd54f;
  text-shadow:
    0 0 12px rgba(255, 200, 60, 0.5),
    0 0 30px rgba(200, 120, 0, 0.35),
    2px 3px 0 #5a3000,
    3px 5px 8px rgba(0, 0, 0, 0.7);
  margin: 0;
  white-space: nowrap;
  font-family: 'Impact', 'Arial Black', sans-serif;
  text-transform: uppercase;
}

.avatar-grid {
  position: absolute;
  bottom: 3vh;
  left: 50%;
  transform: translateX(-50%);
  display: grid;
  grid-template-columns: repeat(6, 110px);
  grid-template-rows: repeat(2, 110px);
  gap: 6px;
  justify-content: center;
  pointer-events: auto;
}

.start-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 20;
  padding: 14px 56px;
  font-size: 1.5rem;
  font-weight: 900;
  letter-spacing: 0.15em;
  color: #ffeb3b;
  background: linear-gradient(180deg, #cc2222 0%, #aa1111 40%, #880000 70%, #660000 100%);
  border: 3px solid #ff4444;
  border-radius: 12px;
  pointer-events: auto;
  text-shadow:
    0 2px 0 #b71c1c,
    0 0 16px rgba(255, 235, 59, 0.6),
    0 0 28px rgba(255, 193, 7, 0.3);
  box-shadow:
    0 6px 0 #550000,
    0 8px 16px rgba(0, 0, 0, 0.55),
    inset 0 2px 4px rgba(255, 100, 100, 0.25),
    inset 0 -2px 4px rgba(0, 0, 0, 0.3);
  transition: all 0.12s ease;
  font-family: 'Impact', 'Arial Black', sans-serif;
  outline: none;
}

.start-btn:hover {
  background: linear-gradient(180deg, #ee3333 0%, #cc2222 40%, #aa0000 70%, #770000 100%);
  box-shadow:
    0 4px 0 #550000,
    0 6px 12px rgba(0, 0, 0, 0.45),
    inset 0 2px 4px rgba(255, 120, 120, 0.3),
    inset 0 -2px 4px rgba(0, 0, 0, 0.25);
  transform: translate(-50%, -50%) translateY(2px);
  text-shadow:
    0 2px 0 #b71c1c,
    0 0 20px rgba(255, 235, 59, 0.8),
    0 0 36px rgba(255, 193, 7, 0.4);
}

.start-btn:active {
  box-shadow:
    0 1px 0 #440000,
    0 2px 6px rgba(0, 0, 0, 0.4),
    inset 0 2px 6px rgba(0, 0, 0, 0.3);
  transform: translate(-50%, -50%) translateY(5px);
  padding: 14px 54px;
  border-width: 2px;
}

.btn-appear-enter-active {
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.btn-appear-enter-from {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.6) translateY(20px);
}

.btn-appear-enter-to {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1) translateY(0);
}
</style>
