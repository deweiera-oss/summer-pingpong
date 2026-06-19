let bgm = null

export function playBgm(src) {
  if (bgm) {
    bgm.pause()
    bgm = null
  }
  bgm = new Audio(src)
  bgm.loop = true
  bgm.volume = 0.5
  bgm.play()
}

export function stopBgm() {
  if (bgm) {
    bgm.pause()
    bgm.currentTime = 0
    bgm = null
  }
}

export function isBgmExist() {
  return bgm != null
}