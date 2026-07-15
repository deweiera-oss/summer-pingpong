import excellentFont from '@/assets/match_playing/font/hit_rating/excellent_font.png'
import greatFont from '@/assets/match_playing/font/hit_rating/great_font.png'
import goodFont from '@/assets/match_playing/font/hit_rating/good_font.png'
import missFont from '@/assets/match_playing/font/hit_rating/miss_font.png'

// —— 球速与飞行时长 ——
export const BASE_TRAVEL_TIME = 1200
export const MIN_TRAVEL_TIME = 300
export const SPEED_INCREMENT = 400
export const MAX_CURRENT_SPEED = 4.0
export const CURRENT_SPEED_INCREASE_STEP = 0.1
export const NORMAL_HIT_SPEED = 2.0   // 普通击球时的恒定球速
export const SUPER_RALLY_START_SPEED = 3.0 // super rally 连击的起始球速
export const SUPER_RALLY_SPEED_STEP = 0.1  // super rally 每次接球后球速递增量

// —— 击球判定窗口（与完美时机的偏差 ms）——
export const EXCELLENT_WINDOW = 180
export const GREAT_WINDOW = 400
export const GOOD_WINDOW = 600
export const MISS_GRACE = 350

// —— Break 韧性（球拍）系统 ——
export const BREAK_MAX = 100
export const BREAK_MODE_ROUNDS = 15

// —— Break & Smash Chance ——
export const HIT_BALL_COST_BREAK = 2     // 击球时消耗的Break值基础倍率（当击球相对为excellent时消耗减半）
export const BREAK_SERVE_DELAY = 3000    // break 特写延时
export const SMASH_CHANCE_DELAY = 3000   // smash chance 特写延时
export const BREAK_BALL_SPEED = 0.5      // break 时慢速球速
export const SMASH_BALL_SPEED = 5.0      // smash chance 时快速球速
export const BALL_HIGH_ARC_HEIGHT = 35   // 高球弧高（break 时使用）

// —— Break 恢复特写延时 ——
export const BREAK_RECOVER_DELAY = 3500  // break 恢复特写错峰显示间隔

// —— Smash Chance 后对手响应概率 ——
// 玩家 smash chance 击球回去后，对手随机响应：受伤 / break+玩家追加smash chance / smash counter
export const OPPONENT_SMASH_RESPONSE = {
  free:      { injured: 1.0, break: 0.0, counter: 0.0 },
  challenge: { injured: 0.6, break: 0.3, counter: 0.1 },
  despair:   { injured: 0.2, break: 0.3, counter: 0.5 }
}

// —— 领域系统 ——
export const DOMAIN_MAX_ROUNDS = 15
export const DOMAIN_FIXED_HEAL = 1
export const DOMAIN_ACTIVE_DELAY = 3500

// —— 残血增强系统 ——
export const DESPERATION_HP_THRESHOLD = 0.3 // HP 低于 30% 触发
export const DESPERATION_ACTIVE_DELAY = 3500 // 残血增强特写延时

// —— 能量获取倍率 ——
export const HIT_ENERGY_MULTIPLIER = 4      // 击球时能量 = 此值
export const MISS_ENERGY_RATIO = 2            // 失误时能量 = 受到伤害 × 此值

// —— 伤害结算倍率 ——
// HP 伤害 = (攻击方攻击力 × currentSpeed - 防御方防御力) × HP_DAMAGE_MULTIPLIER，下限 HP_DAMAGE_MIN
export const HP_DAMAGE_MULTIPLIER = 0.1
export const HP_DAMAGE_MIN = 3
// Break 伤害 = (击球方攻击力 × currentSpeed - 回球方防御力) × breakMultiplier × BREAK_DAMAGE_MULTIPLIER，下限 BREAK_DAMAGE_MIN
export const BREAK_DAMAGE_MULTIPLIER = 0.1
export const BREAK_DAMAGE_MIN = 1

// —— 技能组系统（SkillSystem）——
// 技能使玩家击球图标缩小的倍率（魂传影念狮坐威炮等）
export const SKILL_ICON_SHRINK_RATIO = 0.5
// 球旋转回球动画幅度（px，偏离基础轨迹的最大距离）
export const SKILL_BALL_SPIN_AMPLITUDE = 24
// 球左右摆动动画幅度（px）
export const SKILL_BALL_SWING_AMPLITUDE = 32

// —— Super Hit ——
export const SUPER_HIT_STAGE = 4
export const SUPER_HIT_SERVE_DELAY = 2000

// —— 击球种类显示字符串（用于 result-screen 的 finish_shot 参数）——
export const SHOT_TYPE = {
  NORMAL: '普通击球',
  SUPER: '超级击球',
  COUNTER: '反击击球'
}

// —— Miss Hit ——
export const MISS_HIT_SERVE_DELAY = 1500

// —— 玩家发球（失误后） ——
export const PLAYER_SERVE_FONT_DURATION = 2000
export const PLAYER_SERVE_TOSS_HEIGHT = 30

// —— 难度：对手失手基础概率 ——
export const DIFFICULTY_MISS_CHANCE = {
  free: 0.35,
  challenge: 0.18,
  despair: 0.08
}

// —— 难度：对手处于无球拍状态时的失手概率 ——
export const DIFFICULTY_BREAK_MISS_CHANCE = {
  free: 0.7,
  challenge: 0.55,
  despair: 0.4
}

// —— 难度：每轮前 N 回合对手不会失误——
export const OPPONENT_GRACE_ROUNDS = {
  free: 1,
  challenge: 3,
  despair: 5
}

// —— 对手 Super Hit 触发配置 ——
export const OPPONENT_SUPER_MIN_HITS = 5
export const OPPONENT_SUPER_MAX_HITS = 15
export const OPPONENT_SUPER_CHANCE_PER_HIT = 0.1

// —— 球立体动画参数 ——
export const BALL_BASE_SIZE = 200
export const BALL_SCALE_FAR = 0.35
export const BALL_SCALE_NEAR = 1.0
export const BALL_ARC_RATIO = 0.18

// —— 远端（对手）球点位置约束（百分比坐标）——
// 收窄宽度避免视觉上"打出届"
export const OPPONENT_POS_X_MIN = 28
export const OPPONENT_POS_X_MAX = 72
export const OPPONENT_POS_Y_MIN = 0
export const OPPONENT_POS_Y_MAX = 20

// —— 击球点位置组（百分比坐标）——
// 每组为一个排布方案，击球成功后有概率切换到其他排布
export const HIT_POINTS_NORMAL = [
  // 组0：原始排布
  [
    { x: 50, y: 51 },
    { x: 31, y: 51 },
    { x: 69, y: 51 }
  ],
  // 组1：上移
  [
    { x: 50, y: 41 },
    { x: 31, y: 41 },
    { x: 69, y: 41 }
  ],
  // 组2：下移
  [
    { x: 50, y: 61 },
    { x: 31, y: 61 },
    { x: 69, y: 61 }
  ],
  // 组3：加宽
  [
    { x: 50, y: 51 },
    { x: 21, y: 51 },
    { x: 79, y: 51 }
  ],
  // 组4：v
  [
    { x: 50, y: 31 },
    { x: 31, y: 61 },
    { x: 69, y: 61 }
  ],
  // 组5：倒v
  [
    { x: 50, y: 61 },
    { x: 31, y: 31 },
    { x: 69, y: 31 }
  ]
]

export const HIT_POINTS_DOMAIN = [
  // 组0：原始排布
  [
    { x: 50, y: 65 },
    { x: 31, y: 65 },
    { x: 69, y: 65 },
    { x: 31, y: 40 },
    { x: 69, y: 40 }
  ],
  // 组1：交错
  [
    { x: 50, y: 41 },
    { x: 20, y: 41 },
    { x: 80, y: 41 },
    { x: 35, y: 61 },
    { x: 65, y: 61 }
  ],
  // 组2：交错交换
  [
    { x: 50, y: 61 },
    { x: 20, y: 61 },
    { x: 80, y: 61 },
    { x: 35, y: 41 },
    { x: 65, y: 41 }
  ],
  // 组3：V形
  [
    { x: 50, y: 40 },
    { x: 18, y: 65 },
    { x: 82, y: 65 },
    { x: 34, y: 50 },
    { x: 66, y: 50 }
  ]
]

// 击球成功后切换位置组的概率
export const HIT_POINT_LAYOUT_CHANGE_CHANCE = 0.3

// 击球点位置变化时的过渡动画时长（ms）
export const HIT_POINT_MOVE_TRANSITION = 300

// —— 击球评价对应的反馈图与音效 ——
export const HIT_FEEDBACK = {
  excellent: { font: excellentFont, sound: 'excellent' },
  great: { font: greatFont, sound: 'great' },
  good: { font: goodFont, sound: 'good' }
}

// —— 击球评价图片 ——
export const HIT_FONTS = {
  excellent: excellentFont,
  great: greatFont,
  good: goodFont,
  miss: missFont
}

export const AUDIO_BASE = import.meta.env.BASE_URL + 'audio/pingpong/'

// —— 缓动函数 ——
export function easeInCubic(t) { return t * t * t }
export function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3) }
