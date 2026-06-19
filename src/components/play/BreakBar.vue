<script setup>
const props = defineProps({
  percent: {
    type: Number,
    default: 60,
    validator: (value) => value >= 0 && value <= 100
  }
})
</script>

<template>
  <div class="break-bar-container">
    <div class="break-bar-frame">
      <div class="break-bar-fill" :style="{ width: `${percent}%` }"></div>
    </div>
  </div>
</template>

<style scoped>
.break-bar-container {
  width: 240px;
  height: 14px;
  position: relative;
}

.break-bar-frame {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, rgba(30, 30, 30, 0.9) 0%, rgba(15, 15, 15, 0.95) 100%);
  border: 1.5px solid rgba(100, 180, 255, 0.5);
  border-radius: 2px;
  box-shadow:
    inset 0 1px 3px rgba(0, 0, 0, 0.6),
    0 0 6px rgba(100, 180, 255, 0.2);
  overflow: hidden;
  position: relative;
}

.break-bar-fill {
  height: 100%;
  background: linear-gradient(90deg,
    #64b5f6 0%,
    #42a5f5 50%,
    #2196f3 100%
  );
  transition: width 0.3s ease;
  box-shadow:
    inset 0 1px 2px rgba(255, 255, 255, 0.3),
    0 0 8px rgba(66, 165, 245, 0.4);
  position: relative;
}

.break-bar-fill::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 100%);
}
</style>
