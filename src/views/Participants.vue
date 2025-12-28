<template>
  <div class="participants-page">
    <header class="page-header">
      <button class="btn btn-secondary" @click="$router.back()">← 返回</button>
      <h1>👥 铲屎官名册管理</h1>
      <div></div>
    </header>

    <div class="content">
      <div class="actions-bar">
        <button class="btn btn-primary" @click="showAddModal = true">
          ➕ 添加铲屎官
        </button>
        <div class="import-actions">
          <label class="btn btn-success">
            📥 Excel导入
            <input type="file" accept=".xlsx,.xls" @change="importExcel" style="display: none">
          </label>
          <button class="btn btn-secondary" @click="exportExcel">
            📤 导出名单
          </button>
          <button class="btn btn-danger" @click="downloadTemplate">
            📋 下载模板
          </button>
        </div>
      </div>

      <div class="participants-grid">
        <div v-for="participant in participants" :key="participant.id" class="participant-card">
          <div class="card-header">
            <div class="avatar">{{ participant.name?.charAt(0) || '😸' }}</div>
            <button class="btn-delete" @click="deleteParticipant(participant.id)">×</button>
          </div>
          <div class="card-body">
            <div class="name">{{ participant.name }}</div>
            <div class="department" v-if="participant.department">{{ participant.department }}</div>
            <div class="employee-id" v-if="participant.employeeId">工号: {{ participant.employeeId }}</div>
          </div>
        </div>
      </div>

      <div class="empty-state" v-if="participants.length === 0">
        <div class="empty-icon">😿</div>
        <div class="empty-text">还没有铲屎官，快去添加吧！</div>
      </div>
    </div>

    <!-- 添加铲屎官弹窗 -->
    <div class="modal" v-if="showAddModal" @click.self="showAddModal = false">
      <div class="modal-content">
        <h2>➕ 添加铲屎官</h2>
        <form @submit.prevent="addParticipant">
          <div class="form-group">
            <label>姓名 *</label>
            <input type="text" v-model="form.name" class="input" required placeholder="请输入姓名">
          </div>
          <div class="form-group">
            <label>部门</label>
            <input type="text" v-model="form.department" class="input" placeholder="请输入部门">
          </div>
          <div class="form-group">
            <label>工号</label>
            <input type="text" v-model="form.employeeId" class="input" placeholder="请输入工号">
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
import { ref, computed, onMounted } from 'vue'
import { useDatabaseStore } from '@/stores/database'
import * as XLSX from 'xlsx'

const dbStore = useDatabaseStore()

const showAddModal = ref(false)
const form = ref({
  name: '',
  department: '',
  employeeId: ''
})

const participants = computed(() => dbStore.participants)

const addParticipant = async () => {
  await dbStore.addParticipant({
    ...form.value,
    createdAt: new Date().toISOString()
  })
  form.value = { name: '', department: '', employeeId: '' }
  showAddModal.value = false
}

const deleteParticipant = async (id) => {
  if (confirm('确定要删除这位铲屎官吗？')) {
    await dbStore.deleteParticipant(id)
  }
}

const importExcel = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = async (e) => {
    try {
      const data = new Uint8Array(e.target.result)
      const workbook = XLSX.read(data, { type: 'array' })
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
      const jsonData = XLSX.utils.sheet_to_json(firstSheet)

      const participants = jsonData.map((row, index) => ({
        name: row['姓名'] || row['name'] || `铲屎官${index + 1}`,
        department: row['部门'] || row['department'] || '',
        employeeId: row['工号'] || row['employeeId'] || '',
        createdAt: new Date().toISOString()
      }))

      await dbStore.importParticipants(participants)
      alert(`✅ 成功导入 ${participants.length} 位铲屎官！`)
    } catch (error) {
      alert('❌ 导入失败：' + error.message)
    }
  }
  reader.readAsArrayBuffer(file)
}

const exportExcel = () => {
  const data = participants.value.map(p => ({
    '姓名': p.name,
    '部门': p.department || '',
    '工号': p.employeeId || ''
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '铲屎官名单')
  XLSX.writeFile(wb, '铲屎官名单.xlsx')
}

const downloadTemplate = () => {
  const template = [
    { '姓名': '张三', '部门': '技术部', '工号': '001' },
    { '姓名': '李四', '部门': '产品部', '工号': '002' }
  ]

  const ws = XLSX.utils.json_to_sheet(template)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '铲屎官名单模板')
  XLSX.writeFile(wb, '铲屎官名单模板.xlsx')
}
</script>

<style lang="scss" scoped>
.participants-page {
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
  flex-wrap: wrap;
  gap: 15px;
}

.import-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.participants-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.participant-card {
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff6b9d 0%, #c06c84 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
  color: white;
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

.name {
  color: white;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 8px;
}

.department {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  margin-bottom: 5px;
}

.employee-id {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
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
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 25px;
}
</style>
