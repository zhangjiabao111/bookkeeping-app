<template>
  <div class="dashboard">
    <div class="container">
      <h1 class="page-title font-bold text-xl mb-6">仪表盘</h1>

      <div class="stats-cards grid">
        <div class="stats-card card p-6">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-muted mb-1">余额</p>
              <p class="text-xl font-bold">{{ formatCurrency(recordsStore.balance) }}</p>
            </div>
            <div class="stats-icon balance-icon">💳</div>
          </div>
        </div>

        <div class="stats-card card p-6">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-muted mb-1">本月收入</p>
              <p class="text-xl font-bold text-success">{{ formatCurrency(monthlyStats.income) }}</p>
            </div>
            <div class="stats-icon income-icon">📈</div>
          </div>
        </div>

        <div class="stats-card card p-6">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-muted mb-1">本月支出</p>
              <p class="text-xl font-bold text-danger">{{ formatCurrency(monthlyStats.expense) }}</p>
            </div>
            <div class="stats-icon expense-icon">📉</div>
          </div>
        </div>

        <div class="stats-card card p-6">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-muted mb-1">本月结余</p>
              <p class="text-xl font-bold">{{ formatCurrency(monthlyStats.balance) }}</p>
            </div>
            <div class="stats-icon save-icon">💰</div>
          </div>
        </div>
      </div>

      <div class="dashboard-content grid mt-6">
        <div class="section card p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="font-semibold text-lg">最近记录</h2>
            <router-link to="/records" class="text-primary text-sm">查看全部</router-link>
          </div>
          <div v-if="recentRecords.length > 0" class="records-list">
            <div
              v-for="record in recentRecords"
              :key="record.id"
              class="record-item flex justify-between items-center p-3 mb-2"
              :style="{ backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-sm)' }"
            >
              <div class="flex items-center gap-3">
                <div class="record-icon" :style="{ backgroundColor: record.categoryColor + '20' }">
                  {{ record.categoryIcon }}
                </div>
                <div>
                  <p class="font-medium">{{ record.categoryName }}</p>
                  <p v-if="record.note" class="text-sm text-muted">{{ record.note }}</p>
                  <p class="text-xs text-muted">{{ formatDate(record.date) }}</p>
                </div>
              </div>
              <div class="text-right">
                <p class="font-semibold" :class="record.type === 'income' ? 'text-success' : 'text-danger'">
                  {{ record.type === 'income' ? '+' : '-' }}{{ formatCurrency(record.amount) }}
                </p>
              </div>
            </div>
          </div>
          <div v-else class="text-center text-muted py-8">
            <p>暂无记录</p>
            <router-link to="/records" class="text-primary text-sm">去记一笔</router-link>
          </div>
        </div>

        <div class="section card p-6">
          <h2 class="font-semibold text-lg mb-4">快捷操作</h2>
          <div class="quick-actions grid">
            <router-link to="/records" class="quick-action card flex flex-col items-center justify-center p-4 cursor-pointer">
              <span class="quick-action-icon">💵</span>
              <span class="text-sm mt-2">记支出</span>
            </router-link>
            <router-link to="/records" class="quick-action card flex flex-col items-center justify-center p-4 cursor-pointer">
              <span class="quick-action-icon">💸</span>
              <span class="text-sm mt-2">记收入</span>
            </router-link>
            <router-link to="/statistics" class="quick-action card flex flex-col items-center justify-center p-4 cursor-pointer">
              <span class="quick-action-icon">📊</span>
              <span class="text-sm mt-2">查看统计</span>
            </router-link>
            <router-link to="/calendar" class="quick-action card flex flex-col items-center justify-center p-4 cursor-pointer">
              <span class="quick-action-icon">📅</span>
              <span class="text-sm mt-2">日历视图</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRecordsStore } from '../stores/records'

const recordsStore = useRecordsStore()

const currentDate = new Date()
const currentYear = currentDate.getFullYear()
const currentMonth = currentDate.getMonth() + 1

const monthlyStats = computed(() => {
  return recordsStore.getMonthlyStats(currentYear, currentMonth)
})

const recentRecords = computed(() => {
  return [...recordsStore.records]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
})

function formatCurrency(amount) {
  return '¥' + Number(amount).toFixed(2)
}

function formatDate(dateString) {
  const date = new Date(dateString)
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${month}月${day}日`
}
</script>

<style scoped>
.page-title {
  color: var(--text-primary);
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.stats-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stats-card:hover {
  transform: translateY(-2px);
}

.stats-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.balance-icon {
  background-color: rgba(74, 144, 217, 0.1);
}

.income-icon {
  background-color: rgba(82, 196, 26, 0.1);
}

.expense-icon {
  background-color: rgba(255, 77, 79, 0.1);
}

.save-icon {
  background-color: rgba(250, 173, 20, 0.1);
}

.dashboard-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

.section {
  background-color: var(--card-bg);
}

.records-list {
  max-height: 400px;
  overflow-y: auto;
}

.record-item {
  transition: background-color 0.2s ease;
}

.record-item:hover {
  background-color: var(--border-color) !important;
}

.record-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.quick-action {
  text-decoration: none;
  color: var(--text-primary);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.quick-action:hover {
  transform: translateY(-2px);
}

.quick-action-icon {
  font-size: 32px;
}

@media (max-width: 768px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
