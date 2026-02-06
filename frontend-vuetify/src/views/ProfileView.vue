<template>
  <div class="profile-view">
    <!-- 页面标题 -->
    <v-container class="py-8">
      <div class="text-center mb-8">
        <h1 class="text-h3 font-weight-bold mb-2">个人资料</h1>
        <p class="text-body-1 text-surface-variant">
          管理你的账户信息和偏好设置
        </p>
      </div>

      <v-row>
        <!-- 左侧：个人信息 -->
        <v-col cols="12" md="8">
          <v-card class="rounded-lg mb-6" color="surface">
            <v-card-text class="pa-6">
              <h2 class="text-h5 font-weight-bold mb-6">基本信息</h2>
              
              <!-- 头像和用户名 -->
              <div class="d-flex align-center mb-8">
                <v-avatar size="96" :image="user.avatar_url || defaultAvatar" class="mr-6 border-4 border-primary" />
                <div>
                  <h3 class="text-h4 font-weight-bold mb-2">{{ user.username }}</h3>
                  <div class="d-flex align-center mb-2">
                    <v-icon icon="mdi-github" color="surface-variant" class="mr-2" />
                    <span class="text-body-1">{{ user.github_id }}</span>
                  </div>
                  <div class="d-flex align-center">
                    <v-icon icon="mdi-email" color="surface-variant" class="mr-2" />
                    <span class="text-body-1">{{ user.email }}</span>
                    <v-chip size="small" color="success" class="ml-3" v-if="user.email_verified">
                      已验证
                    </v-chip>
                  </div>
                </div>
              </div>

              <!-- 用户信息表单 -->
              <!-- <v-form @submit.prevent="updateProfile">
                <v-row>
                  <v-col cols="12" md="6">
                    <v-text-field
                      v-model="form.username"
                      label="用户名"
                      variant="outlined"
                      :rules="[requiredRule]"
                      class="mb-4"
                    />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field
                      v-model="form.email"
                      label="邮箱地址"
                      variant="outlined"
                      :rules="[emailRule]"
                      class="mb-4"
                    />
                  </v-col>
                  <v-col cols="12">
                    <v-textarea
                      v-model="form.bio"
                      label="个人简介"
                      placeholder="介绍一下你自己..."
                      variant="outlined"
                      rows="3"
                      class="mb-4"
                    />
                  </v-col>
                  <v-col cols="12">
                    <v-text-field
                      v-model="form.website"
                      label="个人网站"
                      placeholder="https://example.com"
                      variant="outlined"
                      class="mb-4"
                    />
                  </v-col>
                  <v-col cols="12">
                    <div class="d-flex justify-end">
                      <v-btn
                        color="primary"
                        type="submit"
                        :loading="isUpdating"
                        rounded="lg"
                      >
                        保存更改
                      </v-btn>
                    </div>
                  </v-col>
                </v-row>
              </v-form> -->
            </v-card-text>
          </v-card>

          <!-- 账户安全 -->
          <v-card class="rounded-lg" color="surface">
            <v-card-text class="pa-6">
              <h2 class="text-h5 font-weight-bold mb-6">账户安全</h2>
              
              <v-list>
                <v-list-item>
                  <template v-slot:prepend>
                    <v-icon icon="mdi-shield-check" color="success" />
                  </template>
                  <v-list-item-title class="text-body-1">
                    邮箱验证状态
                  </v-list-item-title>
                  <v-list-item-subtitle class="text-body-2">
                    {{ user.email_verified ? '已验证' : '未验证' }}
                  </v-list-item-subtitle>
                </v-list-item>

                <v-divider class="my-4" />

                <v-list-item>
                  <template v-slot:prepend>
                    <v-icon icon="mdi-github" color="surface-variant" />
                  </template>
                  <v-list-item-title class="text-body-1">
                    GitHub 连接
                  </v-list-item-title>
                  <v-list-item-subtitle class="text-body-2">
                    已连接至 GitHub 账户
                  </v-list-item-subtitle>
                </v-list-item>

                <v-divider class="my-4" />

                <v-list-item>
                  <template v-slot:prepend>
                    <v-icon icon="mdi-calendar" color="surface-variant" />
                  </template>
                  <v-list-item-title class="text-body-1">
                    账户创建时间
                  </v-list-item-title>
                  <v-list-item-subtitle class="text-body-2">
                    {{ formatDate(user.created_at) }}
                  </v-list-item-subtitle>
                </v-list-item>
              </v-list>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- 右侧：统计和设置 -->
        <v-col cols="12" md="4">
          <!-- 统计信息 -->
          <v-card class="rounded-lg mb-6" color="surface">
            <v-card-text class="pa-6">
              <h2 class="text-h5 font-weight-bold mb-6">统计信息</h2>
              
              <v-list>
                <v-list-item>
                  <template v-slot:prepend>
                    <v-icon icon="mdi-folder" color="primary" />
                  </template>
                  <v-list-item-title class="text-body-1">
                    项目数量
                  </v-list-item-title>
                  <v-list-item-subtitle class="text-h6 font-weight-bold">
                    {{ stats.projects }}
                  </v-list-item-subtitle>
                </v-list-item>

                <v-list-item>
                  <template v-slot:prepend>
                    <v-icon icon="mdi-star" color="warning" />
                  </template>
                  <v-list-item-title class="text-body-1">
                    总Star数
                  </v-list-item-title>
                  <v-list-item-subtitle class="text-h6 font-weight-bold">
                    {{ formatNumber(stats.totalStars) }}
                  </v-list-item-subtitle>
                </v-list-item>

                <v-list-item>
                  <template v-slot:prepend>
                    <v-icon icon="mdi-account-group" color="secondary" />
                  </template>
                  <v-list-item-title class="text-body-1">
                    关注者
                  </v-list-item-title>
                  <v-list-item-subtitle class="text-h6 font-weight-bold">
                    {{ stats.followers }}
                  </v-list-item-subtitle>
                </v-list-item>

                <v-list-item>
                  <template v-slot:prepend>
                    <v-icon icon="mdi-heart" color="error" />
                  </template>
                  <v-list-item-title class="text-body-1">
                    点赞数
                  </v-list-item-title>
                  <v-list-item-subtitle class="text-h6 font-weight-bold">
                    {{ formatNumber(stats.likes) }}
                  </v-list-item-subtitle>
                </v-list-item>
              </v-list>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { User } from '@/types/api'
import { authApi } from '@/utils/api'

const defaultAvatar = 'https://avatars.githubusercontent.com/u/1234567?v=4'

// 用户数据
const user = ref<User>({
  id: "1",
  username: 'testuser',
  email: 'test@example.com',
  avatar_url: 'https://avatars.githubusercontent.com/u/1234567?v=4',
  github_id: '1234567',
  email_verified: true,
  created_at: '2023-01-01',
  is_admin: false,
  updated_at: '2023-01-01',
  last_login: '2023-01-01'
})

// 统计信息
const stats = ref({
  projects: 3,
  totalStars: 19877,
  followers: 128,
  likes: 543
})

user.value = await authApi.getCurrentUser().then(res => res.data.user)

// 方法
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

</script>

<style scoped>
.profile-view {
  background: linear-gradient(180deg, #fef7ff 0%, #ffffff 100%);
  min-height: 100vh;
}

.border-4 {
  border-width: 4px;
  border-style: solid;
}
</style>