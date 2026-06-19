<script setup>
const props = defineProps({
  src: {
    type: String,
    required: true
  },
  selected: {
    type: Boolean,
    default: false
  }
})

defineEmits(['click'])
</script>

<template>
  <button class="avatar-btn" :class="{ selected }" @click="$emit('click')">
    <span class="avatar-frame">
      <img :src="src" alt="" class="avatar-img" draggable="false" />
    </span>
  </button>
</template>

<style scoped>
.avatar-btn {
  position: relative;
  width: 110px;
  height: 110px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: transform 0.25s ease, filter 0.25s ease;
}

.avatar-btn:hover:not(.selected) {
  transform: scale(1.08);
  filter: brightness(1.15);
}

.avatar-btn.selected {
  transform: scale(1.12);
  z-index: 2;
}

.avatar-frame {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  background: linear-gradient(145deg, #6a6a6a 0%, #3a3a3a 30%, #1a1a1a 60%, #0a0a0a 100%);
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}

.avatar-btn.selected .avatar-frame {
  box-shadow:
    0 0 20px rgba(64, 196, 255, 0.5),
    0 0 40px rgba(64, 196, 255, 0.2),
    0 4px 12px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.avatar-img {
  position: absolute;
  top: 0;
  left: -25%;
  width: 150%;
  height: 100%;
  object-fit: cover;
  object-position: left center;
  filter: grayscale(20%) contrast(1.05);
  transition: filter 0.3s ease;
}

.avatar-btn.selected .avatar-img {
  filter: grayscale(0%) contrast(1.1) brightness(1.05);
}
</style>
