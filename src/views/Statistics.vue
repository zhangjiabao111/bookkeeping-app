<template>
  <div class="statistics-page">
    <div class="container">
      <h1 class="page-title font-bold text-xl mb-6">数据统计</h1>

      <div class="period-selector flex gap-3 mb-6">
        <button
          class="btn"
          :class="period === 'day' ? 'btn-primary' : 'btn-outline'"
          @click="period = 'day'"
        >
          今日
        </button>
        <button
          class="btn"
          :class="period === 'week' ? 'btn-primary' : 'btn-outline'"
          @click="period = 'week'"
        >
          本周
        </button>
        <button
          class="btn"
          :class="period === 'month' ? 'btn-primary' : 'btn-outline'"
          @click="period = 'month'"
        >
          本月
        </button>
        <input
          v-model="selectedMonth"
          type="month"
          class="form-input"
          style="width: auto;"
        />
      </div>

      <div class="stats-overview grid mb-6">
        <div class="stat-card card p-6">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-muted mb-1">总收入</p>
              <p class="text-2xl font-bold text-success">{{ formatCurrency(stats.income) }}</p>
            </div>
            <div class="stat-icon income-icon">📈</div>
          </div>
        </div>

        <div class="stat-card card p-6">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-muted mb-1">总支出</p>
              <p class="text-2xl font-bold text-danger">{{ formatCurrency(stats.expense) }}</p>
            </div>
            <div class="stat-icon expense-icon">📉</div>
          </div>
        </div>

        <div class="stat-card card p-6">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-muted mb-1">结余</p>
              <p class="text-2xl font-bold">{{ formatCurrency(stats.balance) }}</p>
            </div>
            <div class="stat-icon balance-icon">💰</div>
          </div>
        </div>

        <div class="stat-card card p-6">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-muted mb-1">记录数</p>
              <p class="text-2xl font-bold">{{ stats.recordCount }}</p>
            </div>
            <div class="stat-icon count-icon">📝</div>
          </div>
        </div>
      </div>

      <div class="charts-grid grid">
        <div class="chart-card card p-6">
          <h2 class="font-semibold text-lg mb-4">收支趋势</h2>
          <div v-if="trendChartData.labels.length > 0" class="chart-container">
            <Line :data="trendChartData" :options="trendChartOptions" />
          </div>
          <div v-else class="text-center text-muted py-8">
            <p>暂无数据</p>
          </div>
        </div>

        <div class="chart-card card p-6">
          <h2 class="font-semibold text-lg mb-4">支出分类占比</h2>
          <div v-if="expensePieChartData.labels.length > 0" class="chart-container">
            <Pie :data="expensePieChartData" :options="pieChartOptions" />
          </div>
          <div v-else class="text-center text-muted py-8">
            <p>暂无支出数据</p>
          </div>
        </div>

        <div class="chart-card card p-6">
          <h2 class="font-semibold text-lg mb-4">收入分类占比</h2>
          <div v-if="incomePieChartData.labels.length > 0" class="chart-container">
            <Pie :data="incomePieChartData" :options="pieChartOptions" />
          </div>
          <div v-else class="text-center text-muted py-8">
            <p>暂无收入数据</p>
          </div>
        </div>

        <div class="chart-card card p-6">
          <h2 class="font-semibold text-lg mb-4">分类明细</h2>
          <div class="category-list">
            <div v-for="item in categoryStats" :key="`${item.type}_${item.categoryId}`" class="category-item mb-3">
              <div class="flex justify-between items-center mb-1">
                <div class="flex items-center gap-2">
                  <span class="category-icon">{{ item.icon }}</span>
                  <span class="font-medium">{{ item.categoryName }}</span>
                  <span
                    class="text-xs px-2 py-0.5 rounded"
                    :class="item.type === 'income' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'"
                  >
                    {{ item.type === 'income' ? '收入' : '支出' }}
                  </span>
                </div>
                <span
                  class="font-semibold"
                  :class="item.type === 'income' ? 'text-success' : 'text-danger'"
                >
                  {{ formatCurrency(item.amount) }}
                </span>
              </div>
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{
                    width: getPercentage(item.amount, item.type) + '%',
                    backgroundColor: item.color
                  }"
                ></div>
              </div>
              <div class="text-xs text-muted mt-1">
                {{ item.count }} 笔记录 · 占比 {{ getPercentage(item.amount, item.type) }}%
              </div>
            </div>
            <div v-if="categoryStats.length === 0" class="text-center text-muted py-8">
              <p>暂无分类数据</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRecordsStore } from '../stores/records'
import { Line, Pie } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

const recordsStore = useRecordsStore()

const period = ref('month')
const selectedMonth = ref(new Date().toISOString().slice(0, 7))

const currentDate = new Date()
const currentYear = currentDate.getFullYear()
const currentMonth = currentDate.getMonth() + 1

const stats = computed(() => {
  return recordsStore.getMonthlyStats(
    parseInt(selectedMonth.value.split('-')[0]),
    parseInt(selectedMonth.value.split('-')[1])
  )
})

const categoryStats = computed(() => {
  return recordsStore.getCategoryStats(
    parseInt(selectedMonth.value.split('-')[0]),
    parseInt(selectedMonth.value.split('-')[1])
  )
})

const trendChartData = computed(() => {
  const year = parseInt(selectedMonth.value.split('-')[0])
  const month = parseInt(selectedMonth.value.split('-')[1])
  const monthlyStats = recordsStore.getMonthlyStats(year, month)
  const dailyData = monthlyStats.dailyData
  
  const daysInMonth = new Date(year, month, 0).getDate()
  const labels = []
  const incomeData = []
  const expenseData = []

  for (let i = 1; i <= daysInMonth; i++) {
    labels.push(`${i}日`)
    const dayData = dailyData[i] || { income: 0, expense: 0 }
    incomeData.push(dayData.income)
    expenseData.push(dayData.expense)
  }

  return {
    labels,
    datasets: [
      {
        label: '收入',
        data: incomeData,
        borderColor: '#52c41a',
        backgroundColor: 'rgba(82, 196, 26, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: '支出',
        data: expenseData,
        borderColor: '#ff4d4f',
        backgroundColor: 'rgba(255, 77, 79, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  }
})

const trendChartOptions = computed(() => {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '¥' + value
          }
        }
      }
    }
  }
})

const expensePieChartData = computed(() => {
  const expenses = categoryStats.value.filter(s => s.type === 'expense')
  return {
    labels: expenses.map(e => e.categoryName),
    datasets: [
      {
        data: expenses.map(e => e.amount),
        backgroundColor: expenses.map(e => e.color),
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  }
})

const incomePieChartData = computed(() => {
  const incomes = categoryStats.value.filter(s => s.type === 'income')
  return {
    labels: incomes.map(i => i.categoryName),
    datasets: [
      {
        data: incomes.map(i => i.amount),
        backgroundColor: incomes.map(i => i.color),
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  }
})

const pieChartOptions = computed(() => {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || ''
            const value = context.parsed || 0
            return `${label}: ¥${value.toFixed(2)}`
          }
        }
      }
    }
  }
})

const totalIncome = computed(() => {
  return categoryStats.value
    .filter(s => s.type === 'income')
    .reduce((sum, s) => sum + s.amount, 0)
})

const totalExpense = computed(() => {
  return categoryStats.value
    .filter(s => s.type === 'expense')
    .reduce((sum, s) => sum + s.amount, 0)
})

function getPercentage(amount, type) {
  const total = type === 'income' ? totalIncome.value : totalExpense.value
  if (total === 0) return 0
  return Math.round((amount / total) * 100)
}

function formatCurrency(amount) {
  return '¥' + Number(amount).toFixed(2)
}
</script>

<style scoped>
.page-title {
  color: var(--text-primary);
}

.period-selector {
  flex-wrap: wrap;
  align-items: center;
  min-height: 40px;
}

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  min-height: 100px;
}

.stat-card {
  min-height: 80px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.income-icon {
  background-color: rgba(82, 196, 26, 0.1);
}

.expense-icon {
  background-color: rgba(255, 77, 79, 0.1);
}

.balance-icon {
  background-color: rgba(74, 144, 217, 0.1);
}

.count-icon {
  background-color: rgba(250, 173, 20, 0.1);
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.chart-card {
  background-color: var(--card-bg);
}

.chart-container {
  height: 300px;
}

.category-list {
  max-height: 400px;
  overflow-y: auto;
}

.category-icon {
  font-size: 20px;
}

.progress-bar {
  height: 6px;
  background-color: var(--border-color);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  transition: width 0.3s ease;
}

@media (max-width: 768px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }

  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
