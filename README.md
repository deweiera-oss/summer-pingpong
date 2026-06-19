# Summer PingPong

基于 Vue 3 + Vite 的乒乓球对战游戏，灵感来源于 Key 社视觉小说《Summer Pockets》。玩家扮演羽依里，与鸟白岛上的角色们展开乒乓球对决。

## 核心玩法

- **节奏击球**：球飞向击球点时，在正确时机点击对应位置完成回击
- **击球评价**：Excellent / Great / Good / Miss，时机越精准评价越高
- **Super Hit**：同一击球点连续成功击球4次后触发，球速大幅提升
- **韧性系统**：韧性条归零后进入"无球拍状态"，击球图标变为手型，持续10回合
- **领域展开**：能量条满时自动触发领域，持续几个回合
- **三种难度**：Free / Challenge / Despair，影响对手失误概率

## 角色阵容

| 角色 | 说明 |
|------|------|
| HAIRI（羽依里） | 玩家角色 |
| TENZEN（天善） | 默认对手，拥有完整语音与对话 |
| AO / SHIROHA / KAMOME / TSUMUGI / UMI / KYOKO / RYOICHI / MIKI / CHIBUSASAN / KDWAMOTE / SHIKI / INARI | 可选对手 |

## 技术栈

- **Vue 3** (Composition API + `<script setup>`)
- **Vite** (构建工具`)

## 项目结构

```
src/
├── assets/                  # 静态资源
│   ├── character/           # 角色立绘、头像、名称图
│   ├── match_playing/       # 对战场景资源（背景、击球图标、UI、状态栏等）
│   ├── match_preparation/   # 赛前准备界面资源
│   ├── say/                 # 剧情对话场景资源
│   ├── stage/               # 场景选择资源
│   ├── start/               # 开始界面资源
│   └── sys/                 # 系统UI（按钮、光标、图标）
├── components/
│   ├── play/                # 对战组件（血条、能量条、击球点、Super标题等）
│   ├── FooterControl.vue    # 对话底部控制栏
│   ├── HexagonAvatar.vue    # 六边形头像组件
│   └── ModeSelector.vue     # 模式选择组件
├── composables/
│   └── useBgm.js            # BGM 播放控制
├── game/
│   ├── Character.js         # 角色类与数据（属性、语音计数、对话文本）
│   └── useGameEngine.js     # 游戏引擎（击球判定、球动画、领域/韧性逻辑）
├── router/
│   └── index.js             # 路由配置
├── views/
│   ├── LoadingPage.vue      # 加载页
│   ├── StartPage.vue        # 开始界面
│   ├── SayPage.vue          # 剧情对话页
│   ├── PrepareScreenPage.vue# 赛前准备页
│   ├── PlayPage.vue         # 对战页
│   └── FinalScreenPage.vue  # 结算页
├── App.vue
├── main.js
└── style.css

public/
├── audio/
│   ├── bgm/                 # 背景音乐
│   ├── pingpong/            # 对战音效（击球、角色语音）
│   ├── story/               # 剧情语音
│   └── sys_hit/             # 系统音效
└── json/
    └── story/               # 剧情脚本（chapter1.json）
```

## 快速启动

```bash
npm install
npm run dev
```