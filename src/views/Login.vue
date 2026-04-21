<template>
  <div class="auth-page">
    <div class="auth-card card">
      <div class="auth-header text-center mb-6">
        <span class="auth-icon">💰</span>
        <h1 class="auth-title font-bold text-xl">个人记账应用</h1>
        <p class="auth-subtitle text-sm text-muted">欢迎回来，请登录您的账户</p>
      </div>

      <form @submit.prevent="handleLogin" class="auth-form">
        <div class="form-group">
          <label class="form-label">用户名</label>
          <input
            v-model="form.username"
            type="text"
            class="form-input"
            placeholder="请输入用户名"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">密码</label>
          <input
            v-model="form.password"
            type="password"
            class="form-input"
            placeholder="请输入密码"
            required
          />
        </div>

        <div v-if="errorMessage" class="error-message text-sm text-danger mb-4">
          {{ errorMessage }}
        </div>

        <button type="submit" class="btn btn-primary w-full btn-lg" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </form>

      <div class="auth-footer text-center mt-6">
        <p class="text-sm text-muted">
          还没有账户？
          <router-link to="/register" class="text-primary">立即注册</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const form = ref({
  username: '',
  password: ''
})

const loading = ref(false)
const errorMessage = ref('')

async function handleLogin() {
  loading.value = true
  errorMessage.value = ''

  try {
    const result = authStore.login(form.value.username, form.value.password)
    if (result.success) {
      router.push('/')
    } else {
      errorMessage.value = result.message
    }
  } catch (error) {
    errorMessage.value = '登录失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: var(--bg-color);
}

.auth-card {
  width: 100%;
  max-width: 400px;
  padding: 32px;
}

.auth-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
}

.auth-title {
  margin-bottom: 8px;
  color: var(--text-primary);
}

.auth-subtitle {
  color: var(--text-muted);
}

.error-message {
  padding: 12px;
  background-color: rgba(255, 77, 79, 0.1);
  border-radius: var(--radius-sm);
  border-left: 3px solid var(--danger-color);
}
</style>
