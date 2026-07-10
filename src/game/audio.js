import { AUDIO_BASE } from './constants'
import { CHARACTER_AUDIO_COUNTS } from './Character'

export function playHitSound(quality) {
  const audio = new Audio(AUDIO_BASE + 'hit/rating/' + quality + '.ogg')
  audio.volume = 0.8
  audio.play().catch(() => {})
}

export function playSuperHitSound() {
  const audio = new Audio(AUDIO_BASE + 'hit/skill.ogg')
  audio.volume = 0.8
  audio.play().catch(() => {})
}

export function playSuperReadySound() {
  const audio = new Audio(AUDIO_BASE + 'hit/ready.ogg')
  audio.volume = 0.4
  audio.play().catch(() => {})
}

export function playPingSound() {
  const audio = new Audio(AUDIO_BASE + 'hit/ping.ogg')
  audio.volume = 0.6
  audio.play().catch(() => {})
}

export function playPongSound() {
  const audio = new Audio(AUDIO_BASE + 'hit/pong.ogg')
  audio.volume = 0.6
  audio.play().catch(() => {})
}

export function playDamageSound() {
  const audio = new Audio(AUDIO_BASE + 'hit/damage.ogg')
  audio.play().catch(() => {})
}

// 随机播放某角色某类型语音，返回所选语音索引（供对话框取文本用）
export function playCharacterSound(characterId, type) {
  const counts = CHARACTER_AUDIO_COUNTS[characterId]
  if (!counts || !counts[type] || counts[type] <= 0) return -1
  const index = Math.floor(Math.random() * counts[type])
  let audio = new Audio(AUDIO_BASE + 'character/' + characterId + '/' + type + (index + 1) + '.ogg')
  audio.volume = 1
  audio.play().catch(() => {})
  if (type === 'hurt') {
    playDamageSound()
  }
  return index
}
