import { reactive } from 'vue'
import { CHARACTER_DIALOG_DATA } from './Character'
import { playCharacterSound } from './audio'

// UI 反馈管理器：评价浮字 / 对话框 / Super Hit 特写 / Miss 特效 / 领域特写
export class UIEffects {
  constructor() {
    this.feedbacks = reactive([])
    this.feedbackIdCounter = 0

    this.centerTitle = reactive({ visible: false, text: '', isRedBg: true })
    this.showingEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true })
    this.missEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true, damage: 0 })
    this.domainShowingEffect = reactive({ visible: false, characterId: '', expression: '', isPlayer: true })
    this.dialog = reactive({ visible: false, characterId: '', text: '', expression: '', isPlayer: true })

    this._centerTitleTimeout = null
    this._showingEffectTimeout = null
    this._missEffectTimeout = null
    this._domainEffectTimeout = null
    this._domainDescTimeout = null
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
  showCenterTitle(text, isRedBg) {
    this.centerTitle.text = text
    this.centerTitle.isRedBg = isRedBg
    this.centerTitle.visible = true

    if (this._centerTitleTimeout) clearTimeout(this._centerTitleTimeout)
    this._centerTitleTimeout = setTimeout(() => {
      this.centerTitle.visible = false
    }, 2000)
  }

  // Super Hit 专用：中央标题 + 屏幕中央肖像
  // characterId 和 voiceIdx 用于从 skill 对话数据中取表情图片
  showSuperHitEffect(title, isRedBg, isPlayer, characterId, voiceIdx) {
    this.showCenterTitle(title, isRedBg)
    this.showingEffect.visible = true
    this.showingEffect.isPlayer = isPlayer
    this.showingEffect.characterId = characterId

    // 从 skill 对话数据中取表情，缺失时回退到 'showing'
    const skillList = CHARACTER_DIALOG_DATA[characterId]?.skill
    if (skillList && voiceIdx >= 0 && voiceIdx < skillList.length) {
      this.showingEffect.expression = skillList[voiceIdx].expression
    } else {
      this.showingEffect.expression = 'showing'
    }

    if (this._showingEffectTimeout) clearTimeout(this._showingEffectTimeout)
    this._showingEffectTimeout = setTimeout(() => {
      this.showingEffect.visible = false
    }, 2000)
  }

  // Miss 时显示受击对话框 + 屏幕中央人物肖像 + 伤害数字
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

  // 领域展开时显示对话框 + 屏幕中央人物肖像 + 先后显示 title/desc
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

    if (this._domainEffectTimeout) clearTimeout(this._domainEffectTimeout)
    this._domainEffectTimeout = setTimeout(() => {
      this.domainShowingEffect.visible = false
    }, 2000)

    if (this._domainDescTimeout) clearTimeout(this._domainDescTimeout)
    this._domainDescTimeout = setTimeout(() => {
      this.showCenterTitle(zoneList[idx].desc, !isPlayer)
    }, 2500)
  }

  // 取角色 skill 语音对应的特写标题，缺失时用 fallback
  getSkillTitle(characterId, voiceIdx, fallback) {
    const skillList = CHARACTER_DIALOG_DATA[characterId]?.skill
    if (skillList && voiceIdx >= 0 && voiceIdx < skillList.length) {
      return skillList[voiceIdx].title
    }
    return fallback
  }

  // 重置所有 UI 状态
  reset() {
    this.feedbacks.length = 0
    this.centerTitle.visible = false
    this.showingEffect.visible = false
    this.missEffect.visible = false
    this.domainShowingEffect.visible = false
    this.dialog.visible = false
    this.clearTimeouts()
  }

  // 清理所有 UI 相关定时器（白名单定时器，不在引擎主 clearAllTimeouts 中清除）
  clearTimeouts() {
    if (this._centerTitleTimeout) { clearTimeout(this._centerTitleTimeout); this._centerTitleTimeout = null }
    if (this._showingEffectTimeout) { clearTimeout(this._showingEffectTimeout); this._showingEffectTimeout = null }
    if (this._missEffectTimeout) { clearTimeout(this._missEffectTimeout); this._missEffectTimeout = null }
    if (this._domainEffectTimeout) { clearTimeout(this._domainEffectTimeout); this._domainEffectTimeout = null }
    if (this._domainDescTimeout) { clearTimeout(this._domainDescTimeout); this._domainDescTimeout = null }
    if (this._dialogTimeout) { clearTimeout(this._dialogTimeout); this._dialogTimeout = null }
  }
}
