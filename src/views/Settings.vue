<template>
  <div class="settings-page">
    <div class="container">
      <h1 class="page-title font-bold text-xl mb-6">设置</h1>

      <div class="settings-grid">
        <div class="settings-card card p-6">
          <h2 class="font-semibold text-lg mb-4">外观设置</h2>
          
          <div class="setting-item flex justify-between items-center py-4">
            <div>
              <p class="font-medium">主题模式</p>
              <p class="text-sm text-muted">选择浅色或深色主题</p>
            </div>
            <div class="theme-toggle flex gap-2">
              <button
                class="theme-btn btn"
                :class="themeStore.theme === 'light' ? 'btn-primary' : 'btn-outline'"
                @click="themeStore.applyTheme('light')"
              >
                ☀️ 浅色
              </button>
              <button
                class="theme-btn btn"
                :class="themeStore.theme === 'dark' ? 'btn-primary' : 'btn-outline'"
                @click="themeStore.applyTheme('dark')"
              >
                🌙 深色
              </button>
            </div>
          </div>
        </div>

        <div class="settings-card card p-6">
          <h2 class="font-semibold text-lg mb-4">账户信息</h2>
          
          <div class="setting-item py-4">
            <p class="text-sm text-muted mb-1">用户名</p>
            <p class="font-medium text-lg">{{ authStore.user?.username }}</p>
          </div>

          <div class="setting-item py-4">
            <p class="text-sm text-muted mb-1">邮箱</p>
            <p class="font-medium">{{ authStore.user?.email }}</p>
          </div>

          <div class="setting-item py-4">
            <button
              class="btn btn-outline"
              @click="handleLogout"
            >
              退出登录
            </button>
          </div>
        </div>

        <div class="settings-card card p-6">
          <h2 class="font-semibold text-lg mb-4">数据统计</h2>
          
          <div class="setting-item py-4">
            <div class="flex justify-between items-center mb-2">
              <span class="text-muted text-sm">总记录数</span>
              <span class="font-medium">{{ recordsStore.records.length }}</span>
            </div>
          </div>

          <div class="setting-item py-4">
            <div class="flex justify-between items-center mb-2">
              <span class="text-muted text-sm">总收入</span>
              <span class="font-medium text-success">{{ formatCurrency(recordsStore.totalIncome) }}</span>
            </div>
          </div>

          <div class="setting-item py-4">
            <div class="flex justify-between items-center mb-2">
              <span class="text-muted text-sm">总支出</span>
              <span class="font-medium text-danger">{{ formatCurrency(recordsStore.totalExpense) }}</span>
            </div>
          </div>

          <div class="setting-item py-4">
            <div class="flex justify-between items-center mb-2">
              <span class="text-muted text-sm">分类数量</span>
              <span class="font-medium">{{ categoriesStore.categories.length }}</span>
            </div>
          </div>
        </div>

        <div class="settings-card card p-6">
          <h2 class="font-semibold text-lg mb-4">数据管理</h2>
          
          <div class="setting-item py-4">
            <button
              class="btn btn-outline w-full mb-3"
              @click="goToBackup"
            >
              💾 数据备份/恢复
            </button>
            <button
              class="btn btn-danger w-full"
              :disabled="recordsStore.records.length === 0"
              @click="handleClearData"
            >
              🗑️ 清空所有数据
            </button>
          </div>
        </div>

        <div class="settings-card card p-6">
          <h2 class="font-semibold text-lg mb-4">关于</h2>
          
          <div class="setting-item py-4">
            <p class="text-sm text-muted mb-1">应用名称</p>
            <p class="font-medium">个人记账应用</p>
          </div>

          <div class="setting-item py-4">
            <p class="text-sm text-muted mb-1">版本</p>
            <p class="font-medium">1.0.0</p>
          </div>

          <div class="setting-item py-4">
            <p class="text-sm text-muted mb-1">技术栈</p>
            <p class="font-medium text-sm">Vue 3 + Vite + Pinia + Vue Router + Chart.js</p>
          </div>

          <div class="setting-item py-4">
            <p class="text-sm text-muted mb-1">数据存储</p>
            <p class="font-medium text-sm">LocalStorage（浏览器本地存储）</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useThemeStore } from '../stores/theme'
import { useAuthStore } from '../stores/auth'
import { useRecordsStore } from '../stores/records'
import { useCategoriesStore } from '../stores/categories'
import { useRouter } from 'vue-router'

const themeStore = useThemeStore()
const authStore = useAuthStore()
const recordsStore = useRecordsStore()
const categoriesStore = useCategoriesStore()
const router = useRouter()

function handleLogout() {
  if (confirm('确定要退出登录吗？')) {
    authStore.logout()
    router.push('/login')
  }
}

function goToBackup() {
  router.push('/backup')
}

function handleClearData() {
  if (confirm('确定要清空所有数据吗？此操作不可恢复！')) {
    if (confirm('再次确认：清空后所有记录将永久删除，是否继续？')) {
      localStorage.removeItem('records')
      recordsStore.loadRecords()
      alert('数据已清空')
    }
  }
}

function formatCurrency(amount) {
  return '¥' + Number(amount).toFixed(2)
}
</script>

<style scoped>
.page-title {
  color: var(--text-primary);
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}

.settings-card {
  background-color: var(--card-bg);
}

.setting-item {
  border-bottom: 1px solid var(--border-color);
}

.setting-item:last-child {
  border-bottom: none;
}

.theme-toggle {
  flex-wrap: wrap;
}

.theme-btn {
  min-width: 80px;
}

@media (max-width: 768px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }

  .theme-toggle {
    flex-direction: column;
    width: 100%;
  }

  .theme-btn {
    width: 100%;
  }
}
</style>
