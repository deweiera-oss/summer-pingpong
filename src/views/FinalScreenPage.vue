<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const success = computed(() => route.query.success === 'true')

const resultText = computed(() => success.value ? 'YOU WIN!' : 'YOU LOSE...')
const resultColor = computed(() => success.value ? '#ffd700' : '#ff4444')

function goBack() {
  router.push('/prepare-screen')
}

function goStart() {
  router.push('/start-screen')
}
</script>

<template>
  <div class="final-screen" :class="{ win: success, lose: !success }">
    <div class="result-container">
      <div class="ko-display">K.O.</div>
      <div class="result-text" :style="{ color: resultColor }">{{ resultText }}</div>
      <div class="button-group">
        <button class="action-btn retry-btn" @click="goBack">RETRY</button>
        <button class="action-btn menu-btn" @click="goStart">MENU</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.final-screen {
  position: relative;
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-family: 'Microsoft YaHei', sans-serif;
}

.final-screen.win {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.final-screen.lose {
  background: linear-gradient(135deg, #2e1a1a 0%, #3e1616 50%, #600f0f 100%);
}

.result-container {
  text-align: center;
  z-index: 10;
  animation: result-appear 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes result-appear {
  0% {
    transform: scale(0.3);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.ko-display {
  font-size: 6rem;
  font-weight: 900;
  color: #ff1744;
  text-shadow:
    0 0 20px rgba(255, 23, 68, 0.8),
    0 0 40px rgba(255, 23, 68, 0.6),
    4px 4px 0 rgba(0, 0, 0, 0.7);
  letter-spacing: 0.15em;
  font-family: 'Impact', 'Arial Black', sans-serif;
  margin-bottom: 16px;
}

.result-text {
  font-size: 3rem;
  font-weight: 900;
  text-shadow:
    0 0 15px currentColor,
    2px 2px 4px rgba(0, 0, 0, 0.8);
  letter-spacing: 0.1em;
  font-family: 'Impact', 'Arial Black', sans-serif;
  margin-bottom: 48px;
}

.button-group {
  display: flex;
  gap: 24px;
  justify-content: center;
}

.action-btn {
  padding: 14px 48px;
  font-size: 1.3rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  border: 3px solid;
  border-radius: 8px;
  transition: all 0.2s ease;
  font-family: 'Impact', 'Arial Black', sans-serif;
  outline: none;
  text-transform: uppercase;
}

.retry-btn {
  color: #ffeb3b;
  background: linear-gradient(180deg, #1a6b2a 0%, #0d4d1a 50%, #063310 100%);
  border-color: #4caf50;
  text-shadow: 0 2px 0 #0a3d12;
  box-shadow: 0 4px 0 #052208, 0 6px 12px rgba(0, 0, 0, 0.4);
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 0 #052208, 0 8px 16px rgba(0, 0, 0, 0.5);
}

.retry-btn:active {
  transform: translateY(2px);
  box-shadow: 0 1px 0 #052208, 0 2px 6px rgba(0, 0, 0, 0.4);
}

.menu-btn {
  color: #e0e0e0;
  background: linear-gradient(180deg, #424242 0%, #2a2a2a 50%, #1a1a1a 100%);
  border-color: #757575;
  text-shadow: 0 2px 0 #1a1a1a;
  box-shadow: 0 4px 0 #0a0a0a, 0 6px 12px rgba(0, 0, 0, 0.4);
}

.menu-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 0 #0a0a0a, 0 8px 16px rgba(0, 0, 0, 0.5);
}

.menu-btn:active {
  transform: translateY(2px);
  box-shadow: 0 1px 0 #0a0a0a, 0 2px 6px rgba(0, 0, 0, 0.4);
}
</style>
