import { ref, computed } from 'vue'
import { defineStore, storeToRefs } from 'pinia'

// UI状态存储
export const useUiStore = defineStore('ui', () => {
  // 代理状态
  const useProxy = ref<boolean>(localStorage.getItem('useProxy') === 'true')
  const proxyStatusText = computed(() => useProxy.value ? '开启' : '关闭')

  // 切换代理
  const toggleProxy = () => {
    useProxy.value = !useProxy.value
    localStorage.setItem('useProxy', useProxy.value.toString())
  }

  // 通知系统
  const notifications = ref<Array<{
    color: 'success' | 'error' | 'warning' | 'info'
    text: string,
    timeout: number
  }>>([])

  // 显示通知
  const showNotification = (color: any, text: string, timeout = 300) => {
    notifications.value.push({color, text, timeout})
    // console.log('Notification shown:', notifications.value)
  }

  const removeNotification = (_id: number) => {
    // notifications.value.find(n => n.id === id)!.show = false
    setTimeout(() => {
      
    }, 100);
  }


  // 快捷方法
  const showSuccess = (message: string, timeout = 3000) => {
    showNotification('success', message, timeout)
  }

  const showError = (message: string, timeout = 5000) => {
    showNotification('error', message, timeout)
  }

  const showWarning = (message: string, timeout = 4000) => {
    showNotification('warning', message, timeout)
  }

  const showInfo = (message: string, timeout = 3000) => {
    showNotification('info', message, timeout)
  }

  // 加载状态
  const isLoading = ref(false)
  const loadingText = ref('加载中...')

  const startLoading = (text = '加载中...') => {
    isLoading.value = true
    loadingText.value = text
  }

  const stopLoading = () => {
    isLoading.value = false
  }

  // 滚动到元素
  const scrollToElement = (elementId: string, offset = 80) => {
    const element = document.getElementById(elementId)
    if (element) {
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - offset

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      })
    }
  }

  return {
    // 代理状态
    useProxy,
    proxyStatusText,
    toggleProxy,

    // 通知系统
    notifications,
    showNotification,
    removeNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo,

    // 加载状态
    isLoading,
    loadingText,
    startLoading,
    stopLoading,

    // 工具方法
    scrollToElement
  }
})

// 组合式函数
export function useUi() {
  const store = useUiStore()

  const { useProxy, proxyStatusText, notifications } = storeToRefs(store)
  return {
    useProxy,
    proxyStatusText,
    notifications: notifications,
    toggleProxy: store.toggleProxy,
    showSuccess: store.showSuccess,
    showError: store.showError,
    showWarning: store.showWarning,
    showInfo: store.showInfo,
    scrollToElement: store.scrollToElement,
    removeNotification: store.removeNotification,
  }
}
