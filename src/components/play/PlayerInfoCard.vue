<script setup>
const props = defineProps({
  name: {
    type: String,
    required: true
  },
  avatarSrc: {
    type: String,
    required: true
  },
  side: {
    type: String,
    default: 'left',
    validator: (value) => ['left', 'right'].includes(value)
  }
})
</script>

<template>
  <div class="player-info-card" :class="`side-${side}`">
    <div class="card-frame">
      <div class="avatar-container">
        <img :src="avatarSrc" alt="" class="avatar-img" />
      </div>
      <div class="name-label">{{ name }}</div>
    </div>
  </div>
</template>

<style scoped>
.player-info-card {
  position: relative;
  display: flex;
  align-items: flex-end;
}

.card-frame {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 6px 12px 8px 16px;
  clip-path: polygon(0 0, 100% 0, 92% 100%, 0% 100%);
  border: 2px solid;
  box-shadow: 0 0 12px rgba(255, 255, 255, 0.3);
}

.side-left .card-frame {
  background: linear-gradient(135deg, rgba(30, 80, 180, 0.85) 0%, rgba(20, 60, 140, 0.9) 100%);
  border-color: #4a9eff;
  box-shadow:
    0 0 15px rgba(74, 158, 255, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.side-right .card-frame {
  background: linear-gradient(135deg, rgba(200, 40, 60, 0.85) 0%, rgba(160, 30, 50, 0.9) 100%);
  border-color: #ff4a6a;
  padding: 6px 16px 8px 12px;
  clip-path: polygon(8% 0, 100% 0, 100% 100%, 0% 100%);
  box-shadow:
    0 0 15px rgba(255, 74, 106, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.avatar-container {
  width: 60px;
  height: 65px;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.4);
  flex-shrink: 0;
}

.side-left .avatar-container {
  clip-path: polygon(0 0, 100% 0, 90% 100%, 0% 100%);
}

.side-right .avatar-container {
  clip-path: polygon(10% 0, 100% 0, 100% 100%, 0% 100%);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}

.name-label {
  font-size: 18px;
  font-weight: 900;
  letter-spacing: 0.08em;
  color: #fff;
  text-shadow:
    0 0 8px rgba(255, 255, 255, 0.6),
    1px 1px 3px rgba(0, 0, 0, 0.7);
  font-family: 'Impact', 'Arial Black', sans-serif;
  white-space: nowrap;
}
</style>
