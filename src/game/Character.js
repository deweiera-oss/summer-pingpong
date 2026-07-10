const ENERGY_MAX = 100
const HP_MAX = 100
const BREAK_MAX = 100

export const CHARACTER_NAME = {
  HAIRI: "羽依里",
  TENZEN: "天善",
  AO: "苍",
  CHIBUSASAN: "静久",
  KAMOME: "鸥",
  KDWAMOTE: "鸣濑小鸠",
  KYOKO: "镜子",
  MIKI: "美希",
  RYOICHI: "良一",
  SHIKI: "识",
  SHIROHA: "白羽",
  TSUMUGI: "紬",
  UMI: "羽末"
}

export const CHARACTER_AUDIO_COUNTS = {
  HAIRI:  { common: 7, skill: 3, stagger: 1, hurt: 2, zone: 1 },
  TENZEN: { common: 7, skill: 2, stagger: 0, hurt: 1, zone: 1 },
  SHIROHA: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  AO: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  CHIBUSASAN: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  KAMOME: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  KDWAMOTE: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  KYOKO: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  MIKI: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  RYOICHI: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  SHIKI: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  TSUMUGI: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  UMI: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 }
}

export const CHARACTER_DIALOG_DATA = {
  HAIRI: {
    common: [
      { text: '哈！', expression: 'smile' },
      { text: '上吧！', expression: 'shout' },
      { text: '别迷上我了！', expression: 'smile' },
      { text: '喝！', expression: 'smile' },
      { text: '小菜一碟', expression: 'smile' },
      { text: '哟！', expression: 'normol' },
      { text: '这个怎么样！', expression: 'shout' },
      { text: '嘿！', expression: 'smile' },
      { text: '还差得远呢！', expression: 'smile' },
    ],
    skill: [
      { text: '堕天流·幻想邻人', expression: 'shout', title: "羽依里的堕天流·幻想邻人" },
      { text: '堕天流·暗黑书架', expression: 'shout', title: "羽依里的堕天流·暗黑书架" },
      { text: '堕天流·封印绷带', expression: 'shout', title: "羽依里的堕天流·封印绷带" },
    ],
    stagger: [
      { text: '糟了！', expression: 'silence', title: "羽依里把球打到了高处！" },
      { text: '额啊', expression: 'silence', title: "羽依里把球打到了高处！" },
      { text: '等等！', expression: 'silence', title: "羽依里把球打到了高处！" },
      { text: '唔！这是何等的威力！', expression: 'silence', title: "羽依里把球打到了高处！" }
    ],
    smash: [
      { text: '去吧！！！', expression: 'shout' },
      { text: '就是这个！', expression: 'shout' },
    ],
    counter: [
      { text: '回敬你！', expression: 'shout', title: "羽依里应战了！" },
      { text: '还算是有点威力啊！', expression: 'smile', title: "羽依里应战了！" },
    ],
    hurt:[
      { text: '等等！', expression: 'hurt' },
      { text: '真的假的！', expression: 'hurt' }
    ],
    ultimate: [
      { text: '堕天流·妖精解放', expression: 'shout', title: "羽依里的堕天流·妖精解放" },
    ],
    zone: [
      { text: '鹰原————，羽依里————！', expression: 'shout', title: '羽依里展开了领域！', desc: '球拍的耐久正在自动回复！' }
    ]
  },
  TENZEN: {
    common: [
      { text: '可以啊', expression: 'normol' },
      { text: '怎么样', expression: 'normol' },
      { text: '继续来啊', expression: 'shout' },
      { text: '不坏', expression: 'smile' },
      { text: '让我认清你的存在！', expression: 'smile' },
      { text: '太慢了！', expression: 'normol' },
      { text: '哼！', expression: 'silence' },
      { text: '怎么了', expression: 'silence' },
    ],
    skill: [
      { text: '这就是，我的认真了......', expression: 'showing', title: "天善的奥义·武家诸拨斗" },
      { text: '不是那种程度的东西吧！', expression: 'show_shout', title: "天善把球打回来了！" },
    ],
    stagger: [
      { text: '呃！', expression: 'silence', title: "天善把球打到了高处！" },
      { text: '唔...这种程度...', expression: 'silence', title: "天善把球打到了高处！" },
    ],
    smash: [
      { text: '你觉得我会看漏吗？！', expression: 'show_shout' },
      { text: '接下我灵魂的一击吧！', expression: 'showing' },
    ],
    counter: [
      { text: '汉谟拉比炮·天！', expression: 'showing', title: "天善把球打回来了！" },
      { text: '不是那种程度的东西吧！', expression: 'show_shout', title: "天善把球打回来了！" },
    ],
    hurt: [
      { text: '不坏', expression: 'silence' },
      { text: '噶呼！', expression: 'shout' }
    ],
    ultimate: [
      { text: '这就是我的全力！', expression: 'show_shout', title: "天善的全力一击！" },
    ],
    zone: [
      { text: '哈啊哈啊，好爽好爽啊——！', expression: 'domain', title: '天善展开了领域！', desc: '击球图标变成了五个！' }
    ]
  },
  SHIROHA: {
    common: [
      { text: '诶', expression: '' },
      { text: '呀', expression: '' },
      { text: '看招！', expression: '' },
      { text: '诶！', expression: '' },
      { text: '呀！', expression: '' },
      { text: '看我这招！', expression: '' },
    ],
    skill: [
      { text: '鸣濑之漩涡！', expression: '', title: "" },
      { text: '这样就...嗯！', expression: '', title: "" },
    ],
    stagger: [
      { text: '啊...', expression: '', title: "白羽把球打到了高处！" },
      { text: '糟了', expression: '', title: "白羽把球打到了高处！" },
    ],
    smash: [
      { text: '唔......嗯！', expression: '' }
    ],
    counter: [
      { text: '这种程度轻松的很！', expression: '', title: "白羽把球打回来了！" },
      { text: '我都看穿了！', expression: '', title: "白羽把球打回来了！" },
    ],
    hurt:[
      { text: '', expression: '' },
    ],
    ultimate: [
      { text: '嗯嗯嗯......超灵弹————！', expression: 'shout', title: "白羽的超灵弹" },
    ],
    zone: [
      { text: '', expression: '', title: '', desc: '' }
    ]
  },
  TEST: {
    common: [
      { text: '', expression: '' },
    ],
    skill: [
      { text: '', expression: '', title: "" },
    ],
    stagger: [
      { text: '', expression: '', title: "" }
    ],
    smash: [
      { text: '', expression: '', title: "" }
    ],
    counter: [
      { text: '', expression: '', title: "" }
    ],
    hurt:[
      { text: '', expression: '' },
    ],
    zone: [
      { text: '', expression: '', title: '', desc: '' }
    ]
  },
  
}

export class Character {
  constructor(id, name, isPlayer) {
    this.id = id
    this.name = name
    this.isPlayer = isPlayer

    this.hp = HP_MAX
    this.maxHp = HP_MAX
    this.breakGauge = BREAK_MAX
    this.maxBreak = BREAK_MAX
    this.energy = 0
    this.maxEnergy = ENERGY_MAX

    this.energyFrozen = false
    this.inDomainMode = false
    this.domainRoundsRemaining = 0
    this.inBreakMode = false
    this.breakRoundsRemaining = 0
  }

  reset() {
    this.hp = this.maxHp
    this.breakGauge = BREAK_MAX
    this.energy = 0
    this.energyFrozen = false
    this.inDomainMode = false
    this.domainRoundsRemaining = 0
    this.inBreakMode = false
    this.breakRoundsRemaining = 0
  }

  damageHp(amount) {
    const before = this.hp
    this.hp = Math.max(0, this.hp - amount)
    return before - this.hp
  }

  damageBreak(amount) {
    this.breakGauge = Math.max(0, this.breakGauge - amount)
  }

  healBreak(amount) {
    this.breakGauge = Math.min(this.maxBreak, this.breakGauge + amount)
  }

  addEnergy(amount) {
    if (this.energyFrozen) return
    if (amount <= 0) return
    this.energy = Math.min(this.maxEnergy, this.energy + amount)
  }

  consumeEnergy() {
    this.energy = 0
  }

  isDefeated() {
    return this.hp <= 0
  }

  isEnergyFull() {
    return this.energy >= this.maxEnergy
  }

  isBreakZero() {
    return this.breakGauge <= 0
  }
}

export function createHAIRI() {
  return new Character('HAIRI', 'HAIRI', true)
}

export function createTENZEN() {
  return new Character('TENZEN', 'TENZEN', false)
}

export function createCharacter(id, name, isPlayer) {
  return new Character(id, name, isPlayer)
}
