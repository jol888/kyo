import axios, { AxiosInstance, AxiosResponse } from 'axios'
import { useAuthStore } from '@/composables/useAuth'
import type { ApiError, AuthResponse, CreateProjectRequest, CreateProjectResponse, CreateShareTokenRequest, FavoriteResponse, Project, ProjectDetailResponse, ProjectsQueryParams, ProjectsResponse, SafeUser, ShareToken, ShareTokenAccessResponse, ShareTokensResponse, Tag, UpdateProjectRequest, ValidateRepositoryResponse, VersionsResponse } from '@/types/api'

// API基础URL - 使用相对路径，Vite代理会处理
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''


// ============ axios实例配置 ============

// 创建axios实例
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// 请求拦截器 - 添加认证token
apiClient.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore()
    const token = authStore.token
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器 - 处理错误
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data)
    
    // 处理认证错误
    if (error.response?.status === 401) {
      const authStore = useAuthStore()
      authStore.logout()
      
      // 重定向到登录页
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    
    // 处理其他错误
    const errorMessage = error.response?.data?.error || 
                        error.response?.data?.message || 
                        error.message || 
                        '请求失败，请稍后重试'
    
    return Promise.reject({
      status: error.response?.status,
      message: errorMessage,
      data: error.response?.data
    } as ApiError)
  }
)

// ============ API函数定义 ============

// GitHub代理工具函数
export function applyGitHubProxy(url: string | null | undefined, useProxy: boolean): string {
  if (!url) return ''

  const proxyServer = 'https://ghfast.top'

  // 如果是GitHub URL且启用了代理
  if (useProxy && url.includes('github.com')) {
    // 处理不同类型的GitHub URL
    if (url.includes('raw.githubusercontent.com')) {
      return url.replace('https://raw.githubusercontent.com/', `${proxyServer}/https://raw.githubusercontent.com/`)
    } else if (url.includes('github.com')) {
      return url.replace('https://github.com/', `${proxyServer}/https://github.com/`)
    } else if (url.includes('api.github.com')) {
      return url.replace('https://api.github.com/', `${proxyServer}/https://api.github.com/`)
    }
  }
  
  return url
}

// 用户相关API
export const authApi = {
  // GitHub登录
  githubLogin: () => {
    // GitHub OAuth重定向 - 使用完整URL
    const baseUrl = window.location.origin
    window.location.href = `${baseUrl}/api/auth/github`
  },
  
  // 获取当前用户信息
  getCurrentUser: (): Promise<AxiosResponse<AuthResponse>> => {
    return apiClient.get('/api/auth/me')
  },
  
  // 退出登录
  logout: (): Promise<AxiosResponse<{ success: boolean; message: string }>> => {
    return apiClient.post('/api/auth/logout')
  },
  
  // 检查用户名是否可用
  checkUsername: (username: string): Promise<AxiosResponse<{ available: boolean; username: string }>> => {
    return apiClient.get(`/api/auth/check-username/${username}`)
  },
  
  // 更新用户资料
  updateProfile: (data: { username?: string; avatar_url?: string }): Promise<AxiosResponse<{
    success: boolean;
    message: string;
    user: SafeUser;
    token: string | null;
  }>> => {
    return apiClient.put('/api/auth/profile', data)
  }
}

// 项目相关API
export const projectApi = {
  // 获取公开项目列表
  getPublicProjects: (params?: ProjectsQueryParams): Promise<AxiosResponse<ProjectsResponse>> => {
    return apiClient.get('/api/projects/public', { params })
  },
  
  // 获取所有项目（公开或用户自己的）
  getProjects: (params?: ProjectsQueryParams): Promise<AxiosResponse<ProjectsResponse>> => {
    return apiClient.get('/api/projects', { params })
  },
  
  // 获取用户自己的项目
  getMyProjects: (): Promise<AxiosResponse<{ projects: Project[] }>> => {
    return apiClient.get('/api/projects/my')
  },
  
  // 获取项目详情
  getProjectById: (id: string): Promise<AxiosResponse<ProjectDetailResponse>> => {
    return apiClient.get(`/api/projects/${id}`)
  },
  
  // 验证GitHub仓库
  validateRepository: (githubOwner: string, githubRepo: string): Promise<AxiosResponse<ValidateRepositoryResponse>> => {
    return apiClient.post('/api/projects/validate', {
      github_owner: githubOwner,
      github_repo: githubRepo
    })
  },
  
  // 创建新项目
  createProject: (data: CreateProjectRequest): Promise<AxiosResponse<CreateProjectResponse>> => {
    return apiClient.post('/api/projects', data)
  },
  
  // 更新项目
  updateProject: (id: string, data: UpdateProjectRequest): Promise<AxiosResponse<{
    success: boolean;
    message: string;
    project: Project;
  }>> => {
    return apiClient.put(`/api/projects/${id}`, data)
  },
  
  // 删除项目
  deleteProject: (id: string): Promise<AxiosResponse<{
    success: boolean;
    message: string;
  }>> => {
    return apiClient.delete(`/api/projects/${id}`)
  },
  
  // 重新索引项目
  reindexProject: (id: string): Promise<AxiosResponse<{
    success: boolean;
    message: string;
    project_id: string;
  }>> => {
    return apiClient.post(`/api/projects/${id}/index`)
  },
  
  // 收藏/取消收藏项目
  toggleFavorite: (id: string): Promise<AxiosResponse<FavoriteResponse>> => {
    return apiClient.post(`/api/projects/${id}/favorite`)
  },
  
  // 获取项目版本
  getProjectVersions: (id: string): Promise<AxiosResponse<VersionsResponse>> => {
    return apiClient.get(`/api/projects/${id}/versions`)
  },
  
  // 获取项目的分享令牌
  getShareTokens: (id: string): Promise<AxiosResponse<ShareTokensResponse>> => {
    return apiClient.get(`/api/projects/${id}/share-tokens`)
  },
  
  // 创建分享令牌
  createShareToken: (id: string, data: CreateShareTokenRequest): Promise<AxiosResponse<{
    success: boolean;
    message: string;
    token: ShareToken;
    share_url: string;
  }>> => {
    return apiClient.post(`/api/projects/${id}/share-tokens`, data)
  },
  
  // 删除分享令牌
  deleteShareToken: (id: string, tokenId: string): Promise<AxiosResponse<{
    success: boolean;
    message: string;
  }>> => {
    return apiClient.delete(`/api/projects/${id}/share-tokens/${tokenId}`)
  },
  
  // 通过分享令牌访问项目
  accessViaShareToken: (token: string): Promise<AxiosResponse<ShareTokenAccessResponse>> => {
    return apiClient.get(`/api/projects/share/${token}`)
  }
}

// 标签相关API
export const tagApi = {
  // 获取所有标签
  getAllTags: (): Promise<AxiosResponse<{ tags: Tag[] }>> => {
    return apiClient.get('/api/tags')
  }
}

// 导出默认实例
export default apiClient