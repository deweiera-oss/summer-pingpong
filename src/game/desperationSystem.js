import { ref } from 'vue'
import { MISS_HIT_SERVE_DELAY, DESPERATION_HP_THRESHOLD } from './constants'

//  职责：检测一方 HP 首次低于阈值，触发 desperation 状态
//  特写展示委托给 UIEffects.showDesperationEffect
export class DesperationSystem {
  constructor(player, opponent) {
    this.player = player
    this.opponent = opponent

    this.playerDesperation = ref(false)
    this.opponentDesperation = ref(false)

    this._onShowEffect = null
    this.lastActivation = { player: false, opponent: false } // 记录本回合刚触发的一方（供 breakSystem 查询）
  }

  setShowEffectCallback(callback) {
    this._onShowEffect = callback
  }

  // 失误后检查是否有一方 HP 首次低于阈值，返回是否即将触发特写
  // who: 本回合失误的一方
  checkActivation(who) {
    this.lastActivation = { player: false, opponent: false }
    if (who === 'player') {
      if (!this.playerDesperation.value && this.player.hp / this.player.maxHp < DESPERATION_HP_THRESHOLD) {
        this.playerDesperation.value = true
        this.lastActivation.player = true
        setTimeout(() => this._onShowEffect?.(this.player.id, true), MISS_HIT_SERVE_DELAY)
        return true
      }
    } else if (who === 'opponent') {
      if (!this.opponentDesperation.value && this.opponent.hp / this.opponent.maxHp < DESPERATION_HP_THRESHOLD) {
        this.opponentDesperation.value = true
        this.lastActivation.opponent = true
        setTimeout(() => this._onShowEffect?.(this.opponent.id, false), MISS_HIT_SERVE_DELAY)
        return true
      }
    }
    return false
  }

  reset() {
    this.playerDesperation.value = false
    this.opponentDesperation.value = false
  }
}
