<template>
  <div class="hex-container">
    <!-- 六边形网格容器 -->
    <div class="hex-grid">
      <!-- 遍历每一行 -->
      <div 
        class="hex-row" 
        v-for="(row, rowIndex) in characterList" 
        :key="rowIndex"
      >
        <!-- 遍历每行的六边形 -->
        <div 
          class="hex-item" 
          v-for="char in row" 
          :key="char.id"
          :class="{ active: char.id === activeId }"
          @click="activeId = char.id"
        >
          <!-- 纯色背景层（替换原图片） -->
          <div class="hex-bg" :style="{ backgroundColor: char.color }"></div>
          
          <!-- 水晶边框层 -->
          <div class="hex-border"></div>
          
          <!-- 反光效果层 -->
          <div class="hex-glare"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 角色数据（使用color字段代替avatar图片路径）
const characterList = ref([
  // 第一行6个（默认灰色系）
  [
    { id: 1, name: '角色1', color: '#999999' },
    { id: 2, name: '角色2', color: '#888888' },
    { id: 3, name: '角色3', color: '#777777' },
    { id: 4, name: '角色4', color: '#888888' },
    { id: 5, name: '角色5', color: '#999999' },
    { id: 6, name: '角色6', color: '#aaaaaa' },
  ],
  // 第二行5个（第2个为彩色，对应原图高亮）
  [
    { id: 7, name: '角色7', color: '#888888' },
    { id: 8, name: '角色8', color: '#ff6b9d' }, // 粉色高亮
    { id: 9, name: '角色9', color: '#777777' },
    { id: 10, name: '角色10', color: '#666666' },
    { id: 11, name: '角色11', color: '#777777' },
  ]
])

// 当前选中的角色ID
const activeId = ref(8) // 默认选中第二个角色
</script>

<style scoped>
/* 全局CSS变量 - 统一控制所有尺寸 */
:root {
  --hex-width: 160px; /* 六边形宽度（可根据需要调整） */
  --hex-height: calc(var(--hex-width) * 0.8660254); /* 精确正六边形高度 */
  --hex-half-width: calc(var(--hex-width) / 2);
  --hex-half-height: calc(var(--hex-height) / 2);
  --hex-border-color: rgba(255, 255, 255, 0.3);
  --hex-active-color: rgba(0, 180, 255, 0.8);
}

/* 外层容器 - 添加蓝色背景效果 */
.hex-container {
  background: linear-gradient(135deg, #1a3a70 0%, #0066cc 50%, #1a3a70 100%);
  padding: 40px;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 六边形网格容器 */
.hex-grid {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  /* 上下内边距防止边缘六边形被裁剪 */
  padding: var(--hex-half-height) 0;
}

/* 行容器 */
.hex-row {
  display: flex;
  gap: 0; /* 同一行六边形之间零间隙 */
  /* 关键：除第一行外，所有行向上偏移半个高度 */
  margin-top: calc(-1 * var(--hex-half-height));
}

/* 第一行不需要向上偏移 */
.hex-row:first-child {
  margin-top: 0;
}

/* 关键：偶数行向右偏移半个宽度 */
.hex-row:nth-child(even) {
  margin-left: var(--hex-half-width);
}

/* 单个六边形 */
.hex-item {
  width: 100px;
  height: 100px;
  position: relative;
  clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
}

/* 纯色背景层（替换原图片样式） */
.hex-bg {
  width: 100%;
  height: 100%;
  display: block;
  /* 默认黑白效果（对纯色同样有效） */
  filter: grayscale(100%) brightness(0.9);
  transition: filter 0.3s ease;
}

/* 水晶边框 */
.hex-border {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 2px solid var(--hex-border-color);
  box-sizing: border-box;
  pointer-events: none;
}

/* 水晶反光效果 */
.hex-glare {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 50%);
  pointer-events: none;
}

/* 选中状态样式 */
.hex-item.active {
  transform: scale(1.05);
  z-index: 10; /* 选中的六边形在最上层 */
  box-shadow: 0 0 20px var(--hex-active-color);
}

.hex-item.active .hex-bg {
  filter: grayscale(0%) brightness(1); /* 恢复原始彩色 */
}

.hex-item.active .hex-border {
  border-color: var(--hex-active-color);
  box-shadow: inset 0 0 15px var(--hex-active-color);
}

/* 响应式适配 */
@media (max-width: 1200px) {
  :root {
    --hex-width: 130px;
  }
}

@media (max-width: 992px) {
  :root {
    --hex-width: 110px;
  }
}

@media (max-width: 768px) {
  :root {
    --hex-width: 90px;
  }
}
</style>