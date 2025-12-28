<template>
  <div class="lottery-page">
    <header class="lottery-header">
      <button class="btn btn-secondary" @click="goBack" v-if="!isDrawing">← 返回</button>
      <h1>🎱 吸猫时刻</h1>
      <div class="header-right">
        <button class="btn btn-danger" @click="resetLottery" v-if="!isDrawing && currentPrize">重置</button>
      </div>
    </header>

    <!-- 奖品选择 -->
    <div class="prize-selector" v-if="!isDrawing && !showResult">
      <h2>🐟 选择要投喂的猫粮等级</h2>
      <div class="prize-options">
        <div v-for="prize in availablePrizes" :key="prize.id"
             class="prize-option"
             :class="{ disabled: prize.remaining === 0 }"
             @click="selectPrize(prize)">
          <div class="prize-icon">{{ prize.icon }}</div>
          <div class="prize-level">{{ prize.level }}</div>
          <div class="prize-name">{{ prize.name }}</div>
          <div class="prize-remaining">剩余: {{ prize.remaining }}/{{ prize.count }}</div>
        </div>
      </div>
      <div class="empty-state" v-if="availablePrizes.length === 0">
        <div class="empty-icon">😿</div>
        <div class="empty-text">所有猫粮都投喂完了！</div>
      </div>
    </div>

    <!-- 3D抽奖球体 -->
    <div class="lottery-stage" v-if="currentPrize && !showResult">
      <div class="prize-info">
        <div class="prize-icon-large">{{ currentPrize.icon }}</div>
        <div class="prize-level-text">{{ currentPrize.level }} - {{ currentPrize.name }}</div>
        <div class="draw-count">本次抽取: {{ drawCount }} 位铲屎官</div>
      </div>

      <!-- 背景装饰：漂浮的猫咪和小鱼干 -->
      <div class="background-decorations">
        <div v-for="(deco, i) in decorations" :key="i"
             class="decoration-item"
             :style="deco.style">
          {{ deco.icon }}
        </div>
      </div>

      <div class="sphere-container" ref="sphereContainer">
        <canvas ref="canvas"></canvas>
      </div>

      <div class="lottery-controls">
        <button v-if="!isDrawing" class="btn btn-primary btn-huge" @click="startDraw">
          🐱 开始喵选
        </button>
        <button v-else class="btn btn-danger btn-huge" @click="stopDraw">
          🐾 停止
        </button>
      </div>

      <div class="participants-display" v-if="drawingParticipants.length > 0">
        <div v-for="(p, i) in displayParticipants" :key="i" class="participant-tag">
          🐾 {{ p.name }}
        </div>
      </div>
    </div>

    <!-- 抽奖结果 -->
    <div class="lottery-result" v-if="showResult">
      <div class="result-animation">
        <div class="cat-face">😺</div>
        <div class="result-title">🎉 恭喜以下铲屎官被喵星人选中！</div>
        <div class="prize-info-result">
          {{ currentPrize.level }} - {{ currentPrize.name }}
        </div>
      </div>

      <div class="winners-display">
        <div v-for="(winner, index) in currentWinners" :key="index" class="winner-card">
          <div class="winner-avatar">{{ winner.name.charAt(0) }}</div>
          <div class="winner-name">{{ winner.name }}</div>
          <div class="winner-dept" v-if="winner.department">{{ winner.department }}</div>
        </div>
      </div>

      <div class="result-actions">
        <button class="btn btn-primary" @click="continueLottery">
          继续投喂
        </button>
        <button class="btn btn-secondary" @click="backToHome">
          返回首页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useDatabaseStore } from '@/stores/database'
import * as THREE from 'three'

const router = useRouter()
const dbStore = useDatabaseStore()

const canvas = ref(null)
const sphereContainer = ref(null)

const currentPrize = ref(null)
const isDrawing = ref(false)
const showResult = ref(false)
const currentWinners = ref([])
const drawCount = ref(1)

const participants = computed(() => dbStore.participants)
const winners = computed(() => dbStore.winners)
const prizes = computed(() => dbStore.prizes)

// 可用奖品列表（排除已抽完的）
const availablePrizes = computed(() => {
  return prizes.value.map(prize => {
    const wonCount = winners.value.filter(w => w.prizeId === prize.id).length
    return {
      ...prize,
      remaining: prize.count - wonCount
    }
  }).filter(p => p.remaining > 0)
})

// 可参与抽奖的人员（排除已中奖的）
const availableParticipants = computed(() => {
  const winnerIds = winners.value.map(w => w.participantId)
  return participants.value.filter(p => !winnerIds.includes(p.id))
})

// 绘制3D球体的参与者
const drawingParticipants = ref([])
const displayParticipants = ref([])

let scene, camera, renderer, particles
let animationId

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer) {
    renderer.dispose()
  }
})

const goBack = () => {
  if (confirm('确定要离开抽奖页面吗？')) {
    router.back()
  }
}

const resetLottery = () => {
  currentPrize.value = null
  showResult.value = false
  currentWinners.value = []
  drawingParticipants.value = []
  displayParticipants.value = []
}

const selectPrize = (prize) => {
  if (prize.remaining === 0) return

  if (availableParticipants.value.length === 0) {
    alert('😿 所有铲屎官都已经中奖了！')
    return
  }

  currentPrize.value = prize
  drawCount.value = Math.min(prize.remaining, availableParticipants.value.length, 10)

  drawingParticipants.value = [...availableParticipants.value]
  displayParticipants.value = []

  // 生成背景装饰元素
  generateDecorations()

  nextTick(() => {
    initThreeJS()
  })
}

// 生成背景装饰元素
const decorations = ref([])

const generateDecorations = () => {
  const icons = ['😺', '😸', '😻', '🐱', '🐟', '🐾', '🧶', '🪶', '🍗', '🍤']
  const decoList = []

  for (let i = 0; i < 15; i++) {
    const icon = icons[Math.floor(Math.random() * icons.length)]
    const size = Math.random() * 30 + 20
    const left = Math.random() * 100
    const top = Math.random() * 100
    const delay = Math.random() * 5
    const duration = Math.random() * 10 + 10

    decoList.push({
      icon,
      style: {
        position: 'absolute',
        fontSize: `${size}px`,
        left: `${left}%`,
        top: `${top}%`,
        opacity: '0.15',
        animation: `float ${duration}s ease-in-out ${delay}s infinite`,
        pointerEvents: 'none'
      }
    })
  }

  decorations.value = decoList
}

const initThreeJS = () => {
  if (!canvas.value || !sphereContainer.value) return

  const container = sphereContainer.value
  const width = container.clientWidth
  const height = container.clientHeight

  // 场景
  scene = new THREE.Scene()

  // 相机
  camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
  camera.position.z = 300

  // 渲染器
  renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true })
  renderer.setSize(width, height)
  renderer.setPixelRatio(window.devicePixelRatio)

  // 创建猫咪粒子球体
  const particleCount = Math.min(drawingParticipants.value.length * 8, 800)
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(particleCount * 3)
  const colors = new Float32Array(particleCount * 3)
  const sizes = new Float32Array(particleCount)

  // 猫咪主题颜色：粉色、紫色、橙色、白色
  const catColors = [
    new THREE.Color(0xff6b9d), // 粉色
    new THREE.Color(0xffa07a), // 橙色（像橘猫）
    new THREE.Color(0xdda0dd), // 淡紫色
    new THREE.Color(0xffffff), // 白色
    new THREE.Color(0xffd700)  // 金色（像猫眼）
  ]

  // 生成球体分布的点
  const radius = 150
  for (let i = 0; i < particleCount; i++) {
    const phi = Math.acos(-1 + (2 * i) / particleCount)
    const theta = Math.sqrt(particleCount * Math.PI) * phi

    positions[i * 3] = radius * Math.cos(theta) * Math.sin(phi)
    positions[i * 3 + 1] = radius * Math.sin(theta) * Math.sin(phi)
    positions[i * 3 + 2] = radius * Math.cos(phi)

    // 随机颜色
    const colorIndex = Math.floor(Math.random() * catColors.length)
    const color = catColors[colorIndex]
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b

    // 随机大小，模拟不同大小的猫咪元素
    sizes[i] = Math.random() * 8 + 3
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))

  // 使用着色器材质，让粒子显示为圆形（像猫头）
  const material = new THREE.PointsMaterial({
    size: 6,
    transparent: true,
    opacity: 0.9,
    vertexColors: true,
    sizeAttenuation: true,
    map: createCatTexture(),
    alphaTest: 0.5
  })

  particles = new THREE.Points(geometry, material)
  scene.add(particles)

  // 添加漂浮的小猫爪装饰
  addFloatingCatPaws()

  animate()
}

// 创建猫咪纹理（圆形带耳朵效果）
const createCatTexture = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')

  // 绘制猫头形状（圆形+三角形耳朵）
  ctx.fillStyle = 'white'

  // 左耳
  ctx.beginPath()
  ctx.moveTo(16, 20)
  ctx.lineTo(10, 8)
  ctx.lineTo(22, 16)
  ctx.fill()

  // 右耳
  ctx.beginPath()
  ctx.moveTo(48, 20)
  ctx.lineTo(54, 8)
  ctx.lineTo(42, 16)
  ctx.fill()

  // 脸（圆形）
  ctx.beginPath()
  ctx.arc(32, 32, 16, 0, Math.PI * 2)
  ctx.fill()

  // 眼睛
  ctx.fillStyle = '#333'
  ctx.beginPath()
  ctx.arc(26, 30, 2, 0, Math.PI * 2)
  ctx.arc(38, 30, 2, 0, Math.PI * 2)
  ctx.fill()

  // 鼻子
  ctx.fillStyle = '#ff6b9d'
  ctx.beginPath()
  ctx.moveTo(32, 34)
  ctx.lineTo(30, 38)
  ctx.lineTo(34, 38)
  ctx.fill()

  const texture = new THREE.CanvasTexture(canvas)
  return texture
}

// 添加漂浮的猫爪装饰
const addFloatingCatPaws = () => {
  const pawGeometry = new THREE.BufferGeometry()
  const pawCount = 20
  const pawPositions = new Float32Array(pawCount * 3)

  for (let i = 0; i < pawCount; i++) {
    const radius = 200 + Math.random() * 50
    const theta = Math.random() * Math.PI * 2
    const phi = Math.random() * Math.PI

    pawPositions[i * 3] = radius * Math.cos(theta) * Math.sin(phi)
    pawPositions[i * 3 + 1] = radius * Math.sin(theta) * Math.sin(phi)
    pawPositions[i * 3 + 2] = radius * Math.cos(phi)
  }

  pawGeometry.setAttribute('position', new THREE.BufferAttribute(pawPositions, 3))

  const pawMaterial = new THREE.PointsMaterial({
    color: 0xffd700,
    size: 12,
    transparent: true,
    opacity: 0.6,
    map: createPawTexture(),
    alphaTest: 0.5,
    sizeAttenuation: true
  })

  const catPaws = new THREE.Points(pawGeometry, pawMaterial)
  catPaws.name = 'catPaws'
  scene.add(catPaws)
}

// 创建猫爪纹理
const createPawTexture = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')

  // 绘制猫爪（大肉垫+4个小肉垫）
  ctx.fillStyle = 'white'

  // 大肉垫
  ctx.beginPath()
  ctx.ellipse(32, 40, 12, 10, 0, 0, Math.PI * 2)
  ctx.fill()

  // 4个小肉垫
  const pads = [
    { x: 20, y: 28 },
    { x: 32, y: 24 },
    { x: 44, y: 28 },
    { x: 32, y: 32 }
  ]

  pads.forEach(pad => {
    ctx.beginPath()
    ctx.ellipse(pad.x, pad.y, 5, 4, 0, 0, Math.PI * 2)
    ctx.fill()
  })

  const texture = new THREE.CanvasTexture(canvas)
  return texture
}

const animate = () => {
  animationId = requestAnimationFrame(animate)

  if (particles && isDrawing.value) {
    // 抽奖时快速旋转
    particles.rotation.x += 0.02
    particles.rotation.y += 0.03

    // 旋转猫爪装饰
    const catPaws = scene.getObjectByName('catPaws')
    if (catPaws) {
      catPaws.rotation.x -= 0.015
      catPaws.rotation.y -= 0.02
    }

    // 随机显示参与者名字
    if (Math.random() > 0.8) {
      const randomParticipants = drawingParticipants.value
        .sort(() => Math.random() - 0.5)
        .slice(0, 20)
      displayParticipants.value = randomParticipants
    }
  } else if (particles) {
    // 非抽奖时慢速优雅旋转
    particles.rotation.x += 0.005
    particles.rotation.y += 0.008

    // 猫爪慢速反向旋转
    const catPaws = scene.getObjectByName('catPaws')
    if (catPaws) {
      catPaws.rotation.x -= 0.003
      catPaws.rotation.y -= 0.005
    }
  }

  renderer.render(scene, camera)
}

const handleResize = () => {
  if (!camera || !renderer || !sphereContainer.value) return

  const width = sphereContainer.value.clientWidth
  const height = sphereContainer.value.clientHeight

  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

const startDraw = () => {
  isDrawing.value = true
  displayParticipants.value = drawingParticipants.value.slice(0, 20)
}

const stopDraw = () => {
  isDrawing.value = false

  // 随机抽取中奖者
  const shuffled = [...drawingParticipants.value].sort(() => Math.random() - 0.5)
  currentWinners.value = shuffled.slice(0, drawCount.value)

  // 保存中奖记录
  currentWinners.value.forEach(winner => {
    dbStore.addWinner({
      participantId: winner.id,
      prizeId: currentPrize.value.id,
      prizeLevel: currentPrize.value.level,
      prizeName: currentPrize.value.name,
      name: winner.name,
      department: winner.department,
      wonAt: new Date().toISOString()
    })
  })

  // 显示结果
  setTimeout(() => {
    showResult.value = true
  }, 500)
}

const continueLottery = () => {
  currentPrize.value = null
  showResult.value = false
  currentWinners.value = []
  drawingParticipants.value = []
  displayParticipants.value = []
}

const backToHome = () => {
  router.push('/')
}
</script>

<style lang="scss" scoped>
.lottery-page {
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
}

.lottery-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;

  h1 {
    color: white;
    font-size: 28px;
    text-align: center;
    flex: 1;
  }
}

.prize-selector {
  max-width: 1200px;
  margin: 0 auto;

  h2 {
    color: white;
    text-align: center;
    font-size: 24px;
    margin-bottom: 30px;
  }
}

.prize-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.prize-option {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 25px;
  text-align: center;
  cursor: pointer;
  border: 2px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;

  &:hover:not(.disabled) {
    transform: translateY(-10px) scale(1.05);
    border-color: #ff6b9d;
    background: rgba(255, 255, 255, 0.15);
  }

  &.disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.prize-icon {
  font-size: 50px;
  margin-bottom: 10px;
}

.prize-level {
  color: #ff6b9d;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 8px;
}

.prize-name {
  color: white;
  font-size: 16px;
  margin-bottom: 8px;
}

.prize-remaining {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.lottery-stage {
  text-align: center;
  position: relative;
}

.background-decorations {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}

.decoration-item {
  position: absolute;
  animation: float 15s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  25% {
    transform: translateY(-20px) rotate(5deg);
  }
  50% {
    transform: translateY(-10px) rotate(-5deg);
  }
  75% {
    transform: translateY(-30px) rotate(3deg);
  }
}

.prize-info {
  margin-bottom: 20px;
}

.prize-icon-large {
  font-size: 80px;
  margin-bottom: 15px;
}

.prize-level-text {
  color: white;
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 10px;
}

.draw-count {
  color: rgba(255, 255, 255, 0.8);
  font-size: 18px;
}

.sphere-container {
  width: 100%;
  height: 500px;
  margin: 20px auto;
  position: relative;
  z-index: 1;
}

canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.lottery-controls {
  margin: 30px 0;
}

.btn-huge {
  padding: 25px 80px;
  font-size: 28px;
  box-shadow: 0 10px 40px rgba(255, 107, 157, 0.5);
}

.participants-display {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  max-width: 800px;
  margin: 0 auto;
}

.participant-tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 10px 20px;
  border-radius: 25px;
  color: white;
  font-size: 16px;
  animation: pulse 0.5s ease-in-out infinite alternate;
}

@keyframes pulse {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.05);
  }
}

.lottery-result {
  text-align: center;
  max-width: 900px;
  margin: 0 auto;
}

.result-animation {
  margin-bottom: 40px;
}

.cat-face {
  font-size: 120px;
  margin-bottom: 20px;
  animation: bounce 1s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

.result-title {
  color: white;
  font-size: 28px;
  margin-bottom: 15px;
}

.prize-info-result {
  color: #ff6b9d;
  font-size: 24px;
  font-weight: bold;
}

.winners-display {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  margin: 40px 0;
}

.winner-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 25px;
  min-width: 180px;
  border: 2px solid rgba(255, 107, 157, 0.5);
  animation: scaleIn 0.5s ease-out backwards;
}

@keyframes scaleIn {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.winner-avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff6b9d 0%, #c06c84 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: bold;
  color: white;
  margin: 0 auto 15px;
}

.winner-name {
  color: white;
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 5px;
}

.winner-dept {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.result-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: white;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 20px;
}

.empty-text {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.7);
}
</style>
