<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import publicFiles from 'virtual:public-manifest'

const router = useRouter()
const showModal = ref(true)
const showLoading = ref(false)
const loadingProgress = ref(0)

// 构建时收集 src/assets 下所有资源 URL（@ 表示 src）
const assetModules = import.meta.glob('@/assets/**/*.*', {
  eager: true,
  query: '?url',
  import: 'default'
})
const assetUrls = Object.values(assetModules)

// public 下所有资源 URL，拼接 vite 打包路径 BASE_URL
const publicUrls = publicFiles.map((f) => `${import.meta.env.BASE_URL}${f}`)

// 图片用 Image 预解码，其余资源用 fetch 缓存
const isImage = (u) => /\.(png|jpe?g|gif|svg|webp|bmp)$/i.test(u)
const imageUrls = [...assetUrls.filter(isImage), ...publicUrls.filter(isImage)]
const otherUrls = publicUrls.filter((u) => !isImage(u))

const preloadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image()
    img.onload = resolve
    img.onerror = resolve
    img.src = src
  })

const preloadFetch = (src) => fetch(src).then(() => {}, () => {})

const startLoading = async () => {
  showModal.value = false
  showLoading.value = true

  const total = imageUrls.length + otherUrls.length
  let loaded = 0

  const track = (promise) =>
    promise.then(() => {
      loaded++
      loadingProgress.value = Math.round((loaded / total) * 100)
    })

  const tasks = [
    ...imageUrls.map((u) => track(preloadImage(u))),
    ...otherUrls.map((u) => track(preloadFetch(u)))
  ]

  await Promise.all(tasks)

  setTimeout(() => {
    router.push('/start-screen')
  }, 500)
}
</script>

<template>
  <div v-if="showModal" class="modal-overlay" @click="startLoading">
    <div class="modal-content" @click.stop>
      <div class="modal-body">
        <p>本项目为vue+javaScript前端学习作品</p>
        <p>灵感和素材来自key社《Summer Pockets REFLECTION BLUE》</p>
        <p>如有侵犯请联系我(gongjimu4849621@163.com)删除</p>
      </div>
      <button class="modal-btn" @click="startLoading">确 认</button>
    </div>
  </div>

  <div v-if="showLoading" class="loading-container">
    <div class="loading-content">
      <div class="loading-title">Summer Pockets</div>
      <div class="loading-bar-container">
        <div class="loading-bar" :style="{ width: loadingProgress + '%' }"></div>
      </div>
      <div class="loading-text">{{ loadingProgress }}%</div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10000;
}

.modal-content {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 2.5rem 3rem;
  max-width: 480px;
  width: 85%;
  text-align: center;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.3);
}

.modal-body p {
  color: #333;
  font-size: 0.95rem;
  line-height: 1.8;
  margin: 0;
  text-align: center;
}

.modal-btn {
  margin-top: 1.5rem;
  padding: 0.6rem 3rem;
  border: none;
  border-radius: 6px;
  background: #4a6fa5;
  color: white;
  font-size: 1rem;
  transition: background 0.3s;
  letter-spacing: 0.1em;
}

.modal-btn:hover {
  background: #3a5a8a;
}

.loading-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.loading-content {
  text-align: center;
}

.loading-title {
  font-size: 3rem;
  font-weight: 300;
  color: white;
  margin-bottom: 2rem;
  letter-spacing: 0.3em;
  animation: fadeInOut 2s ease-in-out infinite;
}

.loading-bar-container {
  width: 300px;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  overflow: hidden;
  margin: 0 auto 1rem;
}

.loading-bar {
  height: 100%;
  background: white;
  transition: width 0.3s ease;
  border-radius: 2px;
}

.loading-text {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 300;
}

@keyframes fadeInOut {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
}
</style>