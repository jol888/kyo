<template>
  <div class="project-detail-view">
    <!-- 项目头部信息 -->
    <v-container class="py-4 py-md-6">
      <div class="project-header">
        <!-- 移动端：垂直布局 -->
        <div class="d-md-flex justify-space-between align-start mb-4">
          <div class="mb-4 mb-md-0">
            <h1 class="text-h4 text-md-h3 font-weight-bold mb-2">{{ data.project.name }}</h1>
            <p class="text-body-2 text-md-body-1 text-surface-variant mb-4">{{ data.project.description }}</p>

            <!-- 项目标签信息 -->
            <div class="d-flex flex-wrap align-center mb-4 gap-2">
              <v-chip :color="getTypeColor(data.project.vocaloid_yaml.vocab_type)" size="small" label>
                {{ data.project.vocaloid_yaml.vocab_type }}
              </v-chip>
              
              <!-- 移动端：垂直分隔 -->
              <div class="d-none d-md-flex align-center">
                <v-divider vertical thickness="2" class="mx-2"></v-divider>
              </div>
              
              <div class="d-flex align-center">
                <v-icon icon="mdi-heart" color="warning" size="small" class="mr-1" />
                <span class="text-body-2 text-md-h6 font-weight-bold">{{ formatNumber(data.project.like_count) }}</span>
              </div>
              
              <div class="d-none d-md-flex align-center">
                <v-divider vertical thickness="2" class="mx-2"></v-divider>
              </div>
              
              <div class="d-flex align-center">
                <v-icon icon="mdi-translate" color="secondary" size="small" class="mr-1" />
                <span class="text-caption text-md-body-1">{{ data.project.vocaloid_yaml.languages.join(', ') }}</span>
              </div>
              
              <div class="d-none d-md-flex align-center">
                <v-divider vertical thickness="2" class="mx-2"></v-divider>
              </div>
              
              <div class="d-flex align-center">
                <v-icon icon="mdi-license" color="success" size="small" class="mr-1" />
                <span class="text-caption text-md-body-1">{{ data.project.vocaloid_yaml.license.type }}</span>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="d-flex flex-column flex-md-row gap-2">
            <v-btn color="primary" size="small" variant="outlined" @click="openGitHub" block class="mb-2 mb-md-0">
              <v-icon icon="mdi-github" class="mr-2" />
              访问GitHub
            </v-btn>
            <v-btn color="secondary" size="small" variant="text" @click="copyGitHubUrl" block>
              <v-icon icon="mdi-content-copy" class="mr-2" />
              复制链接
            </v-btn>
          </div>
        </div>
      </div>
    </v-container>

    <!-- 项目内容区域 -->
    <v-container>
      <!-- 移动端：右侧信息卡片放在顶部 -->
      <div class="d-md-none mb-6">
        <v-row>
          <!-- 下载最新版本 -->
          <v-col cols="12" v-if="latestVersion">
            <div class="info-card mb-4">
              <div class="d-flex align-center mb-3">
                <v-icon icon="mdi-download" color="primary" class="mr-2" />
                <h3 class="text-h6 font-weight-bold">下载最新版本</h3>
              </div>

              <div class="mb-4">
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 text-surface-variant">版本</span>
                  <span class="text-body-1 font-weight-medium">{{ latestVersion.tag_name }}</span>
                </div>
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 text-surface-variant">文件大小</span>
                  <span class="text-body-1 font-weight-medium">{{ formatFileSize(latestVersion.model_asset_size) }}</span>
                </div>
                <div class="d-flex justify-space-between align-center mb-4">
                  <span class="text-body-2 text-surface-variant">更新日期</span>
                  <span class="text-body-1 font-weight-medium">{{ formatVersionDate(latestVersion.published_at) }}</span>
                </div>

                <v-btn color="primary" block size="large"
                  @click="downloadFile(latestVersion.model_asset_url || '', `${data.project.name}-${latestVersion.tag_name}.zip`)">
                  <v-icon icon="mdi-download" class="mr-2" />
                  下载ZIP文件
                </v-btn>
              </div>
            </div>
          </v-col>
        </v-row>
      </div>
      
      <v-row>
        <!-- 左侧：详细描述和内容 -->
        <v-col cols="12" md="8">
          <!-- 详细描述 -->
          <div class="content-section mb-6">
            <h2 class="text-h5 font-weight-bold mb-4">项目详情</h2>
            <vue-markdown class="text-body-1 text-surface-variant content-text markdown-body" :source="data.project.vocaloid_yaml.description">
            </vue-markdown>
          </div>

          
        </v-col>

        <!-- 右侧：核心功能和项目信息 -->
        <v-col cols="12" md="4">
          <!-- 桌面端：下载最新版本 -->
          <div class="d-none d-md-block">
            <div class="info-card mb-4" v-if="latestVersion">
              <div class="d-flex align-center mb-3">
                <v-icon icon="mdi-download" color="primary" class="mr-2" />
                <h3 class="text-h6 font-weight-bold">下载最新版本</h3>
              </div>

              <div class="mb-4">
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 text-surface-variant">版本</span>
                  <span class="text-body-1 font-weight-medium">{{ latestVersion.tag_name }}</span>
                </div>
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 text-surface-variant">文件大小</span>
                  <span class="text-body-1 font-weight-medium">{{ formatFileSize(latestVersion.model_asset_size) }}</span>
                </div>
                <div class="d-flex justify-space-between align-center mb-4">
                  <span class="text-body-2 text-surface-variant">更新日期</span>
                  <span class="text-body-1 font-weight-medium">{{ formatVersionDate(latestVersion.published_at) }}</span>
                </div>

                <v-btn color="primary" block size="large"
                  @click="downloadFile(latestVersion.model_asset_url || '', `${data.project.name}-${latestVersion.tag_name}.zip`)">
                  <v-icon icon="mdi-download" class="mr-2" />
                  下载ZIP文件
                </v-btn>
              </div>
            </div>
          </div>

          <!-- 试听 -->
          <div class="info-card mb-4" v-if="latestVersion && latestVersion.audio_asset_url">
            <div class="d-flex align-center mb-3">
              <v-icon icon="mdi-music-note" color="secondary" class="mr-2" />
              <h3 class="text-h6 font-weight-bold">试听</h3>
            </div>

            <div class="mb-3">
              <div class="d-flex justify-space-between align-center mb-2">
                <span class="text-body-2 text-surface-variant">文件大小</span>
                <span class="text-body-1 font-weight-medium">{{ formatFileSize(latestVersion.audio_asset_size) }}</span>
              </div>
            </div>

            <!-- 简单音频播放器 -->
            <div class="audio-player">
              <audio ref="audioPlayer" :src="applyGitHubProxy(latestVersion.audio_asset_url, useUi().useProxy.value)" class="d-none" @timeupdate="updateProgress"
                @loadedmetadata="updateDuration" />

              <div class="d-flex align-center mb-2">
                <v-btn size="small" variant="text" :icon="isPlaying ? 'mdi-pause' : 'mdi-play'" @click="togglePlay"
                  :disabled="!latestVersion.audio_asset_url" />

                <div class="flex-grow-1 mx-3">
                  <v-slider v-model="currentTime" :max="duration" :step="0.1" hide-details density="compact"
                    @update:model-value="seekAudio" color="secondary" />
                </div>

                <span class="text-caption text-surface-variant" style="min-width: 60px;">
                  {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
                </span>
              </div>
            </div>
          </div>

          <!-- 项目信息 -->
          <div class="info-card mb-4">
            <h3 class="text-h6 font-weight-bold mb-3">项目信息</h3>
            <v-list class="surface" density="compact">
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon icon="mdi-tag" color="primary" size="18" />
                </template>
                <v-list-item-title class="text-body-2">类型</v-list-item-title>
                <v-list-item-subtitle class="text-body-1 font-weight-medium">
                  {{ data.project.vocaloid_yaml.vocab_type }}
                </v-list-item-subtitle>
              </v-list-item>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon icon="mdi-translate" color="secondary" size="18" />
                </template>
                <v-list-item-title class="text-body-2">语言</v-list-item-title>
                <v-list-item-subtitle class="text-body-1 font-weight-medium">
                  {{ data.project.vocaloid_yaml.languages.join(', ') }}
                </v-list-item-subtitle>
              </v-list-item>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon icon="mdi-calendar" color="success" size="18" />
                </template>
                <v-list-item-title class="text-body-2">创建时间</v-list-item-title>
                <v-list-item-subtitle class="text-body-1 font-weight-medium">
                  {{ formatDate(data.project.created_at) }}
                </v-list-item-subtitle>
              </v-list-item>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon icon="mdi-update" color="warning" size="18" />
                </template>
                <v-list-item-title class="text-body-2">最后更新</v-list-item-title>
                <v-list-item-subtitle class="text-body-1 font-weight-medium">
                  {{ formatDate(data.project.updated_at) }}
                </v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </div>

          <!-- 项目标签 -->
          <div class="info-card mb-4">
            <h3 class="text-h6 font-weight-bold mb-3">项目标签</h3>
            <div class="d-flex flex-wrap gap-2">
              <v-chip v-for="tag in data.tags" :key="tag.name" size="small" variant="outlined" density="compact" :color="tag.color">
                {{ tag.name }}
              </v-chip>
            </div>
          </div>

          <!-- 创建者信息 -->
          <div class="info-card">
            <h3 class="text-h6 font-weight-bold mb-3">创建者</h3>
            <div class="d-flex align-center">
              <v-avatar size="48" :image="data.project.creator_avatar" class="mr-3" />
              <div>
                <div class="text-body-1 font-weight-bold">{{ data.project.github_owner }}</div>
                <div class="text-caption text-surface-variant">项目维护者</div>
              </div>
            </div>
          </div>

          <!-- 版本历史 -->
          <div class="content-section mb-6" v-if="allVersions.length > 0">
            <h2 class="text-h5 font-weight-bold mb-4">版本历史</h2>
            <div class="version-history">
              <div v-for="version in allVersions" :key="version.id" class="version-item">
                <div class="d-flex justify-space-between align-center mb-2">
                  <div>
                    <h3 class="text-h6 font-weight-bold mb-1">{{ version.tag_name }}</h3>
                    <p class="text-caption text-surface-variant mb-1">{{ version.release_name }}</p>
                    <p class="text-caption text-surface-variant">
                      {{ formatVersionDate(version.published_at) }}
                    </p>
                  </div>
                  <div class="text-right">
                    <div class="text-body-1 font-weight-bold mb-1">
                      {{ formatFileSize(version.model_asset_size) }}
                    </div>
                    <v-btn size="small" variant="outlined" color="primary" @click.stop="downloadVersion(version)">
                      <v-icon icon="mdi-download" size="16" class="mr-1" />
                      下载
                    </v-btn>
                  </div>
                </div>

                <!-- 发布说明（如果有） -->
                <div v-if="version.release_notes" class="release-notes mt-3 pt-3 border-t">
                  <div class="text-caption text-surface-variant mb-2">发布说明：</div>
                  <div class="text-body-2">
                    {{ version.release_notes.replace(/^## .*\n/, '').substring(0, 150) }}...
                  </div>
                </div>
              </div>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import VueMarkdown from 'vue-markdown-render';
import { useUi } from '@/composables/useUi'
import { applyGitHubProxy, projectApi } from '@/utils/api'
import type { ProjectDetailResponse, Version } from '@/types/api'

import 'github-markdown-css/github-markdown-light.css'

const route = useRoute()
// const router = useRouter()
const { showSuccess } = useUi()

// 项目数据
const data = ref<ProjectDetailResponse>({} as any)

// 版本数据（模拟后端API返回）
const versions = ref<Version[]>([] as any)
if (typeof route.params.id !== 'string') {
  route.params.id = String(route.params.id[0])
}

data.value = await projectApi.getProjectById(route.params.id).then(res => res.data)
versions.value = await projectApi.getProjectVersions(route.params.id).then(res => res.data.versions)


// 音频播放器状态
const audioPlayer = ref<HTMLAudioElement | null>(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)

// 计算属性
const latestVersion = computed(() => {
  return versions.value[0] || null
})

const githubUrl = computed(() => {
  if(!data.value) return ''
  return `https://github.com/${data.value.project.github_owner}/${data.value.project.github_repo}`
})

const allVersions = computed(() => {
  return [...versions.value]
})

// 方法
const getTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    '声库': 'primary',
    '工具': 'secondary',
    '插件': 'success',
    '教程': 'warning',
    '数据集': 'info',
    '其他': 'surface-variant'
  }
  return colors[type] || 'surface-variant'
}

const formatNumber = (num: number) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatFileSize = (bytes: number | null): string => {
  if (bytes === null) return '0 B'
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const formatVersionDate = (dateString: string | null): string => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const downloadFile = (url: string, filename?: string) => {
  const link = document.createElement('a')
  link.href = applyGitHubProxy(url, useUi().useProxy.value)
  link.target = '_blank'
  if (filename) {
    link.download = filename
  }
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const openGitHub = () => {
  window.open(applyGitHubProxy(githubUrl.value, useUi().useProxy.value), '_blank')
}

const copyGitHubUrl = async () => {
  try {
    await navigator.clipboard.writeText(githubUrl.value)
    showSuccess('GitHub链接已复制到剪贴板')
  } catch (error) {
    console.error('复制失败:', error)
  }
}

// 音频播放器方法
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const togglePlay = () => {
  if (!audioPlayer.value) return

  if (isPlaying.value) {
    audioPlayer.value.pause()
  } else {
    audioPlayer.value.play()
  }
  isPlaying.value = !isPlaying.value
}

const updateProgress = () => {
  if (audioPlayer.value) {
    currentTime.value = audioPlayer.value.currentTime
  }
}

const updateDuration = () => {
  if (audioPlayer.value) {
    duration.value = audioPlayer.value.duration
  }
}

const seekAudio = (value: number) => {
  if (audioPlayer.value) {
    audioPlayer.value.currentTime = value
    currentTime.value = value
  }
}

// 版本下载方法
const downloadVersion = (version: any) => {
  const filename = `${data.value.project.name}-${version.tag_name}.zip`
  downloadFile(version.model_asset_url, filename)
}

// 生命周期
onMounted(() => {
  // 这里可以根据路由参数加载项目数据
  const projectId = route.params.id
  console.log('加载项目:', projectId)
})
</script>

<style scoped>
.project-detail-view {
  background: #fafafa;
  min-height: 100vh;
}

.project-header {
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.12);
}

.content-section {
  background: white;
  border-radius: 8px;
  padding: 24px;
  border: 1px solid rgba(0, 0, 0, 0.12);
}

.info-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid rgba(0, 0, 0, 0.12);
}

.content-text {
  line-height: 1.6;
}

.illustration-section {
  background: rgba(var(--v-theme-surface), 0.5);
  border-radius: 8px;
  padding: 32px;
  text-align: center;
  border: 2px dashed rgba(0, 0, 0, 0.12);
}

.illustration-placeholder {
  color: rgba(0, 0, 0, 0.6);
}

.related-projects {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.related-project {
  background: white;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  transition: all 0.2s ease;
}

.related-project.clickable {
  cursor: pointer;
}

.related-project.clickable:hover {
  background: rgba(0, 0, 0, 0.02);
  border-color: rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.related-project-info {
  height: 100%;
}

.line-clamp-2 {
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 版本历史样式 */
.version-history {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.version-item {
  background: rgba(var(--v-theme-surface), 0.5);
  border-radius: 8px;
  padding: 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.version-item:hover {
  background: rgba(var(--v-theme-surface), 0.8);
  border-color: rgba(0, 0, 0, 0.12);
}

.release-notes {
  border-top: 1px solid rgba(0, 0, 0, 0.08);
}

.border-t {
  border-top: 1px solid rgba(0, 0, 0, 0.08);
}

/* 音频播放器样式 */
.audio-player {
  background: rgba(var(--v-theme-surface), 0.5);
  border-radius: 8px;
  padding: 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
}

/* 响应式设计 */
@media (max-width: 960px) {
  .content-section,
  .info-card,
  .related-project,
  .version-item {
    padding: 16px;
  }

  .illustration-section {
    padding: 24px;
  }

  .audio-player {
    padding: 10px;
  }
}

/* 移动端优化 */
@media (max-width: 600px) {
  .project-detail-view {
    padding-top: 8px;
  }

  .project-header {
    padding-bottom: 12px;
  }
  
  /* 卡片内边距优化 */
  .content-section,
  .info-card {
    padding: 16px !important;
    border-radius: 12px;
  }
  
  /* 音频播放器优化 */
  .audio-player {
    padding: 12px !important;
  }

  /* 音频播放器控件优化 */
  .audio-player .d-flex.align-center {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .audio-player .flex-grow-1 {
    min-width: 100%;
    order: 2;
    margin-top: 8px;
  }
  
  .audio-player .v-btn {
    order: 1;
  }
  
  .audio-player span {
    order: 3;
    min-width: 100%;
    text-align: center;
    margin-top: 8px;
  }
  
  /* 列表项优化 */
  .v-list-item {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
  
  /* 版本历史优化 */
  .version-item {
    flex-direction: column;
    gap: 12px;
    padding: 12px !important;
  }

  .version-item>div:first-child {
    width: 100%;
  }

  .version-item>div:last-child {
    width: 100%;
    text-align: left;
  }
  
  /* 按钮优化 */
  .v-btn {
    min-height: 40px;
  }
  
  /* 创建者头像优化 */
  .info-card .v-avatar {
    width: 40px !important;
    height: 40px !important;
  }
  
  /* 标签间距优化 */
  .gap-2 {
    gap: 8px;
  }
  
  /* 相关项目网格优化 */
  .related-projects {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>
