import { ref } from 'vue'
import {
  OPPONENT_SUPER_MIN_HITS,
  OPPONENT_SUPER_MAX_HITS,
  OPPONENT_SUPER_CHANCE_PER_HIT,
  OPPONENT_GRACE_ROUNDS,
  DIFFICULTY_MISS_CHANCE,
  DIFFICULTY_BREAK_MISS_CHANCE,
  OPPONENT_SMASH_RESPONSE
} from './constants'

// 对手 AI：super hit 触发判定 / 失误判定 / smash chance 响应
export class OpponentAI {
  constructor(mode) {
    this.mode = mode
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

  // 判定对手是否失误
  // quality: 玩家本次击球评分；isSpecial: super hit 或 super rally 期间
  // totalHits: 累计击球数；currentSpeed: 当前球速；inBreakMode: 对手是否处于无球拍状态
  checkMiss(quality, isSpecial, totalHits, currentSpeed, inBreakMode) {
    const isCleanExcellent = quality === 'excellent'
    // super hit 或 super rally 期间，great 评分也可进行失误判定
    const canMiss = isCleanExcellent || (isSpecial && quality === 'great')
    if (!canMiss) return false

    const graceRounds = OPPONENT_GRACE_ROUNDS[this.mode] || 0
    if (totalHits <= graceRounds) return false

    const base = inBreakMode ? DIFFICULTY_BREAK_MISS_CHANCE[this.mode] : DIFFICULTY_MISS_CHANCE[this.mode]
    console.log('失误概率：', base + currentSpeed * 0.1)
    return Math.random() < base + currentSpeed * 0.1
  }

  // 判定玩家 smash chance 击球回去后对手的响应
  // 返回 'injured'（受伤） / 'break'（break + 玩家追加 smash chance） / 'counter'（smash counter）
  checkSmashResponse() {
    const config = OPPONENT_SMASH_RESPONSE[this.mode]
    if (!config) return 'injured'

    const roll = Math.random()
    if (roll < config.injured) return 'injured'
    if (roll < config.injured + config.break) return 'break'
    return 'counter'
  }

  reset() {
    this.superCount.value = 0
    this.superAudioPending = false
  }
}
