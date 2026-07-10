import { ref } from 'vue'
import {
  OPPONENT_SUPER_MIN_HITS,
  OPPONENT_SUPER_MAX_HITS,
  OPPONENT_SUPER_CHANCE_PER_HIT
} from './constants'

// 对手 Super Hit 触发判定
// 通过累计回球数与概率区间决定对手是否触发 super hit
export class OpponentAI {
  constructor() {
    this.superCount = ref(0)
    this.superAudioPending = false
  }

  // 累计回球并检查是否触发 super hit
  checkSuperHit() {
    this.superCount.value++
    if (this.superCount.value < OPPONENT_SUPER_MIN_HITS) return false
    if (this.superCount.value >= OPPONENT_SUPER_MAX_HITS) return true
    const chance = (this.superCount.value - OPPONENT_SUPER_MIN_HITS + 1) * OPPONENT_SUPER_CHANCE_PER_HIT
    return Math.random() < chance
  }

  // 触发后随机衰减累计计数，避免对手连续 super
  resetSuperCount() {
    const roll = Math.random()
    if (roll < 1 / 3) {
      this.superCount.value = 0
    } else if (roll < 2 / 3) {
      this.superCount.value = Math.floor(this.superCount.value / 2)
    }
  }

  reset() {
    this.superCount.value = 0
    this.superAudioPending = false
  }
}
