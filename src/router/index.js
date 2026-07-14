import { createRouter, createWebHistory } from 'vue-router'
import test from '@/views/test.vue'
import LoadingPage from '@/views/LoadingPage.vue'
import StartPage from '@/views/StartPage.vue'
import SayScreen from '@/views/SayPage.vue'
import PrepareScreenPage from '@/views/PrepareScreenPage.vue'
import PlayPage from '@/views/PlayPage.vue'
import ResultScreenPage from '@/views/ResultScreenPage.vue'
import { stopBgm } from '@/composables/useBgm'

const routes = [
  {
    path: '/test',
    name: 'Test',
    component: test
  },
  {
    path: '/',
    name: 'Loading',
    component: LoadingPage
  },
  {
    path: '/start-screen',
    name: 'StartScreen',
    component: StartPage
  },
  {
    path: '/say-screen',
    name: 'SayScreen',
    component: SayScreen
  },
  {
    path: '/prepare-screen',
    name: 'PrepareScreen',
    component: PrepareScreenPage
  },
  {
    path: '/play-screen',
    name: 'PlayScreen',
    component: PlayPage
  },
  {
    path: '/result-screen',
    name: 'ResultScreen',
    component: ResultScreenPage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.afterEach((to) => {
  if (to.path !== '/prepare-screen' && to.path !== '/play-screen') {
    stopBgm()
  }
})

export default router
