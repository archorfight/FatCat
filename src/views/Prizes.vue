<template>
  <div class="prizes-page">
    <header class="page-header">
      <button class="btn btn-secondary" @click="$router.back()">← 返回</button>
      <h1>🐟 猫粮仓库管理</h1>
      <div></div>
    </header>

    <div class="content">
      <div class="actions-bar">
        <button class="btn btn-primary" @click="showAddModal = true">
          ➕ 添加奖品
        </button>
      </div>

      <div class="prizes-list">
        <div v-for="prize in sortedPrizes" :key="prize.id" class="prize-card">
          <div class="prize-header">
            <div class="prize-level" :style="{ background: prize.color }">
              {{ prize.level }}
            </div>
            <button class="btn-delete" @click="deletePrize(prize.id)">×</button>
          </div>
          <div class="prize-body">
            <div class="prize-icon">{{ prize.icon }}</div>
            <div class="prize-name">{{ prize.name }}</div>
            <div class="prize-count">数量: {{ prize.count }} 份</div>
          </div>
        </div>
      </div>

      <div class="empty-state" v-if="prizes.length === 0">
        <div class="empty-icon">😿</div>
        <div class="empty-text">猫粮仓库是空的，快去添加奖品吧！</div>
      </div>
    </div>

    <!-- 添加奖品弹窗 -->
    <div class="modal" v-if="showAddModal" @click.self="showAddModal = false">
      <div class="modal-content">
        <h2>➕ 添加猫粮奖品</h2>
        <form @submit.prevent="addPrize">
          <div class="form-group">
            <label>奖项等级 *</label>
            <select v-model="form.level" class="input" required>
              <option value="特等奖">特等奖</option>
              <option value="一等奖">一等奖</option>
              <option value="二等奖">二等奖</option>
              <option value="三等奖">三等奖</option>
              <option value="幸运奖">幸运奖</option>
            </select>
          </div>
          <div class="form-group">
            <label>奖品名称 *</label>
            <input type="text" v-model="form.name" class="input" required placeholder="例如：金罐头大礼包">
          </div>
          <div class="form-group">
            <label>奖品图标</label>
            <select v-model="form.icon" class="input">
              <option value="🐟">🐟 小鱼干</option>
              <option value="🥫">🥫 罐头</option>
              <option value="🍗">🍗 鸡肉</option>
              <option value="🍤">🍤 虾干</option>
              <option value="🧶">🧶 毛线球</option>
              <option value="🪶">🪶 羽毛</option>
              <option value="🎾">🎾 网球</option>
              <option value="💎">💎 钻石</option>
            </select>
          </div>
          <div class="form-group">
            <label>数量 *</label>
            <input type="number" v-model="form.count" class="input" required min="1" placeholder="请输入数量">
          </div>
          <div class="form-group">
            <label>主题颜色</label>
            <div class="color-picker">
              <div v-for="color in presetColors" :key="color" class="color-option"
                   :class="{ active: form.color === color }"
                   :style="{ background: color }"
                   @click="form.color = color"></div>
            </div>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="showAddModal = false">取消</button>
            <button type="submit" class="btn btn-primary">添加</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDatabaseStore } from '@/stores/database'

const dbStore = useDatabaseStore()

const showAddModal = ref(false)
const form = ref({
  level: '三等奖',
  name: '',
  icon: '🐟',
  count: 1,
  color: '#ff6b9d'
})

const presetColors = [
  '#ff6b9d', '#c06c84', '#6c5ce7', '#a29bfe', '#fd79a8',
  '#e17055', '#00b894', '#00cec9', '#fdcb6e', '#e84393'
]

const prizes = computed(() => dbStore.prizes)

const sortedPrizes = computed(() => {
  const levelOrder = { '特等奖': 0, '一等奖': 1, '二等奖': 2, '三等奖': 3, '幸运奖': 4 }
  return [...prizes.value].sort((a, b) => levelOrder[a.level] - levelOrder[b.level])
})

const addPrize = async () => {
  await dbStore.addPrize({
    ...form.value,
    count: parseInt(form.value.count),
    createdAt: new Date().toISOString()
  })
  form.value = { level: '三等奖', name: '', icon: '🐟', count: 1, color: '#ff6b9d' }
  showAddModal.value = false
}

const deletePrize = async (id) => {
  if (confirm('确定要删除这个奖品吗？')) {
    await dbStore.deletePrize(id)
  }
}
</script>

<style lang="scss" scoped>
.prizes-page {
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;

  h1 {
    color: white;
    font-size: 28px;
  }
}

.content {
  max-width: 1400px;
  margin: 0 auto;
}

.actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.prizes-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.prize-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    border-color: #ff6b9d;
  }
}

.prize-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.prize-level {
  padding: 5px 15px;
  border-radius: 20px;
  color: white;
  font-weight: bold;
  font-size: 14px;
}

.btn-delete {
  background: rgba(255, 107, 157, 0.2);
  border: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  color: #ff6b9d;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #ff6b9d;
    color: white;
  }
}

.prize-body {
  text-align: center;
}

.prize-icon {
  font-size: 60px;
  margin-bottom: 10px;
}

.prize-name {
  color: white;
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 8px;
}

.prize-count {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.empty-state {
  text-align: center;
  padding: 100px 20px;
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

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  border-radius: 16px;
  width: 90%;
  max-width: 500px;

  h2 {
    color: white;
    margin-bottom: 25px;
    font-size: 24px;
  }
}

.form-group {
  margin-bottom: 20px;

  label {
    display: block;
    color: white;
    margin-bottom: 8px;
    font-size: 14px;
  }

  select.input {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='white' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10l-5 5z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 15px center;
    padding-right: 40px;
  }
}

.color-picker {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.color-option {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  cursor: pointer;
  border: 3px solid transparent;
  transition: all 0.3s ease;

  &.active {
    border-color: white;
    transform: scale(1.1);
  }
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 25px;
}
</style>
