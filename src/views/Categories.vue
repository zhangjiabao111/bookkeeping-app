<template>
  <div class="categories-page">
    <div class="container">
      <h1 class="page-title font-bold text-xl mb-6">分类管理</h1>

      <div class="add-category-card card p-6 mb-6">
        <h2 class="font-semibold text-lg mb-4">添加新分类</h2>
        
        <form @submit.prevent="handleAddCategory">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">类型</label>
              <select v-model="form.type" class="form-select">
                <option value="expense">支出</option>
                <option value="income">收入</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">名称</label>
              <input
                v-model="form.name"
                type="text"
                class="form-input"
                placeholder="分类名称"
                required
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">图标</label>
            <div class="icons-grid">
              <button
                v-for="icon in availableIcons"
                :key="icon"
                type="button"
                class="icon-btn"
                :class="{ active: form.icon === icon }"
                @click="form.icon = icon"
              >
                {{ icon }}
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">颜色</label>
            <div class="colors-grid">
              <button
                v-for="color in availableColors"
                :key="color"
                type="button"
                class="color-btn"
                :class="{ active: form.color === color }"
                :style="{ backgroundColor: color }"
                @click="form.color = color"
              ></button>
            </div>
          </div>

          <div v-if="errorMessage" class="error-message text-sm text-danger mb-4">
            {{ errorMessage }}
          </div>

          <div v-if="successMessage" class="success-message text-sm text-success mb-4">
            {{ successMessage }}
          </div>

          <button
            type="submit"
            class="btn btn-primary"
            :disabled="loading"
          >
            {{ loading ? '添加中...' : '添加分类' }}
          </button>
        </form>
      </div>

      <div class="categories-grid">
        <div class="category-section card p-6">
          <h2 class="font-semibold text-lg mb-4 flex items-center gap-2">
            <span>📉</span>
            支出分类
          </h2>
          <div v-if="expenseCategories.length > 0" class="category-list">
            <div
              v-for="category in expenseCategories"
              :key="category.id"
              class="category-item flex justify-between items-center p-3 mb-2"
              :style="{ backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-sm)' }"
            >
              <div class="flex items-center gap-3">
                <div class="category-icon-wrapper" :style="{ backgroundColor: category.color + '20' }">
                  {{ category.icon }}
                </div>
                <span class="font-medium">{{ category.name }}</span>
              </div>
              <button
                class="btn btn-sm btn-danger"
                @click="deleteCategory(category.id)"
              >
                删除
              </button>
            </div>
          </div>
          <div v-else class="text-center text-muted py-8">
            <p>暂无支出分类</p>
          </div>
        </div>

        <div class="category-section card p-6">
          <h2 class="font-semibold text-lg mb-4 flex items-center gap-2">
            <span>📈</span>
            收入分类
          </h2>
          <div v-if="incomeCategories.length > 0" class="category-list">
            <div
              v-for="category in incomeCategories"
              :key="category.id"
              class="category-item flex justify-between items-center p-3 mb-2"
              :style="{ backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-sm)' }"
            >
              <div class="flex items-center gap-3">
                <div class="category-icon-wrapper" :style="{ backgroundColor: category.color + '20' }">
                  {{ category.icon }}
                </div>
                <span class="font-medium">{{ category.name }}</span>
              </div>
              <button
                class="btn btn-sm btn-danger"
                @click="deleteCategory(category.id)"
              >
                删除
              </button>
            </div>
          </div>
          <div v-else class="text-center text-muted py-8">
            <p>暂无收入分类</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useCategoriesStore } from '../stores/categories'

const categoriesStore = useCategoriesStore()

const availableIcons = [
  '🍽️', '🚗', '🛒', '🎮', '💊', '📚', '🏠', '✈️',
  '💼', '💄', '🎁', '📱', '🎵', '🎨', '⚽', '🏥',
  '💰', '🎯', '📈', '🎰', '🏆', '💎', '⭐', '🌟'
]

const availableColors = [
  '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#dda0dd',
  '#ffeaa7', '#dfe6e9', '#b2bec3', '#00b894', '#e17055',
  '#6c5ce7', '#fd79a8', '#74b9ff', '#ff7675', '#a29bfe',
  '#fdcb6e', '#00cec9', '#636e72', '#e84393', '#0984e3'
]

const form = ref({
  type: 'expense',
  name: '',
  icon: '🍽️',
  color: '#ff6b6b'
})

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const incomeCategories = computed(() => categoriesStore.incomeCategories)
const expenseCategories = computed(() => categoriesStore.expenseCategories)

async function handleAddCategory() {
  if (!form.value.name.trim()) {
    errorMessage.value = '请输入分类名称'
    return
  }

  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const result = categoriesStore.addCategory({
      type: form.value.type,
      name: form.value.name.trim(),
      icon: form.value.icon,
      color: form.value.color
    })

    if (result.success) {
      successMessage.value = '分类添加成功！'
      form.value.name = ''
      setTimeout(() => {
        successMessage.value = ''
      }, 3000)
    }
  } catch (error) {
    errorMessage.value = '添加失败，请重试'
  } finally {
    loading.value = false
  }
}

function deleteCategory(id) {
  if (confirm('确定要删除这个分类吗？')) {
    categoriesStore.deleteCategory(id)
  }
}
</script>

<style scoped>
.page-title {
  color: var(--text-primary);
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.icons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(48px, 1fr));
  gap: 8px;
}

.icon-btn {
  width: 48px;
  height: 48px;
  border: 2px solid var(--border-color);
  border-radius: var(--radius-md);
  background-color: var(--bg-color);
  font-size: 24px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-btn:hover {
  transform: scale(1.1);
}

.icon-btn.active {
  border-color: var(--primary-color);
  background-color: var(--primary-color);
  transform: scale(1.1);
}

.colors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
  gap: 8px;
}

.color-btn {
  width: 36px;
  height: 36px;
  border: 3px solid transparent;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.color-btn:hover {
  transform: scale(1.1);
}

.color-btn.active {
  border-color: var(--text-primary);
  transform: scale(1.1);
}

.error-message {
  padding: 12px;
  background-color: rgba(255, 77, 79, 0.1);
  border-radius: var(--radius-sm);
  border-left: 3px solid var(--danger-color);
}

.success-message {
  padding: 12px;
  background-color: rgba(82, 196, 26, 0.1);
  border-radius: var(--radius-sm);
  border-left: 3px solid var(--success-color);
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.category-section {
  background-color: var(--card-bg);
}

.category-list {
  max-height: 400px;
  overflow-y: auto;
}

.category-icon-wrapper {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.category-item {
  transition: background-color 0.2s ease;
}

.category-item:hover {
  background-color: var(--border-color) !important;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .categories-grid {
    grid-template-columns: 1fr;
  }

  .icons-grid {
    grid-template-columns: repeat(6, 1fr);
  }

  .colors-grid {
    grid-template-columns: repeat(10, 1fr);
  }
}
</style>
