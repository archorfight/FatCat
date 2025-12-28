import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Lottery from '@/views/Lottery.vue'
import Participants from '@/views/Participants.vue'
import Prizes from '@/views/Prizes.vue'
import Settings from '@/views/Settings.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/lottery',
    name: 'Lottery',
    component: Lottery
  },
  {
    path: '/participants',
    name: 'Participants',
    component: Participants
  },
  {
    path: '/prizes',
    name: 'Prizes',
    component: Prizes
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
