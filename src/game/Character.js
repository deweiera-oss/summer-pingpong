const ENERGY_MAX = 100
const HP_MAX = 100
const BREAK_MAX = 100

export const CHARACTER_AUDIO_COUNTS = {
  HAIRI:  { common: 7, skill: 2, stagger: 1, hurt: 2, zone: 1 },
  TENZEN: { common: 7, skill: 2, stagger: 0, hurt: 0, zone: 1 },
  KUKURI: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  SHIKI:  { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  AOI:    { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 },
  NARUKI: { common: 0, skill: 0, stagger: 0, hurt: 0, zone: 0 }
}

export const CHARACTER_DIALOG_DATA = {
  HAIRI: {
    common: [
      { text: '还差得远呢！', expression: 'smile' },
      { text: '上吧！', expression: 'shout' },
      { text: '别迷上我了！', expression: 'smile' },
      { text: '喝！', expression: 'smile' },
      { text: '小菜一碟', expression: 'smile' },
      { text: '哟！', expression: 'normol' },
      { text: '这个怎么样！', expression: 'shout' }
    ],
    skill: [
      { text: '堕天流·幻想邻人', expression: 'shout', title: "羽依里的堕天流·幻想邻人" },
      { text: '堕天流·妖精解放', expression: 'shout', title: "羽依里的堕天流·妖精解放" }
    ],
    stagger: [

    ],
    zone: [
      { text: '鹰原————，羽依里————！', expression: 'shout', title: '羽依里展开了领域！' }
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
      { text: '哼！', expression: 'silence' }
    ],
    skill: [
      { text: '这就是，我的认真了......', expression: 'silence', title: "天善的奥义·武家诸拨斗" },
      { text: '不是那种程度的东西吧！', expression: 'shout', title: "天善把球打回来了！" },
    ],
    stagger: [

    ],
    zone: [
      { text: '哈啊哈啊，好爽好爽啊——！', expression: 'smile', title: '天善展开了领域！' }
    ]
  }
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
