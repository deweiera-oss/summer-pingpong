<script setup>
const props = defineProps({
  percent: {
    type: Number,
    default: 70,
    validator: (value) => value >= 0 && value <= 100
  },
  side: {
    type: String,
    default: 'left',
    validator: (value) => ['left', 'right'].includes(value)
  }
})
</script>

<template>
  <div class="energy-bar" :class="`side-${side}`">
    <div class="energy-frame">
      <div class="energy-fill" :style="{ height: `${percent}%` }"></div>
    </div>
  </div>
</template>

<style scoped>
.energy-bar {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  width: 48px;
  height: 85vh;
  z-index: 20;
}

.side-left {
  left: 12px;
}

.side-right {
  right: 12px;
}

.energy-frame {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, rgba(30, 30, 30, 0.95) 0%, rgba(15, 15, 15, 0.98) 100%);
  border: 3px solid #ffd54f;
  clip-path: polygon(15% 0%, 85% 0%, 75% 100%, 25% 100%);
  box-shadow:
    0 0 15px rgba(255, 213, 79, 0.4),
    inset 0 2px 4px rgba(0, 0, 0, 0.7);
  overflow: hidden;
  position: relative;
}

.energy-fill {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  transition: height 0.3s ease;
}

.side-left .energy-fill {
  background: linear-gradient(180deg,
    #00e5ff 0%,
    #00bcd4 25%,
    #0097a7 50%,
    #00838f 75%,
    #006064 100%
  );
  clip-path: polygon(18% 0%, 82% 0%, 78% 100%, 22% 100%);
  box-shadow:
    inset 0 2px 6px rgba(255, 255, 255, 0.3),
    0 0 20px rgba(0, 229, 255, 0.5);
}

.side-right .energy-fill {
  background: linear-gradient(180deg,
    #e91e63 0%,
    #9c27b0 25%,
    #673ab7 50%,
    #3f51b5 75%,
    #2196f3 100%
  );
  clip-path: polygon(18% 0%, 82% 0%, 78% 100%, 22% 100%);
  box-shadow:
    inset 0 2px 6px rgba(255, 255, 255, 0.3),
    0 0 20px rgba(233, 30, 99, 0.5);
}

.energy-fill::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 40%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.25) 0%, transparent 100%);
}
</style>
