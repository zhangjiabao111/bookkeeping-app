import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './auth'

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref([])

  function loadCategories() {
    const authStore = useAuthStore()
    if (!authStore.user) {
      categories.value = []
      return
    }
    
    const allCategories = JSON.parse(localStorage.getItem('categories') || '[]')
    categories.value = allCategories.filter(c => c.userId === authStore.user.id)
  }

  function saveCategories() {
    const authStore = useAuthStore()
    const allCategories = JSON.parse(localStorage.getItem('categories') || '[]')
    const otherCategories = allCategories.filter(c => c.userId !== authStore.user?.id)
    const updatedCategories = [...otherCategories, ...categories.value]
    localStorage.setItem('categories', JSON.stringify(updatedCategories))
  }

  function addCategory(category) {
    const authStore = useAuthStore()
    const newCategory = {
      id: Date.now().toString(),
      ...category,
      userId: authStore.user.id,
      createdAt: new Date().toISOString()
    }
    
    categories.value.push(newCategory)
    saveCategories()
    
    return { success: true, data: newCategory }
  }

  function updateCategory(id, updates) {
    const index = categories.value.findIndex(c => c.id === id)
    if (index !== -1) {
      categories.value[index] = {
        ...categories.value[index],
        ...updates,
        updatedAt: new Date().toISOString()
      }
      saveCategories()
      return { success: true }
    }
    return { success: false, message: '分类不存在' }
  }

  function deleteCategory(id) {
    const index = categories.value.findIndex(c => c.id === id)
    if (index !== -1) {
      categories.value.splice(index, 1)
      saveCategories()
      return { success: true }
    }
    return { success: false, message: '分类不存在' }
  }

  const incomeCategories = computed(() => {
    return categories.value.filter(c => c.type === 'income')
  })

  const expenseCategories = computed(() => {
    return categories.value.filter(c => c.type === 'expense')
  })

  function getCategoryById(id) {
    return categories.value.find(c => c.id === id)
  }

  loadCategories()

  return {
    categories,
    loadCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    incomeCategories,
    expenseCategories,
    getCategoryById
  }
})
