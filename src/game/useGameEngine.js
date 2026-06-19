import { ref, reactive } from 'vue'
import { Character, createHAIRI, createTENZEN, CHARACTER_AUDIO_COUNTS, CHARACTER_DIALOG_DATA } from './Character'

import excellentFont from '@/assets/match_playing/font/hit_rating/excellent_font.png'
import greatFont from '@/assets/match_playing/font/hit_rating/great_font.png'
import goodFont from '@/assets/match_playing/font/hit_rating/good_font.png'
import missFont from '@/assets/match_playing/font/hit_rating/miss_font.png'

const BASE_TRAVEL_TIME = 1200 // 基础球移动数值
const MIN_TRAVEL_TIME = 300 // 最小移动数值
const SPEED_INCREMENT = 400 // 移动数值的增量
const MAX_CURRENT_SPEED = 4.0 // 最大球速
const CURRENT_SPEED_INCREASE_STEP = 0.8 // 单次击球后增加球速
const EXCELLENT_WINDOW = 180 // 这三个都是xxx ms内对击球评分的判定
const GREAT_WINDOW = 400
const GOOD_WINDOW = 600
const MISS_GRACE = 350 // 球过了的期限值
const DOMAIN_MAX_ROUNDS = 15 // 领域持续回合
const BREAK_MODE_ROUNDS = 10 // 球拍掉了持续回合数
const DOMAIN_FIXED_HEAL = 8 // 【韧性恢复领域】增加的韧性数量
const BREAK_MAX = 100 // 韧性条最大值

const OPPONENT_MIN_MISS = 0.9 // 1-x：对手至少MISS的概率（为1则代表有可能不会miss）
const OPPONENT_SUPER_MIN_HITS = 5 // 对手super hit前5次不触发
const OPPONENT_SUPER_MAX_HITS = 15 // 对手super hit第15次必触发
const OPPONENT_SUPER_CHANCE_PER_HIT = 0.1 // 每次击球增加10%概率触发super hit

const DIFFICULTY_MISS_CHANCE = {
  free: 0.35,
  challenge: 0.18,
  despair: 0.08
}

const DIFFICULTY_BREAK_MISS_CHANCE = {
  free: 0.7,
  challenge: 0.55,
  despair: 0.4
}

const AUDIO_BASE = import.meta.env.BASE_URL + 'audio/pingpong/'

function playHitSound(quality) {
  const audio = new Audio(AUDIO_BASE + quality + '.ogg')
  audio.volume = 0.8
  audio.play().catch(() => {})
}

function playCharacterSound(characterId, type) {
  const counts = CHARACTER_AUDIO_COUNTS[characterId]
  if (!counts || !counts[type] || counts[type] <= 0) return -1
  const index = Math.floor(Math.random() * counts[type])
  const audio = new Audio(AUDIO_BASE + 'character/' + characterId + '/' + type + (index + 1) + '.ogg')
  audio.volume = 1
  audio.play().catch(() => {})
  return index
}

export function useGameEngine(mode, partnerId) {
  const player = reactive(createHAIRI())
  const opponent = reactive(new Character(partnerId || 'TENZEN', partnerId || 'TENZEN', false))

  const ball = reactive({
    x: 50,
    y: 10,
    visible: false,
    moving: false,
    transitionDuration: 0,
    targetHitIndex: -1
  })

  const hitPointCount = ref(3)
  const hitPointIconType = ref('tap')
  const activeHitIndex = ref(-1)
  const hitPointStages = reactive([0, 0, 0, 0, 0])
  const opponentSuperCount = ref(0)

  const rallyCount = ref(0)
  const currentSpeed = ref(1.0)
  const roundResolved = ref(false)
  const roundInProgress = ref(false)

  const feedbacks = reactive([])
  let feedbackIdCounter = 0

  const domainActive = ref(false)
  const domainActivator = ref(null)
  const domainRoundsRemaining = ref(0)

  const gameOver = ref(false)
  const showKo = ref(false)
  const playerWon = ref(false)

  const superHitTitle = reactive({
    visible: false,
    text: '',
    isRedBg: true
  })

  const showingEffect = reactive({
    visible: false,
    isPlayer: true
  })

  const dialog = reactive({
    visible: false,
    characterId: '',
    text: '',
    expression: '',
    isPlayer: true
  })
  let dialogTimeout = null

  function showDialog(characterId, type, index, isPlayer) {
    const data = CHARACTER_DIALOG_DATA[characterId]
    if (!data || !data[type] || index < 0 || index >= data[type].length) return
    const entry = data[type][index]
    if (dialogTimeout) clearTimeout(dialogTimeout)
    dialog.visible = true
    dialog.characterId = characterId
    dialog.text = entry.text
    dialog.expression = entry.expression
    dialog.isPlayer = isPlayer
    dialogTimeout = setTimeout(() => {
      dialog.visible = false
    }, 2000)
  }

  let roundStartTime = 0
  let travelDuration = 0
  let missTimeoutId = null
  let onBallReturnedCallback = null

  const hitPointPositions3 = [
    { x: 31, y: 51 },
    { x: 50, y: 51 },
    { x: 69, y: 51 }
  ]

  const hitPointPositions5 = [
    { x: 18, y: 55 },
    { x: 34, y: 55 },
    { x: 50, y: 55 },
    { x: 66, y: 55 },
    { x: 82, y: 55 }
  ]

  function getHitPointCount() {
    return opponent.inDomainMode ? 5 : 3
  }

  function getHitPointPositions() {
    return opponent.inDomainMode ? hitPointPositions5 : hitPointPositions3
  }

  function getHitPointX(index) {
    const positions = getHitPointPositions()
    if (index >= 0 && index < positions.length) {
      return positions[index].x
    }
    return 50
  }

  function getHitPointY(index) {
    if (index != null) {
      const positions = getHitPointPositions()
      if (index >= 0 && index < positions.length) {
        return positions[index].y
      }
    }
    return 55
  }

  function getRandomSpawnX() {
    const minX = 12.5
    const maxX = 87.5
    return minX + Math.random() * (maxX - minX)
  }

  function getRandomSpawnY() {
    return 8 + Math.random() * 12
  }

  function getRandomTargetIndex() {
    const count = getHitPointCount()
    return Math.floor(Math.random() * count)
  }

  function clearAllTimeouts() {
    if (missTimeoutId) { clearTimeout(missTimeoutId); missTimeoutId = null }
  }

  function addFeedbackImage(src, x, y) {
    const id = feedbackIdCounter++
    feedbacks.push({ id, src, x, y })
    setTimeout(() => {
      const idx = feedbacks.findIndex(f => f.id === id)
      if (idx !== -1) feedbacks.splice(idx, 1)
    }, 1000)
  }

  function getTravelDuration() {
    return Math.max(MIN_TRAVEL_TIME, BASE_TRAVEL_TIME - (currentSpeed.value - 1) * SPEED_INCREMENT)
  }

  function startBallAnimation(fromX, fromY, toX, toY) { // 这里管理球的移动动画
    ball.transitionDuration = 0
    ball.x = fromX
    ball.y = fromY
    ball.visible = true
    ball.moving = false

    const pingAudio = new Audio(AUDIO_BASE + 'ping.ogg')
    pingAudio.volume = 0.6
    pingAudio.play().catch(() => {})

    setTimeout(() => {
      const pongAudio = new Audio(AUDIO_BASE + 'pong.ogg')
      pongAudio.volume = 0.6
      pongAudio.play().catch(() => {})
    }, travelDuration / 2)

    requestAnimationFrame(() => { // 嵌套两层是为了分两帧，这样才能让浏览器感知到动画效果，如果都在同一帧里做完，浏览器只看到最终状态，球就直接闪现到目标点，没有动画
      requestAnimationFrame(() => {
        ball.transitionDuration = travelDuration
        ball.x = toX
        ball.y = toY
        ball.moving = true
      })
    })
  }

  function processMiss(wrongIndex = null) {
    // if (roundResolved.value) return 注意在processHit中已经对roundResolved完成标记了，这里检测的话导致提前点击跳过miss的处理
    roundResolved.value = true
    clearAllTimeouts()

    const resetIndex = wrongIndex !== null ? wrongIndex : ball.targetHitIndex
    hitPointStages[resetIndex] = 0

    const damage = Math.max(3, Math.round(currentSpeed.value * 4))
    const actualDamage = player.damageHp(damage)
    player.addEnergy(actualDamage)
    currentSpeed.value = 1.0
    rallyCount.value = 0

    const displayX = wrongIndex !== null ? getHitPointX(wrongIndex) : getHitPointX(ball.targetHitIndex)
    addFeedbackImage(missFont, displayX, getHitPointY(wrongIndex))
    playHitSound('miss')

    ball.visible = false
    roundInProgress.value = false

    processBreakModes()
    checkGameOver()

    // 开发调试页面用，后面记得还原
    // if (!gameOver.value) {
    //   setTimeout(() => serveBall(), 600)
    // }
  }

  function processHit(quality) {
    if (roundResolved.value) return
    roundResolved.value = true
    clearAllTimeouts()

    const hitIndex = ball.targetHitIndex
    const isSuper = hitPointStages[hitIndex] >= 4
    let speedStep = CURRENT_SPEED_INCREASE_STEP
    
    // 成功击球升级阶段（最高4）
    if (quality !== 'miss' && hitPointStages[hitIndex] < 4) {
      hitPointStages[hitIndex]++
    }
    
    if(isSuper) {
      speedStep *= 2// super击球会将增球速增加一倍
      hitPointStages[hitIndex] = 0 // 重置击球图标阶段
      showSuperHitTitle('玩家的super hit！', true, true)
    }

    const hitX = getHitPointX(hitIndex)
    const hitY = getHitPointY(hitIndex)

    if (quality !== 'miss') { // 对话框和音频显示
      const idx = playCharacterSound(player.id, 'common')
      showDialog(player.id, 'common', idx, true)
    }

    if (quality === 'excellent') {
      const effectiveQuality = player.inBreakMode ? 'great' : 'excellent'

      if (effectiveQuality === 'excellent') {
        addFeedbackImage(excellentFont, hitX, hitY)
        playHitSound('excellent')
        player.addEnergy(currentSpeed.value * 10)

        if (player.inDomainMode) {
          player.healBreak(DOMAIN_FIXED_HEAL)
        } else {
          player.damageBreak(Math.round(currentSpeed.value * 2.5))
        }

        returnBallToOpponent()

        const baseMissChance = opponent.inBreakMode
          ? DIFFICULTY_BREAK_MISS_CHANCE[mode]
          : DIFFICULTY_MISS_CHANCE[mode]
        const missChance = baseMissChance + currentSpeed.value * 0.05
        const opponentMisses = Math.random() < Math.min(missChance, )

        handleOpponentReturn(speedStep, opponentMisses, 5)
      } else {
        // 在无球拍状态excellent降级为great
        addFeedbackImage(greatFont, hitX, hitY)
        playHitSound('great')
        player.addEnergy(currentSpeed.value * 10)
        player.damageBreak(Math.round(currentSpeed.value * 5))

        returnBallToOpponent()
        handleOpponentReturn(speedStep)
      }
    } else if (quality === 'great') {
      addFeedbackImage(greatFont, hitX, hitY)
      playHitSound('great')
      player.addEnergy(currentSpeed.value * 10)
      player.damageBreak(Math.round(currentSpeed.value * 5))

      returnBallToOpponent()
      handleOpponentReturn(speedStep)
    } else if (quality === 'good') {
      addFeedbackImage(goodFont, hitX, hitY)
      playHitSound('good')
      // GOOD: 效果类似great但是能量条不增加
      player.damageBreak(Math.round(currentSpeed.value * 5))

      returnBallToOpponent()
      handleOpponentReturn(speedStep)
    } else if (quality === 'miss') {
      processMiss()
    }
  }

  function handleOpponentReturn(speedStep, opponentMisses = false, breakMultiplier = 2.5) { // 对面击球判定方法
    onBallReturnedCallback = () => {
      if (opponentMisses) {
        opponent.damageHp(Math.round(currentSpeed.value * 4))
        currentSpeed.value = 1.0
        rallyCount.value = 0
        resetOpponentSuperCount()
      } else {
        const isOpponentSuper = checkOpponentSuperHit()
        if (isOpponentSuper) {
          speedStep *= 2
          showSuperHitTitle('对手的super hit！', false, false)
          resetOpponentSuperCount()
        }
        opponent.damageBreak(Math.round(currentSpeed.value * breakMultiplier))
        currentSpeed.value = Math.min(currentSpeed.value + speedStep, MAX_CURRENT_SPEED)
        rallyCount.value++
      }
      processBreakModes()
      checkGameOver()
      if (!gameOver.value) {
        setTimeout(() => serveBall(), 600) // 调用对方击球函数
      }
    }
  }

  function returnBallToOpponent() {
    const fromX = ball.x
    const fromY = ball.y
    const toX = getRandomSpawnX()
    const toY = getRandomSpawnY()
    const returnDuration = Math.max(200, travelDuration * 0.6)

    ball.transitionDuration = 0
    ball.x = fromX
    ball.y = fromY
    ball.moving = false

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ball.transitionDuration = returnDuration
        ball.x = toX
        ball.y = toY
        ball.moving = true
        setTimeout(() => {
          ball.visible = false
          ball.moving = false
          if (onBallReturnedCallback) {
            const cb = onBallReturnedCallback
            onBallReturnedCallback = null
            cb()
          }
        }, returnDuration)
      })
    })
  }

  function serveBall() { // 对方打回球
    if (gameOver.value) return
    clearAllTimeouts()
    roundResolved.value = false
    roundInProgress.value = true

    const count = getHitPointCount()
    hitPointCount.value = count
    const targetIndex = getRandomTargetIndex()
    ball.targetHitIndex = targetIndex
    activeHitIndex.value = targetIndex

    // 发球时对话框和音频显示
    const idx = playCharacterSound(opponent.id, 'common')
    showDialog(opponent.id, 'common', idx, false)

    travelDuration = getTravelDuration()
    const spawnX = getRandomSpawnX()
    const spawnY = getRandomSpawnY()
    const targetX = getHitPointX(targetIndex)
    const targetY = getHitPointY(targetIndex)

    roundStartTime = Date.now()
    startBallAnimation(spawnX, spawnY, targetX, targetY)

    missTimeoutId = setTimeout(() => {
      processMiss()
    }, travelDuration + MISS_GRACE)
  }

  function onHitPointClick(index) {
    if (!roundInProgress.value || roundResolved.value) return

    if (index !== ball.targetHitIndex) {
      processMiss(index)
      return
    }

    const elapsed = Date.now() - roundStartTime
    const diff = travelDuration - elapsed

    if (Math.abs(diff) <= EXCELLENT_WINDOW) {
      processHit('excellent')
    } else if (Math.abs(diff) <= GREAT_WINDOW) {
      processHit('great')
    } else if (Math.abs(diff) <= GOOD_WINDOW) {
      processHit('good')
    } else {
      processHit('miss')
    }
  }

  function processBreakModes() {
    if (player.inBreakMode) {
      player.breakRoundsRemaining--
      if (player.breakRoundsRemaining <= 0) {
        player.inBreakMode = false
        player.breakGauge = BREAK_MAX
        hitPointIconType.value = 'tap'
      }
    }

    if (opponent.inBreakMode) {
      opponent.breakRoundsRemaining--
      if (opponent.breakRoundsRemaining <= 0) {
        opponent.inBreakMode = false
        opponent.breakGauge = BREAK_MAX
      }
    }

    if (player.isBreakZero() && !player.inBreakMode) {
      player.inBreakMode = true
      player.breakRoundsRemaining = BREAK_MODE_ROUNDS
      hitPointIconType.value = 'hand'
    }

    if (opponent.isBreakZero() && !opponent.inBreakMode) {
      opponent.inBreakMode = true
      opponent.breakRoundsRemaining = BREAK_MODE_ROUNDS
    }

    checkDomainActivation()
    updateDomainRounds()
  }

  function checkDomainActivation() {
    if (!domainActive.value) {
      if (player.isEnergyFull()) {
        activateDomain('player')
      } else if (opponent.isEnergyFull()) {
        activateDomain('opponent')
      }
    }
  }

  function activateDomain(activator) {
    domainActive.value = true
    domainActivator.value = activator
    domainRoundsRemaining.value = DOMAIN_MAX_ROUNDS

    if (activator === 'player') {
      player.inDomainMode = true
      opponent.energyFrozen = true
      player.consumeEnergy()
    } else {
      opponent.inDomainMode = true
      player.energyFrozen = true
      opponent.consumeEnergy()
    }
  }

  function updateDomainRounds() {
    if (!domainActive.value) return
    domainRoundsRemaining.value--
    if (domainRoundsRemaining.value <= 0) {
      deactivateDomain()
    }
  }

  function deactivateDomain() {
    domainActive.value = false
    const activator = domainActivator.value
    domainActivator.value = null

    if (activator === 'player') {
      player.inDomainMode = false
      opponent.energyFrozen = false
    } else {
      opponent.inDomainMode = false
      player.energyFrozen = false
    }
  }

  function checkGameOver() {
    if (player.isDefeated()) {
      endGame(false)
    } else if (opponent.isDefeated()) {
      endGame(true)
    }
  }

  function endGame(won) {
    gameOver.value = true
    showKo.value = true
    playerWon.value = won
    clearAllTimeouts()
    ball.visible = false
    ball.moving = false
    roundInProgress.value = false
  }

  function getKoRoute() {
    return playerWon.value ? '/final-screen?success=true' : '/final-screen?success=false'
  }

  function showSuperHitTitle(text, isRedBg, isPlayer) {
    superHitTitle.text = text
    superHitTitle.isRedBg = isRedBg
    superHitTitle.visible = true

    showingEffect.visible = true
    showingEffect.isPlayer = isPlayer

    setTimeout(() => {
      superHitTitle.visible = false
      showingEffect.visible = false
    }, 2000)
  }

  function checkOpponentSuperHit() {
    opponentSuperCount.value++
    if (opponentSuperCount.value < OPPONENT_SUPER_MIN_HITS) return false
    if (opponentSuperCount.value >= OPPONENT_SUPER_MAX_HITS) return true
    const chance = (opponentSuperCount.value - OPPONENT_SUPER_MIN_HITS + 1) * OPPONENT_SUPER_CHANCE_PER_HIT
    return Math.random() < chance
  }

  function resetOpponentSuperCount() {
    const roll = Math.random()
    if (roll < 1 / 3) {
      opponentSuperCount.value = 0
    } else if (roll < 2 / 3) {
      opponentSuperCount.value = Math.floor(opponentSuperCount.value / 2)
    }
  }

  function init() {
    player.reset()
    opponent.reset()
    rallyCount.value = 0
    currentSpeed.value = 1.0
    roundResolved.value = false
    roundInProgress.value = false
    gameOver.value = false
    showKo.value = false
    playerWon.value = false
    domainActive.value = false
    domainActivator.value = null
    domainRoundsRemaining.value = 0
    hitPointCount.value = 3
    hitPointIconType.value = 'tap'
    activeHitIndex.value = -1
    hitPointStages.splice(0, hitPointStages.length, 0, 0, 0, 0, 0)
    opponentSuperCount.value = 0
    feedbacks.length = 0
    ball.visible = false
    ball.moving = false
    dialog.visible = false
    if (dialogTimeout) { clearTimeout(dialogTimeout); dialogTimeout = null }
  }

  return {
    player,
    opponent,
    ball,
    hitPointCount,
    hitPointIconType,
    hitPointStages,
    opponentSuperCount,
    activeHitIndex,
    rallyCount,
    currentSpeed,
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
  }
}