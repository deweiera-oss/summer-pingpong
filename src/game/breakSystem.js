import { BREAK_MAX, BREAK_MODE_ROUNDS } from './constants'

// 韧性(球拍)系统：管理无球拍状态的进入/恢复
export function updateBreakMode(character, isPlayer, hitPointIconType) {
  // 无球拍状态回合递减 → 恢复
  if (character.inBreakMode) {
    character.breakRoundsRemaining--
    if (character.breakRoundsRemaining <= 0) {
      character.inBreakMode = false
      character.breakGauge = BREAK_MAX
      if (isPlayer) hitPointIconType.value = 'tap'
    }
  }

  // 韧性空 → 进入无球拍状态
  if (character.isBreakZero() && !character.inBreakMode) {
    character.inBreakMode = true
    character.breakRoundsRemaining = BREAK_MODE_ROUNDS
    if (isPlayer) hitPointIconType.value = 'hand'
  }
}
