<template>
  <div class="project-detail-view">
    <!-- 项目头部信息 -->
    <v-container class="py-6">
      <div class="project-header">
        <div class="d-flex justify-space-between align-start mb-4">
          <div>
            <h1 class="text-h3 font-weight-bold mb-2">{{ data.project.name }}</h1>
            <p class="text-body-1 text-surface-variant mb-4">{{ data.project.description }}</p>

            <div class="d-flex flex-wrap ga-3 align-center mb-4">
              <v-chip :color="getTypeColor(data.project.vocaloid_yaml.vocab_type)" label>
                {{ data.project.vocaloid_yaml.vocab_type }}
              </v-chip>
              <v-divider vertical thickness="2"></v-divider>
              <div class="d-flex align-center">
                <v-icon icon="mdi-heart" color="warning" class="mr-1" />
                <span class="text-h6 font-weight-bold">{{ formatNumber(data.project.like_count) }}</span>
              </div>
              <v-divider vertical thickness="2"></v-divider>
              <div class="d-flex align-center">
                <v-icon icon="mdi-translate" color="secondary" class="mr-1" />
                <span class="text-body-1">{{ data.project.vocaloid_yaml.languages.join(', ') }}</span>
              </div>
              <v-divider vertical thickness="2"></v-divider>
              <div class="d-flex align-center">
                <v-icon icon="mdi-license" color="success" class="mr-1" />
                <span class="text-body-1">{{ data.project.vocaloid_yaml.license.type }}</span>
              </div>
            </div>
          </div>

          <div class="d-flex flex-column gap-2">
            <v-btn color="primary" size="small" variant="outlined" @click="openGitHub">
              <v-icon icon="mdi-github" class="mr-2" />
              访问GitHub
            </v-btn>
            <v-btn color="secondary" size="small" variant="text" @click="copyGitHubUrl">
              <v-icon icon="mdi-content-copy" class="mr-2" />
              复制链接
            </v-btn>
          </div>
        </div>
      </div>
    </v-container>

    <!-- 项目内容区域 -->
    <v-container>
      <v-row>
        <!-- 左侧：详细描述和内容 -->
        <v-col cols="12" md="8">
          <!-- 详细描述 -->
          <div class="content-section mb-6">
            <h2 class="text-h5 font-weight-bold mb-4">项目详情</h2>
            <vue-markdown class="text-body-1 text-surface-variant content-text markdown-body" :source="data.project.vocaloid_yaml.description">
            </vue-markdown>
          </div>

          <!-- 功能特性 -->
          <!-- <div class="content-section mb-6">
            <h2 class="text-h5 font-weight-bold mb-4">功能特性</h2>
            <v-list class="surface" density="compact">
              <v-list-item v-for="feature in features" :key="feature">
                <template v-slot:prepend>
                  <v-icon icon="mdi-check-circle" color="success" size="18" />
                </template>
                <v-list-item-title class="text-body-2">
                  {{ feature }}
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </div> -->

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

        <!-- 右侧：核心功能和项目信息 -->
        <v-col cols="12" md="4">
          <!-- 下载最新版本 -->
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
const data = ref<ProjectDetailResponse>({
  "project": {
    "id": "567bbb8e-f346-4b7c-8f43-c52a3acbe5a1",
    "user_id": "e8ebd5ff-121b-4cbf-955a-8cbdff72cbf2",
    "name": "正在获取",
    "description": "11",
    "github_owner": "jol888",
    "github_repo": "test_utau",
    "github_branch": "main",
    "vocaloid_yaml": {
      "name": "祐雪",
      "tags": ["清澈音色", "高音稳定", "情感丰富", "多语种支持"],
      "links": {
        "tutorial": "https://docs.star-voice.com/tutorial",
        "community": "https://discord.gg/starvoice",
        "demo_video": "https://www.bilibili.com/video/BV1xxx",
        "documentation": "https://docs.star-voice.com"
      },
      "notes": "## 使用提示：\n\n1. 建议使用C6以下的音域以获得最佳效果\n2. 情感参数调整范围：0.0-1.0\n3. 最新更新修复了某些辅音发音问题\n\n## 技术支持：\n如有问题请在GitHub提交Issue.\n",
      "style": ["流行", "古风", "电子", "动漫"],
      "gender": "female",
      "source": "xhze_",
      "contact": { "email": "xhzeww@gmail.com" },
      "creator": "星辰音乐工作室",
      "license": {
        "type": "CC-BY-NC-SA-4.0",
        "terms": "# 星语声库使用协议\n\n1. **非商业使用**：可自由用于非商业目的的音乐创作和分享\n2. **署名要求**：使用时必须注明\"声源：星语 by 星辰音乐工作室\"\n3. **相同方式共享**：基于本声库的二次创作需采用相同协议分享\n4. **禁止行为**：禁止用于政治、暴力、色情等违法或不道德内容\n\n完整协议请访问：https://star-voice.com/license\n",
        "share_alike": true,
        "commercial_allowed": false,
        "attribution_required": true,
        "modifications_allowed": true
      },
      "summary": "祐雪是一个不存在的虚拟歌姬，用来演示配置文件的写法。",
      "version": "1.2.3-beta",
      "languages": ["zh-CN", "zh-TW", "en-US", "ja-JP"],
      "vocab_type": "歌唱+语音合成",
      "description": "# 祐雪声库详细介绍\n\n**祐雪**是一个不存在的虚拟歌姬，基于专业歌手\"xhze_\"的声音样本训练而成。\n\n## 主要特点：\n- **音色清澈**：具有甜美清澈的滚木音色，适合多种音乐风格\n- **表现力丰富**：不支持情感参数调节，也不能实现细腻的情感表达\n- **高音稳定**：在高音区保持与低音一致的稳定性和延展性\n\n## 适用场景：\n- 流行歌曲制作\n- 古风音乐创作\n- 游戏/动漫配乐\n- 内容创作配乐\n",
      "contributors": ["李乐", "王音", "张韵", "陈律"],
      "release_date": "2024-03-15",
      "requirements": {
        "hardware": "建议使用16GB以上内存，NVIDIA GTX 1060以上显卡",
        "software": ["DiffSinger", "OpenUTAU", "ACE Studio"],
        "dependencies": ["torch>=1.12.0", "numpy>=1.21.0", "librosa>=0.9.0"]
      },
      "acknowledgements": [
        "感谢声源提供者 xhze_ 老师的专业录音",
        "感谢开源社区提供的训练工具",
        "感谢所有测试用户的反馈与建议"
      ],
      "technical_details": {
        "format": "pth",
        "bit_depth": 24,
        "framework": "PyTorch",
        "parameters": 50000000,
        "sample_rate": 44100,
        "training_data": "使用超过0小时的纯净人声数据训练，包含多种风格和语言。\n数据经过严格的降噪和均衡处理，确保音质一致性。\n"
      }
    },
    "is_public": true,
    "is_archived": false,
    "last_indexed_at": "2026-02-05T10:02:22.404Z",
    "indexing_status": "success",
    "indexing_error": null,
    "view_count": 2,
    "like_count": 0,
    "created_at": "2026-02-05T10:02:22.405Z",
    "updated_at": "2026-02-05T10:15:10.782Z",
    "creator_username": "jol888",
    "creator_avatar": "https://avatars.githubusercontent.com/u/50256997?v=4",
    "favorite_count": 0,
    "version_count": 1,
    "is_favorite": false
  },
  "latest_version": {
    "id": "696c6bd6-0d18-4d9c-bd67-12fdc0ad34bd",
    "project_id": "567bbb8e-f346-4b7c-8f43-c52a3acbe5a1",
    "tag_name": "v0.0.0",
    "release_name": "0.0.0",
    "release_notes": null,
    "release_url": "https://github.com/jol888/test_utau/releases/tag/v0.0.0",
    "published_at": "2026-02-04T05:54:55.000Z",
    "assets": [
      {
        "id": 350420728,
        "name": "12.-.flac",
        "size": 34335953,
        "content_type": "audio/flac",
        "download_count": 0,
        "browser_download_url": "https://github.com/jol888/test_utau/releases/download/v0.0.0/12.-.flac"
      },
      {
        "id": 350420883,
        "name": "OpenUtau-linux-x64.zip",
        "size": 97610140,
        "content_type": "application/zip",
        "download_count": 0,
        "browser_download_url": "https://github.com/jol888/test_utau/releases/download/v0.0.0/OpenUtau-linux-x64.zip"
      }
    ],
    "model_asset_name": "OpenUtau-linux-x64.zip",
    "model_asset_url": "https://github.com/jol888/test_utau/releases/download/v0.0.0/OpenUtau-linux-x64.zip",
    "model_asset_size": 97610140,
    "audio_asset_name": "12.-.flac",
    "audio_asset_url": "https://github.com/jol888/test_utau/releases/download/v0.0.0/12.-.flac",
    "audio_asset_size": 34335953,
    "avatar_asset_url": null,
    "readme_content": "# test_utau\ngithub discription\n",
    "created_at": "2026-02-05T10:02:22.425Z",
    "updated_at": "2026-02-05T10:02:22.425Z"
  },
  "tags": [
    {
      "id": "11c57ece-c000-4e6e-8b55-e18cbd55a1a2",
      "name": "清澈音色",
      "description": "Tag for 清澈音色",
      "color": "#6B7280",
      "created_at": "2026-02-05T09:54:15.160Z"
    },
    {
      "id": "7132f191-a188-4f02-831e-e4e0a7384be8",
      "name": "高音稳定",
      "description": "Tag for 高音稳定",
      "color": "#6B7280",
      "created_at": "2026-02-05T09:54:15.181Z"
    },
    {
      "id": "a572f1da-c7b3-494b-bde7-6a8fc41a9a1d",
      "name": "情感丰富",
      "description": "Tag for 情感丰富",
      "color": "#6B7280",
      "created_at": "2026-02-05T09:54:15.196Z"
    },
    {
      "id": "6b467ed1-dc09-4a90-a8a6-bb0fcb7460cb",
      "name": "多语种支持",
      "description": "Tag for 多语种支持",
      "color": "#6B7280",
      "created_at": "2026-02-05T09:54:15.212Z"
    }
  ]
})

// 版本数据（模拟后端API返回）
const versions = ref<Version[]>([{"id":"696c6bd6-0d18-4d9c-bd67-12fdc0ad34bd","project_id":"567bbb8e-f346-4b7c-8f43-c52a3acbe5a1","tag_name":"v0.0.0","release_name":"0.0.0","release_notes":null,"release_url":"https://github.com/jol888/test_utau/releases/tag/v0.0.0","published_at":"2026-02-04T05:54:55.000Z","assets":[{"id":350420728,"name":"12.-.flac","size":34335953,"content_type":"audio/flac","download_count":0,"browser_download_url":"https://github.com/jol888/test_utau/releases/download/v0.0.0/12.-.flac"},{"id":350420883,"name":"OpenUtau-linux-x64.zip","size":97610140,"content_type":"application/zip","download_count":0,"browser_download_url":"https://github.com/jol888/test_utau/releases/download/v0.0.0/OpenUtau-linux-x64.zip"}],"model_asset_name":"OpenUtau-linux-x64.zip","model_asset_url":"https://github.com/jol888/test_utau/releases/download/v0.0.0/OpenUtau-linux-x64.zip","model_asset_size":97610140,"audio_asset_name":"12.-.flac","audio_asset_url":"https://github.com/jol888/test_utau/releases/download/v0.0.0/12.-.flac","audio_asset_size":34335953,"avatar_asset_url":null,"readme_content":"# test_utau\ngithub discription\n","created_at":"2026-02-05T10:02:22.425Z","updated_at":"2026-02-05T10:02:22.425Z"}])

if (typeof route.params.id === 'string') {
  data.value = await projectApi.getProjectById(route.params.id).then(res => res.data)
}
else {
  data.value = await projectApi.getProjectById(route.params.id[0]).then(res => res.data)
}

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

@media (max-width: 600px) {
  .related-projects {
    grid-template-columns: 1fr;
  }

  .project-header {
    flex-direction: column;
    gap: 16px;
  }

  .project-header>div:first-child {
    width: 100%;
  }

  .project-header>div:last-child {
    width: 100%;
    flex-direction: row;
    justify-content: flex-start;
  }

  .version-item {
    flex-direction: column;
    gap: 12px;
  }

  .version-item>div:first-child {
    width: 100%;
  }

  .version-item>div:last-child {
    width: 100%;
    text-align: left;
  }
}
</style>
