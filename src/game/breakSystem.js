import {
  BREAK_MAX,
  BREAK_MODE_ROUNDS,
  MISS_HIT_SERVE_DELAY,
  DESPERATION_ACTIVE_DELAY,
  DOMAIN_ACTIVE_DELAY,
  BREAK_RECOVER_DELAY
} from './constants'

// 职责：管理 break 状态的进入/恢复
// - checkEnter: 击球时调用，仅检查是否进入 break（韧性空 → break）
// - checkRecover: 失误后调用，检测双方 break 恢复（领域/残血激活方强制恢复 + 正常回合递减恢复）
// - 通过 domain/desperation 的 lastActivation 判断本回合哪一方激活了领域/残血
// - 恢复特写展示委托给 callback
export class BreakSystem {
  constructor(player, opponent, domain, desperation) {
    this.player = player
    this.opponent = opponent
    this.domain = domain
    this.desperation = desperation
    this._onShowRecoverEffect = null
  }

  setShowRecoverEffectCallback(callback) {
    this._onShowRecoverEffect = callback
  }

  // 击球时调用：检查是否进入 break 状态和进入 break 状态后剩余回合更新（韧性空 → break）
  // 返回值：true 表示本次调用刚进入 break
  checkEnter(character, isPlayer, hitPointIconType) {
    if(character.isBreakZero()){
      character.breakRoundsRemaining--

      if(!character.inBreakMode){
        character.inBreakMode = true
        character.breakRoundsRemaining = BREAK_MODE_ROUNDS
        if (isPlayer) hitPointIconType.value = 'hand'
        return true
      }
    }
    return false
  }

  // 失误后调用：检测双方 break 恢复（类似 domain.checkActivation 的双方检测模式）
  // 流程顺序：残血增强 → 领域展开 → break recover
  // needDesperation: 是否触发了残血增强
  // needDomainActivationCount: 领域激活次数
  // 返回需要播放恢复动画的次数（用于错峰延时计算）
  checkRecover(needDesperation, needDomainActivationCount, hitPointIconType) {
    let count = 0

    // 基础延时：等 miss / 残血 / 领域动画播完后再显示 break 恢复特写
    const baseDelay = MISS_HIT_SERVE_DELAY
      + (needDesperation ? DESPERATION_ACTIVE_DELAY : 0)
      + DOMAIN_ACTIVE_DELAY * needDomainActivationCount

    // 检测单方是否需要恢复，返回是否刚恢复
    const tryRecover = (character, isPlayer) => {
      if (!character.inBreakMode) return false

      // 强制恢复：本回合该方激活了领域或残血
      const forceRecover =
        (isPlayer && (this.domain.lastActivation?.player || this.desperation.lastActivation?.player)) ||
        (!isPlayer && (this.domain.lastActivation?.opponent || this.desperation.lastActivation?.opponent))

      if (forceRecover) {
        this._forceRecover(character, isPlayer, hitPointIconType)
        return true
      }
      // 正常恢复：回合递减
      return this._decrementRecover(character, isPlayer, hitPointIconType)
    }

    // 检测双方，串行错峰播放恢复特写
    if (tryRecover(this.player, true)) {
      const delay = baseDelay + BREAK_RECOVER_DELAY * count
      setTimeout(() => this._onShowRecoverEffect?.(this.player.id, true), delay)
      count++
    }
    if (tryRecover(this.opponent, false)) {
      const delay = baseDelay + BREAK_RECOVER_DELAY * count
      setTimeout(() => this._onShowRecoverEffect?.(this.opponent.id, false), delay)
      count++
    }

    return count
  }

  // 强制恢复 break（领域/残血增强后触发）
  _forceRecover(character, isPlayer, hitPointIconType) {
    character.inBreakMode = false
    character.breakGauge = BREAK_MAX
    character.breakRoundsRemaining = 0
    if (isPlayer) hitPointIconType.value = 'tap'
  }

  // 正常恢复（回合递减）
  // 返回值：true 表示刚恢复
  _decrementRecover(character, isPlayer, hitPointIconType) {
    if (character.breakRoundsRemaining <= 0) {
      character.inBreakMode = false
      character.breakGauge = BREAK_MAX
      if (isPlayer) hitPointIconType.value = 'tap'
      return true
    }
    return false
  }

  reset() {
    this.player.inBreakMode = false
    this.player.breakRoundsRemaining = 0
    this.player.breakGauge = BREAK_MAX
    this.opponent.inBreakMode = false
    this.opponent.breakRoundsRemaining = 0
    this.opponent.breakGauge = BREAK_MAX
  }
}
