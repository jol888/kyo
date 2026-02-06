<template>
  <v-app>
    <!-- 导航栏 -->
    <v-app-bar app color="surface" elevation="1">
      <v-container class="d-flex align-center">
        <!-- Logo -->
        <router-link to="/" class="d-flex align-center text-decoration-none">
          <v-icon icon="mdi-headset" color="primary" size="32" class="mr-3" />
          <div class="d-flex flex-column">
            <h1 class="text-h6 font-weight-bold" color="primary">LKYO</h1>
          </div>
          <v-chip size="small" color="primary" variant="flat" class="ml-3">Beta</v-chip>
        </router-link>

        <v-spacer />

        <!-- 右侧功能 -->
        <div class="d-flex align-center gap-3">
          <!-- 代理切换 -->
          <v-btn @click="toggleProxy" :color="useProxy ? 'primary' : 'default'" size="small" variant="flat" rounded="lg">
            <v-icon icon="mdi-connection" />
            <span class="ml-2">代理: {{ proxyStatusText }}</span>
          </v-btn>

          <!-- 用户状态 -->
          <template v-if="isAuthenticated">
            <!-- 添加项目按钮 -->
            <router-link v-if="isEmailVerified" to="/add-project">
              <v-btn color="success" size="small" variant="flat" rounded="lg">
                <v-icon icon="mdi-plus" />
                <span class="ml-2">添加项目</span>
              </v-btn>
            </router-link>

            <!-- 用户菜单 -->
            <v-menu>
              <template v-slot:activator="{ props }">
                <v-btn variant="text" v-bind="props" class="d-flex align-center">
                  <v-avatar size="36" :image="userAvatarUrl" class="border-2 border-primary mr-2" />
                  <div class="d-flex flex-column text-left">
                    <span class="text-caption font-weight-medium">{{ user?.username }}</span>
                    <span class="text-caption text-surface-variant">已登录</span>
                  </div>
                  <v-icon icon="mdi-chevron-down" class="ml-2" />
                </v-btn>
              </template>
              <v-list>
                <v-list-item to="/my-projects">
                  <template v-slot:prepend>
                    <v-icon icon="mdi-folder" />
                  </template>
                  <v-list-item-title>我的项目</v-list-item-title>
                </v-list-item>
                <v-list-item to="/profile">
                  <template v-slot:prepend>
                    <v-icon icon="mdi-account" />
                  </template>
                  <v-list-item-title>个人资料</v-list-item-title>
                </v-list-item>
                <v-divider />
                <v-list-item @click="logout" color="error">
                  <template v-slot:prepend>
                    <v-icon icon="mdi-logout" />
                  </template>
                  <v-list-item-title>退出登录</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </template>

          <!-- 登录按钮 -->
          <v-btn v-else color="primary" @click="loginWithGitHub" variant="flat" rounded="lg">
            <v-icon icon="mdi-github" />
            <span class="ml-2">GitHub 登录</span>
          </v-btn>
        </div>
      </v-container>
    </v-app-bar>

    <!-- 主内容 -->
    <v-main>
      <v-snackbar-queue :model-value="notifications" @update:modelValue="val => {notifications=val;console.log(val)}" location="top right">
      </v-snackbar-queue>
      <Suspense> 
        <router-view :key="$route.fullPath" />
      </Suspense>
    </v-main>

    <!-- 页脚 -->
    <v-footer app color="surface" class="border-t">
      <v-container>
        <div class="d-flex justify-space-between align-center">
          <div class="text-caption text-surface-variant">
            © 2024 虚拟歌手索引站. 为创作者打造的虚拟歌手平台
          </div>
          <div class="d-flex gap-4">
            <a href="#" class="text-caption text-surface-variant text-decoration-none">关于我们</a>
            <a href="#" class="text-caption text-surface-variant text-decoration-none">帮助文档</a>
            <a href="#" class="text-caption text-surface-variant text-decoration-none">隐私政策</a>
            <a href="#" class="text-caption text-surface-variant text-decoration-none">服务条款</a>
          </div>
        </div>
      </v-container>
    </v-footer>
  </v-app>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/useAuth'
import { useUi } from '@/composables/useUi'
import { watch, onMounted } from 'vue'

const {
  user,
  isAuthenticated,
  isEmailVerified,
  userAvatarUrl,
  loginWithGitHub,
  logout
} = useAuth()

const {
  useProxy,
  proxyStatusText,
  notifications,
  toggleProxy
} = useUi();

// 调试：监听认证状态变化
watch(isAuthenticated, (newVal, oldVal) => {
  console.log('App.vue: isAuthenticated changed:', {
    old: oldVal,
    new: newVal,
    timestamp: new Date().toISOString()
  })
})

// 组件挂载时检查状态
onMounted(() => {
  console.log('App.vue: Component mounted, auth state:', {
    isAuthenticated: isAuthenticated.value,
    userAvatarUrl: userAvatarUrl.value,
    timestamp: new Date().toISOString()
  })
})
</script>

<style scoped>
.gap-3 {
  gap: 12px;
}

.gap-4 {
  gap: 16px;
}

.border-2 {
  border-width: 2px;
  border-style: solid;
}
</style>
