<template>
  <div class="settings-page">
    <header class="page-header">
      <button class="btn btn-secondary" @click="$router.back()">← 返回</button>
      <h1>⚙️ 全局设置</h1>
      <div></div>
    </header>

    <div class="content">
      <div class="settings-section">
        <h2>🎨 界面设置</h2>
        <div class="setting-item">
          <label>活动标题</label>
          <input type="text" v-model="tempSettings.title" class="input" placeholder="请输入活动标题">
        </div>
        <div class="setting-item">
          <label>背景颜色</label>
          <div class="color-presets">
            <div v-for="bg in presetBackgrounds" :key="bg.value"
                 class="bg-option"
                 :class="{ active: tempSettings.bgColor === bg.value }"
                 :style="{ background: bg.value }"
                 @click="tempSettings.bgColor = bg.value">
              <span class="bg-label">{{ bg.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-section">
        <h2>📊 数据管理</h2>
        <div class="setting-actions">
          <button class="btn btn-success" @click="exportResults">
            📤 导出抽奖结果
          </button>
          <button class="btn btn-danger" @click="confirmReset">
            🗑️ 重置所有数据
          </button>
        </div>
      </div>

      <div class="settings-section">
        <h2>💾 保存设置</h2>
        <button class="btn btn-primary btn-large" @click="saveSettings">
          💾 保存当前设置
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useDatabaseStore } from '@/stores/database'
import * as XLSX from 'xlsx'

const dbStore = useDatabaseStore()

const tempSettings = ref({
  title: '',
  bgColor: ''
})

const presetBackgrounds = [
  { name: '星空紫', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { name: '樱花粉', value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { name: '海洋蓝', value: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { name: '日落橙', value: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
  { name: '森林绿', value: 'linear-gradient(135deg, #38f9d7 0%, #43e97b 100%)' },
  { name: '暗夜黑', value: 'linear-gradient(135deg, #434343 0%, #000000 100%)' }
]

onMounted(() => {
  tempSettings.value = {
    title: dbStore.settings.title || '🐱 肥猫年会抽奖',
    bgColor: dbStore.settings.bgColor || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  }
})

const saveSettings = async () => {
  await dbStore.updateSetting('title', tempSettings.value.title)
  await dbStore.updateSetting('bgColor', tempSettings.value.bgColor)
  alert('✅ 设置保存成功！')
}

const exportResults = () => {
  const winners = dbStore.winners
  if (winners.length === 0) {
    alert('😿 还没有中奖记录哦！')
    return
  }

  const data = winners.map(w => ({
    '姓名': w.name,
    '部门': w.department || '',
    '奖项': w.prizeLevel,
    '奖品': w.prizeName,
    '中奖时间': new Date(w.wonAt).toLocaleString()
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '中奖名单')
  XLSX.writeFile(wb, `肥猫抽奖结果-${new Date().toLocaleDateString()}.xlsx`)
}

const confirmReset = () => {
  const confirmed = confirm('⚠️ 确定要重置所有数据吗？\n\n这将清除所有人员、奖品和中奖记录，且不可恢复！')
  if (confirmed) {
    const doubleConfirm = confirm('🚨 最后确认：真的要删除所有数据吗？')
    if (doubleConfirm) {
      dbStore.resetAllData()
      alert('✅ 所有数据已重置！')
    }
  }
}
</script>

<style lang="scss" scoped>
.settings-page {
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  max-width: 900px;
  margin-left: auto;
  margin-right: auto;

  h1 {
    color: white;
    font-size: 28px;
  }
}

.content {
  max-width: 900px;
  margin: 0 auto;
}

.settings-section {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);

  h2 {
    color: white;
    font-size: 20px;
    margin-bottom: 20px;
  }
}

.setting-item {
  margin-bottom: 20px;

  label {
    display: block;
    color: white;
    margin-bottom: 10px;
    font-size: 14px;
    font-weight: 500;
  }
}

.color-presets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
}

.bg-option {
  padding: 20px;
  border-radius: 12px;
  cursor: pointer;
  border: 3px solid transparent;
  transition: all 0.3s ease;
  text-align: center;

  &.active {
    border-color: white;
    transform: scale(1.05);
  }

  &:hover {
    transform: scale(1.05);
  }
}

.bg-label {
  color: white;
  font-weight: bold;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.setting-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.btn-large {
  width: 100%;
  padding: 15px;
  font-size: 18px;
  margin-top: 10px;
}
</style>
