<template>
  <div class="projects-view">
    <!-- 页面标题和搜索 -->
    <v-container class="py-8">
      <div class="d-flex flex-column flex-md-row justify-space-between align-start align-md-center mb-8">
        <div>
          <h1 class="text-h3 font-weight-bold mb-2">虚拟歌手项目</h1>
          <p class="text-body-1 text-surface-variant">
            发现全球优秀的虚拟歌手项目，包括声库、工具、插件等
          </p>
        </div>
        <router-link v-if="isAuthenticated && isEmailVerified" to="/add-project">
          <v-btn color="success" size="large" rounded="lg">
            <v-icon icon="mdi-plus" class="mr-2" />
            添加项目
          </v-btn>
        </router-link>
      </div>

      <!-- 搜索和筛选 -->
      <v-card class="pa-6 rounded-lg mb-8" color="surface">
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="searchQuery"
              label="搜索项目"
              placeholder="输入项目名称、描述或标签"
              variant="outlined"
              prepend-inner-icon="mdi-magnify"
              clearable
              @update:model-value="handleSearch"
            />
          </v-col>
          <v-col cols="12" md="6">
            <div class="d-flex gap-3">
              <v-select
                v-model="selectedCategory"
                label="分类"
                :items="categoryOptions"
                variant="outlined"
                clearable
                density="compact"
                @update:model-value="handleFilterChange"
              />
              <v-select
                v-model="selectedLanguage"
                label="语言"
                :items="languageOptions"
                variant="outlined"
                clearable
                density="compact"
                @update:model-value="handleFilterChange"
              />
              <v-select
                v-model="sortBy"
                label="排序"
                :items="sortOptions"
                variant="outlined"
                density="compact"
                @update:model-value="handleSortChange"
              />
              <!-- 视图切换按钮 -->
              <v-btn-toggle
                v-model="viewMode"
                mandatory
                density="compact"
                variant="outlined"
                divided
              >
                <v-btn value="grid" size="small">
                  <v-icon icon="mdi-view-grid" />
                </v-btn>
                <v-btn value="list" size="small">
                  <v-icon icon="mdi-view-list" />
                </v-btn>
              </v-btn-toggle>
            </div>
          </v-col>
        </v-row>

        <!-- 标签筛选 -->
        <div class="mt-6">
          <h3 class="text-h6 font-weight-medium mb-4">热门标签</h3>
          <div class="d-flex flex-wrap gap-2">
            <v-chip
              v-for="tag in popularTags"
              :key="tag"
              @click="toggleTag(tag)"
              :color="selectedTags.includes(tag) ? 'primary' : 'default'"
              :variant="selectedTags.includes(tag) ? 'flat' : 'outlined'"
              size="large"
              class="cursor-pointer"
            >
              {{ tag }}
            </v-chip>
          </div>
        </div>
      </v-card>
    </v-container>

    <!-- 项目列表 -->
    <v-container>
      <!-- 加载状态 -->
      <div v-if="isLoading" class="text-center py-12">
        <v-progress-circular indeterminate size="64" color="primary" />
        <p class="text-body-1 text-surface-variant mt-4">加载项目中...</p>
      </div>

      <!-- 空状态 -->
      <div v-else-if="filteredProjects.length === 0" class="text-center py-12">
        <v-icon icon="mdi-folder-open-outline" size="96" color="surface-variant" class="mb-4" />
        <h2 class="text-h5 font-weight-medium mb-2">没有找到项目</h2>
        <p class="text-body-1 text-surface-variant mb-6">
          {{ searchQuery ? `没有找到包含"${searchQuery}"的项目` : '暂时没有项目，快来添加第一个吧！' }}
        </p>
        <v-btn color="primary" rounded="lg" @click="clearFilters">
          清除筛选条件
        </v-btn>
      </div>

      <!-- 网格视图 -->
      <v-row v-else-if="viewMode === 'grid'">
        <v-col
          cols="12"
          sm="6"
          md="4"
          lg="3"
          v-for="project in paginatedProjects"
          :key="project.id"
        >
          <v-card class="rounded-lg h-100" color="surface" @click="navigateToProject(project.id)">
            <!-- 项目图片 -->
            <div class="project-image-container">
              <v-img
                :src="project.image"
                :alt="project.name"
                height="160"
                cover
                class="rounded-t-lg"
              />
              <!-- 项目类型标签 -->
              <v-chip
                size="small"
                :color="getTypeColor(project.type)"
                class="absolute top-4 left-4"
              >
                {{ project.type }}
              </v-chip>
              <!-- Star数量 -->
              <div class="absolute top-4 right-4 d-flex align-center bg-surface rounded-pill px-3 py-1">
                <v-icon icon="mdi-star" size="16" color="warning" class="mr-1" />
                <span class="text-caption font-weight-medium">{{ formatNumber(project.stars) }}</span>
              </div>
            </div>

            <!-- 项目信息 -->
            <v-card-text class="pa-4">
              <h3 class="text-h6 font-weight-bold mb-2 line-clamp-2">
                {{ project.name }}
              </h3>
              <p class="text-body-2 text-surface-variant mb-4 line-clamp-3">
                {{ project.description }}
              </p>

              <!-- 标签 -->
              <div class="d-flex flex-wrap gap-1 mb-4">
                <v-chip
                  v-for="tag in project.tags.slice(0, 3)"
                  :key="tag"
                  size="x-small"
                  variant="outlined"
                >
                  {{ tag }}
                </v-chip>
                <v-chip
                  v-if="project.tags.length > 3"
                  size="x-small"
                  variant="text"
                >
                  +{{ project.tags.length - 3 }}
                </v-chip>
              </div>

              <!-- 创建者信息 -->
              <div class="d-flex align-center justify-space-between">
                <div class="d-flex align-center">
                  <v-avatar size="32" :image="project.creatorAvatar" class="mr-2" />
                  <div>
                    <div class="text-caption font-weight-medium">{{ project.creator }}</div>
                    <div class="text-caption text-surface-variant">{{ formatDate(project.createdAt) }}</div>
                  </div>
                </div>
                <v-icon icon="mdi-chevron-right" color="surface-variant" />
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- 列表视图 -->
      <div v-else class="list-view">
        <v-card class="rounded-lg mb-4" color="surface" v-for="project in paginatedProjects" :key="project.id" @click="navigateToProject(project.id)">
          <v-row no-gutters>
            <v-col cols="12" md="3">
              <v-img
                :src="project.image"
                :alt="project.name"
                height="160"
                cover
                class="rounded-t-lg rounded-md-0"
              />
            </v-col>
            <v-col cols="12" md="9">
              <v-card-text class="pa-4">
                <div class="d-flex justify-space-between align-start mb-3">
                  <div>
                    <h3 class="text-h6 font-weight-bold mb-2">{{ project.name }}</h3>
                    <v-chip size="small" :color="getTypeColor(project.type)" class="mr-2">
                      {{ project.type }}
                    </v-chip>
                    <v-chip size="small" variant="outlined" class="mr-2">
                      {{ project.language }}
                    </v-chip>
                    <div class="d-flex align-center mt-2">
                      <v-icon icon="mdi-star" size="16" color="warning" class="mr-1" />
                      <span class="text-caption font-weight-medium">{{ formatNumber(project.stars) }}</span>
                    </div>
                  </div>
                  <v-icon icon="mdi-chevron-right" color="surface-variant" />
                </div>
                
                <p class="text-body-2 text-surface-variant mb-4">
                  {{ project.description }}
                </p>

                <!-- 标签 -->
                <div class="d-flex flex-wrap gap-1 mb-4">
                  <v-chip
                    v-for="tag in project.tags.slice(0, 5)"
                    :key="tag"
                    size="x-small"
                    variant="outlined"
                  >
                    {{ tag }}
                  </v-chip>
                  <v-chip
                    v-if="project.tags.length > 5"
                    size="x-small"
                    variant="text"
                  >
                    +{{ project.tags.length - 5 }}
                  </v-chip>
                </div>

                <!-- 创建者信息 -->
                <div class="d-flex align-center">
                  <v-avatar size="32" :image="project.creatorAvatar" class="mr-2" />
                  <div>
                    <div class="text-caption font-weight-medium">{{ project.creator }}</div>
                    <div class="text-caption text-surface-variant">{{ formatDate(project.createdAt) }}</div>
                  </div>
                </div>
              </v-card-text>
            </v-col>
          </v-row>
        </v-card>
      </div>

      <!-- 分页 -->
      <div v-if="filteredProjects.length > 0" class="d-flex justify-center mt-8">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="7"
          rounded="circle"
          color="primary"
        />
      </div>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
// import { useUi } from '@/composables/useUi'

const router = useRouter()
const { isAuthenticated, isEmailVerified } = useAuth()
// const { showError } = useUi()

// 搜索和筛选
const searchQuery = ref('')
const selectedCategory = ref('')
const selectedLanguage = ref('')
const selectedTags = ref<string[]>([])
const sortBy = ref('stars-desc')
const viewMode = ref<'grid' | 'list'>('grid')
const currentPage = ref(1)
const itemsPerPage = 12
const isLoading = ref(false)

// 选项
const categoryOptions = [
  '声库',
  '工具',
  '插件',
  '教程',
  '数据集',
  '其他'
]

const languageOptions = [
  '中文',
  '日语',
  '英语',
  '韩语',
  '西班牙语',
  '法语',
  '多语言'
]

const sortOptions = [
  { title: 'Star数降序', value: 'stars-desc' },
  { title: 'Star数升序', value: 'stars-asc' },
  { title: '最新创建', value: 'created-desc' },
  { title: '最早创建', value: 'created-asc' },
  { title: '名称A-Z', value: 'name-asc' },
  { title: '名称Z-A', value: 'name-desc' }
]

const popularTags = [
  'Vocaloid',
  'UTAU',
  'CeVIO',
  'Synthesizer V',
  'AI歌声合成',
  '初音未来',
  '镜音铃',
  '巡音流歌',
  '歌声合成',
  '音乐制作',
  '开源',
  '中文声库'
]

// 模拟项目数据
const projects = ref([
  {
    id: 1,
    name: '初音未来 V4X',
    type: '声库',
    description: '经典的虚拟歌手声库，支持多种语言和音色变化，广泛应用于音乐创作。',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    creator: 'Crypton Future Media',
    creatorAvatar: 'https://avatars.githubusercontent.com/u/1234567?v=4',
    stars: 12345,
    tags: ['Vocaloid', '初音未来', '声库', '日语', '英语'],
    language: '多语言',
    category: '声库',
    createdAt: '2023-01-15'
  },
  {
    id: 2,
    name: 'Synthesizer V AI',
    type: '工具',
    description: '基于AI的歌声合成引擎，提供高质量的歌声合成效果，支持多种语言。',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    creator: 'Dreamtonics',
    creatorAvatar: 'https://avatars.githubusercontent.com/u/2345678?v=4',
    stars: 9876,
    tags: ['Synthesizer V', 'AI歌声合成', '工具', '多语言'],
    language: '多语言',
    category: '工具',
    createdAt: '2023-03-20'
  },
  {
    id: 3,
    name: 'UTAU 中文声库',
    type: '声库',
    description: '开源的歌声合成软件UTAU的中文声库集合，包含多种音色和风格。',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    creator: 'UTAU社区',
    creatorAvatar: 'https://avatars.githubusercontent.com/u/3456789?v=4',
    stars: 5432,
    tags: ['UTAU', '中文声库', '开源', '歌声合成'],
    language: '中文',
    category: '声库',
    createdAt: '2023-05-10'
  },
  {
    id: 4,
    name: 'CeVIO Creative Studio',
    type: '工具',
    description: '专业的歌声合成软件，支持高质量的歌声合成和语音合成功能。',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    creator: 'CeVIO',
    creatorAvatar: 'https://avatars.githubusercontent.com/u/4567890?v=4',
    stars: 4321,
    tags: ['CeVIO', '工具', '歌声合成', '语音合成'],
    language: '日语',
    category: '工具',
    createdAt: '2023-02-28'
  },
  {
    id: 5,
    name: 'Vocaloid 5 Editor',
    type: '工具',
    description: 'Vocaloid 5的编辑器软件，提供强大的音乐制作和歌声编辑功能。',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    creator: 'Yamaha',
    creatorAvatar: 'https://avatars.githubusercontent.com/u/5678901?v=4',
    stars: 3210,
    tags: ['Vocaloid', '工具', '音乐制作', '编辑器'],
    language: '多语言',
    category: '工具',
    createdAt: '2023-04-15'
  },
  {
    id: 6,
    name: '镜音铃·连 V4X',
    type: '声库',
    description: '镜音双子的最新声库版本，支持更加自然的歌声合成效果。',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    creator: 'Crypton Future Media',
    creatorAvatar: 'https://avatars.githubusercontent.com/u/1234567?v=4',
    stars: 8765,
    tags: ['Vocaloid', '镜音铃', '镜音连', '声库', '日语'],
    language: '日语',
    category: '声库',
    createdAt: '2023-06-01'
  }
])

// 计算属性
const filteredProjects = computed(() => {
  let result = [...projects.value]

  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(project =>
      project.name.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query) ||
      project.tags.some(tag => tag.toLowerCase().includes(query))
    )
  }

  // 分类过滤
  if (selectedCategory.value) {
    result = result.filter(project => project.category === selectedCategory.value)
  }

  // 语言过滤
  if (selectedLanguage.value) {
    result = result.filter(project => project.language === selectedLanguage.value)
  }

  // 标签过滤
  if (selectedTags.value.length > 0) {
    result = result.filter(project =>
      selectedTags.value.every(tag => project.tags.includes(tag))
    )
  }

  // 排序
  result.sort((a, b) => {
    switch (sortBy.value) {
      case 'stars-desc':
        return b.stars - a.stars
      case 'stars-asc':
        return a.stars - b.stars
      case 'created-desc':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'created-asc':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      case 'name-asc':
        return a.name.localeCompare(b.name)
      case 'name-desc':
        return b.name.localeCompare(a.name)
      default:
        return 0
    }
  })

  return result
})

const totalPages = computed(() => {
  return Math.ceil(filteredProjects.value.length / itemsPerPage)
})

const paginatedProjects = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredProjects.value.slice(start, end)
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

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleFilterChange = () => {
  currentPage.value = 1
}

const handleSortChange = () => {
  currentPage.value = 1
}

const toggleTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag)
  if (index === -1) {
    selectedTags.value.push(tag)
  } else {
    selectedTags.value.splice(index, 1)
  }
  currentPage.value = 1
}

const clearFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = ''
  selectedLanguage.value = ''
  selectedTags.value = []
  sortBy.value = 'stars-desc'
  currentPage.value = 1
}

const navigateToProject = (projectId: number) => {
  router.push(`/projects/${projectId}`)
}

// 生命周期
onMounted(() => {
  // 模拟加载
  isLoading.value = true
  setTimeout(() => {
    isLoading.value = false
  }, 500)
})
</script>

<style scoped>
.projects-view {
  background: linear-gradient(180deg, #fef7ff 0%, #ffffff 100%);
}

.project-image-container {
  position: relative;
}

.absolute {
  position: absolute;
}

.top-4 {
  top: 16px;
}

.left-4 {
  left: 16px;
}

.right-4 {
  right: 16px;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cursor-pointer {
  cursor: pointer;
}

.h-100 {
  height: 100%;
}
</style>
