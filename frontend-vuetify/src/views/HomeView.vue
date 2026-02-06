<template>
  <div class="home-view">
    <!-- 英雄区域：简洁指引 -->
    <v-container class="py-6">
      <div class="text-center mb-6">
        <h1 class="text-h3 font-weight-bold mb-3">
          虚拟歌手索引
        </h1>
        <p class="text-body-1 text-surface-variant mb-4">
          发现、搜索、浏览全球虚拟歌手项目
        </p>
        
        <!-- 紧凑搜索框 -->
        <div class="d-flex justify-center mb-4">
          <v-text-field
            v-model="searchQuery"
            placeholder="搜索项目名称、描述或标签"
            variant="outlined"
            prepend-inner-icon="mdi-magnify"
            clearable
            density="compact"
            style="max-width: 500px;"
            @update:model-value="handleSearch"
            @keyup.enter="handleSearch"
          />
        </div>
      </div>
    </v-container>

    <!-- 紧凑筛选区域 -->
    <v-container class="py-3">
      <div class="filter-bar pa-3 rounded-lg surface">
        <v-row dense>
          <!-- 标签筛选 -->
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="selectedTag"
              label="标签"
              :items="tagOptions"
              variant="outlined"
              clearable
              density="compact"
              hide-details
              @update:model-value="handleFilterChange"
            />
          </v-col>
          
          <!-- 排序选项 -->
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="sortBy"
              label="排序"
              :items="sortOptions"
              variant="outlined"
              density="compact"
              hide-details
              @update:model-value="handleSortChange"
            />
          </v-col>
          
          <!-- 每页显示数量 -->
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="itemsPerPage"
              label="每页显示"
              :items="[12, 24, 48, 96]"
              variant="outlined"
              density="compact"
              hide-details
              @update:model-value="handlePageSizeChange"
            />
          </v-col>
        </v-row>

        <!-- 统计信息 -->
        <div class="d-flex justify-space-between align-center mt-3">
          <div class="text-caption text-surface-variant">
            共 {{ totalProjects }} 个项目
          </div>
          <div class="text-caption text-surface-variant">
            第 {{ currentPage }} 页 / 共 {{ totalPages }} 页
          </div>
        </div>
      </div>
    </v-container>

    <!-- 项目表格区域 -->
    <v-container>
      <!-- 加载状态 -->
      <div v-if="isLoading" class="text-center py-8">
        <v-progress-circular indeterminate size="48" color="primary" />
        <p class="text-body-1 text-surface-variant mt-3">加载项目中...</p>
      </div>

      <!-- 空状态 -->
      <div v-else-if="projects.length === 0" class="text-center py-8">
        <v-icon icon="mdi-folder-open-outline" size="64" color="surface-variant" class="mb-3" />
        <h2 class="text-h5 font-weight-medium mb-2">没有找到项目</h2>
        <p class="text-body-1 text-surface-variant mb-4">
          {{ searchQuery ? `没有找到包含"${searchQuery}"的项目` : '暂时没有项目，快来添加第一个吧！' }}
        </p>
        <v-btn color="primary" rounded="lg" @click="clearFilters" size="small">
          清除筛选条件
        </v-btn>
      </div>

      <!-- 项目表格 -->
      <div v-else class="project-table">
        <!-- 表格头部 -->
        <div class="table-header">
          <div class="table-row">
            <div class="table-cell name-cell">项目名称</div>
            <div class="table-cell creator-cell">创建者</div>
            <div class="table-cell tags-cell">标签</div>
            <div class="table-cell views-cell">浏览</div>
            <div class="table-cell likes-cell">收藏</div>
            <div class="table-cell versions-cell">版本</div>
            <div class="table-cell status-cell">状态</div>
            <div class="table-cell date-cell">更新时间</div>
            <div class="table-cell action-cell"></div>
          </div>
        </div>

        <!-- 表格内容 -->
        <div class="table-body">
          <div 
            v-for="project in projects" 
            :key="project.id" 
            class="table-row clickable"
            @click="navigateToProject(project.id)"
          >
            <div class="table-cell name-cell">
              <div class="project-name">{{ project.name }}</div>
              <div class="project-description text-caption text-surface-variant">
                {{ project.description }}
              </div>
            </div>
            <div class="table-cell creator-cell">
              <div class="d-flex align-center">
                <v-avatar size="24" :image="project.creator_avatar" class="mr-2" />
                <span class="text-caption">{{ project.creator_username }}</span>
              </div>
            </div>
            <div class="table-cell tags-cell">
              <div class="d-flex flex-wrap gap-1">
                <v-chip 
                  v-for="tag in getProjectTags(project)" 
                  :key="tag"
                  size="x-small"
                  color="surface-variant"
                  variant="outlined"
                >
                  {{ tag }}
                </v-chip>
              </div>
            </div>
            <div class="table-cell views-cell">
              <div class="d-flex align-center">
                <v-icon icon="mdi-eye" size="14" color="surface-variant" class="mr-1" />
                <span class="text-caption">{{ formatNumber(project.view_count) }}</span>
              </div>
            </div>
            <div class="table-cell likes-cell">
              <div class="d-flex align-center">
                <v-icon icon="mdi-heart" size="14" color="error" class="mr-1" />
                <span class="text-caption">{{ formatNumber(project.like_count) }}</span>
              </div>
            </div>
            <div class="table-cell versions-cell">
              <span class="text-caption">{{ project.version_count }}</span>
            </div>
            <div class="table-cell status-cell">
              <v-chip 
                size="x-small" 
                :color="getStatusColor(project.indexing_status)"
                variant="flat"
              >
                {{ getStatusText(project.indexing_status) }}
              </v-chip>
            </div>
            <div class="table-cell date-cell">
              <span class="text-caption">{{ formatDate(project.updated_at) }}</span>
            </div>
            <div class="table-cell action-cell">
              <v-icon icon="mdi-chevron-right" color="surface-variant" size="18" />
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="projects.length > 0" class="d-flex justify-center mt-4">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="5"
          rounded="circle"
          color="primary"
          size="small"
          @update:model-value="loadProjects"
        />
      </div>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { projectApi } from '@/utils/api'
import { useUi } from '@/composables/useUi'
import type { Project } from '@/types/api'

const router = useRouter()
const { showError } = useUi()

// 搜索和筛选
const searchQuery = ref('')
const selectedTag = ref('')
const sortBy = ref('updated_at-desc')
const currentPage = ref(1)
const itemsPerPage = ref(12)
const isLoading = ref(false)

// 项目数据
const projects = ref<Project[]>([])
const totalProjects = ref(0)
const totalPages = ref(1)

// 标签选项（从API获取）
const tagOptions = ref<string[]>([])

// 排序选项
const sortOptions = [
  { title: '最新更新', value: 'updated_at-desc' },
  { title: '最早更新', value: 'updated_at-asc' },
  { title: '最多浏览', value: 'view_count-desc' },
  { title: '最多收藏', value: 'like_count-desc' },
  { title: '名称A-Z', value: 'name-asc' },
  { title: '名称Z-A', value: 'name-desc' }
]

// 获取项目标签
const getProjectTags = (project: Project) => {
  if (project.vocaloid_yaml?.tags) {
    return project.vocaloid_yaml.tags.slice(0, 3)
  }
  return []
}

// 获取状态颜色
const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    'success': 'success',
    'indexing': 'warning',
    'pending': 'info',
    'failed': 'error'
  }
  return colors[status] || 'surface-variant'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    'success': '成功',
    'indexing': '索引中',
    'pending': '等待中',
    'failed': '失败'
  }
  return texts[status] || status
}

// 格式化数字
const formatNumber = (num: number) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

// 加载项目
const loadProjects = async () => {
  isLoading.value = true
  try {
    const [sortField, sortOrder] = sortBy.value.split('-')
    
    const response = await projectApi.getPublicProjects({
      page: currentPage.value,
      limit: itemsPerPage.value,
      search: searchQuery.value || undefined,
      tag: selectedTag.value || undefined,
      sort: <any>sortField,
      order: sortOrder as 'asc' | 'desc'
    })
    
    projects.value = response.data.projects
    totalProjects.value = response.data.pagination.total
    totalPages.value = response.data.pagination.pages
    
    // 提取标签选项
    const allTags = new Set<string>()
    projects.value.forEach(project => {
      if (project.vocaloid_yaml?.tags) {
        project.vocaloid_yaml.tags.forEach((tag: string) => allTags.add(tag))
      }
    })
    tagOptions.value = Array.from(allTags).sort()
    
  } catch (error: any) {
    console.error('Failed to load projects:', error)
    showError(error.message || '加载项目失败')
  } finally {
    isLoading.value = false
  }
}

// 处理搜索
const handleSearch = () => {
  currentPage.value = 1
  loadProjects()
}

// 处理筛选变化
const handleFilterChange = () => {
  currentPage.value = 1
  loadProjects()
}

// 处理排序变化
const handleSortChange = () => {
  currentPage.value = 1
  loadProjects()
}

// 处理每页数量变化
const handlePageSizeChange = () => {
  currentPage.value = 1
  loadProjects()
}

// 清除筛选
const clearFilters = () => {
  searchQuery.value = ''
  selectedTag.value = ''
  sortBy.value = 'updated_at-desc'
  currentPage.value = 1
  loadProjects()
}

// 导航到项目详情
const navigateToProject = (projectId: string) => {
  router.push(`/projects/${projectId}`)
}

// 监听搜索和筛选变化
watch([searchQuery, selectedTag, sortBy], () => {
  if (!isLoading.value) {
    loadProjects()
  }
}, { deep: true })

// 生命周期
onMounted(() => {
  loadProjects()
})
</script>

<style scoped>
.home-view {
  background: #fafafa;
  min-height: 100vh;
}

.filter-bar {
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid rgba(0, 0, 0, 0.12);
}

/* 表格样式 */
.project-table {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.12);
}

.table-header {
  background-color: rgb(var(--v-theme-surface));
  border-bottom: 2px solid rgba(0, 0, 0, 0.12);
}

.table-body {
  background: white;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1.5fr 0.8fr 0.8fr 0.8fr 1fr 1fr 0.5fr;
  align-items: center;
  padding: 12px 16px;
  min-height: 60px;
}

.table-header .table-row {
  font-weight: 600;
  font-size: 0.875rem;
  color: rgba(0, 0, 0, 0.6);
  padding: 16px;
}

.table-body .table-row {
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  transition: background-color 0.2s ease;
}

.table-body .table-row:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.table-body .table-row.clickable {
  cursor: pointer;
}

.table-body .table-row.clickable:hover {
  background-color: rgba(0, 0, 0, 0.04);
}

.table-cell {
  padding: 0 8px;
  overflow: hidden;
}

.name-cell {
  min-width: 0;
}

.project-name {
  font-weight: 600;
  font-size: 0.9375rem;
  margin-bottom: 4px;
  color: rgba(0, 0, 0, 0.87);
}

.project-description {
  font-size: 0.8125rem;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.creator-cell,
.tags-cell,
.views-cell,
.likes-cell,
.versions-cell,
.status-cell,
.date-cell {
  text-align: center;
}

.action-cell {
  display: flex;
  justify-content: center;
  align-items: center;
}

.gap-1 {
  gap: 4px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .table-row {
    grid-template-columns: 2fr 1fr 1.5fr 0.8fr 0.8fr 0.8fr 1fr 1fr 0.5fr;
    font-size: 0.8125rem;
  }
  
  .project-name {
    font-size: 0.875rem;
  }
  
  .project-description {
    font-size: 0.75rem;
  }
}

@media (max-width: 960px) {
  .table-row {
    grid-template-columns: 2fr 1fr 1.5fr 0.8fr 0.8fr 0.8fr 1fr 1fr 0.5fr;
  }
}

@media (max-width: 600px) {
  .table-row {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 16px;
  }
  
  .table-header {
    display: none;
  }
  
  .table-cell {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 0;
  }
  
  .table-cell::before {
    content: attr(data-label);
    font-weight: 600;
    color: rgba(0, 0, 0, 0.6);
    margin-right: 16px;
    min-width: 80px;
  }
  
  .name-cell::before { content: "项目名称"; }
  .creator-cell::before { content: "创建者"; }
  .tags-cell::before { content: "标签"; }
  .views-cell::before { content: "浏览"; }
  .likes-cell::before { content: "收藏"; }
  .versions-cell::before { content: "版本"; }
  .status-cell::before { content: "状态"; }
  .date-cell::before { content: "更新时间"; }
  .action-cell::before { content: ""; }
  
  .action-cell {
    justify-content: flex-end;
  }
}
</style>