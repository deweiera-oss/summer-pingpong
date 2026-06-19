<script setup>
const props = defineProps({
  percent: {
    type: Number,
    default: 75,
    validator: (value) => value >= 0 && value <= 100
  }
})
</script>

<template>
  <div class="hp-bar-container">
    <div class="hp-bar-frame">
      <div class="hp-bar-fill" :style="{ width: `${percent}%` }"></div>
    </div>
  </div>
</template>

<style scoped>
.hp-bar-container {
  width: 280px;
  height: 24px;
  position: relative;
}

.hp-bar-frame {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, rgba(40, 40, 40, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%);
  border: 2px solid rgba(255, 220, 100, 0.6);
  border-radius: 3px;
  box-shadow:
    inset 0 2px 4px rgba(0, 0, 0, 0.6),
    0 0 8px rgba(255, 200, 50, 0.3);
  overflow: hidden;
  position: relative;
}

.hp-bar-fill {
  height: 100%;
  background: linear-gradient(90deg,
    #ffeb3b 0%,
    #ffa726 35%,
    #ff7043 65%,
    #f44336 100%
  );
  transition: width 0.3s ease;
  box-shadow:
    inset 0 2px 4px rgba(255, 255, 255, 0.3),
    0 0 12px rgba(255, 150, 50, 0.5);
  position: relative;
}

.hp-bar-fill::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.25) 0%, transparent 100%);
}
</style>
