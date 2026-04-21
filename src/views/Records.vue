<template>
  <div class="records-page">
    <div class="container">
      <h1 class="page-title font-bold text-xl mb-6">记账</h1>

      <div class="add-record-card card p-6 mb-6">
        <h2 class="font-semibold text-lg mb-4">添加记录</h2>
        
        <div class="type-tabs flex gap-4 mb-6">
          <button
            class="type-tab btn"
            :class="form.type === 'expense' ? 'btn-primary' : 'btn-outline'"
            @click="form.type = 'expense'"
          >
            支出
          </button>
          <button
            class="type-tab btn"
            :class="form.type === 'income' ? 'btn-primary' : 'btn-outline'"
            @click="form.type = 'income'"
          >
            收入
          </button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">金额</label>
              <div class="amount-input-wrapper">
                <span class="currency-symbol">¥</span>
                <input
                  v-model.number="form.amount"
                  type="number"
                  step="0.01"
                  min="0"
                  class="form-input amount-input"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">日期</label>
              <input
                v-model="form.date"
                type="date"
                class="form-input"
                required
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">分类</label>
            <div class="categories-grid">
              <button
                v-for="category in currentCategories"
                :key="category.id"
                type="button"
                class="category-btn"
                :class="{ 
                  active: form.categoryId === category.id,
                  'is-placeholder': category.isPlaceholder
                }"
                :style="category.isPlaceholder ? {} : {
                  backgroundColor: form.categoryId === category.id ? category.color + '20' : 'var(--bg-color)',
                  borderColor: form.categoryId === category.id ? category.color : 'var(--border-color)'
                }"
                :disabled="category.isPlaceholder"
                @click="!category.isPlaceholder && selectCategory(category)"
              >
                <span v-if="!category.isPlaceholder" class="category-icon">{{ category.icon }}</span>
                <span v-if="!category.isPlaceholder" class="category-name">{{ category.name }}</span>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">备注</label>
            <textarea
              v-model="form.note"
              class="form-input form-textarea"
              placeholder="添加备注说明..."
              rows="2"
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">图片附件</label>
            <div class="image-upload">
              <div v-if="form.image" class="image-preview">
                <img :src="form.image" alt="预览" class="preview-img" />
                <button
                  type="button"
                  class="remove-image btn btn-sm btn-danger"
                  @click="form.image = null"
                >
                  移除
                </button>
              </div>
              <label v-else class="upload-label">
                <input
                  type="file"
                  accept="image/*"
                  class="file-input"
                  @change="handleImageUpload"
                />
                <div class="upload-placeholder">
                  <span class="upload-icon">📷</span>
                  <span class="upload-text">点击上传图片</span>
                </div>
              </label>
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
            class="btn btn-primary btn-lg w-full"
            :disabled="loading || !form.categoryId"
          >
            {{ loading ? '保存中...' : '保存记录' }}
          </button>
        </form>
      </div>

      <div class="records-list-card card p-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="font-semibold text-lg">记录列表</h2>
          <div class="filter-controls flex gap-2">
            <select
              v-model="filterType"
              class="form-input"
              style="width: auto; padding: 6px 12px;"
            >
              <option value="all">全部</option>
              <option value="income">收入</option>
              <option value="expense">支出</option>
            </select>
            <input
              v-model="filterDate"
              type="month"
              class="form-input"
              style="width: auto; padding: 6px 12px;"
            />
          </div>
        </div>

        <div v-if="filteredRecords.length > 0" class="records-list">
          <div
            v-for="record in filteredRecords"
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
                <div class="flex items-center gap-2">
                  <p class="text-xs text-muted">{{ formatDate(record.date) }}</p>
                  <img
                    v-if="record.image"
                    :src="record.image"
                    class="record-thumb"
                    alt="附件"
                  />
                </div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <p class="font-semibold" :class="record.type === 'income' ? 'text-success' : 'text-danger'">
                {{ record.type === 'income' ? '+' : '-' }}{{ formatCurrency(record.amount) }}
              </p>
              <button
                class="btn btn-sm btn-danger"
                @click="deleteRecord(record.id)"
              >
                删除
              </button>
            </div>
          </div>
        </div>

        <div v-else class="text-center text-muted py-8">
          <p>暂无记录</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRecordsStore } from '../stores/records'
import { useCategoriesStore } from '../stores/categories'

const recordsStore = useRecordsStore()
const categoriesStore = useCategoriesStore()

const form = ref({
  type: 'expense',
  amount: null,
  date: new Date().toISOString().split('T')[0],
  categoryId: null,
  categoryName: '',
  categoryIcon: '',
  categoryColor: '',
  note: '',
  image: null
})

const filterType = ref('all')
const filterDate = ref(new Date().toISOString().slice(0, 7))

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const currentCategories = computed(() => {
  const categories = form.value.type === 'income' 
    ? categoriesStore.incomeCategories 
    : categoriesStore.expenseCategories
  
  const result = [...categories]
  while (result.length < 8) {
    result.push({
      id: `placeholder_${result.length}`,
      name: '',
      icon: '',
      color: '',
      isPlaceholder: true
    })
  }
  return result
})

watch(form.value.type, () => {
  form.value.categoryId = null
  form.value.categoryName = ''
  form.value.categoryIcon = ''
  form.value.categoryColor = ''
})

function selectCategory(category) {
  form.value.categoryId = category.id
  form.value.categoryName = category.name
  form.value.categoryIcon = category.icon
  form.value.categoryColor = category.color
}

function handleImageUpload(event) {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      form.value.image = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

async function handleSubmit() {
  if (!form.value.amount || form.value.amount <= 0) {
    errorMessage.value = '请输入有效的金额'
    return
  }

  if (!form.value.categoryId) {
    errorMessage.value = '请选择分类'
    return
  }

  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const result = recordsStore.addRecord({
      type: form.value.type,
      amount: parseFloat(form.value.amount).toFixed(2),
      date: form.value.date,
      categoryId: form.value.categoryId,
      categoryName: form.value.categoryName,
      categoryIcon: form.value.categoryIcon,
      categoryColor: form.value.categoryColor,
      note: form.value.note,
      image: form.value.image
    })

    if (result.success) {
      successMessage.value = '记录保存成功！'
      resetForm()
      setTimeout(() => {
        successMessage.value = ''
      }, 3000)
    }
  } catch (error) {
    errorMessage.value = '保存失败，请重试'
  } finally {
    loading.value = false
  }
}

function resetForm() {
  form.value = {
    type: 'expense',
    amount: null,
    date: new Date().toISOString().split('T')[0],
    categoryId: null,
    categoryName: '',
    categoryIcon: '',
    categoryColor: '',
    note: '',
    image: null
  }
}

function deleteRecord(id) {
  if (confirm('确定要删除这条记录吗？')) {
    recordsStore.deleteRecord(id)
  }
}

const filteredRecords = computed(() => {
  let records = [...recordsStore.records]

  if (filterType.value !== 'all') {
    records = records.filter(r => r.type === filterType.value)
  }

  if (filterDate.value) {
    const [year, month] = filterDate.value.split('-')
    records = records.filter(r => {
      const recordDate = new Date(r.date)
      return recordDate.getFullYear() === parseInt(year) && 
             recordDate.getMonth() === parseInt(month) - 1
    })
  }

  return records.sort((a, b) => new Date(b.date) - new Date(a.date))
})

function formatCurrency(amount) {
  return '¥' + Number(amount).toFixed(2)
}

function formatDate(dateString) {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}年${month}月${day}日`
}
</script>

<style scoped>
.page-title {
  color: var(--text-primary);
}

.type-tabs {
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 16px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.amount-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.currency-symbol {
  position: absolute;
  left: 12px;
  color: var(--text-secondary);
  font-size: 16px;
  font-weight: 500;
}

.amount-input {
  padding-left: 32px;
  font-size: 18px;
  font-weight: 600;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 12px;
  height: 176px;
  align-content: stretch;
}

.category-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 8px;
  border: 2px solid var(--border-color);
  border-radius: var(--radius-md);
  background-color: var(--bg-color);
  cursor: pointer;
  transition: all 0.2s ease;
  min-height: 82px;
}

.category-btn.is-placeholder {
  visibility: hidden;
  cursor: default;
  border: none;
  background: transparent;
}

.category-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.category-btn.active {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.category-icon {
  font-size: 28px;
  margin-bottom: 4px;
}

.category-name {
  font-size: 12px;
  color: var(--text-secondary);
}

.image-upload {
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-md);
  padding: 24px;
  text-align: center;
  transition: border-color 0.2s ease;
  height: 140px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.image-upload:hover {
  border-color: var(--primary-color);
}

.file-input {
  display: none;
}

.upload-label {
  cursor: pointer;
  display: block;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.upload-icon {
  font-size: 32px;
}

.upload-text {
  color: var(--text-muted);
  font-size: 14px;
}

.image-preview {
  position: relative;
  display: inline-block;
  max-height: 80px;
}

.preview-img {
  max-width: 120px;
  max-height: 80px;
  border-radius: var(--radius-sm);
  object-fit: contain;
}

.remove-image {
  position: absolute;
  top: -8px;
  right: -8px;
}

.record-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.record-thumb {
  width: 20px;
  height: 20px;
  border-radius: 2px;
  object-fit: cover;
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

.records-list {
  max-height: 500px;
  overflow-y: auto;
}

.record-item {
  transition: background-color 0.2s ease;
}

.record-item:hover {
  background-color: var(--border-color) !important;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .categories-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
