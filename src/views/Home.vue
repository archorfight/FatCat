<template>
  <div class="home" :style="{ background: settings.bgColor }">
    <div class="background-animation">
      <div class="floating-cats">
        <div v-for="i in 20" :key="i" class="cat" :style="getCatStyle(i)">🐱</div>
      </div>
    </div>

    <div class="container">
      <header class="header">
        <h1 class="title">{{ settings.title }}</h1>
        <p class="subtitle">🐾 喵星人即将降临，幸运的铲屎官们准备好了吗？</p>
      </header>

      <div class="stats">
        <div class="stat-card">
          <div class="stat-icon">👥</div>
          <div class="stat-info">
            <div class="stat-value">{{ participants.length }}</div>
            <div class="stat-label">铲屎官</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🎁</div>
          <div class="stat-info">
            <div class="stat-value">{{ prizes.length }}</div>
            <div class="stat-label">奖项</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🎉</div>
          <div class="stat-info">
            <div class="stat-value">{{ winners.length }}</div>
            <div class="stat-label">已投喂</div>
          </div>
        </div>
      </div>

      <div class="actions">
        <button class="btn btn-primary btn-large" @click="startLottery">
          🎱 开始吸猫抽奖
        </button>
      </div>

      <div class="menu-grid">
        <div class="menu-item" @click="$router.push('/participants')">
          <div class="menu-icon">👥</div>
          <div class="menu-title">铲屎官名册</div>
          <div class="menu-desc">管理参与人员</div>
        </div>
        <div class="menu-item" @click="$router.push('/prizes')">
          <div class="menu-icon">🐟</div>
          <div class="menu-title">猫粮仓库</div>
          <div class="menu-desc">配置奖品奖项</div>
        </div>
        <div class="menu-item" @click="$router.push('/settings')">
          <div class="menu-icon">⚙️</div>
          <div class="menu-title">全局设置</div>
          <div class="menu-desc">主题与配置</div>
        </div>
      </div>

      <div class="recent-winners" v-if="winners.length > 0">
        <h3>🏆 最近被喵星人选中的铲屎官</h3>
        <div class="winners-list">
          <div v-for="winner in recentWinners" :key="winner.id" class="winner-item">
            <div class="winner-name">{{ winner.name }}</div>
            <div class="winner-prize">{{ winner.prizeName }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDatabaseStore } from '@/stores/database'

const router = useRouter()
const dbStore = useDatabaseStore()

const participants = computed(() => dbStore.participants)
const prizes = computed(() => dbStore.prizes)
const winners = computed(() => dbStore.winners)
const settings = computed(() => dbStore.settings)

const recentWinners = computed(() => {
  return winners.value.slice(-5).reverse()
})

const startLottery = () => {
  if (participants.value.length === 0) {
    alert('😿 请先添加铲屎官名单！')
    return
  }
  if (prizes.value.length === 0) {
    alert('😿 请先配置奖品奖项！')
    return
  }
  router.push('/lottery')
}

const getCatStyle = (i) => {
  const left = Math.random() * 100
  const delay = Math.random() * 5
  const duration = 10 + Math.random() * 10
  return {
    left: `${left}%`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`
  }
}
</script>

<style lang="scss" scoped>
.home {
  min-height: 100vh;
  padding: 20px;
  position: relative;
  overflow-y: auto;
}

.background-animation {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.floating-cats {
  position: absolute;
  width: 100%;
  height: 100%;
}

.cat {
  position: absolute;
  font-size: 30px;
  opacity: 0.3;
  animation: float linear infinite;
  top: 100%;
}

@keyframes float {
  0% {
    transform: translateY(0) rotate(0deg);
  }
  100% {
    transform: translateY(-120vh) rotate(360deg);
  }
}

.container {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  text-align: center;
  margin-bottom: 40px;
  padding: 40px 0;
}

.title {
  font-size: 48px;
  color: white;
  margin-bottom: 15px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.subtitle {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.8);
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 25px;
  display: flex;
  align-items: center;
  gap: 15px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-5px);
  }
}

.stat-icon {
  font-size: 40px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #ff6b9d;
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 5px;
}

.actions {
  text-align: center;
  margin-bottom: 40px;
}

.btn-large {
  padding: 20px 60px;
  font-size: 24px;
  box-shadow: 0 10px 30px rgba(255, 107, 157, 0.4);
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.menu-item {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 30px;
  text-align: center;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    background: rgba(255, 255, 255, 0.15);
    border-color: #ff6b9d;
  }
}

.menu-icon {
  font-size: 50px;
  margin-bottom: 15px;
}

.menu-title {
  font-size: 20px;
  color: white;
  margin-bottom: 8px;
  font-weight: bold;
}

.menu-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.recent-winners {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 30px;
  border: 1px solid rgba(255, 255, 255, 0.2);

  h3 {
    color: white;
    font-size: 20px;
    margin-bottom: 20px;
    text-align: center;
  }
}

.winners-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
}

.winner-item {
  background: rgba(255, 255, 255, 0.1);
  padding: 15px;
  border-radius: 10px;
  text-align: center;
}

.winner-name {
  color: white;
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 5px;
}

.winner-prize {
  color: #ff6b9d;
  font-size: 14px;
}
</style>
