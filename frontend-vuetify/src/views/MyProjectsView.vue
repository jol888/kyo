<template>
  <div class="my-projects-view">
    <!-- 页面标题 -->
    <v-container class="py-8">
      <div class="text-center mb-8">
        <h1 class="text-h3 font-weight-bold mb-2">我的项目</h1>
        <p class="text-body-1 text-surface-variant">
          管理你创建的虚拟歌手项目
        </p>
      </div>

      <!-- 项目统计 -->
      <v-row class="mb-8">
        <v-col cols="12" md="4">
          <v-card class="pa-6 rounded-lg text-center" color="surface">
            <div class="text-h2 font-weight-bold text-primary mb-2">{{ totalProjects }}</div>
            <div class="text-h6 text-surface-variant">总项目数</div>
          </v-card>
        </v-col>
        <v-col cols="12" md="4">
          <v-card class="pa-6 rounded-lg text-center" color="surface">
            <div class="text-h2 font-weight-bold text-success mb-2">{{ activeProjects }}</div>
            <div class="text-h6 text-surface-variant">活跃项目</div>
          </v-card>
        </v-col>
        <v-col cols="12" md="4">
          <v-card class="pa-6 rounded-lg text-center" color="surface">
            <div class="text-h2 font-weight-bold text-warning mb-2">{{ totalStars }}</div>
            <div class="text-h6 text-surface-variant">总Star数</div>
          </v-card>
        </v-col>
      </v-row>

      <!-- 项目列表 -->
      <v-card class="rounded-lg" color="surface">
        <!-- 列表头部 -->
        <div class="d-flex justify-space-between align-center pa-6 border-b">
          <h2 class="text-h5 font-weight-bold">项目列表</h2>
          <router-link to="/add-project">
            <v-btn color="primary" rounded="lg">
              <v-icon icon="mdi-plus" class="mr-2" />
              添加新项目
            </v-btn>
          </router-link>
        </div>

        <!-- 加载状态 -->
        <div v-if="isLoading" class="text-center py-12">
          <v-progress-circular indeterminate size="64" color="primary" />
          <p class="text-body-1 text-surface-variant mt-4">加载项目中...</p>
        </div>

        <!-- 空状态 -->
        <div v-else-if="projects.length === 0" class="text-center py-12">
          <v-icon icon="mdi-folder-open-outline" size="96" color="surface-variant" class="mb-4" />
          <h3 class="text-h5 font-weight-medium mb-2">还没有项目</h3>
          <p class="text-body-1 text-surface-variant mb-6">
            创建你的第一个虚拟歌手项目，分享给社区
          </p>
          <router-link to="/add-project">
            <v-btn color="primary" size="large" rounded="lg">
              创建第一个项目
            </v-btn>
          </router-link>
        </div>

        <!-- 项目列表 -->
        <div v-else>
          <!-- 桌面端表格视图 -->
          <div class="d-none d-md-block">
            <v-table>
              <thead>
                <tr>
                  <th class="text-left">项目名称</th>
                  <th class="text-left">GitHub仓库</th>
                  <th class="text-left">收藏数</th>
                  <th class="text-left">版本数</th>
                  <th class="text-left">状态</th>
                  <th class="text-left">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="project in projects" :key="project.id">
                  <td>
                    <div class="d-flex align-center">
                      <div>
                        <div class="text-body-1 font-weight-medium">{{ project.name }}</div>
                        <div class="text-caption text-surface-variant">{{ project.description || '暂无描述' }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="text-body-1">{{ project.github_owner }}/{{ project.github_repo }}</div>
                    <div class="text-caption text-surface-variant">{{ project.github_branch || 'main' }}</div>
                  </td>
                  <td>
                    <div class="d-flex align-center">
                      <v-icon icon="mdi-star" size="16" color="warning" class="mr-1" />
                      <span class="text-body-1">{{ formatNumber(project.favorite_count || 0) }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="text-body-1">{{ project.version_count || 0 }}</div>
                  </td>
                  <td>
                    <v-chip
                      size="small"
                      :color="getStatusColor(project)"
                      variant="flat"
                    >
                      {{ getStatusText(project) }}
                    </v-chip>
                  </td>
                  <td>
                    <div class="d-flex gap-2">
                      <v-btn
                        size="small"
                        variant="text"
                        color="primary"
                        @click="viewProject(project.id)"
                      >
                        访问
                      </v-btn>
                      <v-btn
                        size="small"
                        variant="text"
                        color="primary"
                        @click="reindexProject(project.id)"
                      >
                        同步
                      </v-btn>
                      <v-btn
                        size="small"
                        variant="text"
                        color="secondary"
                        @click="editProject(project.id)"
                      >
                        编辑
                      </v-btn>
                      <v-btn
                        size="small"
                        variant="text"
                        color="error"
                        @click="deleteProject(project.id)"
                      >
                        删除
                      </v-btn>
                    </div>
                  </td>
                </tr>
              </tbody>
            </v-table>
          </div>

          <!-- 移动端卡片视图 -->
          <div class="d-md-none">
            <v-row>
              <v-col 
                v-for="project in projects" 
                :key="project.id" 
                cols="12"
              >
                <v-card class="project-card" variant="outlined">
                  <v-card-item>
                    <!-- 项目头部 -->
                    <div class="d-flex justify-space-between align-start mb-3">
                      <div class="flex-grow-1">
                        <v-card-title class="text-h6 font-weight-bold pa-0 mb-1">
                          {{ project.name }}
                        </v-card-title>
                        <v-card-subtitle class="pa-0 text-caption text-surface-variant line-clamp-2">
                          {{ project.description || '暂无描述' }}
                        </v-card-subtitle>
                      </div>
                      <v-chip 
                        size="small" 
                        :color="getStatusColor(project)"
                        variant="flat"
                        class="ml-2"
                      >
                        {{ getStatusText(project) }}
                      </v-chip>
                    </div>

                    <!-- GitHub仓库信息 -->
                    <div class="mb-3">
                      <div class="text-body-2 font-weight-medium mb-1">
                        {{ project.github_owner }}/{{ project.github_repo }}
                      </div>
                      <div class="text-caption text-surface-variant">
                        分支: {{ project.github_branch || 'main' }}
                      </div>
                    </div>

                    <!-- 统计信息 -->
                    <div class="d-flex justify-space-between align-center mb-4">
                      <div class="d-flex align-center">
                        <v-icon icon="mdi-star" size="16" color="warning" class="mr-1" />
                        <span class="text-caption">{{ formatNumber(project.favorite_count || 0) }}</span>
                      </div>
                      <div class="d-flex align-center">
                        <v-icon icon="mdi-package-variant" size="16" color="surface-variant" class="mr-1" />
                        <span class="text-caption">{{ project.version_count || 0 }} 版本</span>
                      </div>
                    </div>

                    <!-- 操作按钮 -->
                    <div class="d-flex flex-wrap gap-2">
                      <v-btn
                        size="small"
                        variant="outlined"
                        color="primary"
                        @click="viewProject(project.id)"
                        block
                      >
                        访问
                      </v-btn>
                      <v-btn
                        size="small"
                        variant="outlined"
                        color="primary"
                        @click="reindexProject(project.id)"
                        block
                      >
                        同步
                      </v-btn>
                      <v-btn
                        size="small"
                        variant="outlined"
                        color="secondary"
                        @click="editProject(project.id)"
                        block
                      >
                        编辑
                      </v-btn>
                      <v-btn
                        size="small"
                        variant="outlined"
                        color="error"
                        @click="deleteProject(project.id)"
                        block
                      >
                        删除
                      </v-btn>
                    </div>
                  </v-card-item>
                </v-card>
              </v-col>
            </v-row>
          </div>
        </div>
      </v-card>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUi } from '@/composables/useUi'
import { projectApi } from '@/utils/api'
import { Project } from '@/types/api'

const router = useRouter()
const { showSuccess, showError } = useUi()

// 项目数据
const projects = ref<Project[]>([])
const isLoading = ref(false)
const error = ref<string | null>(null)

// 计算属性
const totalProjects = computed(() => projects.value.length)
const activeProjects = computed(() => projects.value.filter(p => !p.is_archived).length)
const totalStars = computed(() => projects.value.reduce((sum, project) => sum + (project.favorite_count || 0), 0))

// 方法
const getStatusColor = (project: any) => {
  if (project.is_archived) return 'error'
  if (project.indexing_status === 'failed') return 'error'
  if (project.indexing_status === 'indexing') return 'warning'
  if (project.is_public) return 'success'
  return 'info'
}

const getStatusText = (project: Project) => {
  if (project.is_archived) return '已归档'
  if (project.indexing_status === 'failed') return '索引失败'
  if (project.indexing_status === 'indexing') return '索引中'
  if (project.is_public) return '公开'
  return '私有'
}

const formatNumber = (num: number) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

const viewProject = (projectId: string) => {
  router.push(`/projects/${projectId}`)
}

const reindexProject = (projectId: string) => {
  projectApi.reindexProject(projectId)
  showSuccess('索引请求已提交')
}

const editProject = (projectId: string) => {
  router.push(`/add-project?edit=${projectId}`)
}

const deleteProject = async (projectId: string) => {
  if (!confirm(`确定要删除这个项目(${projectId})的索引吗？此操作不可撤销。`)) {
    return
  }

  try {
    await projectApi.deleteProject(projectId.toString())
    
    const index = projects.value.findIndex(p => p.id === projectId)
    if (index !== -1) {
      projects.value.splice(index, 1)
      showSuccess('项目索引删除成功')
    }
  } catch (err: any) {
    console.error('Delete project error:', err)
    showError(err.message || '删除失败，请稍后重试')
  }
}

// 加载项目数据
const loadProjects = async () => {
  isLoading.value = true
  error.value = null
  
  try {
    const response = await projectApi.getMyProjects()
    projects.value = response.data.projects || []
    console.log('Loaded projects:', projects.value)
  } catch (err: any) {
    console.error('Load projects error:', err)
    const errorMessage = err.message || '加载项目失败'
    error.value = errorMessage
    showError(errorMessage)
  } finally {
    isLoading.value = false
  }
}

// 生命周期
onMounted(() => {
  loadProjects()
})
</script>

<style scoped>
.my-projects-view {
  background: linear-gradient(180deg, #fef7ff 0%, #ffffff 100%);
  min-height: 100vh;
}

.border-b {
  border-bottom: 1px solid rgba(0, 0, 0, 0.12);
}

/* 移动端卡片样式 */
.project-card {
  border-radius: 12px;
}

.line-clamp-2 {
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 移动端优化 */
@media (max-width: 600px) {
  .my-projects-view {
    padding-top: 8px;
  }
  
  /* 统计卡片优化 */
  .v-card.pa-6 {
    padding: 16px !important;
  }
  
  .v-card.pa-6 .text-h2 {
    font-size: 2rem !important;
  }
  
  .v-card.pa-6 .text-h6 {
    font-size: 0.875rem !important;
  }
  
  /* 列表头部优化 */
  .d-flex.justify-space-between {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .d-flex.justify-space-between h2 {
    margin-bottom: 0;
  }
  
  /* 卡片内边距优化 */
  .project-card .v-card-item {
    padding: 16px !important;
  }
  
  /* 卡片标题优化 */
  .project-card .v-card-title {
    font-size: 1rem !important;
  }
  
  /* 操作按钮优化 */
  .project-card .d-flex.flex-wrap {
    gap: 8px;
  }
  
  .project-card .v-btn {
    flex: 1;
    min-width: calc(50% - 4px);
  }
  
  /* 统计信息优化 */
  .project-card .d-flex.justify-space-between {
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .project-card .d-flex.justify-space-between > div {
    flex: 1;
    min-width: 100px;
  }
  
  /* 加载状态优化 */
  .text-center.py-12 {
    padding-top: 48px !important;
    padding-bottom: 48px !important;
  }
  
  .text-center.py-12 .v-progress-circular {
    width: 48px !important;
    height: 48px !important;
  }
  
  /* 空状态优化 */
  .text-center.py-12 .v-icon {
    width: 64px !important;
    height: 64px !important;
  }
}
</style>