import { ref } from 'vue'
import {
  DOMAIN_MAX_ROUNDS,
  DOMAIN_ACTIVE_DELAY,
  MISS_HIT_SERVE_DELAY,
  DESPERATION_ACTIVE_DELAY
} from './constants'
import { createDomainSkill } from './domainSkills'

//  职责：管理玩家/对手的领域激活状态、剩余回合、能量冻结
//  效果施加委托给技能对象（domainSkills.js）
export class DomainSystem {
  constructor(player, opponent) {
    this.player = player
    this.opponent = opponent

    // 为每个角色创建领域技能对象
    this.playerSkill = createDomainSkill(player.id)
    this.opponentSkill = createDomainSkill(opponent.id)

    // 玩家领域状态
    this.playerDomainActive = ref(false)
    this.playerDomainRounds = ref(0)

    // 对手领域状态
    this.opponentDomainActive = ref(false)
    this.opponentDomainRounds = ref(0)

    this._onShowEffect = null
    this.lastActivation = { player: false, opponent: false } // 记录本回合刚激活的一方（供 breakSystem 查询）
  }

  setShowEffectCallback(callback) {
    this._onShowEffect = callback
  }

  // 每次玩家击球算一个领域回合（仅递减回合，不检查激活）
  updateRounds() {
    if (this.playerDomainActive.value) {
      if (--this.playerDomainRounds.value <= 0) this.deactivatePlayerDomain()
    }
    if (this.opponentDomainActive.value) {
      if (--this.opponentDomainRounds.value <= 0) this.deactivateOpponentDomain()
    }
  }

  // 失误后检查是否有一方能量满需要展开领域，返回是否即将激活
  // needDesperation: 是否触发了残血增强效果，如果激活了则延时播放UI特效
  checkActivation(needDesperation = false) {
    this.lastActivation = { player: false, opponent: false }
    let willActivateCount = 0
    const delay = needDesperation? DESPERATION_ACTIVE_DELAY + MISS_HIT_SERVE_DELAY: MISS_HIT_SERVE_DELAY

    // 玩家：能量满且未展开 → 激活
    if (!this.playerDomainActive.value && this.player.isEnergyFull()) {
      setTimeout(() => this.activatePlayerDomain(), delay)
      this.lastActivation.player = true
      willActivateCount++
    }

    // 对手：能量满且未展开 → 激活
    if (!this.opponentDomainActive.value && this.opponent.isEnergyFull()) {
      let oppDelay = delay
      if(willActivateCount != 0) oppDelay += DOMAIN_ACTIVE_DELAY // 如果玩家展开了领域那么对手需要延时错峰显示UI
      setTimeout(() => this.activateOpponentDomain(), oppDelay)
      this.lastActivation.opponent = true
      willActivateCount++
    }

    return willActivateCount
  }

  // ── 激活/取消：状态管理 + 委托技能对象 ──

  activatePlayerDomain() {
    this.playerDomainActive.value = true
    this.playerDomainRounds.value = DOMAIN_MAX_ROUNDS
    this.player.inDomainMode = true
    this.player.energyFrozen = true
    this.player.consumeEnergy()
    this.playerSkill.onActivate()
    this._onShowEffect?.(this.player.id, true)
  }

  activateOpponentDomain() {
    this.opponentDomainActive.value = true
    this.opponentDomainRounds.value = DOMAIN_MAX_ROUNDS
    this.opponent.inDomainMode = true
    this.opponent.energyFrozen = true
    this.opponent.consumeEnergy()
    this.opponentSkill.onActivate()
    this._onShowEffect?.(this.opponent.id, false)
  }

  deactivatePlayerDomain() {
    this.playerDomainActive.value = false
    this.player.inDomainMode = false
    this.player.energyFrozen = false
    this.playerSkill.onDeactivate()
  }

  deactivateOpponentDomain() {
    this.opponentDomainActive.value = false
    this.opponent.inDomainMode = false
    this.opponent.energyFrozen = false
    this.opponentSkill.onDeactivate()
  }

  // ── 技能委托查询接口（供引擎调用）──

  // 对手领域期间的击球点数量
  getOpponentHitPointCount(baseCount) {
    if (!this.opponentDomainActive.value) return baseCount
    return this.opponentSkill.getHitPointCount(baseCount) ?? baseCount
  }

  // 对手领域期间是否使用领域位置组
  opponentUseDomainLayouts() {
    if (!this.opponentDomainActive.value) return false
    return this.opponentSkill.useDomainLayouts()
  }

  // 玩家领域期间玩家击球时的韧性恢复量
  getPlayerBreakHeal() {
    if (!this.playerDomainActive.value) return 0
    return this.playerSkill.getPlayerBreakHeal()
  }

  // 对手领域期间每次发球时的持续效果
  onOpponentServe(ctx) {
    if (!this.opponentDomainActive.value) return
    this.opponentSkill.onServe(ctx)
  }

  reset() {
    this.playerDomainActive.value = false
    this.playerDomainRounds.value = 0
    this.opponentDomainActive.value = false
    this.opponentDomainRounds.value = 0
    this.player.inDomainMode = false
    this.player.energyFrozen = false
    this.opponent.inDomainMode = false
    this.opponent.energyFrozen = false
  }
}
