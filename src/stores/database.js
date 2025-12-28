import { defineStore } from 'pinia'
import { openDB } from 'idb'

// 默认数据
const defaultParticipants = [
  { id: 1, name: '张三', department: '技术部', employeeId: 'T001', createdAt: new Date().toISOString() },
  { id: 2, name: '李四', department: '产品部', employeeId: 'P001', createdAt: new Date().toISOString() },
  { id: 3, name: '王五', department: '设计部', employeeId: 'D001', createdAt: new Date().toISOString() },
  { id: 4, name: '赵六', department: '技术部', employeeId: 'T002', createdAt: new Date().toISOString() },
  { id: 5, name: '钱七', department: '运营部', employeeId: 'O001', createdAt: new Date().toISOString() },
  { id: 6, name: '孙八', department: '市场部', employeeId: 'M001', createdAt: new Date().toISOString() },
  { id: 7, name: '周九', department: '技术部', employeeId: 'T003', createdAt: new Date().toISOString() },
  { id: 8, name: '吴十', department: '人事部', employeeId: 'H001', createdAt: new Date().toISOString() },
  { id: 9, name: '郑十一', department: '产品部', employeeId: 'P002', createdAt: new Date().toISOString() },
  { id: 10, name: '刘十二', department: '设计部', employeeId: 'D002', createdAt: new Date().toISOString() },
  { id: 11, name: '陈十三', department: '技术部', employeeId: 'T004', createdAt: new Date().toISOString() },
  { id: 12, name: '杨十四', department: '运营部', employeeId: 'O002', createdAt: new Date().toISOString() },
  { id: 13, name: '黄十五', department: '市场部', employeeId: 'M002', createdAt: new Date().toISOString() },
  { id: 14, name: '朱十六', department: '技术部', employeeId: 'T005', createdAt: new Date().toISOString() },
  { id: 15, name: '胡十七', department: '财务部', employeeId: 'F001', createdAt: new Date().toISOString() },
  { id: 16, name: '林十八', department: '行政部', employeeId: 'A001', createdAt: new Date().toISOString() },
  { id: 17, name: '何十九', department: '技术部', employeeId: 'T006', createdAt: new Date().toISOString() },
  { id: 18, name: '高二十', department: '产品部', employeeId: 'P003', createdAt: new Date().toISOString() },
  { id: 19, name: '罗二十一', department: '设计部', employeeId: 'D003', createdAt: new Date().toISOString() },
  { id: 20, name: '梁二十二', department: '运营部', employeeId: 'O003', createdAt: new Date().toISOString() },
  { id: 21, name: '宋小明', department: '技术部', employeeId: 'T007', createdAt: new Date().toISOString() },
  { id: 22, name: '唐小红', department: '产品部', employeeId: 'P004', createdAt: new Date().toISOString() },
  { id: 23, name: '韩小刚', department: '设计部', employeeId: 'D004', createdAt: new Date().toISOString() },
  { id: 24, name: '冯小丽', department: '技术部', employeeId: 'T008', createdAt: new Date().toISOString() },
  { id: 25, name: '于小强', department: '运营部', employeeId: 'O004', createdAt: new Date().toISOString() },
  { id: 26, name: '董小芳', department: '市场部', employeeId: 'M003', createdAt: new Date().toISOString() },
  { id: 27, name: '萧小明', department: '技术部', employeeId: 'T009', createdAt: new Date().toISOString() },
  { id: 28, name: '程小红', department: '人事部', employeeId: 'H002', createdAt: new Date().toISOString() },
  { id: 29, name: '曹小军', department: '产品部', employeeId: 'P005', createdAt: new Date().toISOString() },
  { id: 30, name: '袁小华', department: '设计部', employeeId: 'D005', createdAt: new Date().toISOString() },
  { id: 31, name: '邓小伟', department: '技术部', employeeId: 'T010', createdAt: new Date().toISOString() },
  { id: 32, name: '许小敏', department: '运营部', employeeId: 'O005', createdAt: new Date().toISOString() },
  { id: 33, name: '傅小东', department: '市场部', employeeId: 'M004', createdAt: new Date().toISOString() },
  { id: 34, name: '沈小静', department: '技术部', employeeId: 'T011', createdAt: new Date().toISOString() },
  { id: 35, name: '曾小龙', department: '财务部', employeeId: 'F002', createdAt: new Date().toISOString() },
  { id: 36, name: '彭小燕', department: '行政部', employeeId: 'A002', createdAt: new Date().toISOString() },
  { id: 37, name: '吕小涛', department: '技术部', employeeId: 'T012', createdAt: new Date().toISOString() },
  { id: 38, name: '苏小娟', department: '产品部', employeeId: 'P006', createdAt: new Date().toISOString() },
  { id: 39, name: '卢小波', department: '设计部', employeeId: 'D006', createdAt: new Date().toISOString() },
  { id: 40, name: '蒋小磊', department: '运营部', employeeId: 'O006', createdAt: new Date().toISOString() },
  { id: 41, name: '蔡小玲', department: '市场部', employeeId: 'M005', createdAt: new Date().toISOString() },
  { id: 42, name: '贾小辉', department: '技术部', employeeId: 'T013', createdAt: new Date().toISOString() },
  { id: 43, name: '丁小薇', department: '人事部', employeeId: 'H003', createdAt: new Date().toISOString() },
  { id: 44, name: '魏小健', department: '产品部', employeeId: 'P007', createdAt: new Date().toISOString() },
  { id: 45, name: '薛小梅', department: '设计部', employeeId: 'D007', createdAt: new Date().toISOString() },
  { id: 46, name: '叶小飞', department: '技术部', employeeId: 'T014', createdAt: new Date().toISOString() },
  { id: 47, name: '阎小琴', department: '运营部', employeeId: 'O007', createdAt: new Date().toISOString() },
  { id: 48, name: '余小鹏', department: '市场部', employeeId: 'M006', createdAt: new Date().toISOString() },
  { id: 49, name: '潘小雪', department: '财务部', employeeId: 'F003', createdAt: new Date().toISOString() },
  { id: 50, name: '杜小峰', department: '行政部', employeeId: 'A003', createdAt: new Date().toISOString() },
  { id: 51, name: '戴小云', department: '技术部', employeeId: 'T015', createdAt: new Date().toISOString() },
  { id: 52, name: '夏小海', department: '产品部', employeeId: 'P008', createdAt: new Date().toISOString() },
  { id: 53, name: '钟小山', department: '设计部', employeeId: 'D008', createdAt: new Date().toISOString() },
  { id: 54, name: '汪小川', department: '技术部', employeeId: 'T016', createdAt: new Date().toISOString() },
  { id: 55, name: '田小水', department: '运营部', employeeId: 'O008', createdAt: new Date().toISOString() },
  { id: 56, name: '任小天', department: '市场部', employeeId: 'M007', createdAt: new Date().toISOString() },
  { id: 57, name: '范小天', department: '人事部', employeeId: 'H004', createdAt: new Date().toISOString() },
  { id: 58, name: '方小圆', department: '产品部', employeeId: 'P009', createdAt: new Date().toISOString() },
  { id: 59, name: '石小月', department: '设计部', employeeId: 'D009', createdAt: new Date().toISOString() },
  { id: 60, name: '姚小星', department: '技术部', employeeId: 'T017', createdAt: new Date().toISOString() },
  { id: 61, name: '谭小阳', department: '运营部', employeeId: 'O009', createdAt: new Date().toISOString() },
  { id: 62, name: '廖小光', department: '市场部', employeeId: 'M008', createdAt: new Date().toISOString() },
  { id: 63, name: '邹小华', department: '财务部', employeeId: 'F004', createdAt: new Date().toISOString() },
  { id: 64, name: '熊小辉', department: '行政部', employeeId: 'A004', createdAt: new Date().toISOString() },
  { id: 65, name: '金小丽', department: '技术部', employeeId: 'T018', createdAt: new Date().toISOString() },
  { id: 66, name: '陆小强', department: '产品部', employeeId: 'P010', createdAt: new Date().toISOString() },
  { id: 67, name: '郝小军', department: '设计部', employeeId: 'D010', createdAt: new Date().toISOString() },
  { id: 68, name: '孔小明', department: '技术部', employeeId: 'T019', createdAt: new Date().toISOString() },
  { id: 69, name: '白小红', department: '运营部', employeeId: 'O010', createdAt: new Date().toISOString() },
  { id: 70, name: '崔小刚', department: '市场部', employeeId: 'M009', createdAt: new Date().toISOString() },
  { id: 71, name: '康小芳', department: '人事部', employeeId: 'H005', createdAt: new Date().toISOString() },
  { id: 72, name: '毛小伟', department: '产品部', employeeId: 'P011', createdAt: new Date().toISOString() },
  { id: 73, name: '邱小静', department: '设计部', employeeId: 'D011', createdAt: new Date().toISOString() },
  { id: 74, name: '秦小龙', department: '技术部', employeeId: 'T020', createdAt: new Date().toISOString() },
  { id: 75, name: '江小燕', department: '运营部', employeeId: 'O011', createdAt: new Date().toISOString() },
  { id: 76, name: '史小涛', department: '市场部', employeeId: 'M010', createdAt: new Date().toISOString() },
  { id: 77, name: '顾小娟', department: '财务部', employeeId: 'F005', createdAt: new Date().toISOString() },
  { id: 78, name: '侯小波', department: '行政部', employeeId: 'A005', createdAt: new Date().toISOString() },
  { id: 79, name: '邵小磊', department: '技术部', employeeId: 'T021', createdAt: new Date().toISOString() },
  { id: 80, name: '孟小玲', department: '产品部', employeeId: 'P012', createdAt: new Date().toISOString() },
  { id: 81, name: '龙小辉', department: '设计部', employeeId: 'D012', createdAt: new Date().toISOString() },
  { id: 82, name: '万小薇', department: '技术部', employeeId: 'T022', createdAt: new Date().toISOString() },
  { id: 83, name: '段小健', department: '运营部', employeeId: 'O012', createdAt: new Date().toISOString() },
  { id: 84, name: '雷小梅', department: '市场部', employeeId: 'M011', createdAt: new Date().toISOString() },
  { id: 85, name: '李白', department: '技术部', employeeId: 'T023', createdAt: new Date().toISOString() },
  { id: 86, name: '杜甫', department: '产品部', employeeId: 'P013', createdAt: new Date().toISOString() },
  { id: 87, name: '苏轼', department: '设计部', employeeId: 'D013', createdAt: new Date().toISOString() },
  { id: 88, name: '辛弃疾', department: '技术部', employeeId: 'T024', createdAt: new Date().toISOString() },
  { id: 89, name: '李清照', department: '运营部', employeeId: 'O013', createdAt: new Date().toISOString() },
  { id: 90, name: '欧阳修', department: '市场部', employeeId: 'M012', createdAt: new Date().toISOString() },
  { id: 91, name: '王安石', department: '人事部', employeeId: 'H006', createdAt: new Date().toISOString() },
  { id: 92, name: '柳宗元', department: '财务部', employeeId: 'F006', createdAt: new Date().toISOString() },
  { id: 93, name: '韩愈', department: '行政部', employeeId: 'A006', createdAt: new Date().toISOString() },
  { id: 94, name: '孟浩然', department: '技术部', employeeId: 'T025', createdAt: new Date().toISOString() },
  { id: 95, name: '王维', department: '产品部', employeeId: 'P014', createdAt: new Date().toISOString() },
  { id: 96, name: '白居易', department: '设计部', employeeId: 'D014', createdAt: new Date().toISOString() },
  { id: 97, name: '刘禹锡', department: '技术部', employeeId: 'T026', createdAt: new Date().toISOString() },
  { id: 98, name: '杜牧', department: '运营部', employeeId: 'O014', createdAt: new Date().toISOString() },
  { id: 99, name: '李商隐', department: '市场部', employeeId: 'M013', createdAt: new Date().toISOString() },
  { id: 100, name: '陆游', department: '财务部', employeeId: 'F007', createdAt: new Date().toISOString() }
]

const defaultPrizes = [
  {
    id: 1,
    level: '特等奖',
    name: '至尊金罐头大礼包',
    icon: '🏆',
    count: 1,
    color: '#ffd700',
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    level: '一等奖',
    name: '豪华银罐头套装',
    icon: '🥇',
    count: 2,
    color: '#c0c0c0',
    createdAt: new Date().toISOString()
  },
  {
    id: 3,
    level: '二等奖',
    name: '深海小鱼干礼盒',
    icon: '🐟',
    count: 5,
    color: '#ff6b9d',
    createdAt: new Date().toISOString()
  },
  {
    id: 4,
    level: '三等奖',
    name: '有机猫薄荷',
    icon: '🌿',
    count: 10,
    color: '#a29bfe',
    createdAt: new Date().toISOString()
  },
  {
    id: 5,
    level: '幸运奖',
    name: '彩虹逗猫棒',
    icon: '🎀',
    count: 20,
    color: '#fd79a8',
    createdAt: new Date().toISOString()
  }
]

export const useDatabaseStore = defineStore('database', {
  state: () => ({
    db: null,
    participants: [],
    prizes: [],
    winners: [],
    settings: {
      title: '🐱 肥猫年会抽奖',
      bgColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      textColor: '#ffffff',
      accentColor: '#ff6b9d',
      cardBgColor: '#16213e'
    }
  }),

  actions: {
    async initDatabase() {
      this.db = await openDB('FatCatLottery', 1, {
        upgrade(db) {
          if (!db.objectStoreNames.contains('participants')) {
            db.createObjectStore('participants', { keyPath: 'id', autoIncrement: true })
          }
          if (!db.objectStoreNames.contains('prizes')) {
            db.createObjectStore('prizes', { keyPath: 'id', autoIncrement: true })
          }
          if (!db.objectStoreNames.contains('winners')) {
            db.createObjectStore('winners', { keyPath: 'id', autoIncrement: true })
          }
          if (!db.objectStoreNames.contains('settings')) {
            db.createObjectStore('settings', { keyPath: 'key' })
          }
        }
      })

      await this.loadAllData()

      // 如果是首次使用（没有数据），初始化默认数据
      if (this.participants.length === 0 && this.prizes.length === 0) {
        await this.initDefaultData()
      }
    },

    async initDefaultData() {
      console.log('初始化默认数据...')

      // 添加默认参与人员
      for (const participant of defaultParticipants) {
        await this.db.add('participants', participant)
      }

      // 添加默认奖品
      for (const prize of defaultPrizes) {
        await this.db.add('prizes', prize)
      }

      await this.loadAllData()
      console.log('默认数据初始化完成！')
    },

    async loadAllData() {
      this.participants = await this.db.getAll('participants') || []
      this.prizes = await this.db.getAll('prizes') || []
      this.winners = await this.db.getAll('winners') || []

      const settings = await this.db.getAll('settings')
      settings.forEach(item => {
        this.settings[item.key] = item.value
      })
    },

    // 参与人员管理
    async addParticipant(participant) {
      await this.db.add('participants', participant)
      this.participants.push(participant)
    },

    async updateParticipant(participant) {
      await this.db.put('participants', participant)
      const index = this.participants.findIndex(p => p.id === participant.id)
      if (index !== -1) {
        this.participants[index] = participant
      }
    },

    async deleteParticipant(id) {
      await this.db.delete('participants', id)
      this.participants = this.participants.filter(p => p.id !== id)
    },

    async importParticipants(participants) {
      const tx = this.db.transaction('participants', 'readwrite')
      await Promise.all(participants.map(p => tx.store.put(p)))
      await tx.done
      this.participants = await this.db.getAll('participants')
    },

    // 奖品管理
    async addPrize(prize) {
      await this.db.add('prizes', prize)
      this.prizes.push(prize)
    },

    async updatePrize(prize) {
      await this.db.put('prizes', prize)
      const index = this.prizes.findIndex(p => p.id === prize.id)
      if (index !== -1) {
        this.prizes[index] = prize
      }
    },

    async deletePrize(id) {
      await this.db.delete('prizes', id)
      this.prizes = this.prizes.filter(p => p.id !== id)
    },

    // 中奖管理
    async addWinner(winner) {
      await this.db.add('winners', winner)
      this.winners.push(winner)
    },

    // 设置管理
    async updateSetting(key, value) {
      await this.db.put('settings', { key, value })
      this.settings[key] = value
    },

    // 重置所有数据
    async resetAllData() {
      const tx = this.db.transaction(['participants', 'prizes', 'winners'], 'readwrite')
      await Promise.all([
        tx.objectStore('participants').clear(),
        tx.objectStore('prizes').clear(),
        tx.objectStore('winners').clear()
      ])
      await tx.done
      this.participants = []
      this.prizes = []
      this.winners = []
    }
  }
})
