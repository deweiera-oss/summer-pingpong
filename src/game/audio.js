import { AUDIO_BASE } from './constants'
import { CHARACTER_AUDIO_COUNTS } from './Character'

// ================================================================
//  音效缓存池
//  重复播放同一音效时复用 Audio 对象，避免反复创建带来的开销
// ================================================================

// 单例音效缓存：key → Audio 对象（ping / pong / skill / ready / damage / rating/* 等）
const soundCache = new Map()

// 角色语音缓存：`${characterId}/${type}` → Audio[]
// 每个角色每种语音类型有多个变体，全部预建缓存
const characterVoiceCache = new Map()

// 获取或创建单例音效 Audio
function getSound(key, url) {
  let audio = soundCache.get(key)
  if (!audio) {
    audio = new Audio(url)
    soundCache.set(key, audio)
  }
  return audio
}

// 播放单例音效：复用 Audio 对象，重置 currentTime 以便重叠播放时重新开始
function playSound(key, url, volume = 1) {
  const audio = getSound(key, url)
  audio.volume = volume
  // 重置到开头，允许快速重复触发（如连续 ping/pong）
  audio.currentTime = 0
  audio.play().catch(() => {})
}

// 获取或创建角色语音缓存数组
function getCharacterVoices(characterId, type) {
  const cacheKey = `${characterId}/${type}`
  let voices = characterVoiceCache.get(cacheKey)
  if (!voices) {
    const counts = CHARACTER_AUDIO_COUNTS[characterId]
    const count = counts?.[type] || 0
    voices = []
    for (let i = 0; i < count; i++) {
      voices.push(new Audio(AUDIO_BASE + 'character/' + characterId + '/' + type + (i + 1) + '.ogg'))
    }
    if (voices.length > 0) characterVoiceCache.set(cacheKey, voices)
  }
  return voices
}

// ================================================================
//  对外播放接口
// ================================================================

export function playHitSound(quality) {
  playSound('rating/' + quality, AUDIO_BASE + 'hit/rating/' + quality + '.ogg', 0.8)
}

export function playSuperHitSound() {
  playSound('skill', AUDIO_BASE + 'hit/skill.ogg', 0.8)
}

export function playSuperReadySound() {
  playSound('ready', AUDIO_BASE + 'hit/ready.ogg', 0.4)
}

export function playPingSound() {
  playSound('ping', AUDIO_BASE + 'hit/ping.ogg', 0.6)
}

export function playPongSound() {
  playSound('pong', AUDIO_BASE + 'hit/pong.ogg', 0.6)
}

export function playDamageSound() {
  playSound('damage', AUDIO_BASE + 'hit/damage.ogg', 1)
}

// 随机播放某角色某类型语音，返回所选语音索引（供对话框取文本用）
export function playCharacterSound(characterId, type) {
  const voices = getCharacterVoices(characterId, type)
  if (voices.length === 0) return -1
  const index = Math.floor(Math.random() * voices.length)
  const audio = voices[index]
  audio.volume = 1
  audio.currentTime = 0
  audio.play().catch(() => {})
  switch (type) {
    case 'hurt':
    case 'fail':
    case 'stagger':
      playDamageSound()
      break;
  }
  return index
}
