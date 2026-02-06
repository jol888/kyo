<template>
  <div class="auth-callback-view">
    <v-container class="fill-height">
      <v-row justify="center" align="center">
        <v-col cols="12" sm="8" md="6" lg="4">
          <v-card class="pa-6 text-center">
            <!-- 加载状态 -->
            <div v-if="isLoading" class="py-8">
              <v-progress-circular indeterminate size="48" color="primary" />
              <p class="text-body-1 text-surface-variant mt-4">正在处理认证...</p>
            </div>

            <!-- 成功状态 -->
            <div v-else-if="isSuccess" class="py-8">
              <v-icon icon="mdi-check-circle" size="64" color="success" class="mb-4" />
              <h2 class="text-h5 font-weight-medium mb-2">登录成功</h2>
              <p class="text-body-1 text-surface-variant mb-6">正在跳转到首页...</p>
              <v-btn color="primary" @click="redirectToHome" rounded="lg">
                立即跳转
              </v-btn>
            </div>

            <!-- 错误状态 -->
            <div v-else class="py-8">
              <v-icon icon="mdi-alert-circle" size="64" color="error" class="mb-4" />
              <h2 class="text-h5 font-weight-medium mb-2">登录失败</h2>
              <p class="text-body-1 text-surface-variant mb-4">{{ errorMessage }}</p>
              <div class="d-flex justify-center gap-3">
                <v-btn color="primary" @click="retryLogin" rounded="lg">
                  重试登录
                </v-btn>
                <v-btn variant="outlined" @click="redirectToHome" rounded="lg">
                  返回首页
                </v-btn>
              </div>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/composables/useAuth'

const router = useRouter()
const authStore = useAuthStore()

const isLoading = ref(true)
const isSuccess = ref(false)
const errorMessage = ref('')

// 处理认证回调
const handleAuthCallback = async () => {
  try {
    // 从URL获取token
    const urlParams = new URLSearchParams(window.location.search)
    const token = urlParams.get('token')
    const error = urlParams.get('error')
    
    if (error) {
      throw new Error(`认证失败: ${error}`)
    }
    
    if (!token) {
      throw new Error('未收到认证令牌')
    }
    
    console.log('AuthCallbackView: Processing token:', token.substring(0, 20) + '...')
    
    // 设置token并等待用户信息获取完成
    const user = await authStore.setToken(token)
    
    if (!user) {
      throw new Error('无法获取用户信息')
    }
    
    console.log('AuthCallbackView: User authenticated:', user.username)
    
    isSuccess.value = true
    isLoading.value = false
    
    // 立即跳转到首页，确保状态已更新
    setTimeout(() => {
      redirectToHome()
    }, 1000)
    
  } catch (error: any) {
    console.error('Auth callback error:', error)
    errorMessage.value = error.message || '未知错误'
    isLoading.value = false
  }
}

// 重试登录
const retryLogin = () => {
  authStore.loginWithGitHub()
}

// 跳转到首页
const redirectToHome = () => {
  router.push('/')
}

// 生命周期
onMounted(() => {
  handleAuthCallback()
})
</script>

<style scoped>
.auth-callback-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f3ff 0%, #fef7ff 100%);
}

.fill-height {
  min-height: 100vh;
}

.gap-3 {
  gap: 12px;
}
</style>