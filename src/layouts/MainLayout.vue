<template>
  <div class="main-layout">
    <header class="header">
      <div class="container flex justify-between items-center">
        <div class="logo">
          <span class="logo-icon">💰</span>
          <span class="logo-text">记账应用</span>
        </div>
        <nav class="nav">
          <router-link
            to="/"
            class="nav-item"
            :class="{ active: isActive('/') }"
          >
            仪表盘
          </router-link>
          <router-link
            to="/records"
            class="nav-item"
            :class="{ active: isActive('/records') }"
          >
            记账
          </router-link>
          <router-link
            to="/statistics"
            class="nav-item"
            :class="{ active: isActive('/statistics') }"
          >
            统计
          </router-link>
          <router-link
            to="/calendar"
            class="nav-item"
            :class="{ active: isActive('/calendar') }"
          >
            日历
          </router-link>
          <router-link
            to="/categories"
            class="nav-item"
            :class="{ active: isActive('/categories') }"
          >
            分类
          </router-link>
          <router-link
            to="/backup"
            class="nav-item"
            :class="{ active: isActive('/backup') }"
          >
            备份
          </router-link>
          <router-link
            to="/settings"
            class="nav-item"
            :class="{ active: isActive('/settings') }"
          >
            设置
          </router-link>
        </nav>
        <div class="header-actions">
          <button class="btn btn-sm btn-outline" @click="toggleTheme">
            {{ themeStore.theme === 'dark' ? '☀️' : '🌙' }}
          </button>
          <span class="user-info">{{ authStore.user?.username }}</span>
          <button class="btn btn-sm btn-outline" @click="logout">退出</button>
        </div>
      </div>
    </header>
    <main class="main-content">
      <router-view />
    </main>
    <footer class="footer">
      <div class="container text-center text-sm text-muted">
        个人记账应用 &copy; 2026
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
import { useThemeStore } from '../stores/theme'
import { useRouter, useRoute } from 'vue-router'
import { computed } from 'vue'

const authStore = useAuthStore()
const themeStore = useThemeStore()
const router = useRouter()
const route = useRoute()

function isActive(path) {
  if (path === '/') {
    return route.path === '/' || route.path === ''
  }
  return route.path === path || route.path.startsWith(path + '/')
}

function toggleTheme() {
  themeStore.toggleTheme()
}

function logout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.main-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.header {
  background-color: var(--card-bg);
  border-bottom: 1px solid var(--border-color);
  padding: 12px 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  color: var(--text-primary);
}

.nav {
  display: flex;
  gap: 0;
  align-items: center;
  flex-shrink: 0;
}

.nav-item {
  text-decoration: none;
  color: var(--text-secondary);
  font-size: 14px;
  padding: 8px 16px;
  position: relative;
  transition: color 0.2s ease;
  text-align: center;
  min-width: 56px;
  white-space: nowrap;
  flex-shrink: 0;
}

.nav-item:hover {
  color: var(--primary-color);
}

.nav-item.active {
  color: var(--primary-color);
}

.nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background-color: var(--primary-color);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}

.user-info {
  font-size: 14px;
  color: var(--text-secondary);
}

.main-content {
  flex: 1;
  padding: 24px 0;
}

.footer {
  background-color: var(--card-bg);
  border-top: 1px solid var(--border-color);
  padding: 16px 0;
  margin-top: auto;
}

@media (max-width: 768px) {
  .nav {
    display: none;
  }
}
</style>
