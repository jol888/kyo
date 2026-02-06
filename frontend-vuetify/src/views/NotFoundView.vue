<template>
  <div class="not-found-view">
    <v-container class="text-center py-16">
      <!-- 错误代码 -->
      <div class="error-code mb-4">
        <span class="text-h1 font-weight-bold text-primary">4</span>
        <v-icon icon="mdi-emoticon-sad-outline" size="128" color="surface-variant" class="mx-4" />
        <span class="text-h1 font-weight-bold text-primary">4</span>
      </div>

      <!-- 错误标题 -->
      <h1 class="text-h3 font-weight-bold mb-4">页面未找到</h1>
      
      <!-- 错误描述 -->
      <p class="text-h6 text-surface-variant mb-8">
        抱歉，您访问的页面不存在或已被移除
      </p>

      <!-- 操作按钮 -->
      <div class="d-flex flex-wrap gap-4 justify-center mb-12">
        <v-btn
          color="primary"
          size="x-large"
          rounded="lg"
          @click="goHome"
        >
          <v-icon icon="mdi-home" class="mr-2" />
          返回首页
        </v-btn>
        <v-btn
          color="secondary"
          size="x-large"
          variant="outlined"
          rounded="lg"
          @click="goBack"
        >
          <v-icon icon="mdi-arrow-left" class="mr-2" />
          返回上一页
        </v-btn>
      </div>

      <!-- 搜索建议 -->
      <v-card class="mx-auto max-width-600 rounded-lg" color="surface">
        <v-card-text class="pa-6">
          <h3 class="text-h6 font-weight-medium mb-4">找不到页面？试试这些方法：</h3>
          <v-list>
            <v-list-item>
              <template v-slot:prepend>
                <v-icon icon="mdi-magnify" color="primary" />
              </template>
              <v-list-item-title class="text-body-1">
                使用搜索功能查找内容
              </v-list-item-title>
            </v-list-item>
            <v-list-item>
              <template v-slot:prepend>
                <v-icon icon="mdi-sitemap" color="secondary" />
              </template>
              <v-list-item-title class="text-body-1">
                浏览网站地图
              </v-list-item-title>
            </v-list-item>
            <v-list-item>
              <template v-slot:prepend>
                <v-icon icon="mdi-help-circle" color="success" />
              </template>
              <v-list-item-title class="text-body-1">
                查看帮助文档
              </v-list-item-title>
            </v-list-item>
            <v-list-item>
              <template v-slot:prepend>
                <v-icon icon="mdi-email" color="warning" />
              </template>
              <v-list-item-title class="text-body-1">
                联系管理员获取帮助
              </v-list-item-title>
            </v-list-item>
          </v-list>
        </v-card-text>
      </v-card>

      <!-- 热门链接 -->
      <div class="mt-12">
        <h3 class="text-h6 font-weight-medium mb-4">热门页面</h3>
        <div class="d-flex flex-wrap gap-3 justify-center">
          <v-btn
            v-for="link in popularLinks"
            :key="link.path"
            :to="link.path"
            color="surface"
            variant="outlined"
            rounded="lg"
          >
            {{ link.title }}
          </v-btn>
        </div>
      </div>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const popularLinks = [
  { path: '/', title: '首页' },
  { path: '/projects', title: '项目列表' },
  { path: '/add-project', title: '添加项目' },
  { path: '/login', title: '登录' },
  { path: '/my-projects', title: '我的项目' },
  { path: '/profile', title: '个人资料' }
]

const goHome = () => {
  router.push('/')
}

const goBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}
</script>

<style scoped>
.not-found-view {
  background: linear-gradient(135deg, #fef7ff 0%, #ffffff 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-code {
  display: flex;
  align-items: center;
  justify-content: center;
}

.max-width-600 {
  max-width: 600px;
}
</style>