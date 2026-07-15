<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import FooterControl from '@/components/FooterControl.vue'
import { playBgm, stopBgm } from '@/composables/useBgm'
import defaultBg from '@/assets/say/bg/sea-bg.png'
import butterflyIcon from '@/assets/sys/icon/butterfly.png'
import speakerFooterIcon from '@/assets/say/item/speaker_footer.png'

const bgModules = import.meta.glob('@/assets/say/bg/*.png', {
  eager: true,
  import: 'default'
})

const characterModules = import.meta.glob('@/assets/character/**/*.png', {
  eager: true,
  import: 'default'
})

const router = useRouter()
const route = useRoute()

const dialogues = ref([])
const currentIndex = ref(0)
const displayedText = ref('')
const fullText = ref('')
const isTyping = ref(false)
const isAutoActive = ref(false)
const isSkipActive = ref(false)
const currentCharacter = ref(null)
const background = ref(defaultBg)
const storyData = ref(null)
const chapterName = ref('chapter1')

const isTransitioning = ref(false)
const whiteOverlayOpacity = ref(1)
const isFirstBackground = ref(true)
const bgPanType = ref('')
const bgPanDuration = ref(1)
const blackOverlayOpacity = ref(0)
const introType = ref('')
const introDuration = ref(1000)
const blindsColumns = ref(12)
const blindsRows = ref(8)

let currentVoice = null
let typewriterTimer = null
let autoTimer = null
let voiceEndTimer = null

const textAutoReady = ref(false)
const voiceAutoReady = ref(false)

const resetAutoConditions = () => {
  textAutoReady.value = false
  voiceAutoReady.value = false
  if (voiceEndTimer) {
    clearTimeout(voiceEndTimer)
    voiceEndTimer = null
  }
}

const tryAutoAdvance = () => {
  if (textAutoReady.value && voiceAutoReady.value && isAutoActive.value) {
    autoTimer = setTimeout(() => nextDialogue(), 10)
  }
}

let whiteFlashState = null
let whiteFlashRAF = null
let whiteFlashStartTime = null
let blackFadeRAF = null
let introTimer = null

onMounted(async () => {
  chapterName.value = route.query.chapter || 'chapter1'
  const isPass = route.query.pass === 'true'
  if (isPass) {
    isSkipActive.value = true
  }
  await loadStory(isPass)
  if (dialogues.value.length > 0) {
    startDialogue(0)
  }
})

onUnmounted(() => {
  clearTimers()
  stopWhiteFlash()
  stopBlackFade()
  stopIntro()
  if (voiceEndTimer) {
    clearTimeout(voiceEndTimer)
    voiceEndTimer = null
  }
  if (currentVoice) {
    currentVoice.pause()
    currentVoice = null
  }
})

const loadStory = async (skipIntro) => {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}json/story/${chapterName.value}.json`)
    storyData.value = await response.json()
    dialogues.value = storyData.value.dialogues || []
    if (storyData.value.background) {
      const bgKey = `/src/assets/say/bg/${storyData.value.background}`
      background.value = bgModules[bgKey] || defaultBg
    }
    isFirstBackground.value = true
    if (skipIntro) {
      whiteOverlayOpacity.value = 0
      isTransitioning.value = false
    } else {
      startIntroTransition()
    }
  } catch (error) {
    console.error('Failed to load story:', error)
  }
}

const startWhiteFlash = (isFirst, customDuration) => {
  stopWhiteFlash()
  whiteFlashState = isFirst ? 'fade-out' : 'fade-in'
  whiteFlashStartTime = null

  if (isFirst) {
    whiteOverlayOpacity.value = 1
  } else {
    whiteOverlayOpacity.value = 0
  }

  const duration = customDuration || (isFirst ? 1000 : 2000)

  const tick = (timestamp) => {
    if (!whiteFlashStartTime) whiteFlashStartTime = timestamp
    const elapsed = timestamp - whiteFlashStartTime
    const progress = Math.min(elapsed / duration, 1)

    if (isFirst) {
      whiteOverlayOpacity.value = 1 - progress
      if (progress >= 1) {
        whiteOverlayOpacity.value = 0
        isTransitioning.value = false
        return
      }
    } else {
      if (progress < 0.25) {
        whiteOverlayOpacity.value = progress / 0.25
      } else if (progress < 0.5) {
        whiteOverlayOpacity.value = 1
      } else {
        whiteOverlayOpacity.value = 1 - ((progress - 0.5) / 0.5)
      }
      if (progress >= 1) {
        whiteOverlayOpacity.value = 0
        isTransitioning.value = false
        return
      }
    }
    whiteFlashRAF = requestAnimationFrame(tick)
  }

  whiteFlashRAF = requestAnimationFrame(tick)
}

const stopWhiteFlash = () => {
  if (whiteFlashRAF) {
    cancelAnimationFrame(whiteFlashRAF)
    whiteFlashRAF = null
  }
  whiteFlashState = null
  whiteFlashStartTime = null
}

const stopBlackFade = () => {
  if (blackFadeRAF) {
    cancelAnimationFrame(blackFadeRAF)
    blackFadeRAF = null
  }
}

const stopIntro = () => {
  if (introTimer) {
    clearTimeout(introTimer)
    introTimer = null
  }
}

const startIntroTransition = () => {
  const intro = storyData.value?.intro
  const type = intro?.type || 'fade-white'
  const duration = intro?.duration || 1000
  introType.value = type
  introDuration.value = duration
  isTransitioning.value = true

  if (type === 'blinds-black') {
    whiteOverlayOpacity.value = 0
    blindsColumns.value = intro?.columns || 12
    blindsRows.value = intro?.rows || 8
    startBlindsTransition(duration)
  } else if (type === 'vertical-blinds-black') {
    whiteOverlayOpacity.value = 0
    blindsColumns.value = intro?.columns || 90
    blindsRows.value = 1
    startBlindsTransition(duration)
  } else {
    startWhiteFlash(true, duration)
  }
}

const startBlindsTransition = (duration) => {
  stopIntro()
  introTimer = setTimeout(() => {
    isTransitioning.value = false
    introTimer = null
  }, duration + 100)
}

const executeEndingAction = (ending) => {
  if (!ending) {
    router.push('/prepare-screen')
    return
  }
  if (ending.type === 'navigate') {
    router.push(ending.target || '/prepare-screen')
  }
}

const handleStoryEnd = () => {
  const ending = storyData.value?.ending
  if (!ending || !ending.transition) {
    executeEndingAction(ending)
    return
  }

  if (ending.transition === 'fade-black') {
    const duration = ending.duration || 2000
    let startTime = null
    blackOverlayOpacity.value = 0

    const tick = (timestamp) => {
      if (!startTime) startTime = timestamp
      const elapsed = timestamp - startTime
      const progress = Math.min(elapsed / duration, 1)
      blackOverlayOpacity.value = progress
      if (progress >= 1) {
        blackOverlayOpacity.value = 1
        executeEndingAction(ending)
        return
      }
      blackFadeRAF = requestAnimationFrame(tick)
    }
    blackFadeRAF = requestAnimationFrame(tick)
  } else {
    executeEndingAction(ending)
  }
}

const applyBackgroundChange = (bgFilename, transition) => {
  const bgKey = `/src/assets/say/bg/${bgFilename}`
  const newBg = bgModules[bgKey]
  if (!newBg) return

  isTransitioning.value = true

  if (transition) {
    bgPanType.value = transition.type || ''
    bgPanDuration.value = transition.duration || 1
  } else {
    bgPanType.value = ''
    bgPanDuration.value = 1
  }

  stopWhiteFlash()
  whiteOverlayOpacity.value = 0
  whiteFlashState = 'fade-in-fast'
  whiteFlashStartTime = null

  const duration = 2000
  const switchPoint = 0.25

  const tick = (timestamp) => {
    if (!whiteFlashStartTime) whiteFlashStartTime = timestamp
    const elapsed = timestamp - whiteFlashStartTime
    const progress = Math.min(elapsed / duration, 1)

    if (progress < switchPoint) {
      whiteOverlayOpacity.value = progress / switchPoint
    } else if (progress === switchPoint || (whiteFlashStartTime && elapsed >= duration * switchPoint && elapsed < duration * switchPoint + 16)) {
      background.value = newBg
      whiteOverlayOpacity.value = 1
    }

    if (progress >= switchPoint && progress < 0.5) {
      whiteOverlayOpacity.value = 1
    } else if (progress >= 0.5) {
      whiteOverlayOpacity.value = 1 - ((progress - 0.5) / 0.5)
    }

    if (progress >= 1) {
      whiteOverlayOpacity.value = 0
      isTransitioning.value = false
      return
    }
    whiteFlashRAF = requestAnimationFrame(tick)
  }

  whiteFlashRAF = requestAnimationFrame(tick)
}

const playVoice = (voiceFile) => {
  if (!voiceFile) {
    voiceAutoReady.value = true
    tryAutoAdvance()
    return
  }
  if (currentVoice) {
    currentVoice.pause()
    currentVoice = null
  }
  const voicePath = `${import.meta.env.BASE_URL}audio/story/${chapterName.value}/${voiceFile}`
  currentVoice = new Audio(voicePath)
  currentVoice.volume = 1
  currentVoice.onended = () => {
    voiceEndTimer = setTimeout(() => {
      voiceAutoReady.value = true
      tryAutoAdvance()
    }, 2000)
  }
  currentVoice.play()
}

const playDialogueBgm = (bgmFile) => {
  if (!bgmFile) return
  playBgm(`${import.meta.env.BASE_URL}audio/bgm/${bgmFile}`)
}

const startDialogue = (index) => {
  if (index >= dialogues.value.length) {
    handleStoryEnd()
    return
  }

  currentIndex.value = index
  const dialogue = dialogues.value[index]
  fullText.value = dialogue.text
  displayedText.value = ''
  isTyping.value = true

  resetAutoConditions()

  if (dialogue.background) {
    applyBackgroundChange(dialogue.background, dialogue.bgTransition || null)
  }

  if (dialogue.character && dialogue.characterImage) {
    currentCharacter.value = {
      name: dialogue.character,
      image: dialogue.characterImage,
      position: dialogue.characterPosition || 'center'
    }
    loadCharacterImage(dialogue.character, dialogue.characterImage)
  } else {
    currentCharacter.value = null
  }

  clearTimers()

  playVoice(dialogue.voice || null)

  if (dialogue.bgm) {
    playDialogueBgm(dialogue.bgm)
  }

  if (isSkipActive.value) {
    displayedText.value = fullText.value
    isTyping.value = false
    setTimeout(() => nextDialogue(), 100)
  } else {
    startTypewriter()
  }
}

const loadCharacterImage = (characterName, imageName) => {
  try {
    const key = `/src/assets/character/${characterName}/${imageName}`
    const imageSrc = characterModules[key]
    if (currentCharacter.value && imageSrc) {
      currentCharacter.value.imageSrc = imageSrc
    }
  } catch (error) {
    console.error('Failed to load character image:', error)
  }
}

const startTypewriter = () => {
  let charIndex = 0
  displayedText.value = ''

  const typeChar = () => {
    if (charIndex < fullText.value.length) {
      displayedText.value += fullText.value[charIndex]
      charIndex++
      const speed = isSkipActive.value ? 10 : 50
      typewriterTimer = setTimeout(typeChar, speed)
    } else {
      isTyping.value = false
      if (isAutoActive.value) {
        autoTimer = setTimeout(() => {
          textAutoReady.value = true
          tryAutoAdvance()
        }, 2000)
      }
    }
  }

  typeChar()
}

const handleClick = () => {
  if (isTyping.value) {
    completeText()
  } else {
    nextDialogue()
  }
}

const completeText = () => {
  clearTimers()
  displayedText.value = fullText.value
  isTyping.value = false
  if (isAutoActive.value) {
    autoTimer = setTimeout(() => {
      textAutoReady.value = true
      tryAutoAdvance()
    }, 2000)
  }
}

const nextDialogue = () => {
  clearTimers()
  if (currentVoice) {
    currentVoice.pause()
    currentVoice = null
  }
  if (currentIndex.value + 1 < dialogues.value.length) {
    startDialogue(currentIndex.value + 1)
  } else {
    handleStoryEnd()
  }
}

const clearTimers = () => {
  if (typewriterTimer) {
    clearTimeout(typewriterTimer)
    typewriterTimer = null
  }
  if (autoTimer) {
    clearTimeout(autoTimer)
    autoTimer = null
  }
  if (voiceEndTimer) {
    clearTimeout(voiceEndTimer)
    voiceEndTimer = null
  }
}

const handleAutoToggle = (active) => {
  isAutoActive.value = active
  if (active && !isTyping.value) {
    textAutoReady.value = true
    if (!currentVoice || currentVoice.ended) {
      voiceAutoReady.value = true
    }
    tryAutoAdvance()
  } else if (!active) {
    if (autoTimer) {
      clearTimeout(autoTimer)
      autoTimer = null
    }
  }
}

const handleSkipToggle = (active) => {
  isSkipActive.value = active
  if (active && isTyping.value) {
    completeText()
    setTimeout(() => nextDialogue(), 100)
  }
}

const handleTitle = () => {
  stopBgm()
  router.push('/start-screen')
}

const handleQuit = () => {
  window.close()
}

const currentSpeaker = computed(() => {
  if (currentIndex.value < dialogues.value.length) {
    return dialogues.value[currentIndex.value].speaker || ''
  }
  return ''
})

const bgPanStyle = computed(() => {
  if (!bgPanType.value) return {}
  const duration = bgPanDuration.value
  return { animation: `${bgPanType.value} ${duration}s ease-in-out forwards` }
})

const blindsPerBlock = computed(() => Math.max(Math.floor(introDuration.value * 0.4), 200))

const blindsBlocks = computed(() => {
  if (introType.value !== 'blinds-black' && introType.value !== 'vertical-blinds-black') return []
  const cols = blindsColumns.value
  const rows = blindsRows.value
  const totalStagger = Math.max(introDuration.value - blindsPerBlock.value, 0)
  const blocks = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const delay = cols > 1 ? (c / (cols - 1)) * totalStagger : 0
      blocks.push({ delay })
    }
  }
  return blocks
})

const blindsGridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${blindsColumns.value}, 1fr)`,
  gridTemplateRows: `repeat(${blindsRows.value}, 1fr)`
}))
</script>

<template>
  <div class="say-page" @click="handleClick">
    <div class="background-layer">
      <img :src="background" alt="Background" class="bg-image" :style="bgPanStyle" />
    </div>

    <div class="white-overlay" :style="{ opacity: whiteOverlayOpacity }"></div>

    <div class="black-overlay" :style="{ opacity: blackOverlayOpacity }"></div>

    <div
      v-if="(introType === 'blinds-black' || introType === 'vertical-blinds-black') && isTransitioning"
      class="blinds-overlay"
      :style="blindsGridStyle"
    >
      <div
        v-for="(block, i) in blindsBlocks"
        :key="i"
        :class="introType === 'vertical-blinds-black' ? 'blinds-strip' : 'blinds-block'"
        :style="{
          animationDelay: block.delay + 'ms',
          animationDuration: blindsPerBlock + 'ms'
        }"
      ></div>
    </div>

    <div class="character-layer" :class="{ 'hidden-during-transition': isTransitioning }">
      <transition name="character-fade">
        <img
          v-if="currentCharacter && currentCharacter.imageSrc"
          :src="currentCharacter.imageSrc"
          :alt="currentCharacter.name"
          :class="['character-image', `position-${currentCharacter.position}`]"
        />
      </transition>
    </div>

    <div class="text-box-overlay" :class="{ 'hidden-during-transition': isTransitioning }">
      <div class="text-box-container">
        <div class="speaker-wrapper" :class="{ 'empty-speaker': !currentSpeaker }">
          <div class="speaker-name">
            {{ currentSpeaker }}
          </div>
          <img
            v-if="currentSpeaker"
            :src="speakerFooterIcon"
            alt="Speaker Decoration"
            class="speaker-footer-icon"
          />
        </div>
        <div class="text-content">
          <span v-html="displayedText"></span>
        </div>
        <img
          v-if="!isTyping && !isTransitioning"
          :src="butterflyIcon"
          alt="Next"
          class="butterfly-icon"
        />
        <div class="footer-control-wrapper">
          <FooterControl
            @auto-toggle="handleAutoToggle"
            @skip-toggle="handleSkipToggle"
            @title="handleTitle"
            @quit="handleQuit"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.say-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  user-select: none;
}

.background-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
  pointer-events: none;
}

.white-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #ffffff;
  z-index: 5;
  pointer-events: none;
}

.black-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #000000;
  z-index: 6;
  pointer-events: none;
}

.blinds-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 7;
  display: grid;
  gap: 0;
  pointer-events: none;
}

.blinds-block {
  background: #000000;
  transform-origin: top center;
  animation-name: blindsVanish;
  animation-timing-function: ease-in-out;
  animation-fill-mode: forwards;
}

.blinds-strip {
  background: #000000;
  transform-origin: right center;
  animation-name: blindsStripVanish;
  animation-timing-function: ease-in-out;
  animation-fill-mode: forwards;
}

@keyframes blindsVanish {
  0% {
    transform: scaleY(1);
  }
  100% {
    transform: scaleY(0);
  }
}

@keyframes blindsStripVanish {
  0% {
    transform: scaleX(1);
  }
  100% {
    transform: scaleX(0);
  }
}

.hidden-during-transition {
  opacity: 0 !important;
  pointer-events: none !important;
}

@keyframes pan-down {
  0% {
    object-position: center 0%;
  }
  100% {
    object-position: center 100%;
  }
}

@keyframes pan-up {
  0% {
    object-position: center 100%;
  }
  100% {
    object-position: center 0%;
  }
}

@keyframes pan-left {
  0% {
    object-position: 100% center;
  }
  100% {
    object-position: 0% center;
  }
}

@keyframes pan-right {
  0% {
    object-position: 0% center;
  }
  100% {
    object-position: 100% center;
  }
}

.character-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.character-image {
  max-height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
}

.character-image.position-left {
  position: absolute;
  left: 10%;
}

.character-image.position-right {
  position: absolute;
  right: 10%;
}

.character-image.position-center {
  position: relative;
}

.character-fade-enter-active {
  animation: characterFadeIn 0.5s ease-out;
}

.character-fade-leave-active {
  animation: characterFadeOut 0.3s ease-in;
}

@keyframes characterFadeIn {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes characterFadeOut {
  0% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(-20px);
  }
}

.text-box-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 4;
  display: flex;
  justify-content: center;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.text-box-container {
  width: 100%;
  height: 300px;
  position: relative;
  background: linear-gradient(
    to bottom,
    #40b4a600 0%,
    rgba(64, 180, 166, 0.03) 8%,
    rgba(64, 180, 166, 0.16) 20%,
    rgba(64, 180, 166, 0.30) 40%,
    rgba(64, 180, 166, 0.30) 50%,
    rgba(64, 180, 166, 0.30) 60%,
    rgba(64, 180, 166, 0.16) 80%,
    rgba(64, 180, 166, 0.03) 92%,
    rgba(64, 180, 166, 0) 100%
  ),
  linear-gradient(
    to right,
    rgba(64, 180, 166, 0) 0%,
    rgba(64, 180, 166, 0.14) 5%,
    rgba(64, 180, 166, 0.28) 15%,
    rgba(64, 180, 166, 0.31) 35%,
    rgba(64, 180, 166, 0.32) 50%,
    rgba(64, 180, 166, 0.31) 65%,
    rgba(64, 180, 166, 0.28) 85%,
    rgba(64, 180, 166, 0.14) 95%,
    rgba(64, 180, 166, 0) 100%
  );
  border-radius: 16px 16px 0 0;
  padding: 2% 20% 0 20%;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
}

.speaker-wrapper {
  width: 30%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 1.8rem;
  margin-bottom: 1rem;
  flex-shrink: 0;
}

.speaker-wrapper.empty-speaker {
  visibility: hidden;
}

.speaker-name {
  color: #ffffff;
  font-size: 1.8rem;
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
  letter-spacing: 0.05em;
}

.speaker-footer-icon {
  height: 1.5rem;
  width: auto;
  margin-top: -0.6rem;
  object-fit: contain;
  filter: drop-shadow(0 0 4px rgba(64, 180, 166, 0.5));
}

.text-content {
  color: #ffffff;
  font-size: 1.8rem;
  line-height: 1.1;
  text-shadow: 
  -1px -1px 0 #000,  
  1px -1px 0 #000,
  -1px 1px 0 #000,
  1px 1px 0 #000,
  0 -1px 0 #000,
  0 1px 0 #000,
  -1px 0 0 #000,
  1px 0 0 #000;
}

.butterfly-icon {
  position: absolute;
  bottom: 4rem;
  right: 20%;
  width: 32px;
  height: auto;
  animation: butterflyFlap 2s ease-in-out infinite;
  filter: drop-shadow(0 0 6px rgba(64, 180, 166, 0.6));
  pointer-events: none;
}

@keyframes butterflyFlap {
  0%, 100% {
    transform: scaleX(1);
  }
  50% {
    transform: scaleX(0.05);
  }
}

.footer-control-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: auto;
  padding-top: 0.5rem;
}
</style>