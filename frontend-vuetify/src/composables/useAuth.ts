import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { useRouter } from 'vue-router'
import { authApi } from '@/utils/api'

// 用户类型定义
interface User {
  id: string
  username: string
  email: string
  avatar_url: string
  email_verified: boolean
  github_id?: string
  is_admin: boolean
  created_at: string
}

// 认证状态存储
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))
  const isLoading = ref(false)
  const isInitialized = ref(false)
  const router = useRouter()

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isEmailVerified = computed(() => user.value?.email_verified || false)
  const userAvatarUrl = computed(() => {
    const avatar = user.value?.avatar_url
    // 如果avatar_url为空或无效，使用默认头像
    if (!avatar || avatar.trim() === '') {
      return 'https://avatars.githubusercontent.com/u/583231?v=4' // GitHub默认头像
    }
    return avatar
  })

  // 从localStorage加载用户信息
  const loadUserFromStorage = () => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        user.value = JSON.parse(storedUser)
        console.log('loadUserFromStorage: User loaded from localStorage:', user.value?.username)
      } catch (error) {
        console.error('Failed to parse stored user:', error)
        localStorage.removeItem('user')
      }
    }
  }

  // 初始化用户信息
  const initUser = async () => {
    if (!token.value) {
      console.log('initUser: No token available')
      return null
    }
    
    console.log('initUser: Initializing user with token:', token.value.substring(0, 20) + '...')
    
    try {
      const response = await authApi.getCurrentUser()
      console.log('initUser: User data received:', response.data)
      user.value = response.data.user
      
      // 保存用户信息到localStorage
      localStorage.setItem('user', JSON.stringify(response.data.user))
      console.log('initUser: User saved to localStorage:', user.value?.username)
      
      return response.data.user
    } catch (error: any) {
      console.error('initUser: Failed to initialize user:', error)
      console.error('initUser: Error details - status:', error.status, 'message:', error.message)
      
      // 如果token无效，清除所有存储
      if (error.status === 401) {
        console.log('initUser: Token is invalid, clearing storage...')
        logout()
      }
      return null
    }
  }

  // 处理GitHub OAuth回调
  const handleGitHubCallback = async () => {
    const urlParams = new URLSearchParams(window.location.search)
    const code = urlParams.get('code')
    const error = urlParams.get('error')
    
    if (error) {
      console.error('GitHub OAuth error:', error)
      return false
    }
    
    if (code) {
      isLoading.value = true
      try {
        // 后端应该处理code交换token
        // 这里我们假设后端已经设置了token在cookie中
        // 我们需要从后端获取用户信息
        await initUser()
        
        // 清除URL中的code参数
        window.history.replaceState({}, document.title, window.location.pathname)
        
        return true
      } catch (error) {
        console.error('GitHub callback failed:', error)
        return false
      } finally {
        isLoading.value = false
      }
    }
    
    return false
  }

  // GitHub登录
  const loginWithGitHub = () => {
    authApi.githubLogin()
  }

  // 设置token
  const setToken = async (newToken: string, userData?: User) => {
    console.log('setToken: Setting new token:', newToken.substring(0, 20) + '...')
    token.value = newToken
    localStorage.setItem('token', newToken)
    
    // 如果有用户数据，一并保存
    if (userData) {
      user.value = userData
      localStorage.setItem('user', JSON.stringify(userData))
      console.log('setToken: User data saved to localStorage:', userData.username)
      return userData
    }
    
    console.log('setToken: Token saved to localStorage, initializing user...')
    // 设置token后自动初始化用户（如果没有提供用户数据）
    const fetchedUser = await initUser()
    return fetchedUser
  }

  // 退出登录
  const logout = async () => {
    try {
      await authApi.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      console.log('logout: Clearing user state')
      user.value = null
      token.value = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      router.push('/login')
    }
  }

  // 初始化应用
  const initialize = async () => {
    console.log('useAuthStore: Initializing auth store...')
    
    // 从localStorage加载token和user
    loadUserFromStorage()
    
    // 如果已经有用户数据，不需要再次初始化
    if (user.value) {
      const currentUser = user.value as User | null
      const username = currentUser ? currentUser.username : 'unknown'
      console.log('useAuthStore: User already loaded from localStorage:', username)
      isInitialized.value = true
      return
    }
    
    if (token.value) {
      // 如果有token但没有user，尝试获取用户信息
      console.log('useAuthStore: Token exists but no user, initializing...')
      await initUser()
    } else {
      console.log('useAuthStore: No token available')
    }
    
    isInitialized.value = true
    const currentUser = user.value as User | null
    const username = currentUser ? currentUser.username : 'unknown'
    console.log('useAuthStore: Auth store initialized', { 
      hasToken: !!token.value, 
      hasUser: !!user.value,
      user: username
    })
  }

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    isEmailVerified,
    userAvatarUrl,
    loginWithGitHub,
    logout,
    initUser,
    handleGitHubCallback,
    setToken,
    initialize
  }
})

// 组合式函数
export function useAuth() {
  const store = useAuthStore()
  
  // 返回解包后的值，便于模板使用
  return {
    user: store.user,
    isAuthenticated: computed(() => store.isAuthenticated),
    isEmailVerified: computed(() => store.isEmailVerified),
    userAvatarUrl: computed(() => store.userAvatarUrl),
    loginWithGitHub: store.loginWithGitHub,
    logout: store.logout,
    initialize: store.initialize
  }
}
