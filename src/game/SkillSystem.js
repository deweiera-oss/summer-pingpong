import { SKILL_ICON_SHRINK_RATIO } from './constants'

// ================================================================
//  技能组系统（SkillSystem）
//  职责：代理不同角色 super hit 的特殊效果配置
//  采用技能委托模式，每个角色一个 SkillHandler
//  引擎层根据 handler 返回的效果配置驱动 UI / 回球 / 击球图标
// ================================================================

// 默认技能效果（无特殊效果）
const DEFAULT_EFFECT = {
  showExcellentPrompt: false,    // 是否显示 excellent_prompt_font
  triggerSmashChanceReturn: false, // 是否激活 opponentSmashChanceActive 回球逻辑
  ballAnimation: 'none',         // 回球动画：'spin' | 'swing' | 'none'
  iconShrinkRatio: 1.0           // 玩家击球图标缩小倍率
}

// 技能处理器基类
class SkillHandler {
  // 根据技能语音索引返回效果配置
  getSkillEffect(voiceIdx) {
    return DEFAULT_EFFECT
  }
}

// 羽依里（玩家）默认无特殊 super hit 效果
class HairiSkillHandler extends SkillHandler {}

// 天善的 super hit 技能组
class TenzanSkillHandler extends SkillHandler {
  getSkillEffect(voiceIdx) {
    if (voiceIdx === 0) {
      // 奥义·武家诸拨斗：显示 excellent_prompt + 套用 smash chance 回球逻辑 + 旋转回球
      return {
        showExcellentPrompt: true,
        triggerSmashChanceReturn: true,
        ballAnimation: 'spin',
        iconShrinkRatio: 1.0
      }
    }
    if (voiceIdx === 1) {
      // 奥义·魂传影念狮坐威炮：击球图标缩小 + 左右摆动回球
      return {
        showExcellentPrompt: false,
        triggerSmashChanceReturn: false,
        ballAnimation: 'swing',
        iconShrinkRatio: SKILL_ICON_SHRINK_RATIO
      }
    }
    return DEFAULT_EFFECT
  }
}

// 白羽的 super hit 技能组
class ShirohaSkillHandler extends SkillHandler {
  getSkillEffect(voiceIdx) {
    if (voiceIdx === 0) {
      // 鸣濑流·鸣濑之漩涡：显示 excellent_prompt + 套用 smash chance 回球逻辑 + 旋转回球
      return {
        showExcellentPrompt: true,
        triggerSmashChanceReturn: true,
        ballAnimation: 'spin',
        iconShrinkRatio: 1.0
      }
    }
    return DEFAULT_EFFECT
  }
}

const handlers = {
  HAIRI: new HairiSkillHandler(),
  TENZEN: new TenzanSkillHandler(),
  SHIROHA: new ShirohaSkillHandler()
}

export class SkillSystem {
  constructor() {
    // 当前激活的技能效果（对手 super hit 触发，持续到玩家击球或回合结束）
    this._activeEffect = null
  }

  // 获取角色对应的技能处理器
  getHandler(characterId) {
    return handlers[characterId] || handlers.HAIRI
  }

  // 对手触发 super hit：根据角色和语音索引激活技能效果
  // 返回激活的效果配置
  onOpponentSuperHit(characterId, voiceIdx) {
    const handler = this.getHandler(characterId)
    this._activeEffect = handler.getSkillEffect(voiceIdx)
    return this._activeEffect
  }

  // 玩家触发 super hit（目前无特殊效果，预留扩展）
  onPlayerSuperHit(characterId, voiceIdx) {
    const handler = this.getHandler(characterId)
    return handler.getSkillEffect(voiceIdx)
  }

  // 获取当前激活的技能效果
  getActiveEffect() {
    return this._activeEffect
  }

  // 当前是否有激活的技能效果
  hasActiveEffect() {
    return this._activeEffect !== null
  }

  // 获取当前击球图标缩小倍率（无效果时返回 1.0）
  getActiveIconShrinkRatio() {
    return this._activeEffect?.iconShrinkRatio ?? 1.0
  }

  // 获取当前回球动画模式（无效果时返回 'none'）
  getActiveBallAnimation() {
    return this._activeEffect?.ballAnimation ?? 'none'
  }

  // 是否显示 excellent_prompt
  shouldShowExcellentPrompt() {
    return this._activeEffect?.showExcellentPrompt ?? false
  }

  // 是否激活 smash chance 回球逻辑
  shouldTriggerSmashChanceReturn() {
    return this._activeEffect?.triggerSmashChanceReturn ?? false
  }

  // 清除激活的技能效果（玩家击球完成后或失误时调用）
  clearActiveEffect() {
    this._activeEffect = null
  }

  reset() {
    this._activeEffect = null
  }
}
