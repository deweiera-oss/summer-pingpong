<script setup>
import { computed } from 'vue'

import hairiThumbLeft from '@/assets/character/HAIRI/thumb_left.png'
import hairiNameUrl from '@/assets/character/HAIRI/name.png'
import vsBgUrl from '@/assets/match_playing/icon/vs_bg.png'
import avatarBarUrl from '@/assets/match_playing/status/avatar_bar.png'
import durabilityBarUrl from '@/assets/match_playing/status/durability_bar.png'
import hpBarUrl from '@/assets/match_playing/status/hp_bar.png'
import leftShowingBgUrl from '@/assets/match_playing/bg/showing_bg.png'
import rightShowingBgUrl from '@/assets/match_playing/bg/red_showing_bg.png'

const props = defineProps({
  partner: {
    type: String,
    required: true
  },
  rightAvatarSrc: {
    type: String,
    required: true
  },
  rightNameSrc: {
    type: String,
    required: true
  },
  leftHp: {
    type: Number,
    default: 100
  },
  rightHp: {
    type: Number,
    default: 100
  },
  leftBreak: {
    type: Number,
    default: 100
  },
  rightBreak: {
    type: Number,
    default: 100
  }
})
</script>

<template>
  <div class="top-hud">
    <div class="hud-left">
      <div class="avatar-frame side-left">
        <div class="avatar-bg"></div>
        <img :src="hairiThumbLeft" alt="" class="avatar-img" />
        <img :src="hairiNameUrl" alt="" class="name-img" />
        <img :src="avatarBarUrl" alt="" class="frame-overlay" />
      </div>

      <div class="bars-group-left">
        <div class="break-bar-wrap break-bar-wrap-left">
          <div class="break-metal-frame">
            <div class="break-fill break-fill-left" :style="{ width: `${leftBreak}%` }"></div>
            <img :src="durabilityBarUrl" alt="" class="frame-overlay" />
          </div>
        </div>

        <div class="hp-bar-wrap">
          <div class="hp-metal-frame">
            <div class="hp-fill" :style="{ width: `${leftHp}%` }"></div>
            <img :src="hpBarUrl" alt="" class="frame-overlay" />
          </div>
        </div>
      </div>
    </div>

    <div class="vs-zone">
      <div class="vs-glow">
        <img :src="vsBgUrl" alt="VS" class="vs-img" />
      </div>
    </div>

    <div class="hud-right">
      <div class="bars-group-right">
        <div class="break-bar-wrap break-bar-wrap-right">
          <div class="break-metal-frame">
            <div class="break-fill break-fill-right" :style="{ width: `${rightBreak}%` }"></div>
            <img :src="durabilityBarUrl" alt="" class="frame-overlay frame-mirror" />
          </div>
        </div>

        <div class="hp-bar-wrap">
          <div class="hp-metal-frame">
            <div class="hp-fill hp-fill-right" :style="{ width: `${rightHp}%` }"></div>
            <img :src="hpBarUrl" alt="" class="frame-overlay frame-mirror" />
          </div>
        </div>
      </div>

      <div class="avatar-frame side-right">
        <div class="avatar-bg"></div>
        <img :src="rightAvatarSrc" alt="" class="avatar-img" />
        <img :src="rightNameSrc" alt="" class="name-img" />
        <img :src="avatarBarUrl" alt="" class="frame-overlay frame-mirror" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.top-hud {
  position: absolute;
  top: 1.8vh;
  left: 12px;
  right: 12px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  z-index: 30;
}

.hud-left,
.hud-right {
  display: flex;
  width: auto;
  align-items: flex-end;
  gap: 0;
  flex: 1;
}

.hud-left {
  margin-right: 85px;
}

.hud-right {
  margin-left: 85px;
}

.bars-group-left,
.bars-group-right {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-bottom: 2px;
  flex: 1;
  min-width: 0;
}

/* ── Avatar Frame ── */
.avatar-frame {
  position: relative;
  width: 200px;
  height: 80px;
  overflow: hidden;
}

.side-left .avatar-bg {
  clip-path: polygon(2% 2%, 60% 2%, 98% 98%, 2% 98%);
  background: url(@/assets/match_playing/bg/showing_bg.png) left top / cover no-repeat;
}

.side-right .avatar-bg {
  clip-path: polygon(40% 2%, 98% 2%, 98% 98%, 2% 98%);
  background: url(@/assets/match_playing/bg/red_showing_bg.png) right top / cover no-repeat;
}

.avatar-bg {
  position: absolute;
  inset: 0;
  box-shadow:
    0 0 8px rgba(255, 255, 255, 0.5),
    inset 0 0 10px rgba(255, 255, 255, 0.08);
}

.avatar-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 110%;
  height: 90%;
  object-fit: cover;
  object-position: left top;
  z-index: 1;
}

.side-right .avatar-img {
  object-position: right top;
  left: auto;
  right: 0;
}

.name-img {
  position: absolute;
  bottom: 2px;
  width: auto;
  height: 24px;
  object-fit: contain;
  z-index: 2;
}

.hud-left .name-img {
  right: 40px;
}

.hud-right .name-img {
  left: 40px;
}

/* ── Frame overlay (image border) ── */
.frame-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: fill;
  pointer-events: none;
  z-index: 5;
}

.frame-mirror {
  transform: scaleX(-1);
}

/* ── Break Bar (Durability) ── */
.break-bar-wrap {
  width: 130px;
  height: 20px;
}

.break-bar-wrap-left {
  margin-right: auto;
}

.break-bar-wrap-right {
  margin-left: auto;
}

.break-metal-frame {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
}

.break-fill {
  position: absolute;
  top: 2px;
  bottom: 2px;
  background: linear-gradient(90deg, #42a5f5 0%, #1e88e5 50%, #1565c0 100%);
  transition: width 0.3s ease;
  box-shadow: inset 0 1px 3px rgba(255, 255, 255, 0.3);
}

.break-fill-left {
  left: 2px;
  background: linear-gradient(270deg, #42a5f5 0%, #1e88e5 50%, #1565c0 100%);
  clip-path: polygon(0 0, calc(100% - 16px) 0, 98% 100%, 16px 100%);
}

.break-fill-right {
  left: auto;
  right: 2px;
  background: linear-gradient(270deg, #42a5f5 0%, #1e88e5 50%, #1565c0 100%);
  clip-path: polygon(16px 0, 100% 0, calc(100% - 16px) 100%, 2% 100%);
}

/* ── HP Bar ── */
.hp-bar-wrap {
  width: 100%;
  height: 32px;
}

.hp-metal-frame {
  width: 100%;
  height: 100%;
  clip-path: polygon(
    0% 8%,
    6% 0%,
    94% 0%,
    100% 8%,
    100% 92%,
    94% 100%,
    6% 100%,
    0% 92%
  );
  overflow: hidden;
  position: relative;
}

.hp-fill {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  background: linear-gradient(90deg,
    #ffe600 0%,
    #ffbb00 28%,
    #ff9500 52%,
    #ff6a00 72%,
    #ff3c00 90%,
    #ff2400 100%
  );
  transition: width 0.3s ease;
  box-shadow:
    inset 0 2px 4px rgba(255, 255, 255, 0.35),
    inset 0 -1px 3px rgba(0, 0, 0, 0.15);
  clip-path: polygon(0 0, calc(100% - 35px) 0, 98% 100%, 35px 100%);
}

.hp-fill::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 45%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 100%);
}

.hp-fill-right {
  left: auto;
  right: 3px;
  background: linear-gradient(270deg,
    #ffe600 0%,
    #ffbb00 28%,
    #ff9500 52%,
    #ff6a00 72%,
    #ff3c00 90%,
    #ff2400 100%
  );
  clip-path: polygon(35px 0, 100% 0, calc(100% - 32px) 100%, 2% 100%);
}

/* ── VS ── */
.vs-zone {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 35;
}

.vs-glow {
  filter: drop-shadow(0 0 14px rgba(255, 213, 79, 0.75))
          drop-shadow(0 0 32px rgba(255, 193, 7, 0.45));
  animation: vs-pulse 2s ease-in-out infinite;
}

@keyframes vs-pulse {
  0%, 100% {
    filter: drop-shadow(0 0 14px rgba(255, 213, 79, 0.75))
            drop-shadow(0 0 32px rgba(255, 193, 7, 0.45));
  }
  50% {
    filter: drop-shadow(0 0 22px rgba(255, 213, 79, 1))
            drop-shadow(0 0 50px rgba(255, 193, 7, 0.65));
  }
}

.vs-img {
  height: 68px;
  width: auto;
  display: block;
}
</style>