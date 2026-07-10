import { ref } from 'vue'
import {
  DOMAIN_MAX_ROUNDS,
  DOMAIN_FIXED_HEAL,
  MISS_HIT_SERVE_DELAY
} from './constants'

// 领域能量系统管理器
// 玩家与对手的领域相互独立，各自维护激活状态与剩余回合
export class DomainSystem {
  constructor(player, opponent) {
    this.player = player
    this.opponent = opponent

    // 玩家领域
    this.playerDomainActive = ref(false)
    this.playerDomainRounds = ref(0)

    // 对手领域
    this.opponentDomainActive = ref(false)
    this.opponentDomainRounds = ref(0)

    this._onShowEffect = null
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
  checkActivation() {
    let willActivate = false

    // 玩家：能量满且未展开 → 激活
    if (!this.playerDomainActive.value && this.player.isEnergyFull()) {
      setTimeout(() => this.activatePlayerDomain(), MISS_HIT_SERVE_DELAY)
      willActivate = true
    }

    // 对手：能量满且未展开 → 激活（与玩家独立）
    if (!this.opponentDomainActive.value && this.opponent.isEnergyFull()) {
      setTimeout(() => this.activateOpponentDomain(), MISS_HIT_SERVE_DELAY)
      willActivate = true
    }

    return willActivate
  }

  activatePlayerDomain() {
    this.playerDomainActive.value = true
    this.playerDomainRounds.value = DOMAIN_MAX_ROUNDS
    this.player.inDomainMode = true
    this.player.energyFrozen = true
    this.player.consumeEnergy()
    this._onShowEffect?.(this.player.id, true)
  }

  activateOpponentDomain() {
    this.opponentDomainActive.value = true
    this.opponentDomainRounds.value = DOMAIN_MAX_ROUNDS
    this.opponent.inDomainMode = true
    this.opponent.energyFrozen = true
    this.opponent.consumeEnergy()
    this._onShowEffect?.(this.opponent.id, false)
  }

  deactivatePlayerDomain() {
    this.playerDomainActive.value = false
    this.player.inDomainMode = false
    this.player.energyFrozen = false
  }

  deactivateOpponentDomain() {
    this.opponentDomainActive.value = false
    this.opponent.inDomainMode = false
    this.opponent.energyFrozen = false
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

export { DOMAIN_FIXED_HEAL }
