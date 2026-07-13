import { DOMAIN_FIXED_HEAL } from './constants'

//  DomainSystem 只管理领域状态，效果施加委托给技能对象
//  新增角色领域时只需新增技能子类，无需修改 DomainSystem

// 领域技能基类
// 所有方法均为可选覆盖，基类提供空实现 / 默认返回值
export class DomainSkill {
  constructor(id) {
    this.id = id
  }

  // 领域展开时一次性效果
  onActivate() {}

  // 领域结束时恢复效果
  onDeactivate() {}

  // 每次发球时的持续效果
  // ctx: { hitPointCount, activeHitIndex, setActiveHitIndex }
  onServe(ctx) {}

  // 领域期间的击球点数量（返回 null 表示使用基础数量）
  getHitPointCount(baseCount) { return null }

  // 领域期间是否使用领域位置组
  useDomainLayouts() { return false }

  // 玩家领域期间玩家击球时的韧性恢复量（返回 0 表示不恢复）
  getPlayerBreakHeal() { return 0 }
}

// HAIRI 领域技能：玩家击球时韧性自动恢复
export class HairiDomainSkill extends DomainSkill {
  getPlayerBreakHeal() { return DOMAIN_FIXED_HEAL }
}

// 天善（默认）领域技能：击球点变为 5 个，使用领域位置组
// 用于非 SHIROHA 的对手角色
export class DefaultDomainSkill extends DomainSkill {
  getHitPointCount() { return 5 }
  useDomainLayouts() { return true }
}

// SHIROHA 领域技能：发球时打乱 activeHitIndex，迷惑玩家
export class ShirohaDomainSkill extends DomainSkill {
  onServe(ctx) {
    const count = ctx.hitPointCount
    if (count <= 1) return
    let randomIndex
    do {
      randomIndex = Math.floor(Math.random() * count)
    } while (randomIndex === ctx.activeHitIndex)
    ctx.setActiveHitIndex(randomIndex)
  }
}

// 技能工厂：根据角色 ID 创建对应的领域技能对象
export function createDomainSkill(characterId) {
  switch (characterId) {
    case 'SHIROHA':
      return new ShirohaDomainSkill()
    case 'HAIRI':
      return new HairiDomainSkill()
    default:
      return new DefaultDomainSkill()
  }
}
