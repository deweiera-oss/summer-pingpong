import { reactive } from 'vue'
import { CHARACTER_NAME, CHARACTER_DIALOG_DATA } from './Character'
import { playCharacterSound, playSuperHitSound } from './audio'
import { DESPERATION_ACTIVE_DELAY } from './constants'
import excellentPromptFont from '@/assets/match_playing/font/excellent_prompt_font.png'

// UI 反馈管理器：评价浮字 / 对话框 / Super Hit 特写 / Miss 特效 / 领域特写
export class UIEffects {
  constructor() {
    this.feedbacks = reactive([])
    this.feedbackIdCounter = 0

    this.centerTitle = reactive({ visible: false, text: '', isRedBg: true })
    this.showingEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true })
    this.missEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true, damage: 0 })
    this.domainShowingEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true })
    this.desperationShowingEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true })
    this.breakShowingEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true, hideFont: false })
    this.breakRecoverEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true })
    this.smashChanceEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true, isCounter: false })
    this.dialog = reactive({ visible: false, characterId: '', text: '', expression: '', isPlayer: true })
    // 技能触发的 excellent_prompt 中央图片提示（部分角色 super hit 时显示）
    this.excellentPromptEffect = reactive({ visible: false, src: excellentPromptFont })

    this._centerTitleTimeout = null
    this._showingEffectTimeout = null
    this._showingEffectDescTimeout = null
    this._missEffectTimeout = null
    this._domainEffectTimeout = null
    this._domainDescTimeout = null
    this._desperationEffectTimeout = null
    this._breakEffectTimeout = null
    this._breakRecoverEffectTimeout = null
    this._smashChanceTimeout = null
    this._dialogTimeout = null
  }

  // 评价浮字
  addFeedbackImage(src, x, y) {
    const id = this.feedbackIdCounter++
    this.feedbacks.push({ id, src, x, y })
    setTimeout(() => {
      const idx = this.feedbacks.findIndex(f => f.id === id)
      if (idx !== -1) this.feedbacks.splice(idx, 1)
    }, 1000)
  }

  // 对话框
  showDialog(characterId, type, index, isPlayer) {
    const entry = CHARACTER_DIALOG_DATA[characterId]?.[type]?.[index]
    if (!entry) return
    if (this._dialogTimeout) clearTimeout(this._dialogTimeout)
    this.dialog.visible = true
    this.dialog.characterId = characterId
    this.dialog.text = entry.text
    this.dialog.expression = entry.expression
    this.dialog.isPlayer = isPlayer
    this._dialogTimeout = setTimeout(() => { this.dialog.visible = false }, 2000)
  }

  // 中央标题
  // time: 显示时间
  showCenterTitle(text, isRedBg, time = 2000) {
    this.centerTitle.text = text
    this.centerTitle.isRedBg = isRedBg
    this.centerTitle.visible = true

    if (this._centerTitleTimeout) clearTimeout(this._centerTitleTimeout)
    this._centerTitleTimeout = setTimeout(() => {
      this.centerTitle.visible = false
    }, time)
  }

  // Super Hit / Counter Hit 特写：中央标题 + 屏幕中央肖像
  // voiceType 决定从哪种对话数据（skill / counter）中取表情图片
  // title 为原始技能名（不含角色名前缀），由本方法拼接 "角色名+的+title"
  // title 为空时使用默认文本 "角色名+把球打回来了！"
  showSuperHitEffect(title, isRedBg, isPlayer, characterId, voiceIdx, voiceType = 'skill') {
    const charName = CHARACTER_NAME[characterId] || ''
    let processedTitle
    if (title && String(title).trim()) {
      processedTitle = charName + '的' + title
    } else {
      processedTitle = charName + '把球打回' + (isPlayer? '去': '来') + '了！'
    }

    this.showCenterTitle(processedTitle, isRedBg)
    this.showingEffect.visible = true
    this.showingEffect.isPlayer = isPlayer
    this.showingEffect.characterId = characterId

    // 从对应对话数据中取表情和 desc，缺失时回退到 'showing'
    const voiceList = CHARACTER_DIALOG_DATA[characterId]?.[voiceType]
    let desc = null
    if (voiceList && voiceIdx >= 0 && voiceIdx < voiceList.length) {
      this.showingEffect.expression = voiceList[voiceIdx].expression
      desc = voiceList[voiceIdx].desc || null
    } else {
      this.showingEffect.expression = 'showing'
    }

    playSuperHitSound()

    if (this._showingEffectTimeout) clearTimeout(this._showingEffectTimeout)
    this._showingEffectTimeout = setTimeout(() => {
      this.showingEffect.visible = false
    }, 2000)

    // 有 desc 时延时播放第二个中央标题（与领域展开效果同理）
    if (this._showingEffectDescTimeout) clearTimeout(this._showingEffectDescTimeout)
    if (desc) {
      this._showingEffectDescTimeout = setTimeout(() => {
        this.showCenterTitle(desc, isRedBg)
      }, 2500)
    }
  }

  // Miss特写：显示受击对话框 + 屏幕中央人物肖像 + 伤害数字
  showMissEffect(characterId, isPlayer, damage, characterGetter) {
    const hurtList = CHARACTER_DIALOG_DATA[characterId]?.hurt
    if (!hurtList || hurtList.length === 0) return
    const charId = isPlayer ? characterGetter.player().id : characterGetter.opponent().id
    const voiceIdx = playCharacterSound(charId, 'hurt')
    this.showDialog(characterId, 'hurt', voiceIdx, isPlayer)

    this.missEffect.characterId = characterId
    this.missEffect.expression = hurtList[voiceIdx].expression
    this.missEffect.isPlayer = isPlayer
    this.missEffect.damage = damage
    this.missEffect.visible = true

    if (this._missEffectTimeout) clearTimeout(this._missEffectTimeout)
    this._missEffectTimeout = setTimeout(() => {
      this.missEffect.visible = false
    }, 2000)
  }

  // HP 归零时显示失败特写：对话框 + 屏幕中央人物肖像，使用 fail 语音/文本
  // 返回特写持续时长（ms），供引擎在特写结束后再触发 KO 流程
  showFailEffect(characterId, isPlayer, damage, characterGetter) {
    const failList = CHARACTER_DIALOG_DATA[characterId]?.fail
    const charId = isPlayer ? characterGetter.player().id : characterGetter.opponent().id
    const idx = 0
    if (failList && failList.length > 0) {
      playCharacterSound(charId, 'fail')
      this.showDialog(characterId, 'fail', idx, isPlayer)

      this.missEffect.characterId = characterId
      this.missEffect.expression = failList[idx].expression
      this.missEffect.isPlayer = isPlayer
      this.missEffect.damage = damage
      this.missEffect.visible = true
    }

    const duration = 2000
    if (this._missEffectTimeout) clearTimeout(this._missEffectTimeout)
    this._missEffectTimeout = setTimeout(() => {
      this.missEffect.visible = false
    }, duration)
    return duration
  }

  // 领域展开特写：显示对话框 + 屏幕中央人物肖像 + 先后显示 title/desc
  showDomainEffect(characterId, isPlayer) {
    const zoneList = CHARACTER_DIALOG_DATA[characterId]?.zone
    if (!zoneList || zoneList.length === 0) return
    const voiceIdx = playCharacterSound(characterId, 'zone')
    const idx = (voiceIdx >= 0 && voiceIdx < zoneList.length) ? voiceIdx : Math.floor(Math.random() * zoneList.length)
    this.showDialog(characterId, 'zone', idx, isPlayer)

    this.domainShowingEffect.characterId = characterId
    this.domainShowingEffect.expression = zoneList[idx].expression
    this.domainShowingEffect.isPlayer = isPlayer
    this.domainShowingEffect.visible = true

    this.showCenterTitle(zoneList[idx].title, !isPlayer)

    playSuperHitSound()

    if (this._domainEffectTimeout) clearTimeout(this._domainEffectTimeout)
    this._domainEffectTimeout = setTimeout(() => {
      this.domainShowingEffect.visible = false
    }, 2000)

    if (this._domainDescTimeout) clearTimeout(this._domainDescTimeout)
    this._domainDescTimeout = setTimeout(() => {
      this.showCenterTitle(zoneList[idx].desc, !isPlayer)
    }, 2500)
  }

  // 残血增强触发时显示对话框 + 屏幕中央人物肖像 + 中央标题
  showDesperationEffect(characterId, isPlayer) {
    const list = CHARACTER_DIALOG_DATA[characterId]?.desperation
    if (!list || list.length === 0) return
    const voiceIdx = playCharacterSound(characterId, 'desperation')
    const idx = (voiceIdx >= 0 && voiceIdx < list.length) ? voiceIdx : Math.floor(Math.random() * list.length)
    this.showDialog(characterId, 'desperation', idx, isPlayer)

    this.desperationShowingEffect.characterId = characterId
    this.desperationShowingEffect.expression = list[idx].expression
    this.desperationShowingEffect.isPlayer = isPlayer
    this.desperationShowingEffect.visible = true

    this.showCenterTitle(list[idx].title, !isPlayer, DESPERATION_ACTIVE_DELAY)

    playSuperHitSound()

    if (this._desperationEffectTimeout) clearTimeout(this._desperationEffectTimeout)
    this._desperationEffectTimeout = setTimeout(() => {
      this.desperationShowingEffect.visible = false
    }, 2000)
  }

  // Break 特写：对话框 + 中央标题 + 屏幕中间肖像 + break_font（stagger 语音/文本）
  // hideFont=true 时不显示 break 字体图片（用于 smash chance 后触发的 break）
  showBreakEffect(characterId, isPlayer, hideFont = false) {
    const list = CHARACTER_DIALOG_DATA[characterId]?.stagger
    if (!list || list.length === 0) return
    const voiceIdx = playCharacterSound(characterId, 'stagger')
    const idx = (voiceIdx >= 0 && voiceIdx < list.length) ? voiceIdx : Math.floor(Math.random() * list.length)
    this.showDialog(characterId, 'stagger', idx, isPlayer)

    this.breakShowingEffect.characterId = characterId
    this.breakShowingEffect.expression = list[idx].expression
    this.breakShowingEffect.isPlayer = isPlayer
    this.breakShowingEffect.hideFont = hideFont
    this.breakShowingEffect.visible = true

    this.showCenterTitle(list[idx].title, !isPlayer)

    if (this._breakEffectTimeout) clearTimeout(this._breakEffectTimeout)
    this._breakEffectTimeout = setTimeout(() => {
      this.breakShowingEffect.visible = false
    }, 2000)
  }

  // Break 恢复特写：对话框 + 中央标题 + 屏幕中间肖像（cleansed 语音/文本）
  showBreakRecoverEffect(characterId, isPlayer) {
    const list = CHARACTER_DIALOG_DATA[characterId]?.cleansed
    if (!list || list.length === 0) return
    const voiceIdx = playCharacterSound(characterId, 'cleansed')
    const idx = (voiceIdx >= 0 && voiceIdx < list.length) ? voiceIdx : Math.floor(Math.random() * list.length)
    this.showDialog(characterId, 'cleansed', idx, isPlayer)

    this.breakRecoverEffect.characterId = characterId
    this.breakRecoverEffect.expression = list[idx].expression
    this.breakRecoverEffect.isPlayer = isPlayer
    this.breakRecoverEffect.visible = true

    if (list[idx].title) {
      this.showCenterTitle(list[idx].title, !isPlayer)
    }

    if (this._breakRecoverEffectTimeout) clearTimeout(this._breakRecoverEffectTimeout)
    this._breakRecoverEffectTimeout = setTimeout(() => {
      this.breakRecoverEffect.visible = false
    }, 2000)
  }

  // Smash Chance / Smash Counter 特写：对话框 + 屏幕中间肖像 + smash_font + (chance_font | counter_font) + sprite 背景
  // isCounter=true 时使用 counter 语音/文本 + counter_font（替代 chance_font），并显示中央标题
  showSmashChanceEffect(characterId, isPlayer, isCounter = false) {
    const type = isCounter ? 'counter' : 'smash'
    const list = CHARACTER_DIALOG_DATA[characterId]?.[type]
    if (!list || list.length === 0) return
    const voiceIdx = playCharacterSound(characterId, type)
    const idx = (voiceIdx >= 0 && voiceIdx < list.length) ? voiceIdx : Math.floor(Math.random() * list.length)
    this.showDialog(characterId, type, idx, isPlayer)

    this.smashChanceEffect.characterId = characterId
    this.smashChanceEffect.expression = list[idx].expression
    this.smashChanceEffect.isPlayer = isPlayer
    this.smashChanceEffect.isCounter = isCounter
    this.smashChanceEffect.visible = true

    // smash counter 显示中央标题（counter dialog 含 title 字段）
    if (isCounter && list[idx].title) {
      this.showCenterTitle(list[idx].title, !isPlayer)
    }

    playSuperHitSound()

    if (this._smashChanceTimeout) clearTimeout(this._smashChanceTimeout)
    this._smashChanceTimeout = setTimeout(() => {
      this.smashChanceEffect.visible = false
    }, 2000)
  }

  // 取角色语音对应的特写标题，缺失时用 fallback
  // voiceType 决定从哪种对话数据（skill / counter）中取 title
  getSkillTitle(characterId, voiceIdx, fallback, voiceType = 'skill') {
    const voiceList = CHARACTER_DIALOG_DATA[characterId]?.[voiceType]
    if (voiceList && voiceIdx >= 0 && voiceIdx < voiceList.length) {
      return voiceList[voiceIdx].title
    }
    return fallback
  }

  // 显示 excellent_prompt 中央图片（部分角色 super hit 技能触发，提示玩家需 excellent 击球）
  // 持续到 hideExcellentPromptEffect 被调用（玩家击球后由引擎清除）
  showExcellentPromptEffect() {
    this.excellentPromptEffect.visible = true
  }

  hideExcellentPromptEffect() {
    this.excellentPromptEffect.visible = false
  }

  // 重置所有 UI 状态
  reset() {
    this.feedbacks.length = 0
    this.centerTitle.visible = false
    this.showingEffect.visible = false
    this.missEffect.visible = false
    this.domainShowingEffect.visible = false
    this.desperationShowingEffect.visible = false
    this.breakShowingEffect.visible = false
    this.breakShowingEffect.hideFont = false
    this.breakRecoverEffect.visible = false
    this.smashChanceEffect.visible = false
    this.smashChanceEffect.isCounter = false
    this.dialog.visible = false
    this.excellentPromptEffect.visible = false
    this.clearTimeouts()
  }

  // 清理所有 UI 相关定时器（白名单定时器，不在引擎主 clearAllTimeouts 中清除）
  clearTimeouts() {
    if (this._centerTitleTimeout) { clearTimeout(this._centerTitleTimeout); this._centerTitleTimeout = null }
    if (this._showingEffectTimeout) { clearTimeout(this._showingEffectTimeout); this._showingEffectTimeout = null }
    if (this._showingEffectDescTimeout) { clearTimeout(this._showingEffectDescTimeout); this._showingEffectDescTimeout = null }
    if (this._missEffectTimeout) { clearTimeout(this._missEffectTimeout); this._missEffectTimeout = null }
    if (this._domainEffectTimeout) { clearTimeout(this._domainEffectTimeout); this._domainEffectTimeout = null }
    if (this._domainDescTimeout) { clearTimeout(this._domainDescTimeout); this._domainDescTimeout = null }
    if (this._desperationEffectTimeout) { clearTimeout(this._desperationEffectTimeout); this._desperationEffectTimeout = null }
    if (this._breakEffectTimeout) { clearTimeout(this._breakEffectTimeout); this._breakEffectTimeout = null }
    if (this._breakRecoverEffectTimeout) { clearTimeout(this._breakRecoverEffectTimeout); this._breakRecoverEffectTimeout = null }
    if (this._smashChanceTimeout) { clearTimeout(this._smashChanceTimeout); this._smashChanceTimeout = null }
    if (this._dialogTimeout) { clearTimeout(this._dialogTimeout); this._dialogTimeout = null }
  }
}
