import { ref, reactive } from 'vue'
import { Character, createHAIRI, CHARACTER_NAME } from './Character'

import {
  BASE_TRAVEL_TIME,
  MIN_TRAVEL_TIME,
  SPEED_INCREMENT,
  MAX_CURRENT_SPEED,
  NORMAL_HIT_SPEED,
  SUPER_RALLY_START_SPEED,
  SUPER_RALLY_SPEED_STEP,
  EXCELLENT_WINDOW,
  GREAT_WINDOW,
  GOOD_WINDOW,
  MISS_GRACE,
  SUPER_HIT_STAGE,
  SUPER_HIT_SERVE_DELAY,
  MISS_HIT_SERVE_DELAY,
  PLAYER_SERVE_FONT_DURATION,
  PLAYER_SERVE_TOSS_HEIGHT,
  HIT_ENERGY_MULTIPLIER,
  MISS_ENERGY_RATIO,
  DIFFICULTY_MISS_CHANCE,
  DIFFICULTY_BREAK_MISS_CHANCE,
  OPPONENT_GRACE_ROUNDS,
  HIT_FEEDBACK,
  HIT_FONTS,
  HIT_POINTS_NORMAL,
  HIT_POINTS_DOMAIN,
  HIT_POINT_LAYOUT_CHANGE_CHANCE,
  BALL_SCALE_NEAR,
  DOMAIN_ACTIVE_DELAY,
  DESPERATION_ACTIVE_DELAY
} from './constants'

import {
  playHitSound,
  playSuperHitSound,
  playSuperReadySound,
  playCharacterSound
} from './audio'

import { BallAnimator } from './BallAnimator'
import { UIEffects } from './UIEffects'
import { updateBreakMode } from './breakSystem'
import { DomainSystem } from './domainSystem'
import { DesperationSystem } from './desperationSystem'
import { OpponentAI } from './opponentAI'

// ================================================================
//  游戏引擎主体（编排层）
//  职责：组装各子系统、管理回合流程、协调状态与事件流
// ================================================================

export function useGameEngine(mode, partnerId) {
  // ── 角色 ──
  const player = reactive(createHAIRI())
  const opponent = reactive(new Character(partnerId || 'TENZEN', CHARACTER_NAME[partnerId] || '天善', false))

  // ── 子系统 ──
  const ballAnimator = new BallAnimator(reactive({
    x: 50, y: 10, shadowY: 10, scale: BALL_SCALE_NEAR,
    visible: false, moving: false, transitionDuration: 0, targetHitIndex: -1
  }))
  const ball = ballAnimator.ball

  const ui = new UIEffects()
  const domain = new DomainSystem(player, opponent)
  domain.setShowEffectCallback((characterId, isPlayer) => {
    ui.showDomainEffect(characterId, isPlayer)
  })
  const desperation = new DesperationSystem(player, opponent)
  desperation.setShowEffectCallback((characterId, isPlayer) => {
    ui.showDesperationEffect(characterId, isPlayer)
  })
  const opponentAI = new OpponentAI()

  // ── 击球点 ──
  const hitPointCount = ref(3)
  const hitPointIconType = ref('tap')
  const activeHitIndex = ref(-1) // 和ball.targetHitIndex不同，其职责是为UI层提供高亮的击球图标索引（可被白羽篡改）
  const hitPointStages = reactive([0, 0, 0, 0, 0])
  const currentLayoutIndex = ref(0) // 当前使用的位置组索引
  let lastDomainMode = false // 用于检测领域模式切换时重置位置组

  // ── 回合状态 ──
  const rallyCount = ref(0)
  const totalHits = ref(0) // 累计玩家成功击球数（一方失误后重置，用于开局ai保护判断）
  const currentSpeed = ref(1.0)
  const superRallyActive = ref(false) // 玩家触发 super hit 后进入连击模式，双方击球均为 super，直到一方失误
  const roundResolved = ref(false)
  const roundInProgress = ref(false)

  // ── 胜负 ──
  const gameOver = ref(false)
  const showKo = ref(false)
  const playerWon = ref(false)

  // ── 玩家发球（失误后）──
  const playerServeMode = ref(false)
  const playerServeEffect = reactive({ visible: false })

  // ── 发球暂停（外部 pause/resume 用）──
  const servePaused = ref(false)

  // ── 内部定时器句柄（除白名单外统一由 clearAllTimeouts 回收）──
  let missTimeoutId = null
  let serveTimeoutId = null
  let playerServeEffectTimeout = null
  let returnTimeoutId = null
  let onBallReturnedCallback = null

  // ── 回合计时 ──
  let roundStartTime = 0
  let travelDuration = 0

  // ================================================================
  //  定时器统一管理
  // ================================================================

  function clearAllTimeouts() {
    if (missTimeoutId) { clearTimeout(missTimeoutId); missTimeoutId = null }
    if (serveTimeoutId) { clearTimeout(serveTimeoutId); serveTimeoutId = null }
    if (playerServeEffectTimeout) { clearTimeout(playerServeEffectTimeout); playerServeEffectTimeout = null }
    if (returnTimeoutId) { clearTimeout(returnTimeoutId); returnTimeoutId = null }
    ballAnimator.cancel()
  }

  // ================================================================
  //  击球点辅助
  // ================================================================

  function getHitPointCount() {
    return domain.getOpponentHitPointCount(3)
  }

  function getLayouts() {
    return domain.opponentUseDomainLayouts() ? HIT_POINTS_DOMAIN : HIT_POINTS_NORMAL
  }

  function getHitPointPositions() {
    const layouts = getLayouts()
    return layouts[currentLayoutIndex.value] || layouts[0]
  }

  function getHitPointX(index) {
    // 玩家发球模式下，唯一击球点固定在第一个位置组的中心位置
    if (playerServeMode.value) return HIT_POINTS_NORMAL[0][0].x
    const positions = getHitPointPositions()
    if (index >= 0 && index < positions.length) return positions[index].x
    return 50
  }

  function getHitPointY(index) {
    if (playerServeMode.value) return HIT_POINTS_NORMAL[0][0].y
    if (index != null) {
      const positions = getHitPointPositions()
      if (index >= 0 && index < positions.length) return positions[index].y
    }
    return 55
  }

  // 击球成功后有概率切换到其他位置组
  function maybeChangeLayout() {
    if (Math.random() >= HIT_POINT_LAYOUT_CHANGE_CHANCE) return
    const layouts = getLayouts()
    if (layouts.length <= 1) return
    let newIndex
    do {
      newIndex = Math.floor(Math.random() * layouts.length)
    } while (newIndex === currentLayoutIndex.value)
    currentLayoutIndex.value = newIndex
  }

  // 领域模式切换时重置位置组到第一组
  function checkDomainLayoutReset() {
    const useDomain = domain.opponentUseDomainLayouts()
    if (useDomain !== lastDomainMode) {
      currentLayoutIndex.value = 0
      lastDomainMode = useDomain
    }
  }

  function getRandomSpawnX() {
    return 12.5 + Math.random() * (87.5 - 12.5)
  }

  function getRandomSpawnY() {
    return 8 + Math.random() * 12
  }

  function getRandomTargetIndex() {
    return Math.floor(Math.random() * getHitPointCount())
  }

  // ================================================================
  //  球速与飞行时长
  // ================================================================

  function getTravelDuration() {
    return Math.max(MIN_TRAVEL_TIME, BASE_TRAVEL_TIME - (currentSpeed.value - 1) * SPEED_INCREMENT)
  }

  // ================================================================
  //  回球调度
  // ================================================================

  function returnBallToOpponent() {
    const returnDuration = Math.max(200, travelDuration * 0.6)
    ballAnimator.returnToOpponent(
      ball.x, ball.y,
      getRandomSpawnX(), getRandomSpawnY(),
      returnDuration,
      () => {
        ball.visible = false
        ball.moving = false
        const cb = onBallReturnedCallback
        onBallReturnedCallback = null
        cb?.()
      }
    )
  }

  function triggerReturnBall(isSuper) {
    if (isSuper) {
      returnTimeoutId = setTimeout(() => {
        returnTimeoutId = null
        returnBallToOpponent()
      }, SUPER_HIT_SERVE_DELAY)
    } else {
      returnBallToOpponent()
    }
  }

  // ================================================================
  //  回合流程：发球 → 判定 → 击球 → 失误
  // ================================================================

  // 对手发球（开始一个新回合）
  function serveBall() {
    if (gameOver.value || servePaused.value) return
    clearAllTimeouts()
    roundResolved.value = false
    roundInProgress.value = true

    checkDomainLayoutReset() // 领域模式切换时重置位置组
    hitPointCount.value = getHitPointCount()
    const targetIndex = getRandomTargetIndex()
    ball.targetHitIndex = targetIndex

    // 对手领域技能的发球时效果
    domain.onOpponentServe({
      hitPointCount: hitPointCount.value,
      activeHitIndex: activeHitIndex.value,
      setActiveHitIndex: (idx) => { activeHitIndex.value = idx }
    })

    if (!opponentAI.superAudioPending) {
      const voiceIdx = playCharacterSound(opponent.id, 'common')
      ui.showDialog(opponent.id, 'common', voiceIdx, false)
    }
    opponentAI.superAudioPending = false

    travelDuration = getTravelDuration()
    roundStartTime = Date.now()
    ballAnimator.serve(
      getRandomSpawnX(), getRandomSpawnY(),
      getHitPointX(targetIndex), getHitPointY(targetIndex),
      travelDuration
    )

    missTimeoutId = setTimeout(() => processMiss(), travelDuration + MISS_GRACE)
  }

  // 玩家发球（仅玩家失误后执行）
  function playerServe() {
    ui.dialog.text = '' // 清空对话框文本
    if (gameOver.value || servePaused.value) return
    clearAllTimeouts()
    roundResolved.value = false
    roundInProgress.value = false

    playerServeMode.value = true
    currentLayoutIndex.value = 0 // 玩家发球使用第一个位置组
    hitPointCount.value = 1
    const targetIndex = 0
    ball.targetHitIndex = targetIndex
    activeHitIndex.value = -1 // 重置高亮提示

    playerServeEffect.visible = true

    ball.x = getHitPointX(targetIndex)
    ball.y = getHitPointY(targetIndex)
    ball.shadowY = ball.y
    ball.scale = BALL_SCALE_NEAR
    ball.visible = true
    ball.moving = false

    travelDuration = getTravelDuration()

    if (playerServeEffectTimeout) clearTimeout(playerServeEffectTimeout)
    playerServeEffectTimeout = setTimeout(() => {
      playerServeEffectTimeout = null
      playerServeEffect.visible = false

      roundInProgress.value = true
      roundStartTime = Date.now()

      ballAnimator.toss(ball.x, ball.y, travelDuration, PLAYER_SERVE_TOSS_HEIGHT)

      missTimeoutId = setTimeout(() => processMiss(), travelDuration + MISS_GRACE)
    }, PLAYER_SERVE_FONT_DURATION)
  }

  // 玩家点击击球点
  function onHitPointClick(index) {
    if (!roundInProgress.value || roundResolved.value) return
    if (index !== ball.targetHitIndex) return processMiss(index)

    const diff = travelDuration - (Date.now() - roundStartTime)
    if (Math.abs(diff) <= EXCELLENT_WINDOW) processHit('excellent')
    else if (Math.abs(diff) <= GREAT_WINDOW) processHit('great')
    else if (Math.abs(diff) <= GOOD_WINDOW) processHit('good')
    else processHit('miss')
  }

  // 处理玩家击球
  function processHit(quality) {
    if (roundResolved.value) return
    roundResolved.value = true
    clearAllTimeouts()

    // 玩家发球模式下成功击球后退出
    if (playerServeMode.value) {
      playerServeMode.value = false
      hitPointCount.value = getHitPointCount()
      playerServeEffect.visible = false
    }

    activeHitIndex.value = -1 // 重置高亮提示

    if (quality === 'miss') return processMiss()

    const hitIndex = ball.targetHitIndex
    const isStageSuper = hitPointStages[hitIndex] >= SUPER_HIT_STAGE
    // super rally 期间依旧进行 super hit 判定；判定不是 super 时变为 counter
    const isSuper = isStageSuper
    const isCounter = !isSuper && superRallyActive.value

    // 成功击球升级该点阶段（封顶 SUPER_HIT_STAGE）
    if (hitPointStages[hitIndex] < SUPER_HIT_STAGE) {
      hitPointStages[hitIndex]++
      if (hitPointStages[hitIndex] >= SUPER_HIT_STAGE) {
        playSuperReadySound()
      }
    }

    // 播放角色语音与对话框（super → skill，counter → counter，普通 → common）
    const soundType = isSuper ? 'skill' : (isCounter ? 'counter' : 'common')
    const voiceIdx = playCharacterSound(player.id, soundType)
    ui.showDialog(player.id, soundType, voiceIdx, true)

    // super hit：重置该点阶段、弹出特写、首次触发进入 super rally
    if (isSuper) {
      hitPointStages[hitIndex] = 0
      const title = ui.getSkillTitle(player.id, voiceIdx, `${player.name}把球接回去了！`, 'skill')
      ui.showSuperHitEffect(title, false, true, player.id, voiceIdx, 'skill')
      playSuperHitSound()
      if (!superRallyActive.value) {
        superRallyActive.value = true
        currentSpeed.value = SUPER_RALLY_START_SPEED
      }
    } else if (isCounter) {
      // counter hit：UI 效果类似 super hit，但使用 counter 语音与文本
      const title = ui.getSkillTitle(player.id, voiceIdx, `${player.name}把球接回去了！`, 'counter')
      ui.showSuperHitEffect(title, false, true, player.id, voiceIdx, 'counter')
      playSuperHitSound()
    }

    const effQuality = (quality === 'excellent' && player.inBreakMode) ? 'great' : quality
    totalHits.value++
    applyHitResult(effQuality, isSuper || isCounter, hitIndex)
    updateBreakMode(player, true, hitPointIconType)
    maybeChangeLayout() // 击球成功后有概率切换位置组
    domain.updateRounds() // 每次玩家击球算一个领域回合
  }

  // 应用击球评价的统一效果：反馈浮字 / 音效 / 能量 / 韧性 / 回球 / 对手接球
  // isSpecial 表示是否为 super hit 或 counter hit（需延时回球等特写播完）
  function applyHitResult(quality, isSpecial, hitIndex) {
    const { font, sound } = HIT_FEEDBACK[quality]
    const hitX = getHitPointX(hitIndex)
    const hitY = getHitPointY(hitIndex)

    ui.addFeedbackImage(font, hitX, hitY)
    playHitSound(sound)

    // 能量：excellent / great 增加，good 不增加
    if (quality !== 'good') {
      player.addEnergy(HIT_ENERGY_MULTIPLIER)
    }

    // 韧性消耗/恢复
    applyPlayerBreak(quality)

    // 球回向对手（super/counter hit 延时等特写播完）
    triggerReturnBall(isSpecial)

    // 对手接球判定
    scheduleOpponentReturn(quality, isSpecial)
  }

  // 玩家本次击球对自身韧性的影响
  function applyPlayerBreak(quality) {
    const heal = domain.getPlayerBreakHeal()
    if (heal > 0) {
      player.healBreak(heal)
      return
    }
    if (quality === 'excellent') {
      player.damageBreak(Math.round(currentSpeed.value * 2.5))
    } else {
      player.damageBreak(Math.round(currentSpeed.value * 5))
    }
  }

  // 对手接球判定回调
  // isSpecial 表示玩家本次击球为 super hit 或处于 super rally 期间
  function scheduleOpponentReturn(quality, isSpecial) {
    const isCleanExcellent = quality === 'excellent'
    const breakMultiplier = isCleanExcellent ? 5 : 2.5

    let opponentMisses = false
    // 玩家 super hit 或 super rally 期间，great 评分也可进行失误判定
    const canMiss = isCleanExcellent || (isSpecial && quality === 'great')
    if (canMiss) {
      const graceRounds = OPPONENT_GRACE_ROUNDS[mode] || 0
      const inGrace = totalHits.value <= graceRounds
      if (!inGrace) {
        const base = opponent.inBreakMode ? DIFFICULTY_BREAK_MISS_CHANCE[mode] : DIFFICULTY_MISS_CHANCE[mode]
        opponentMisses = Math.random() < base + currentSpeed.value * 0.05
      }
    }

    onBallReturnedCallback = () => {
      let isOpponentSuper = false
      let isOpponentCounter = false
      let needDesperation = false
      let needDomainActivationCount = 0

      if (opponentMisses) { // 对手失误
        totalHits.value = 0 // 重置这轮累计击球数
        const oppDamage = opponent.damageHp(Math.round(currentSpeed.value * 4))
        opponent.addEnergy(oppDamage * MISS_ENERGY_RATIO)
        currentSpeed.value = NORMAL_HIT_SPEED
        superRallyActive.value = false // super rally 结束
        rallyCount.value = 0
        opponentAI.resetSuperCount()
        checkGameOver(oppDamage)
        // HP 归零时不检测 hurt 和 domain/desperation 特效，由此前的 endGame 只播放 fail 特写
        if (!opponent.isDefeated()) {
          ui.showMissEffect(opponent.id, false, oppDamage, { player: () => player, opponent: () => opponent })
          needDesperation = desperation.checkActivation('opponent')
          needDomainActivationCount = domain.checkActivation(needDesperation) // 传入 needDesperation 为了确定是否延时进行特效播放避免时间线重合
        }

      } else {
        // super rally 期间依旧进行 super hit 判定；判定不是 super 时变为 counter
        isOpponentSuper = opponentAI.checkSuperHit()
        isOpponentCounter = !isOpponentSuper && superRallyActive.value
        if (isOpponentSuper || isOpponentCounter) {
          const voiceType = isOpponentSuper ? 'skill' : 'counter'
          const voiceIdx = playCharacterSound(opponent.id, voiceType)
          ui.showDialog(opponent.id, voiceType, voiceIdx, false)
          const title = ui.getSkillTitle(opponent.id, voiceIdx, `${opponent.name}把球接回去了！`, voiceType)
          ui.showSuperHitEffect(title, true, false, opponent.id, voiceIdx, voiceType)
          playSuperHitSound()
          if (isOpponentSuper) opponentAI.resetSuperCount()
          opponentAI.superAudioPending = true
        }
        opponent.damageBreak(Math.round(currentSpeed.value * breakMultiplier))
        opponent.addEnergy(HIT_ENERGY_MULTIPLIER)
        updateBreakMode(opponent, false, hitPointIconType)
        // super hit 触发球速递增，普通击球保持恒定
        if (superRallyActive.value || isOpponentSuper) {
          currentSpeed.value = Math.min(currentSpeed.value + SUPER_RALLY_SPEED_STEP, MAX_CURRENT_SPEED)
        } else {
          currentSpeed.value = NORMAL_HIT_SPEED
        }
        rallyCount.value++
      }

      if (!gameOver.value) {
        let delay = 600
        if (isOpponentSuper || isOpponentCounter) delay += SUPER_HIT_SERVE_DELAY
        if (opponentMisses) delay += MISS_HIT_SERVE_DELAY
        if (needDesperation) delay += DESPERATION_ACTIVE_DELAY
        delay += (DOMAIN_ACTIVE_DELAY * needDomainActivationCount)
        scheduleServe(delay)
      }
    }
  }

  // 处理玩家失误（点错点 / 超时）
  function processMiss(wrongIndex = null) {
    roundResolved.value = true // 变为玩家发球模式
    totalHits.value = 0 // 重置这轮累计击球数
    clearAllTimeouts()

    playerServeEffect.visible = false

    const resetIndex = wrongIndex !== null ? wrongIndex : ball.targetHitIndex
    hitPointStages[resetIndex] = 0

    const actualDamage = player.damageHp(Math.round(currentSpeed.value * 4))
    player.addEnergy(actualDamage * MISS_ENERGY_RATIO)
    currentSpeed.value = NORMAL_HIT_SPEED
    superRallyActive.value = false // super rally 结束
    rallyCount.value = 0

    let needDesperation = false
    let needDomainActivationCount = 0

    checkGameOver(actualDamage)
    // HP 归零时跳过 hurt 和 domain/desperation 特效，由 endGame 播放 fail 特写
    if (!player.isDefeated()) {
      ui.showMissEffect(player.id, true, actualDamage, { player: () => player, opponent: () => opponent })
      needDesperation = desperation.checkActivation('player')
      needDomainActivationCount = domain.checkActivation(needDesperation) // 传入 needDesperation 为了确定是否延时进行特效播放避免时间线重合
    }

    const displayX = wrongIndex !== null ? getHitPointX(wrongIndex) : getHitPointX(ball.targetHitIndex)
    ui.addFeedbackImage(HIT_FONTS.miss, displayX, getHitPointY(wrongIndex))
    playHitSound('miss')

    ball.visible = false
    roundInProgress.value = false


    let delay = MISS_HIT_SERVE_DELAY + 600
    if (needDesperation) delay += DESPERATION_ACTIVE_DELAY
    delay += DOMAIN_ACTIVE_DELAY * needDomainActivationCount

    // 如果需要开发调试UI将这段注释掉
    if (!gameOver.value) {
      schedulePlayerServe(delay)
    }
  }

  // ================================================================
  //  发球调度（延迟发球 / 暂停恢复）
  // ================================================================

  function scheduleServe(delay = 600) {
    if (serveTimeoutId) clearTimeout(serveTimeoutId)
    if (servePaused.value) return
    serveTimeoutId = setTimeout(() => {
      serveTimeoutId = null
      serveBall()
    }, delay)
  }

  function schedulePlayerServe(delay = 600) {
    if (serveTimeoutId) clearTimeout(serveTimeoutId)
    if (servePaused.value) return
    serveTimeoutId = setTimeout(() => {
      serveTimeoutId = null
      playerServe()
    }, delay)
  }

  function pauseServe() {
    servePaused.value = true
    if (serveTimeoutId) { clearTimeout(serveTimeoutId); serveTimeoutId = null }
  }

  function resumeServe() {
    servePaused.value = false
    if (!gameOver.value) serveBall()
  }

  // ================================================================
  //  胜负结算
  // ================================================================

  function checkGameOver(lastDamage = 0) {
    if (player.isDefeated()) endGame(false, lastDamage)
    else if (opponent.isDefeated()) endGame(true, lastDamage)
  }

  function endGame(won, lastDamage) {
    gameOver.value = true
    playerWon.value = won
    clearAllTimeouts()
    ball.visible = false
    ball.moving = false
    roundInProgress.value = false

    // 失败方先播放 fail 特写，特写结束后再显示 KO 动画
    const loserId = won ? opponent.id : player.id
    const isLoserPlayer = !won
    const failDuration = ui.showFailEffect(loserId, isLoserPlayer, lastDamage, { player: () => player, opponent: () => opponent })
    setTimeout(() => {
      showKo.value = true
    }, failDuration)
  }

  function getKoRoute() {
    return playerWon.value ? '/final-screen?success=true' : '/final-screen?success=false'
  }

  // ================================================================
  //  初始化（开局 / 重开）
  // ================================================================

  function init() {
    player.reset()
    opponent.reset()

    rallyCount.value = 0
    totalHits.value = 0
    currentSpeed.value = NORMAL_HIT_SPEED
    superRallyActive.value = false
    roundResolved.value = false
    roundInProgress.value = false

    gameOver.value = false
    showKo.value = false
    playerWon.value = false

    domain.reset()
    desperation.reset()

    hitPointCount.value = 3
    hitPointIconType.value = 'tap'
    activeHitIndex.value = -1
    hitPointStages.splice(0, hitPointStages.length, 0, 0, 0, 0, 0)
    currentLayoutIndex.value = 0
    lastDomainMode = false
    opponentAI.reset()

    ui.reset()

    ball.visible = false
    ball.moving = false
    ball.x = 50
    ball.y = 10
    ball.shadowY = 10
    ball.scale = BALL_SCALE_NEAR
    ball.targetHitIndex = -1

    playerServeMode.value = false
    playerServeEffect.visible = false
    servePaused.value = false

    clearAllTimeouts()
    ui.clearTimeouts()
  }

  return {
    // 状态
    player,
    opponent,
    ball,
    hitPointCount,
    hitPointIconType,
    hitPointStages,
    currentLayoutIndex,
    activeHitIndex,
    rallyCount,
    currentSpeed,
    opponentSuperCount: opponentAI.superCount,
    feedbacks: ui.feedbacks,
    playerDomainActive: domain.playerDomainActive,
    opponentDomainActive: domain.opponentDomainActive,
    playerDesperation: desperation.playerDesperation,
    opponentDesperation: desperation.opponentDesperation,
    dialog: ui.dialog,
    centerTitle: ui.centerTitle,
    showingEffect: ui.showingEffect,
    missEffect: ui.missEffect,
    domainShowingEffect: ui.domainShowingEffect,
    desperationShowingEffect: ui.desperationShowingEffect,
    playerServeMode,
    playerServeEffect,
    showKo,
    playerWon,
    gameOver,
    servePaused,
    // 方法
    init,
    serveBall,
    onHitPointClick,
    getHitPointX,
    getHitPointY,
    getKoRoute,
    pauseServe,
    resumeServe
  }
}
