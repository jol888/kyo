<template>
  <v-container class="login-view">
    <v-row align="center" justify="center" class="min-vh-100">
      <v-col cols="12" sm="10" md="8" lg="6" xl="4">
        <!-- 主登录卡片 -->
        <v-card class="pa-4 pa-md-8 rounded-lg" color="surface">
          <!-- Logo -->
          <div class="text-center mb-6 mb-md-8">
            <v-icon icon="mdi-headset" color="primary" size="48" size-md="64" class="mb-3 mb-md-4" />
            <h1 class="text-h4 text-md-h3 font-weight-bold mb-2">欢迎回来</h1>
            <p class="text-body-2 text-md-body-1 text-surface-variant mt-1 mt-md-2">
              登录虚拟歌手索引站，开始你的创作之旅
            </p>
          </div>

          <!-- GitHub登录按钮 -->
          <v-btn
            color="primary"
            size="large"
            size-md="x-large"
            block
            rounded="lg"
            @click="loginWithGitHub"
            :loading="isLoading"
            class="mb-4"
          >
            <v-icon icon="mdi-github" class="mr-2" />
            使用 GitHub 登录
          </v-btn>

          <!-- 分隔线 -->
          <div class="d-flex align-center my-4 my-md-6">
            <v-divider />
            <span class="mx-3 mx-md-4 text-caption text-surface-variant">或</span>
            <v-divider />
          </div>

          <!-- 其他登录方式 -->
          <div class="text-center">
            <p class="text-body-2 text-surface-variant mb-3 mb-md-4">
              目前仅支持 GitHub 登录
            </p>
            <p class="text-caption text-surface-variant">
              使用 GitHub 登录可以自动同步你的项目信息，
              并与其他创作者建立联系。
            </p>
          </div>

          <!-- 返回首页 -->
          <div class="text-center mt-6 mt-md-8">
            <router-link to="/" class="text-decoration-none">
              <v-btn variant="text" color="primary" size="small">
                <v-icon icon="mdi-arrow-left" class="mr-2" />
                返回首页
              </v-btn>
            </router-link>
          </div>
        </v-card>

        <!-- 特性说明 -->
        <v-card class="mt-4 mt-md-6 pa-4 pa-md-6 rounded-lg" color="surface">
          <h3 class="text-h6 font-weight-medium mb-3 mb-md-4">为什么使用 GitHub 登录？</h3>
          <v-list density="compact">
            <v-list-item 
              v-for="feature in features" 
              :key="feature.title"
              class="mb-2 mb-md-0"
            >
              <template v-slot:prepend>
                <v-icon :icon="feature.icon" :color="feature.color" size="small" />
              </template>
              <v-list-item-title class="text-body-2">
                {{ feature.title }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-caption text-surface-variant">
                {{ feature.description }}
              </v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'

const { loginWithGitHub } = useAuth()
const isLoading = ref(false)

const features = [
  {
    icon: 'mdi-github',
    color: 'primary',
    title: '项目同步',
    description: '自动同步你的GitHub项目信息，无需手动输入'
  },
  {
    icon: 'mdi-shield-check',
    color: 'success',
    title: '安全可靠',
    description: '使用GitHub OAuth认证，保护你的账户安全'
  },
  {
    icon: 'mdi-account-group',
    color: 'secondary',
    title: '社区连接',
    description: '与其他GitHub用户建立联系，发现更多创作者'
  },
  {
    icon: 'mdi-star',
    color: 'warning',
    title: '项目展示',
    description: '展示你的GitHub项目，获得更多关注和Star'
  }
]

</script>

<style scoped>
.login-view {
  background: linear-gradient(135deg, #fef7ff 0%, #ffffff 100%);
}

.min-vh-100 {
  min-height: 100vh;
}

/* 移动端优化 */
@media (max-width: 600px) {
  .login-view {
    padding-top: 16px;
    padding-bottom: 16px;
  }
  
  /* 卡片优化 */
  .v-card.pa-4 {
    padding: 20px !important;
    border-radius: 16px;
  }
  
  /* 特性说明卡片优化 */
  .v-card.pa-4:last-child {
    padding: 16px !important;
  }
  
  /* 列表项优化 */
  .v-list-item {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
  
  /* 按钮优化 */
  .v-btn {
    min-height: 48px;
  }
  
  /* 分隔线优化 */
  .d-flex.align-center {
    margin-top: 20px !important;
    margin-bottom: 20px !important;
  }
  
  /* 图标优化 */
  .v-icon {
    font-size: 1.5rem !important;
  }
}
</style>