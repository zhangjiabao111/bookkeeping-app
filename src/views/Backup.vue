<template>
  <div class="backup-page">
    <div class="container">
      <h1 class="page-title font-bold text-xl mb-6">数据备份</h1>

      <div class="backup-cards grid">
        <div class="backup-card card p-6">
          <div class="backup-header flex items-center gap-3 mb-4">
            <span class="backup-icon">💾</span>
            <h2 class="font-semibold text-lg">导出数据</h2>
          </div>
          <p class="text-muted text-sm mb-6">
            将您的所有记账记录导出为 JSON 文件，方便备份或迁移到其他设备。
          </p>
          
          <div class="export-info mb-6 p-4" style="background-color: var(--bg-color); border-radius: var(--radius-md);">
            <p class="text-sm mb-2">
              <span class="text-muted">总记录数：</span>
              <span class="font-semibold">{{ recordsStore.records.length }}</span>
            </p>
            <p class="text-sm mb-2">
              <span class="text-muted">总收入：</span>
              <span class="font-semibold text-success">{{ formatCurrency(recordsStore.totalIncome) }}</span>
            </p>
            <p class="text-sm">
              <span class="text-muted">总支出：</span>
              <span class="font-semibold text-danger">{{ formatCurrency(recordsStore.totalExpense) }}</span>
            </p>
          </div>

          <button
            class="btn btn-primary w-full"
            :disabled="recordsStore.records.length === 0"
            @click="exportData"
          >
            导出为 JSON 文件
          </button>
        </div>

        <div class="backup-card card p-6">
          <div class="backup-header flex items-center gap-3 mb-4">
            <span class="backup-icon">📥</span>
            <h2 class="font-semibold text-lg">导入数据</h2>
          </div>
          <p class="text-muted text-sm mb-6">
            从备份文件中恢复您的记账记录。注意：这会将数据追加到当前账户中，不会覆盖现有数据。
          </p>

          <div class="import-area mb-6">
            <label class="import-label">
              <input
                type="file"
                accept=".json"
                class="file-input"
                @change="handleFileSelect"
                ref="fileInput"
              />
              <div class="import-placeholder">
                <span class="import-placeholder-icon">📄</span>
                <span class="import-placeholder-text">
                  {{ selectedFile ? selectedFile.name : '点击选择 JSON 文件' }}
                </span>
              </div>
            </label>
          </div>

          <div v-if="errorMessage" class="error-message text-sm text-danger mb-4">
            {{ errorMessage }}
          </div>

          <div v-if="successMessage" class="success-message text-sm text-success mb-4">
            {{ successMessage }}
          </div>

          <button
            class="btn btn-primary w-full"
            :disabled="!selectedFile || importing"
            @click="importData"
          >
            {{ importing ? '导入中...' : '导入数据' }}
          </button>
        </div>
      </div>

      <div class="tips-card card p-6 mt-6">
        <h2 class="font-semibold text-lg mb-4 flex items-center gap-2">
          <span>💡</span>
          使用提示
        </h2>
        <ul class="tips-list text-muted text-sm">
          <li class="mb-2">
            <strong>定期备份：</strong>建议您定期导出数据进行备份，以防数据丢失。
          </li>
          <li class="mb-2">
            <strong>文件格式：</strong>导出的文件为 JSON 格式，可以使用任何文本编辑器打开查看。
          </li>
          <li class="mb-2">
            <strong>数据安全：</strong>导出的文件包含您的所有记账信息，请妥善保管，不要随意分享。
          </li>
          <li class="mb-2">
            <strong>导入须知：</strong>导入操作会将数据追加到当前账户，不会删除现有记录。如需覆盖，请先删除现有数据。
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRecordsStore } from '../stores/records'

const recordsStore = useRecordsStore()

const fileInput = ref(null)
const selectedFile = ref(null)
const importing = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

function handleFileSelect(event) {
  const file = event.target.files[0]
  if (file) {
    if (file.type === 'application/json' || file.name.endsWith('.json')) {
      selectedFile.value = file
      errorMessage.value = ''
      successMessage.value = ''
    } else {
      errorMessage.value = '请选择 JSON 格式的文件'
      selectedFile.value = null
    }
  }
}

async function exportData() {
  try {
    const jsonData = recordsStore.exportAllData()
    const blob = new Blob([jsonData], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    const now = new Date()
    const dateStr = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`
    link.download = `bookkeeping-backup-${dateStr}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    successMessage.value = '数据导出成功！'
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)
  } catch (error) {
    errorMessage.value = '导出失败，请重试'
  }
}

async function importData() {
  if (!selectedFile.value) return

  importing.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const text = await selectedFile.value.text()
    const result = recordsStore.importData(text)
    
    if (result.success) {
      successMessage.value = `成功导入 ${result.count} 条记录！`
      selectedFile.value = null
      if (fileInput.value) {
        fileInput.value.value = ''
      }
      setTimeout(() => {
        successMessage.value = ''
      }, 3000)
    } else {
      errorMessage.value = result.message
    }
  } catch (error) {
    errorMessage.value = '导入失败，请检查文件格式'
  } finally {
    importing.value = false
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

.backup-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.backup-card {
  background-color: var(--card-bg);
}

.backup-header {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
}

.backup-icon {
  font-size: 32px;
}

.import-area {
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-md);
  transition: border-color 0.2s ease;
}

.import-area:hover {
  border-color: var(--primary-color);
}

.file-input {
  display: none;
}

.import-label {
  cursor: pointer;
  display: block;
  padding: 32px;
}

.import-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.import-placeholder-icon {
  font-size: 40px;
}

.import-placeholder-text {
  color: var(--text-muted);
  font-size: 14px;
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

.tips-card {
  background-color: var(--card-bg);
}

.tips-list {
  list-style: none;
}

.tips-list li {
  padding-left: 24px;
  position: relative;
}

.tips-list li::before {
  content: '•';
  position: absolute;
  left: 8px;
  color: var(--primary-color);
}

@media (max-width: 768px) {
  .backup-cards {
    grid-template-columns: 1fr;
  }
}
</style>
