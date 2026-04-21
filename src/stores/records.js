import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useAuthStore } from './auth'

export const useRecordsStore = defineStore('records', () => {
  const records = ref([])
  const loading = ref(false)

  function loadRecords() {
    const authStore = useAuthStore()
    if (!authStore.user) {
      records.value = []
      return
    }
    
    const allRecords = JSON.parse(localStorage.getItem('records') || '[]')
    records.value = allRecords.filter(r => r.userId === authStore.user.id)
  }

  function saveRecords() {
    const authStore = useAuthStore()
    const allRecords = JSON.parse(localStorage.getItem('records') || '[]')
    const otherRecords = allRecords.filter(r => r.userId !== authStore.user?.id)
    const updatedRecords = [...otherRecords, ...records.value]
    localStorage.setItem('records', JSON.stringify(updatedRecords))
  }

  function addRecord(record) {
    const authStore = useAuthStore()
    const newRecord = {
      id: Date.now().toString(),
      ...record,
      userId: authStore.user.id,
      createdAt: new Date().toISOString()
    }
    
    records.value.push(newRecord)
    saveRecords()
    
    return { success: true, data: newRecord }
  }

  function updateRecord(id, updates) {
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value[index] = {
        ...records.value[index],
        ...updates,
        updatedAt: new Date().toISOString()
      }
      saveRecords()
      return { success: true }
    }
    return { success: false, message: '记录不存在' }
  }

  function deleteRecord(id) {
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value.splice(index, 1)
      saveRecords()
      return { success: true }
    }
    return { success: false, message: '记录不存在' }
  }

  function getRecordsByDateRange(startDate, endDate) {
    return records.value.filter(r => {
      const date = new Date(r.date)
      return date >= new Date(startDate) && date <= new Date(endDate)
    })
  }

  function getRecordsByDate(date) {
    const targetDate = new Date(date).toDateString()
    return records.value.filter(r => new Date(r.date).toDateString() === targetDate)
  }

  function getRecordsByMonth(year, month) {
    return records.value.filter(r => {
      const date = new Date(r.date)
      return date.getFullYear() === year && date.getMonth() === month - 1
    })
  }

  const totalIncome = computed(() => {
    return records.value
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + parseFloat(r.amount), 0)
  })

  const totalExpense = computed(() => {
    return records.value
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + parseFloat(r.amount), 0)
  })

  const balance = computed(() => totalIncome.value - totalExpense.value)

  function getDailyStats(year, month, day) {
    const dayRecords = records.value.filter(r => {
      const date = new Date(r.date)
      return date.getFullYear() === year && 
             date.getMonth() === month - 1 && 
             date.getDate() === day
    })
    
    const income = dayRecords
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + parseFloat(r.amount), 0)
    
    const expense = dayRecords
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + parseFloat(r.amount), 0)
    
    return {
      income,
      expense,
      records: dayRecords
    }
  }

  function getMonthlyStats(year, month) {
    const monthRecords = getRecordsByMonth(year, month)
    
    const income = monthRecords
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + parseFloat(r.amount), 0)
    
    const expense = monthRecords
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + parseFloat(r.amount), 0)
    
    const dailyData = {}
    monthRecords.forEach(r => {
      const day = new Date(r.date).getDate()
      if (!dailyData[day]) {
        dailyData[day] = { income: 0, expense: 0 }
      }
      if (r.type === 'income') {
        dailyData[day].income += parseFloat(r.amount)
      } else {
        dailyData[day].expense += parseFloat(r.amount)
      }
    })
    
    return {
      income,
      expense,
      balance: income - expense,
      recordCount: monthRecords.length,
      dailyData
    }
  }

  function getCategoryStats(year, month) {
    const monthRecords = getRecordsByMonth(year, month)
    const stats = {}
    
    monthRecords.forEach(r => {
      const key = `${r.type}_${r.categoryId}`
      if (!stats[key]) {
        stats[key] = {
          type: r.type,
          categoryId: r.categoryId,
          categoryName: r.categoryName,
          icon: r.categoryIcon,
          color: r.categoryColor,
          amount: 0,
          count: 0
        }
      }
      stats[key].amount += parseFloat(r.amount)
      stats[key].count++
    })
    
    return Object.values(stats)
  }

  function exportAllData() {
    const data = {
      records: records.value,
      exportDate: new Date().toISOString(),
      version: '1.0'
    }
    return JSON.stringify(data, null, 2)
  }

  function importData(jsonString) {
    try {
      const data = JSON.parse(jsonString)
      if (data.records && Array.isArray(data.records)) {
        const authStore = useAuthStore()
        const newRecords = data.records.map(r => ({
          ...r,
          userId: authStore.user.id,
          importedAt: new Date().toISOString()
        }))
        records.value = [...records.value, ...newRecords]
        saveRecords()
        return { success: true, count: newRecords.length }
      }
      return { success: false, message: '数据格式不正确' }
    } catch (e) {
      return { success: false, message: '解析数据失败' }
    }
  }

  loadRecords()

  return {
    records,
    loading,
    loadRecords,
    addRecord,
    updateRecord,
    deleteRecord,
    getRecordsByDateRange,
    getRecordsByDate,
    getRecordsByMonth,
    totalIncome,
    totalExpense,
    balance,
    getDailyStats,
    getMonthlyStats,
    getCategoryStats,
    exportAllData,
    importData
  }
})
