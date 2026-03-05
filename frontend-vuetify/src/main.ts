import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import { useAuthStore } from './composables/useAuth'

// 创建应用
const app = createApp(App)

// 使用插件
app.use(createPinia())
app.use(router)
app.use(vuetify)

// 显示loading状态
const appContainer = document.getElementById('app')
if (appContainer) {
  appContainer.innerHTML = '<div style="display: flex; justify-content: center; align-items: center; height: 100vh; background: linear-gradient(135deg, #f5f3ff 0%, #fef7ff 100%);"><div style="text-align: center;"><div style="font-size: 1.5rem; margin-bottom: 1rem; color: #6366f1;">正在初始化应用...</div><div style="font-size: 0.875rem; color: #6b7280;">请稍候</div></div></div>'
}

router.beforeEach((to, from) => {
  console.log(`从 ${from.fullPath} 跳转到 ${to.fullPath}`);
});

// 初始化认证状态
const initializeApp = async () => {
  try {
    const authStore = useAuthStore()
    await authStore.initialize()
    console.log('App initialized with auth state:', {
      isAuthenticated: authStore.isAuthenticated,
      user: authStore.user?.username
    })
    
    // 添加一个延迟，确保DOM准备好
    await new Promise(resolve => setTimeout(resolve, 100))
  } catch (error) {
    console.error('Failed to initialize app:', error)
  }
}

// 初始化并挂载应用
initializeApp().then(() => {
  app.mount('#app')
})
