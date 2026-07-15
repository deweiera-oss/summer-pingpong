const ENERGY_MAX = 100
const HP_MAX = 100
const BREAK_MAX = 100

// 角色战斗属性（攻击力 / 防御力），影响 HP 与 Break 伤害结算
// 未配置的角色使用 DEFAULT_STATS
const DEFAULT_STATS = { attack: 10, defense: 5 }
export const CHARACTER_STATS = {
  HAIRI:    { attack: 12, defense: 6 },
  TENZEN:   { attack: 14, defense: 7 },
  SHIROHA:  { attack: 11, defense: 8 },
}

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

// 获胜立绘选择映射（值为角色资源目录下的图片名，不含扩展名）
export const CHARACTER_WIN_EMOJI = {
  HAIRI: 'ch_normal',
  TENZEN: 'ch_ready_x_proud',
  SHIROHA: 'ch_slide_smooth'
}

export const CHARACTER_AUDIO_COUNTS = {
  HAIRI: {
    common: 9, skill: 3, stagger: 5, smash: 2, counter: 4, covered: 3, protected: 1, hurt: 5, banished: 1, cleansed: 1, ultimate: 1, zone: 3, desperation: 1, fail: 1
  },
  TENZEN: {
    common: 8, skill: 2, stagger: 4, smash: 2, counter: 2, covered: 3, protected: 1, hurt: 4, banished: 1, cleansed: 1, ultimate: 1, zone: 3, desperation: 1, fail: 1
  },
  SHIROHA: {
    common: 6, skill: 2, stagger: 4, smash: 2, counter: 2, covered: 3, protected: 1, hurt: 3, banished: 1, cleansed: 1, ultimate: 1, zone: 3, desperation: 1, fail: 1
  },
  AO: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  },
  CHIBUSASAN: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  },
  KAMOME: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  },
  KDWAMOTE: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  },
  KYOKO: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  },
  MIKI: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  },
  RYOICHI: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  },
  SHIKI: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  },
  TSUMUGI: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  },
  UMI: {
    common: 0, skill: 0, stagger: 0, smash: 0, counter: 0, covered: 0, protected: 0, hurt: 0, banished: 0, cleansed: 0, ultimate: 0, zone: 0, desperation: 0, fail: 0
  }
}

export const CHARACTER_DIALOG_DATA = {
  HAIRI: {
    common: [
      { text: '哈！', expression: 'smile' },
      { text: '上吧！', expression: 'shout' },
      { text: '别迷上我了！', expression: 'smile' },
      { text: '喝！', expression: 'smile' },
      { text: '小菜一碟', expression: 'smile' },
      { text: '哟！', expression: 'normal' },
      { text: '这个怎么样！', expression: 'shout' },
      { text: '嘿！', expression: 'smile' },
      { text: '还差得远呢！', expression: 'smile' },
    ],
    skill: [
      { text: '堕天流·幻想邻人', expression: 'shout', title: "堕天流·幻想邻人" },
      { text: '堕天流·暗黑书架', expression: 'shout', title: "堕天流·暗黑书架" },
      { text: '堕天流·封印绷带', expression: 'shout', title: "堕天流·封印绷带" },
    ],
    stagger: [
      { text: '糟了！', expression: 'hurt', title: "羽依里把球打到了高处" },
      { text: '额啊', expression: 'hurt', title: "羽依里把球打到了高处" },
      { text: '等等！', expression: 'hurt', title: "羽依里把球打到了高处" },
      { text: '糟了，我的球拍！', expression: 'hurt', title: "羽依里把球打到了高处！" },
      { text: '唔！这是何等的威力！', expression: 'hurt', title: "羽依里把球打到了高处！" }
    ],
    smash: [
      { text: '去吧！！！', expression: 'shout' },
      { text: '就是这个！', expression: 'shout' },
    ],
    counter: [
      { text: '回敬你！', expression: 'shout', title: "" },
      { text: '有点威力啊！', expression: 'smile', title: "" },
      { text: '得手了！', expression: 'smile', title: "" },
      { text: '就是那里！', expression: 'smile', title: "" },
    ],
    covered: [
      { text: '得救了...', expression: 'smile' },
      { text: '谢谢！', expression: 'smile' },
      { text: '不愧是搭档！', expression: 'smile' },
    ],
    protected: [
      { text: '我没事', expression: 'smile' },
    ],
    hurt:[
      { text: '等等！', expression: 'hurt' },
      { text: '真的假的！', expression: 'hurt' },
      { text: '痛！', expression: 'hurt' },
      { text: '额啊！', expression: 'hurt' },
      { text: '唔额！', expression: 'hurt' },
    ],
    banished: [
      { text: '呃啊啊啊啊啊啊啊啊啊啊——————————', expression: 'shout', title: "羽依里被击飞了！" },
    ],
    cleansed: [
      { text: '小菜一碟', expression: 'smile', title: '羽依里把球拍捡起来了！' },
    ],
    ultimate: [
      { text: '堕天流·妖精解放', expression: 'shout', title: "堕天流·妖精解放" },
    ],
    zone: [
      { text: '鹰原————，羽依里————！', expression: 'shout', title: '羽依里展开了领域！', desc: '球拍的耐久正在自动回复！' },
      { text: '城市男孩可不是闹着玩的！', expression: 'shout', title: '羽依里展开了领域！', desc: '球拍的耐久正在自动回复！' },
      { text: '让你见识一下觉醒了乒乓球之魂的我！', expression: 'shout', title: '羽依里展开了领域！', desc: '球拍的耐久正在自动回复！' }
    ],
    desperation: [
      { text: '没错......我就是你的死神！', expression: 'normal', title: "羽依里在危机中，能力大幅度提升了！" },
    ],
    fail: [
      { text: '已经...不行了......', expression: 'hurt' },
    ]
  },
  TENZEN: {
    common: [
      { text: '可以啊', expression: 'normal' },
      { text: '怎么样', expression: 'normal' },
      { text: '继续来啊', expression: 'shout' },
      { text: '不坏', expression: 'smile' },
      { text: '让我认清你的存在！', expression: 'smile' },
      { text: '太慢了！', expression: 'normal' },
      { text: '哼！', expression: 'silence' },
      { text: '怎么了', expression: 'silence' },
    ],
    skill: [
      { text: '这就是，我的认真了......', expression: 'showing', title: "奥义·武家诸拨斗" , desc: '在球上施加了锐利的旋转！' },
      { text: '这就是，我的认真了......', expression: 'showing', title: "奥义·魂传影念狮坐威炮" },
      { text: '不是那种程度的东西吧！', expression: 'show_shout', title: null },
    ],
    stagger: [
      { text: '呃！', expression: 'shout', title: "天善把球打到了高处！" },
      { text: '唔...意料之中...', expression: 'normal', title: "天善把球打到了高处！" },
      { text: '唔...球拍消失术吗...', expression: 'silence', title: "天善把球打到了高处" },
      { text: '我的乒乓球之魂还留着呢...', expression: 'shout', title: "天善把球打到了高处" },
    ],
    smash: [
      { text: '你觉得我会看漏吗？！', expression: 'show_shout' },
      { text: '接下我灵魂的一击吧！', expression: 'showing' },
    ],
    counter: [
      { text: '汉谟拉比炮·天！', expression: 'showing', title: "" },
      { text: '不是那种程度的东西吧！', expression: 'show_shout', title: "" },
    ],
    covered: [
      { text: '我就知道你能接住', expression: 'smile' },
      { text: '感谢！', expression: 'smile' },
      { text: '真是双打的天才啊', expression: 'smile' },
    ],
    protected: [
      { text: '才这种程度吗？', expression: 'silence' },
    ],
    hurt: [
      { text: '噶呼！', expression: 'shout' },
      { text: '还没完呢！', expression: 'shout' },
      { text: '啊...很好......', expression: 'silence' },
      { text: '不坏', expression: 'silence' },
    ],
    banished: [
      { text: '这种力量......啊啊啊啊啊啊啊啊！', expression: 'shout', title: '天善被击飞了！' },
    ],
    cleansed: [
      { text: '回应刚才的那一球吧。', expression: 'normal', title: '天善把球拍捡起来了！' },
    ],
    ultimate: [
      { text: '这就是我的全力！', expression: 'show_shout', title: "天善的全力一击！" },
    ],
    zone: [
      { text: '哈啊哈啊，好爽好爽啊——！', expression: 'domain', title: '天善展开了领域！', desc: '击球图标变成了五个！' },
      { text: '让你见识一下我的及天之力！', expression: 'domain', title: '天善展开了领域！', desc: '击球图标变成了五个！' },
      { text: '有本事的话，就来忍受我的这份压力啊！', expression: 'domain', title: '天善展开了领域！', desc: '击球图标变成了五个！' }
    ],
    desperation: [
      { text: '倾听我灵魂的方向吧！', expression: 'show_shout', title: "天善在危机中，能力大幅度提升了！" },
    ],
    fail: [
      { text: '哈啊...我玩的很开心...', expression: 'smile' },
    ]
  },
  SHIROHA: {
    common: [
      { text: '诶', expression: 'front_o' },
      { text: '呀', expression: 'slide_normal' },
      { text: '看招！', expression: 'normal' },
      { text: '诶！', expression: 'slide_hand_x' },
      { text: '呀！', expression: 'front_hand_x_shout' },
      { text: '看我这招！', expression: 'front_mad' },
    ],
    skill: [
      { text: '鸣濑之漩涡！', expression: 'slide_hand_x', title: "鸣濑流·鸣濑之漩涡", desc: '在球上施加了锐利的旋转！' },
      { text: '这样就...嗯！', expression: 'front_mad', title: null },
    ],
    stagger: [
      { text: '啊...', expression: 'front_o', title: "白羽把球打到了高处" },
      { text: '糟了', expression: 'slide_hand_x', title: "白羽把球打到了高处" },
      { text: '啊...球拍...', expression: 'front_embarrassed', title: "白羽把球打到了高处！" },
      { text: '手麻了...', expression: 'slide_hurt', title: "白羽把球打到了高处！" },
    ],
    smash: [
      { text: '唔......嗯！', expression: 'front_pout' },
      { text: '这样就...嗯！', expression: 'front_mad' },
    ],
    counter: [
      { text: '这种程度轻松的很！', expression: 'slide_tsun', title: "" },
      { text: '我都看穿了！', expression: 'slide_tsun', title: "" },
    ],
    covered: [
      { text: '啊...谢谢...', expression: '' },
      { text: '我会注意的...', expression: '' },
      { text: '我相信你', expression: '' },
    ],
    protected: [
      { text: '没事', expression: '' },
    ],
    hurt:[
      { text: '呀！', expression: 'slide_hurt' },
      { text: '呃啊...', expression: 'slide_hurt' },
      { text: '好过分', expression: 'front_embarrassed' },
    ],
    banished: [
      { text: '额啊啊啊啊啊啊啊啊————！', expression: '', title: '白羽被击飞了！' },
    ],
    cleansed: [
      { text: '我还没有输', expression: 'slide_normal', title: '白羽把球拍捡起来了！' },
    ],
    ultimate: [
      { text: '嗯嗯嗯......超灵弹————！', expression: 'shout', title: "白羽的超灵弹" },
    ],
    zone: [
      { text: '灵验灼然！', expression: 'front_hand_x_shout', title: '白羽展开了领域！', desc: '击球位置被迷惑了！' },
      { text: '我不喜欢输掉！', expression: 'slide_tsun', title: '白羽展开了领域！', desc: '击球位置被迷惑了！' },
      { text: '我才不是孤单一人！', expression: 'front_mad', title: '白羽展开了领域！', desc: '击球位置被迷惑了！' }
    ],
    desperation: [
      { text: '我应该说过，让你不要管我了吧......!', expression: 'front_mad', title: "白羽在危机中，能力大幅度提升了！" },
    ],
    fail: [
      { text: '啊...遗憾......', expression: 'front_embarrassed' },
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
    cover: [

    ],
    covered: [

    ],
    protected: [
      { text: '', expression: '' },
    ],
    hurt:[
      { text: '', expression: '' },
    ],
    banished: [
      { text: '', expression: '' },
    ],
    cleansed: [
      { text: '', expression: '', title: '' },
    ],
    ultimate: [
      { text: '', expression: '', title: "" },
    ],
    zone: [
      { text: '', expression: '', title: '', desc: '' }
    ],
    desperation: [
      { text: '', expression: '', title: "" },
    ],
    fail: [
      { text: '', expression: '' },
    ]
  },
  
}

export class Character {
  constructor(id, name, isPlayer) {
    this.id = id
    this.name = name
    this.isPlayer = isPlayer

    // 战斗属性（攻击力 / 防御力）
    const stats = CHARACTER_STATS[id] || DEFAULT_STATS
    this.attack = stats.attack
    this.defense = stats.defense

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
