import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('user')) || null)
  const token = ref(localStorage.getItem('token') || null)

  const isAuthenticated = computed(() => !!user.value && !!token.value)

  function login(username, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const foundUser = users.find(u => u.username === username && u.password === password)
    
    if (foundUser) {
      const userData = {
        id: foundUser.id,
        username: foundUser.username,
        email: foundUser.email
      }
      const newToken = `token_${Date.now()}_${Math.random().toString(36).substr(2)}`
      
      user.value = userData
      token.value = newToken
      
      localStorage.setItem('user', JSON.stringify(userData))
      localStorage.setItem('token', newToken)
      
      return { success: true, message: '登录成功' }
    }
    
    return { success: false, message: '用户名或密码错误' }
  }

  function register(username, email, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    
    if (users.find(u => u.username === username)) {
      return { success: false, message: '用户名已存在' }
    }
    
    if (users.find(u => u.email === email)) {
      return { success: false, message: '邮箱已被注册' }
    }
    
    const newUser = {
      id: Date.now().toString(),
      username,
      email,
      password,
      createdAt: new Date().toISOString()
    }
    
    users.push(newUser)
    localStorage.setItem('users', JSON.stringify(users))
    
    const userData = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email
    }
    const newToken = `token_${Date.now()}_${Math.random().toString(36).substr(2)}`
    
    user.value = userData
    token.value = newToken
    
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', newToken)
    
    const defaultCategories = [
      { id: '1', name: '餐饮', type: 'expense', icon: '🍽️', color: '#ff6b6b', userId: newUser.id },
      { id: '2', name: '交通', type: 'expense', icon: '🚗', color: '#4ecdc4', userId: newUser.id },
      { id: '3', name: '购物', type: 'expense', icon: '🛒', color: '#45b7d1', userId: newUser.id },
      { id: '4', name: '娱乐', type: 'expense', icon: '🎮', color: '#96ceb4', userId: newUser.id },
      { id: '5', name: '医疗', type: 'expense', icon: '💊', color: '#dda0dd', userId: newUser.id },
      { id: '6', name: '教育', type: 'expense', icon: '📚', color: '#ffeaa7', userId: newUser.id },
      { id: '7', name: '住房', type: 'expense', icon: '🏠', color: '#dfe6e9', userId: newUser.id },
      { id: '8', name: '其他支出', type: 'expense', icon: '📝', color: '#b2bec3', userId: newUser.id },
      { id: '9', name: '工资', type: 'income', icon: '💰', color: '#00b894', userId: newUser.id },
      { id: '10', name: '奖金', type: 'income', icon: '🎁', color: '#e17055', userId: newUser.id },
      { id: '11', name: '投资', type: 'income', icon: '📈', color: '#6c5ce7', userId: newUser.id },
      { id: '12', name: '其他收入', type: 'income', icon: '💎', color: '#fd79a8', userId: newUser.id }
    ]
    
    const existingCategories = JSON.parse(localStorage.getItem('categories') || '[]')
    localStorage.setItem('categories', JSON.stringify([...existingCategories, ...defaultCategories]))
    
    return { success: true, message: '注册成功' }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }

  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout
  }
})
