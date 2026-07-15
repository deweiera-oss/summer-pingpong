# Summer PingPong

基于 Vue 3 + Vite构建 的乒乓球对战游戏，灵感和素材来源于 Key 社视觉小说《Summer Pockets REFLECTION BLUE》。
故事发生在一个被称作“鸟白岛”的幻想世界，玩家会扮演一位名为“羽依里”的神秘角色，在自由的乒乓中邂逅性格各异、能力独特的同伴们，一起激情乒乓，找回失散的夏日，同时逐步发掘“夏日口袋”的真相。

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
|   └── ......               # 游戏引擎子系统
├── router/
│   └── index.js             # 路由配置
├── views/
│   ├── LoadingPage.vue      # 加载页
│   ├── StartPage.vue        # 开始界面
│   ├── SayPage.vue          # 剧情对话页
│   ├── PrepareScreenPage.vue# 赛前准备页
│   ├── PlayPage.vue         # 对战页
│   └── ResultScreenPage.vue  # 结算页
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