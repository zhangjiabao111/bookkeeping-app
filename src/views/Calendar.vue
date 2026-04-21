<template>
  <div class="calendar-page">
    <div class="container">
      <h1 class="page-title font-bold text-xl mb-6">日历视图</h1>

      <div class="calendar-card card p-6">
        <div class="calendar-header flex justify-between items-center mb-6">
          <button class="btn btn-sm btn-outline" @click="prevMonth">
            ◀ 上月
          </button>
          <h2 class="font-semibold text-lg">{{ currentYear }}年 {{ currentMonth }}月</h2>
          <button class="btn btn-sm btn-outline" @click="nextMonth">
            下月 ▶
          </button>
        </div>

        <div class="calendar-weekdays grid mb-2">
          <div v-for="day in weekdays" :key="day" class="weekday text-center text-sm font-medium text-muted py-2">
            {{ day }}
          </div>
        </div>

        <div class="calendar-days grid">
          <div
            v-for="(day, index) in calendarDays"
            :key="index"
            class="day-cell"
            :class="{
              'other-month': day.otherMonth,
              'today': day.isToday,
              'selected': day.isSelected,
              'has-records': day.hasRecords
            }"
            @click="selectDay(day)"
          >
            <div class="day-number">{{ day.date }}</div>
            <div v-if="day.dailyStats && (day.dailyStats.income > 0 || day.dailyStats.expense > 0)" class="day-stats">
              <div v-if="day.dailyStats.income > 0" class="day-income text-success text-xs">
                +{{ formatCurrency(day.dailyStats.income) }}
              </div>
              <div v-if="day.dailyStats.expense > 0" class="day-expense text-danger text-xs">
                -{{ formatCurrency(day.dailyStats.expense) }}
              </div>
            </div>
            <div v-if="day.hasRecords" class="record-dot"></div>
          </div>
        </div>
      </div>

      <div v-if="selectedDay" class="day-details-card card p-6 mt-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="font-semibold text-lg">
            {{ formatDateString(selectedDay.fullDate) }} 明细
          </h2>
          <router-link to="/records" class="text-primary text-sm">
            + 添加记录
          </router-link>
        </div>

        <div class="day-summary flex gap-6 mb-6 p-4" style="background-color: var(--bg-color); border-radius: var(--radius-md);">
          <div>
            <p class="text-sm text-muted mb-1">收入</p>
            <p class="text-lg font-bold text-success">
              {{ formatCurrency(selectedDay.dailyStats?.income || 0) }}
            </p>
          </div>
          <div>
            <p class="text-sm text-muted mb-1">支出</p>
            <p class="text-lg font-bold text-danger">
              {{ formatCurrency(selectedDay.dailyStats?.expense || 0) }}
            </p>
          </div>
          <div>
            <p class="text-sm text-muted mb-1">结余</p>
            <p class="text-lg font-bold">
              {{ formatCurrency((selectedDay.dailyStats?.income || 0) - (selectedDay.dailyStats?.expense || 0)) }}
            </p>
          </div>
          <div>
            <p class="text-sm text-muted mb-1">记录数</p>
            <p class="text-lg font-bold">{{ selectedDay.dailyStats?.records?.length || 0 }}</p>
          </div>
        </div>

        <div v-if="selectedDay.dailyStats?.records?.length > 0" class="records-list">
          <div
            v-for="record in selectedDay.dailyStats.records"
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
                <img
                  v-if="record.image"
                  :src="record.image"
                  class="record-thumb"
                  alt="附件"
                />
              </div>
            </div>
            <p class="font-semibold" :class="record.type === 'income' ? 'text-success' : 'text-danger'">
              {{ record.type === 'income' ? '+' : '-' }}{{ formatCurrency(record.amount) }}
            </p>
          </div>
        </div>

        <div v-else class="text-center text-muted py-8">
          <p>当天暂无记录</p>
          <router-link to="/records" class="text-primary text-sm">去记一笔</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRecordsStore } from '../stores/records'

const recordsStore = useRecordsStore()

const weekdays = ['日', '一', '二', '三', '四', '五', '六']

const currentDate = new Date()
const currentYear = ref(currentDate.getFullYear())
const currentMonth = ref(currentDate.getMonth() + 1)

const selectedDay = ref(null)

const calendarDays = computed(() => {
  const days = []
  const firstDay = new Date(currentYear.value, currentMonth.value - 1, 1)
  const lastDay = new Date(currentYear.value, currentMonth.value, 0)
  const prevLastDay = new Date(currentYear.value, currentMonth.value - 1, 0)
  
  const firstDayOfWeek = firstDay.getDay()
  const lastDateOfMonth = lastDay.getDate()
  const prevLastDate = prevLastDay.getDate()

  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const date = prevLastDate - i
    const fullDate = new Date(currentYear.value, currentMonth.value - 2, date)
    const dateString = fullDate.toISOString().split('T')[0]
    const dailyStats = recordsStore.getDailyStats(
      fullDate.getFullYear(),
      fullDate.getMonth() + 1,
      fullDate.getDate()
    )
    days.push({
      date,
      fullDate: dateString,
      otherMonth: true,
      isToday: false,
      isSelected: false,
      hasRecords: dailyStats.records.length > 0,
      dailyStats
    })
  }

  const today = new Date()
  for (let i = 1; i <= lastDateOfMonth; i++) {
    const fullDate = new Date(currentYear.value, currentMonth.value - 1, i)
    const dateString = fullDate.toISOString().split('T')[0]
    const isToday = fullDate.toDateString() === today.toDateString()
    const dailyStats = recordsStore.getDailyStats(
      currentYear.value,
      currentMonth.value,
      i
    )
    days.push({
      date: i,
      fullDate: dateString,
      otherMonth: false,
      isToday,
      isSelected: selectedDay.value?.fullDate === dateString,
      hasRecords: dailyStats.records.length > 0,
      dailyStats
    })
  }

  const totalDays = days.length
  const remainingDays = 42 - totalDays
  for (let i = 1; i <= remainingDays; i++) {
    const fullDate = new Date(currentYear.value, currentMonth.value, i)
    const dateString = fullDate.toISOString().split('T')[0]
    const dailyStats = recordsStore.getDailyStats(
      fullDate.getFullYear(),
      fullDate.getMonth() + 1,
      fullDate.getDate()
    )
    days.push({
      date: i,
      fullDate: dateString,
      otherMonth: true,
      isToday: false,
      isSelected: false,
      hasRecords: dailyStats.records.length > 0,
      dailyStats
    })
  }

  return days
})

function prevMonth() {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
  selectedDay.value = null
}

function nextMonth() {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
  selectedDay.value = null
}

function selectDay(day) {
  if (day.otherMonth) {
    return
  }
  selectedDay.value = { ...day }
}

function formatCurrency(amount) {
  return '¥' + Number(amount).toFixed(2)
}

function formatDateString(dateString) {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekday = weekdays[date.getDay()]
  return `${year}年${month}月${day}日 周${weekday}`
}
</script>

<style scoped>
.page-title {
  color: var(--text-primary);
}

.calendar-card,
.day-details-card {
  background-color: var(--card-bg);
}

.calendar-header {
  padding: 0 8px;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.weekday {
  border-radius: var(--radius-sm);
}

.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.day-cell {
  min-height: 80px;
  padding: 8px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  border: 2px solid transparent;
}

.day-cell:hover:not(.other-month) {
  background-color: var(--bg-color);
}

.day-cell.other-month {
  opacity: 0.3;
  cursor: default;
}

.day-cell.today {
  background-color: var(--primary-color);
  color: white;
}

.day-cell.today .day-number {
  font-weight: 700;
}

.day-cell.selected {
  border-color: var(--primary-color);
  background-color: var(--primary-color);
  color: white;
}

.day-cell.selected .text-success,
.day-cell.selected .text-danger,
.day-cell.today .text-success,
.day-cell.today .text-danger {
  color: inherit;
}

.day-cell.has-records:not(.today):not(.selected) {
  background-color: rgba(74, 144, 217, 0.05);
}

.day-number {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.day-stats {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.record-dot {
  position: absolute;
  bottom: 4px;
  right: 50%;
  transform: translateX(50%);
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background-color: var(--warning-color);
}

.day-summary {
  gap: 48px !important;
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

.record-thumb {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  margin-top: 4px;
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

@media (max-width: 768px) {
  .day-cell {
    min-height: 60px;
    padding: 4px;
  }

  .day-stats {
    display: none;
  }

  .day-summary {
    flex-wrap: wrap;
    gap: 16px !important;
  }
}
</style>
