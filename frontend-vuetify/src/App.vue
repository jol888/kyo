<template>
  <v-app>
    <!-- 导航栏 -->
    <v-app-bar app color="surface" elevation="1">
      <v-container class="d-flex align-center px-3 px-sm-4">
        <!-- Logo -->
        <router-link to="/" class="d-flex align-center text-decoration-none">
          <v-icon icon="mdi-headset" color="primary" size="28" size-md="32" class="mr-2 mr-md-3" />
          <div class="d-flex flex-column">
            <h1 class="text-subtitle-1 text-md-h6 font-weight-bold" color="primary">LKYO</h1>
          </div>
          <v-chip size="x-small" size-md="small" color="primary" variant="flat" class="ml-2 ml-md-3">Beta</v-chip>
        </router-link>

        <v-spacer />

        <!-- 右侧功能 -->
        <div class="d-flex align-center gap-2 gap-md-3">
          <!-- 代理切换（移动端只显示图标） -->
          <v-btn 
            @click="toggleProxy" 
            :color="useProxy ? 'primary' : 'default'" 
            size="small" 
            variant="flat" 
            rounded="lg"
            class="d-none d-md-flex"
          >
            <v-icon icon="mdi-connection" />
            <span class="ml-2">代理: {{ proxyStatusText }}</span>
          </v-btn>
          
          <!-- 移动端代理切换图标 -->
          <v-btn 
            @click="toggleProxy" 
            :color="useProxy ? 'primary' : 'default'" 
            size="small" 
            variant="flat" 
            icon
            class="d-md-none"
          >
            <v-icon icon="mdi-connection" />
          </v-btn>

          <!-- 用户状态 -->
          <template v-if="isAuthenticated">
            <!-- 添加项目按钮（移动端只显示图标） -->
            <router-link v-if="isEmailVerified" to="/add-project">
              <v-btn 
                color="success" 
                size="small" 
                variant="flat" 
                rounded="lg"
                class="d-none d-md-flex"
              >
                <v-icon icon="mdi-plus" />
                <span class="ml-2">添加项目</span>
              </v-btn>
              
              <!-- 移动端添加项目图标 -->
              <v-btn 
                color="success" 
                size="small" 
                variant="flat" 
                icon
                class="d-md-none"
              >
                <v-icon icon="mdi-plus" />
              </v-btn>
            </router-link>

            <!-- 用户菜单 -->
            <v-menu>
              <template v-slot:activator="{ props }">
                <v-btn variant="text" v-bind="props" class="d-flex align-center">
                  <!-- 移动端只显示头像 -->
                  <v-avatar 
                    size="32" 
                    size-md="36" 
                    :image="userAvatarUrl" 
                    class="border-2 border-primary"
                  />
                  <!-- 桌面端显示用户名 -->
                  <div class="d-none d-md-flex flex-column text-left ml-2">
                    <span class="text-caption font-weight-medium">{{ user?.username }}</span>
                    <span class="text-caption text-surface-variant">已登录</span>
                  </div>
                  <v-icon icon="mdi-chevron-down" class="d-none d-md-block ml-2" />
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
          <template v-else>
            <!-- 登录按钮 -->
            <v-btn 
              color="primary" 
              @click="loginWithGitHub" 
              variant="flat" 
              rounded="lg"
              size="small"
              class="d-none d-md-flex"
            >
              <v-icon icon="mdi-github" />
              <span class="ml-2">GitHub 登录</span>
            </v-btn>
          </template>
          
          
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
      <v-container class="px-3 px-sm-4">
        <div class="d-flex flex-column flex-md-row justify-space-between align-center gap-3">
          <div class="text-caption text-surface-variant text-center text-md-left">
            © 2024 虚拟歌手索引站. 为创作者打造的虚拟歌手平台
          </div>
          <div class="d-flex flex-wrap justify-center gap-3 gap-md-4">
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
.gap-2 {
  gap: 8px;
}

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

/* 移动端优化 */
@media (max-width: 600px) {
  /* 导航栏按钮优化 */
  .v-btn {
    min-width: 40px !important;
    min-height: 40px !important;
  }
  
  /* 页脚链接优化 */
  .text-caption {
    font-size: 0.75rem !important;
  }
  
  /* 主内容区域优化 */
  .v-main {
    padding-top: 64px !important;
    padding-bottom: 56px !important;
  }
  
  /* 通知位置优化 */
  .v-snackbar-queue {
    top: 72px !important;
    right: 8px !important;
  }
}
</style>
