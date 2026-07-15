import { ref, reactive } from 'vue'
import { Character, createHAIRI, CHARACTER_NAME, CHARACTER_WIN_EMOJI } from './Character'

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
  HIT_FEEDBACK,
  HIT_FONTS,
  HIT_POINTS_NORMAL,
  HIT_POINTS_DOMAIN,
  HIT_POINT_LAYOUT_CHANGE_CHANCE,
  BALL_SCALE_NEAR,
  DOMAIN_ACTIVE_DELAY,
  DESPERATION_ACTIVE_DELAY,
  HIT_BALL_COST_BREAK,
  BREAK_SERVE_DELAY,
  SMASH_CHANCE_DELAY,
  BREAK_BALL_SPEED,
  SMASH_BALL_SPEED,
  BREAK_RECOVER_DELAY,
  SHOT_TYPE,
  OPPONENT_POS_X_MIN,
  OPPONENT_POS_X_MAX,
  OPPONENT_POS_Y_MIN,
  OPPONENT_POS_Y_MAX,
  HP_DAMAGE_MULTIPLIER,
  HP_DAMAGE_MIN,
  BREAK_DAMAGE_MULTIPLIER,
  BREAK_DAMAGE_MIN,
  SKILL_BALL_SPIN_AMPLITUDE,
  SKILL_BALL_SWING_AMPLITUDE
} from './constants'

import {
  playHitSound,
  playSuperReadySound,
  playCharacterSound
} from './audio'

import { BallAnimator } from './BallAnimator'
import { UIEffects } from './UIEffects'
import { BreakSystem } from './breakSystem'
import { DomainSystem } from './domainSystem'
import { DesperationSystem } from './desperationSystem'
import { OpponentAI } from './opponentAI'
import { SkillSystem } from './SkillSystem'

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
    visible: false, moving: false, transitionDuration: 0, targetHitIndex: -1,
    animationMode: 'none', animationDuration: 0
  }))
  const ball = ballAnimator.ball

  const ui = new UIEffects()
  const skillSystem = new SkillSystem()
  const domain = new DomainSystem(player, opponent)
  domain.setShowEffectCallback((characterId, isPlayer) => {
    ui.showDomainEffect(characterId, isPlayer)
  })
  const desperation = new DesperationSystem(player, opponent)
  desperation.setShowEffectCallback((characterId, isPlayer) => {
    ui.showDesperationEffect(characterId, isPlayer)
  })
  const breakSystem = new BreakSystem(player, opponent, domain, desperation)
  breakSystem.setShowRecoverEffectCallback((characterId, isPlayer) => {
    ui.showBreakRecoverEffect(characterId, isPlayer)
  })
  const opponentAI = new OpponentAI(mode)

  // ── 击球点 ──
  const hitPointCount = ref(3)
  const hitPointIconType = ref('tap')
  const hitPointIconScale = ref(1.0) // 技能触发的击球图标缩放倍率（魂传影念狮坐威炮等）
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
  const lastPlayerShotType = ref(SHOT_TYPE.NORMAL)  // 玩家最后一击种类
  const lastOpponentShotType = ref(SHOT_TYPE.NORMAL) // 对手最后一击种类
  const lastPlayerSkillTitle = ref('')   // 玩家最后一击为 SUPER 时的 skill 原始 title（用于 finishShot 显示）
  const lastOpponentSkillTitle = ref('') // 对手最后一击为 SUPER 时的 skill 原始 title
  let pendingOpponentShotType = null // 下一次 serveBall 使用的击球种类（用于 smash counter 等特殊发球）
  let pendingOpponentSkillTitle = null // 下一次 serveBall 使用的 skill title（配合 pendingOpponentShotType）

  // 对手回球时的起点位置：玩家击球到对手的落点。下次 serveBall 从此位置发球，保持视觉连续。
  // 对手发球（新回合）则使用随机位置。null 表示下次使用随机位置。
  let pendingServeFrom = null

  // ── 玩家发球（失误后）──
  const playerServeMode = ref(false)
  const playerServeEffect = reactive({ visible: false })

  // ── 玩家 Smash Chance（对手 break 后）──
  const playerSmashChanceMode = ref(false)

  // ── 对手 Smash Chance 回球状态（玩家正接对手 smash chance 的快球）──
  // 玩家击球评分决定响应：excellent → 玩家 smash counter；good/great → 玩家静默 break + 对手追加 smash chance
  const opponentSmashChanceActive = ref(false)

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
  //  定时器管理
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
    // 玩家发球/smash chance 模式下，唯一击球点固定在第一个位置组的中心位置
    if (playerServeMode.value || playerSmashChanceMode.value) return HIT_POINTS_NORMAL[0][0].x
    const positions = getHitPointPositions()
    if (index >= 0 && index < positions.length) return positions[index].x
    return 50
  }

  function getHitPointY(index) {
    if (playerServeMode.value || playerSmashChanceMode.value) return HIT_POINTS_NORMAL[0][0].y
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

  // 对手随机发球位置（收窄宽高度）
  function getRandomSpawnX() {
    return OPPONENT_POS_X_MIN + Math.random() * (OPPONENT_POS_X_MAX - OPPONENT_POS_X_MIN)
  }

  function getRandomSpawnY() {
    return OPPONENT_POS_Y_MIN + Math.random() * (OPPONENT_POS_Y_MAX - OPPONENT_POS_Y_MIN)
  }

  // 获取对手落点位置并记忆，下次 serveBall 从此位置发球（保持视觉连续）
  function getOpponentLandingPos() {
    const pos = { x: getRandomSpawnX(), y: getRandomSpawnY() }
    pendingServeFrom = pos
    return pos
  }

  function getRandomTargetIndex() {
    return Math.floor(Math.random() * getHitPointCount())
  }

  // ================================================================
  //  球速与飞行时长
  // ================================================================

  // 计算飞行时长。传入 speed 时使用指定速度，否则使用 currentSpeed.value
  function getTravelDuration(speed) {
    const s = speed !== undefined ? speed : currentSpeed.value
    return Math.max(MIN_TRAVEL_TIME, BASE_TRAVEL_TIME - (s - 1) * SPEED_INCREMENT)
  }

  // ================================================================
  //  伤害结算
  //  公式在引擎层计算，方便 Character 单一职责只负责应用最终数值
  // ================================================================

  // HP 伤害 = (攻击方攻击力 × currentSpeed - 防御方防御力) × HP_DAMAGE_MULTIPLIER，下限 HP_DAMAGE_MIN
  function calcHpDamage(attacker, defender) {
    const raw = (attacker.attack * currentSpeed.value * 2.5 - defender.defense) * HP_DAMAGE_MULTIPLIER
    console.log('HP: ' + raw)
    return Math.max(HP_DAMAGE_MIN, Math.round(raw))
  }

  // Break 伤害 = (击球方攻击力 × currentSpeed - 回球方防御力) × breakMultiplier × BREAK_DAMAGE_MULTIPLIER，下限 BREAK_DAMAGE_MIN
  function calcBreakDamage(attacker, defender, breakMultiplier) {
    const raw = (attacker.attack * currentSpeed.value - defender.defense) * breakMultiplier * BREAK_DAMAGE_MULTIPLIER
    console.log('Break: ' + raw)
    return Math.max(BREAK_DAMAGE_MIN, Math.round(raw))
  }

  // ================================================================
  //  回球调度
  // ================================================================

  // 清除技能效果的 UI 部分（excellent_prompt / 图标缩小），在玩家击球完成后调用
  // activeEffect 不在此处清除：延时回球（super hit）需在 setTimeout 中读取 ballAnimation
  // activeEffect 由后续流程清除：excellent counter / processMiss / 下一次对手 super hit 覆盖
  function clearSkillEffectAfterPlayerHit() {
    ui.hideExcellentPromptEffect()
    hitPointIconScale.value = 1.0
  }

  function returnBallToOpponent() {
    const returnDuration = Math.max(200, travelDuration * 0.6)
    const landing = getOpponentLandingPos()
    const animMode = skillSystem.getActiveBallAnimation()
    ballAnimator.returnToOpponent(
      ball.x, ball.y,
      landing.x, landing.y,
      returnDuration,
      () => {
        ball.visible = false
        ball.moving = false
        const cb = onBallReturnedCallback
        onBallReturnedCallback = null
        cb?.()
      },
      animMode
    )
  }

  // Break / Smash Chance 专用回球
  // 玩家 break 后慢速高球回球到对手（无延时）
  function returnBreakBallToOpponent() {
    const breakDuration = Math.max(200, getTravelDuration(BREAK_BALL_SPEED) * 1.5)

    const landing = getOpponentLandingPos()
    const animMode = skillSystem.getActiveBallAnimation()
    ballAnimator.returnHighToOpponent(
      ball.x, ball.y,
      landing.x, landing.y,
      breakDuration,
      () => {
        ball.visible = false
        ball.moving = false
        const cb = onBallReturnedCallback
        onBallReturnedCallback = null
        cb?.()
      },
      animMode
    )
  }

  // 玩家 smash chance 后快速回球到对手
  function returnFastBallToOpponent() {
    const fastDuration = Math.max(200, getTravelDuration(SMASH_BALL_SPEED) * 0.6)

    const landing = getOpponentLandingPos()
    ballAnimator.returnToOpponent(
      ball.x, ball.y,
      landing.x, landing.y,
      fastDuration,
      () => {
        ball.visible = false
        ball.moving = false
        const cb = onBallReturnedCallback
        onBallReturnedCallback = null
        cb?.()
      },
      'none' // smash chance 快球无技能动画
    )
  }

  // 对手 break 后慢速高球回球到玩家，玩家进入 smash chance 状态
  function returnHighBallFromOpponent() {
    playerSmashChanceMode.value = true
    hitPointCount.value = 1

    // 设置为 BREAK_BALL_SPEED：既用于飞行时长，也用于玩家失误时的伤害结算
    // 不在此处恢复，由后续流程（玩家击球或失误）统一重置
    currentSpeed.value = BREAK_BALL_SPEED
    const breakDuration = getTravelDuration()

    const targetIndex = 0 // smash chance 模式：唯一击球点
    ball.targetHitIndex = targetIndex

    roundResolved.value = false
    roundInProgress.value = true
    roundStartTime = Date.now() + 700 // 这里老是差700ms不知道为啥，硬编码补齐

    ballAnimator.returnHighFromOpponent(
      getRandomSpawnX(), getRandomSpawnY(),
      getHitPointX(targetIndex), getHitPointY(targetIndex),
      breakDuration,
      null
    )

    if (missTimeoutId) clearTimeout(missTimeoutId)
    missTimeoutId = setTimeout(() => processMiss(), breakDuration + MISS_GRACE)
  }

  // 玩家 break 后对手 smash chance 完成后快速发球到玩家
  // （或对手追加 smash chance 时复用此函数：玩家进入 opponentSmashChanceActive 状态）
  function serveFastBallToPlayer() {
    opponentSmashChanceActive.value = true
    lastOpponentShotType.value = SHOT_TYPE.SUPER // smash chance 发球
    lastOpponentSkillTitle.value = '' // smash chance 无 skill title
    // 设置为 SMASH_BALL_SPEED：既用于飞行时长，也用于玩家失误时的伤害结算
    // 不在此处恢复，由后续流程（玩家击球或失误）统一重置
    currentSpeed.value = SMASH_BALL_SPEED
    travelDuration = getTravelDuration()

    const targetIndex = getRandomTargetIndex()
    ball.targetHitIndex = targetIndex

    roundResolved.value = false
    roundInProgress.value = true
    roundStartTime = Date.now()
    // skill 触发后对手追加 smash chance 的快球也应用 ballAnimation
    const serveAnimMode = skillSystem.getActiveBallAnimation()
    ballAnimator.serve(
      getRandomSpawnX(), getRandomSpawnY(),
      getHitPointX(targetIndex), getHitPointY(targetIndex),
      travelDuration,
      serveAnimMode
    )

    if (missTimeoutId) clearTimeout(missTimeoutId)
    missTimeoutId = setTimeout(() => processMiss(), travelDuration + MISS_GRACE)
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
    lastOpponentShotType.value = pendingOpponentShotType || SHOT_TYPE.NORMAL
    lastOpponentSkillTitle.value = pendingOpponentSkillTitle || ''
    pendingOpponentShotType = null
    pendingOpponentSkillTitle = null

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
    // 对手回球时从玩家击球落点位置发球；对手发球（新回合）使用随机位置
    const fromX = pendingServeFrom ? pendingServeFrom.x : getRandomSpawnX()
    const fromY = pendingServeFrom ? pendingServeFrom.y : getRandomSpawnY()
    pendingServeFrom = null
    // skill 触发后对手打过来的球也应用 ballAnimation（spin/swing）
    const serveAnimMode = skillSystem.getActiveBallAnimation()
    ballAnimator.serve(
      fromX, fromY,
      getHitPointX(targetIndex), getHitPointY(targetIndex),
      travelDuration,
      serveAnimMode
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

    // 玩家 smash chance 模式：击球后播放 smash chance 特写，延时后对手响应
    if (playerSmashChanceMode.value) {
      playerSmashChanceMode.value = false
      hitPointCount.value = getHitPointCount()

      totalHits.value++
      lastPlayerShotType.value = SHOT_TYPE.SUPER
      lastPlayerSkillTitle.value = '' // smash chance 无 skill title
      // smash chance 击球：设置为 SMASH_BALL_SPEED，用于后续对手受伤时的伤害结算
      // 由 handlePlayerSmashResponse 各分支统一重置（injured→NORMAL、counter→SUPER_RALLY_START）
      currentSpeed.value = SMASH_BALL_SPEED

      ui.showSmashChanceEffect(player.id, true)

      // 延时后对手响应（受伤 / 静默 break + 玩家追加 smash chance / smash counter）
      returnTimeoutId = setTimeout(() => {
        returnTimeoutId = null
        handlePlayerSmashResponse()
      }, SMASH_CHANCE_DELAY)

      maybeChangeLayout()
      domain.updateRounds()
      return
    }

    // 对手 smash chance 回球状态：玩家击球评分决定响应
    // excellent → 玩家 smash counter（激活 super rally）
    // good/great → 玩家静默 break + 对手追加 smash chance
    if (opponentSmashChanceActive.value) {
      opponentSmashChanceActive.value = false
      hitPointCount.value = getHitPointCount()
      totalHits.value++
      // 玩家击球完成：清除 excellent_prompt 和图标缩小（activeEffect 由 smash chance 流程后续清除）
      ui.hideExcellentPromptEffect()
      hitPointIconScale.value = 1.0

      if (quality === 'excellent') {
        // —— 玩家 smash counter ——
        ui.showSmashChanceEffect(player.id, true, true) // isCounter=true
        lastPlayerShotType.value = SHOT_TYPE.SUPER
        lastPlayerSkillTitle.value = '' // smash counter 无 skill title
        if (!superRallyActive.value) {
          superRallyActive.value = true
          currentSpeed.value = SUPER_RALLY_START_SPEED
        }
        // 延时后球以 super rally 速度回到对手，对手接球判定
        // 注意：clearActiveEffect 延迟到 returnBallToOpponent 之后，确保回球动画能读到 ballAnimation
        returnTimeoutId = setTimeout(() => {
          returnTimeoutId = null
          travelDuration = getTravelDuration()
          returnBallToOpponent()
          skillSystem.clearActiveEffect() // 玩家 counter 成功，技能效果结束
          scheduleOpponentReturn('excellent', true) // isSpecial=true：super rally 期间
        }, SMASH_CHANCE_DELAY)
      } else {
        // 玩家 break（隐藏 break 字体）+ 对手追加 smash chance
        player.damageBreak(player.breakGauge) // 清空 break 韧性
        breakSystem.checkEnter(player, true, hitPointIconType)
        ui.showBreakEffect(player.id, true, true) // hideFont=true

        // 慢速高球回球到对手，到达后对手追加 smash chance
        onBallReturnedCallback = () => {
          ui.showSmashChanceEffect(opponent.id, false)
          opponentAI.superAudioPending = true // 跳过下一次 serve 的 common 语音
          returnTimeoutId = setTimeout(() => {
            returnTimeoutId = null
            serveFastBallToPlayer() // 再次进入 opponentSmashChanceActive
          }, SMASH_CHANCE_DELAY)
        }
        returnBreakBallToOpponent()
      }

      maybeChangeLayout()
      domain.updateRounds()
      return
    }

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

    totalHits.value++

    // 先应用韧性伤害，再判定是否进入 break（break 需替代击球/超级击球动画）
    applyPlayerBreak(quality)
    const playerBreakTriggered = breakSystem.checkEnter(player, true, hitPointIconType)

    if (playerBreakTriggered) {
      // 玩家 break：播放 break 特写（替代击球/超级击球动画），慢速高球回球，无回球延时
      ui.showBreakEffect(player.id, true)

      // 反馈浮字与音效
      const { font, sound } = HIT_FEEDBACK[quality]
      ui.addFeedbackImage(font, getHitPointX(hitIndex), getHitPointY(hitIndex))
      playHitSound(sound)
      if (quality !== 'good') {
        player.addEnergy(HIT_ENERGY_MULTIPLIER)
      }

      // 球到达对手时：对手 smash chance 特写 → 延时后快速发球到玩家
      onBallReturnedCallback = () => {
        ui.showSmashChanceEffect(opponent.id, false)
        returnTimeoutId = setTimeout(() => {
          returnTimeoutId = null
          serveFastBallToPlayer()
        }, SMASH_CHANCE_DELAY)
      }

      // 慢速高球回球到对手（无延时）
      returnBreakBallToOpponent()
    } else {
      // 正常击球流程
      const soundType = isSuper ? 'skill' : (isCounter ? 'counter' : 'common')
      const voiceIdx = playCharacterSound(player.id, soundType)
      ui.showDialog(player.id, soundType, voiceIdx, true)

      lastPlayerShotType.value = isSuper ? SHOT_TYPE.SUPER : (isCounter ? SHOT_TYPE.COUNTER : SHOT_TYPE.NORMAL)

      if (isSuper) {
        hitPointStages[hitIndex] = 0
        const title = ui.getSkillTitle(player.id, voiceIdx, '', 'skill')
        lastPlayerSkillTitle.value = title || ''
        ui.showSuperHitEffect(title, false, true, player.id, voiceIdx, 'skill')
        if (!superRallyActive.value) {
          superRallyActive.value = true
          currentSpeed.value = SUPER_RALLY_START_SPEED
        }
      } else if (isCounter) {
        const title = ui.getSkillTitle(player.id, voiceIdx, '', 'counter')
        ui.showSuperHitEffect(title, false, true, player.id, voiceIdx, 'counter')
      }

      applyHitResult(quality, isSuper || isCounter, hitIndex)
    }

    // 玩家击球完成：清除技能效果（excellent_prompt / 图标缩小 / activeEffect）
    clearSkillEffectAfterPlayerHit()

    maybeChangeLayout() // 击球成功后有概率切换位置组
    domain.updateRounds() // 每次玩家击球算一个领域回合
  }

  // 应用击球评价的统一效果：反馈浮字 / 音效 / 能量 / 回球 / 对手接球
  // isSpecial 表示是否为 super hit 或 counter hit（需延时回球等特写播完）
  // applyPlayerBreak 已在 processHit 中提前调用（需在 break 判定前应用韧性伤害）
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
    // 击球方=玩家，回球方=对手；excellent 消耗减半
    if (quality === 'excellent') {
      player.damageBreak(calcBreakDamage(player, opponent, HIT_BALL_COST_BREAK / 2))
    } else {
      player.damageBreak(calcBreakDamage(player, opponent, HIT_BALL_COST_BREAK))
    }
  }

  // 对手接球判定回调
  // isSpecial 表示玩家本次击球为 super hit 或处于 super rally 期间
  function scheduleOpponentReturn(quality, isSpecial) {
    const isCleanExcellent = quality === 'excellent'
    const breakMultiplier = isCleanExcellent ? HIT_BALL_COST_BREAK : HIT_BALL_COST_BREAK / 2

    const opponentMisses = opponentAI.checkMiss(quality, isSpecial, totalHits.value, currentSpeed.value, opponent.inBreakMode)

    onBallReturnedCallback = () => {
      let isOpponentSuper = false
      let isOpponentCounter = false
      let needDesperation = false
      let needDomainActivationCount = 0
      let needBreakRecoverCount = 0

      if (opponentMisses) { // 对手失误
        totalHits.value = 0 // 重置这轮累计击球数
        const oppDamage = opponent.damageHp(calcHpDamage(player, opponent))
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
          needBreakRecoverCount = breakSystem.checkRecover(needDesperation, needDomainActivationCount, hitPointIconType)
        }

        ball.animationMode = 'none' // 对手失误后清除乒乓动画

      } else {
        // 击球方=对手，回球方=玩家
        opponent.damageBreak(calcBreakDamage(opponent, player, breakMultiplier))
        opponent.addEnergy(HIT_ENERGY_MULTIPLIER)
        const opponentBreakTriggered = breakSystem.checkEnter(opponent, false, hitPointIconType)

        if (opponentBreakTriggered) {
          // 对手 break：播放 break 特写（替代击球/超级击球动画），延时后慢速高球回球到玩家
          ui.showBreakEffect(opponent.id, false)
          returnTimeoutId = setTimeout(() => {
            returnTimeoutId = null
            returnHighBallFromOpponent()
          }, BREAK_SERVE_DELAY)
          return // 跳过正常流程与发球调度
        }

        // 正常流程：super rally 期间依旧进行 super hit 判定；判定不是 super 时变为 counter
        isOpponentSuper = opponentAI.checkSuperHit()
        isOpponentCounter = !isOpponentSuper && superRallyActive.value
        if (isOpponentSuper || isOpponentCounter) {
          const voiceType = isOpponentSuper ? 'skill' : 'counter'
          const voiceIdx = playCharacterSound(opponent.id, voiceType)
          ui.showDialog(opponent.id, voiceType, voiceIdx, false)
          const title = ui.getSkillTitle(opponent.id, voiceIdx, '', voiceType)
          ui.showSuperHitEffect(title, true, false, opponent.id, voiceIdx, voiceType)
          if (isOpponentSuper) {
            lastOpponentSkillTitle.value = title || ''
            opponentAI.resetSuperCount()
            // 技能组系统：对手 super hit 时激活技能效果
            skillSystem.onOpponentSuperHit(opponent.id, voiceIdx)
            // 应用效果：显示 excellent_prompt / 激活 smash chance 回球逻辑 / 击球图标缩小
            if (skillSystem.shouldShowExcellentPrompt()) {
              ui.showExcellentPromptEffect()
            }
            if (skillSystem.shouldTriggerSmashChanceReturn()) {
              opponentSmashChanceActive.value = true
            }
            hitPointIconScale.value = skillSystem.getActiveIconShrinkRatio()
          }
          opponentAI.superAudioPending = true
        }
        // super hit 触发球速递增，普通击球保持恒定
        if (superRallyActive.value || isOpponentSuper) {
          currentSpeed.value = Math.min(currentSpeed.value + SUPER_RALLY_SPEED_STEP, MAX_CURRENT_SPEED)
        } else {
          currentSpeed.value = NORMAL_HIT_SPEED
        }
        lastOpponentShotType.value = isOpponentSuper ? SHOT_TYPE.SUPER : (isOpponentCounter ? SHOT_TYPE.COUNTER : SHOT_TYPE.NORMAL)
        rallyCount.value++
        // 对手未 super hit 时清除技能效果（防止 ballAnimation 持续到后续回球）
        // 对手 super hit 时 activeEffect 已在上方被重新设置
        if (!isOpponentSuper) {
          skillSystem.clearActiveEffect()
        }
      }

      if (!gameOver.value) {
        let delay = 600
        if (isOpponentSuper || isOpponentCounter) delay += SUPER_HIT_SERVE_DELAY
        if (opponentMisses) delay += MISS_HIT_SERVE_DELAY
        if (needDesperation) delay += DESPERATION_ACTIVE_DELAY
        delay += (DOMAIN_ACTIVE_DELAY * needDomainActivationCount)
        delay += BREAK_RECOVER_DELAY * needBreakRecoverCount
        scheduleServe(delay)
      }
    }
  }

  // 玩家 smash chance 击球回去后对手的响应
  // injured: 对手受伤（失误）→ 快速回球 → 受伤动画 → 下一回合
  // break: 对手静默 break → 玩家追加 smash chance（returnHighBallFromOpponent）
  // counter: 对手 smash counter → super rally 激活 → 球回到玩家
  function handlePlayerSmashResponse() {
    const response = opponentAI.checkSmashResponse()

    if (response === 'injured') {
      // 对手受伤（失误）：快速回球 → 对手受伤动画 → 下一回合
      onBallReturnedCallback = () => {
        totalHits.value = 0
        const oppDamage = opponent.damageHp(calcHpDamage(player, opponent))
        opponent.addEnergy(oppDamage * MISS_ENERGY_RATIO)
        currentSpeed.value = NORMAL_HIT_SPEED
        superRallyActive.value = false
        rallyCount.value = 0
        opponentAI.resetSuperCount()
        checkGameOver(oppDamage)
        if (!opponent.isDefeated()) {
          ui.showMissEffect(opponent.id, false, oppDamage, { player: () => player, opponent: () => opponent })
          const needDesperation = desperation.checkActivation('opponent')
          const needDomainActivationCount = domain.checkActivation(needDesperation)
          const needBreakRecoverCount = breakSystem.checkRecover(needDesperation, needDomainActivationCount, hitPointIconType)
          let delay = MISS_HIT_SERVE_DELAY + 600
          if (needDesperation) delay += DESPERATION_ACTIVE_DELAY
          delay += DOMAIN_ACTIVE_DELAY * needDomainActivationCount
          delay += BREAK_RECOVER_DELAY * needBreakRecoverCount
          if (!gameOver.value) scheduleServe(delay)
        }
      }
      returnFastBallToOpponent()
    } else if (response === 'break') {
      // 对手 break（隐藏 break 字体）→ 玩家追加 smash chance
      onBallReturnedCallback = () => {
        opponent.damageBreak(opponent.breakGauge) // 清空 break 韧性
        breakSystem.checkEnter(opponent, false, hitPointIconType)
        ui.showBreakEffect(opponent.id, false, true) // hideFont=true
        
        // 延时后慢速高球回球到玩家（玩家进入 playerSmashChanceMode）
        returnTimeoutId = setTimeout(() => {
          returnTimeoutId = null
          returnHighBallFromOpponent()
        }, BREAK_SERVE_DELAY)
      }
      returnFastBallToOpponent()
    } else {
      // smash counter：对手触发 smash counter → super rally 激活 → 球回到玩家
      ui.showSmashChanceEffect(opponent.id, false, true) // isCounter=true
      if (!superRallyActive.value) {
        superRallyActive.value = true
        currentSpeed.value = SUPER_RALLY_START_SPEED
      }
      opponentAI.superAudioPending = true // 跳过下一次 serve 的 common 语音
      pendingOpponentShotType = SHOT_TYPE.SUPER // 下一次发球为 smash counter
      pendingOpponentSkillTitle = '' // smash counter 无 skill title
      scheduleServe(SMASH_CHANCE_DELAY)
    }
  }

  // 处理玩家失误（点错点 / 超时）
  function processMiss(wrongIndex = null) {
    roundResolved.value = true // 变为玩家发球模式
    totalHits.value = 0 // 重置这轮累计击球数
    clearAllTimeouts()

    playerServeEffect.visible = false
    playerSmashChanceMode.value = false // 重置 smash chance 模式
    opponentSmashChanceActive.value = false // 重置对手 smash chance 回球状态
    // 失误时清除技能效果
    ui.hideExcellentPromptEffect()
    hitPointIconScale.value = 1.0
    skillSystem.clearActiveEffect()

    const resetIndex = wrongIndex !== null ? wrongIndex : ball.targetHitIndex
    hitPointStages[resetIndex] = 0

    const actualDamage = player.damageHp(calcHpDamage(opponent, player))
    player.addEnergy(actualDamage * MISS_ENERGY_RATIO)
    currentSpeed.value = NORMAL_HIT_SPEED
    superRallyActive.value = false // super rally 结束
    rallyCount.value = 0

    let needDesperation = false
    let needDomainActivationCount = 0
    let needBreakRecoverCount = 0

    checkGameOver(actualDamage)
    // HP 归零时跳过 hurt 和 domain/desperation 特效，由 endGame 播放 fail 特写
    if (!player.isDefeated()) {
      ui.showMissEffect(player.id, true, actualDamage, { player: () => player, opponent: () => opponent })
      needDesperation = desperation.checkActivation('player')
      needDomainActivationCount = domain.checkActivation(needDesperation) // 传入 needDesperation 为了确定是否延时进行特效播放避免时间线重合
      needBreakRecoverCount = breakSystem.checkRecover(needDesperation, needDomainActivationCount, hitPointIconType)
        }

        const displayX = wrongIndex !== null ? getHitPointX(wrongIndex) : getHitPointX(ball.targetHitIndex)
        ui.addFeedbackImage(HIT_FONTS.miss, displayX, getHitPointY(wrongIndex))
        playHitSound('miss')

        ball.visible = false
        roundInProgress.value = false


        let delay = MISS_HIT_SERVE_DELAY + 600
        if (needDesperation) delay += DESPERATION_ACTIVE_DELAY
        delay += DOMAIN_ACTIVE_DELAY * needDomainActivationCount
        delay += BREAK_RECOVER_DELAY * needBreakRecoverCount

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
    const winnerId = playerWon.value ? player.id : opponent.id
    const winnerName = winnerId || ''
    const emoji = CHARACTER_WIN_EMOJI[winnerId] || ''
    // 最后一击为超级击球时，finishShot 使用 skill 的原始 title；title 为空则用 "超级击球" 默认字符串
    let finishShot
    if (playerWon.value) {
      finishShot = lastPlayerShotType.value === SHOT_TYPE.SUPER
        ? (lastPlayerSkillTitle.value || '超级击球')
        : lastPlayerShotType.value
    } else {
      finishShot = lastOpponentShotType.value === SHOT_TYPE.SUPER
        ? (lastOpponentSkillTitle.value || '超级击球')
        : lastOpponentShotType.value
    }
    const remainingHp = playerWon.value ? player.hp : opponent.hp
    const chapter = playerWon.value ? 'win-' + opponent.id : 'lose-' + opponent.id

    return `/result-screen?winner=${winnerName}&emoji=${emoji}&finish_shot=${finishShot}&remaining_hp=${remainingHp}&chapter=${chapter}`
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
    lastPlayerShotType.value = SHOT_TYPE.NORMAL
    lastOpponentShotType.value = SHOT_TYPE.NORMAL
    lastPlayerSkillTitle.value = ''
    lastOpponentSkillTitle.value = ''
    pendingOpponentShotType = null
    pendingOpponentSkillTitle = null
    pendingServeFrom = null

    domain.reset()
    desperation.reset()
    breakSystem.reset()

    hitPointCount.value = 3
    hitPointIconType.value = 'tap'
    hitPointIconScale.value = 1.0
    activeHitIndex.value = -1
    hitPointStages.splice(0, hitPointStages.length, 0, 0, 0, 0, 0)
    currentLayoutIndex.value = 0
    lastDomainMode = false
    opponentAI.reset()
    skillSystem.reset()

    ui.reset()

    ball.visible = false
    ball.moving = false
    ball.x = 50
    ball.y = 10
    ball.shadowY = 10
    ball.scale = BALL_SCALE_NEAR
    ball.targetHitIndex = -1
    ball.animationMode = 'none'
    ball.animationDuration = 0

    playerServeMode.value = false
    playerServeEffect.visible = false
    playerSmashChanceMode.value = false
    opponentSmashChanceActive.value = false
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
    hitPointIconScale,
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
    breakShowingEffect: ui.breakShowingEffect,
    breakRecoverEffect: ui.breakRecoverEffect,
    smashChanceEffect: ui.smashChanceEffect,
    excellentPromptEffect: ui.excellentPromptEffect,
    playerServeMode,
    playerServeEffect,
    playerSmashChanceMode,
    opponentSmashChanceActive,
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
