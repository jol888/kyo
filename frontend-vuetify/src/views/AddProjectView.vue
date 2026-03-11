<template>
  <v-container class="add-project-view">
    <v-row justify="center">
      <v-col cols="12" md="8" lg="6">
        <!-- 页面标题 -->
        <div class="text-center mb-6 mb-md-8">
          <h1 class="text-h4 text-md-h3 font-weight-bold mb-2">{{ route.query.edit ? '编辑项目' : '添加新项目' }}</h1>
          <p class="text-body-2 text-md-body-1 text-surface-variant">
            分享你的虚拟歌手项目，让更多人发现和关注
          </p>
        </div>

        <!-- 项目表单 -->
        <v-card class="pa-4 pa-md-6 rounded-lg" color="surface">
          <v-form @submit.prevent="handleSubmit">
            <!-- 项目名称 -->
            <v-text-field 
              v-model="form.name" 
              label="项目名称" 
              placeholder="例如：初音未来 V4X" 
              variant="outlined"
              :rules="[requiredRule]" 
              class="mb-3 mb-md-4" 
              density="compact"
            />

            <!-- 项目描述 -->
            <v-textarea 
              v-model="form.description" 
              label="项目描述" 
              placeholder="简要描述你的项目，包括功能、特点等" 
              variant="outlined"
              :rules="[requiredRule]" 
              rows="3" 
              class="mb-3 mb-md-4"
              density="compact"
            />

            <!-- GitHub仓库地址 -->
            <v-text-field 
              v-model="github_url" 
              label="GitHub仓库地址" 
              placeholder="https://github.com/username/repo"
              variant="outlined" 
              prepend-inner-icon="mdi-github" 
              :rules="[githubUrlRule]" 
              class="mb-3 mb-md-4"
              density="compact"
            />

            <!-- GitHub主分支 -->
            <v-text-field 
              v-model="form.github_branch" 
              label="GitHub主分支" 
              value="main" 
              placeholder="例如：main" 
              variant="outlined"
              :rules="[requiredRule]" 
              class="mb-3 mb-md-4"
              density="compact"
            />

            <!-- 公开项目选项 -->
            <v-checkbox 
              label="公开项目" 
              v-model="form.is_public"
              density="compact"
              class="mb-4 mb-md-6"
            ></v-checkbox>

            <!-- 表单操作 -->
            <div class="d-flex flex-column flex-md-row justify-space-between gap-3">
              <v-btn 
                color="secondary" 
                variant="outlined" 
                @click="cancel" 
                rounded="lg"
                block
                class="mb-2 mb-md-0"
              >
                取消
              </v-btn>
              <v-btn 
                color="primary" 
                type="submit" 
                :loading="isSubmitting" 
                rounded="lg"
                block
              >
                {{ route.query.edit ? '更新项目' : '提交项目' }}
              </v-btn>
            </div>
          </v-form>
        </v-card>

        <!-- 提示信息 -->
        <v-card 
          v-if="repo_error" 
          class="mt-4 mt-md-6 pa-3 pa-md-4 rounded-lg" 
          :color="repo_error ? 'red' : 'green'"
          variant="outlined"
        >
          <v-card-title class="text-h6 pa-0 mb-2">验证信息</v-card-title>
          <v-card-text class="pa-0 text-caption text-md-body-2" style="white-space: pre-wrap;">
            {{ repo_error || '无错误信息' }}
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUi } from '@/composables/useUi'
import { projectApi } from '@/utils/api'

const router = useRouter()
const route = useRoute()
const { showSuccess, showError } = useUi()

// 表单数据
const form = ref({
  name: '',
  description: '',
  github_repo: '',
  github_owner: '',
  github_branch: 'main',
  is_public: true
})

const github_url = ref('')

const isSubmitting = ref(false)
const repo_error = ref('')

// 编辑模式
if (route.query.edit) { 
  const projectId = route.query.edit as string
  // 加载项目数据
  const project = await projectApi.getProjectById(projectId).then(res => res.data)
  console.log(project)
  form.value = { ...form.value, ...project.project }
  github_url.value = `https://github.com/${project.project.github_owner}/${project.project.github_repo}`
}

// 验证规则
const requiredRule = (value: string) => !!value || '此项为必填项'
const githubUrlRule = (value: string) => {
  if (!value) return true
  const pattern = /^(https?:\/\/github\.com\/|git@github\.com:)[a-zA-Z0-9-]+\/[a-zA-Z0-9-._]+\/?$/
  return pattern.test(value) || '请输入有效的GitHub仓库地址'
}

const github_owner = computed(() => {
  const match = github_url.value.match(/github\.com[:\/]([a-zA-Z0-9-]+)\/[a-zA-Z0-9-._]+/)
  return match ? match[1] : ''
})

const github_repo = computed(() => {
  const match = github_url.value.match(/github\.com[:\/][a-zA-Z0-9-]+\/([a-zA-Z0-9-._]+)/)
  return match ? match[1] : ''
})

// 方法
const handleSubmit = async () => {
  // 表单验证
  if (!form.value.name || !form.value.description) {
    showError('请填写所有必填项')
    return
  }

  isSubmitting.value = true

  try {
    const result = await projectApi.validateRepository(github_owner.value, github_repo.value).then(res => res.data)
    const {
      validation,
      repository
    } = result
    const {
      isValid,
      errors,
      warnings,
      repositoryExists,
      hasVocaloidYAML,
      hasReleases,
      hasModelAsset,
      hasAudioAsset,
      hasAvatar
    } = validation
    if (isValid) {
      showSuccess('GitHub仓库验证通过！')
    } else {
      showError('GitHub仓库验证未通过，请检查错误信息')
      repo_error.value = `仓库地址：${repository}
      错误信息：${errors.join(', ')}
      警告信息：${warnings.join(', ')}
      仓库存在？${repositoryExists ? '是' : '否'}
      包含Vocaloid YAML文件？${hasVocaloidYAML ? '是' : '否'}
      包含Release信息？${hasReleases ? '是' : '否'}
      包含模型文件？${hasModelAsset ? '是' : '否'}
      包含音频文件？${hasAudioAsset ? '是' : '否'}
      包含头像文件？${hasAvatar ? '是' : '否'}`
    }
  } catch (error) {
    showError('GitHub仓库验证失败，请检查网络')
    repo_error.value = JSON.stringify(error)
    return
  } finally {
    isSubmitting.value = false
  }

  try {
    form.value.github_owner = github_owner.value
    form.value.github_repo = github_repo.value
    console.log(route.query.edit )
    const result = route.query.edit ? await projectApi.updateProject(route.query.edit as string, form.value) : await projectApi.createProject(form.value)
    showSuccess('项目提交成功！')
    router.push(result.data.project ? `/projects/${result.data.project.id}` : '/projects')
  } catch (error) {
    showError('提交失败，请稍后重试')
  } finally {
    isSubmitting.value = false
  }
}

const cancel = () => {
  router.push('/projects')
}
</script>

<style scoped>
.add-project-view {
  background: linear-gradient(180deg, #fef7ff 0%, #ffffff 100%);
  min-height: 100vh;
}

.image-preview-container {
  max-width: 400px;
  margin: 0 auto;
}

.cursor-pointer {
  cursor: pointer;
}

/* 移动端优化 */
@media (max-width: 600px) {
  .add-project-view {
    padding-top: 8px;
  }
  
  /* 表单卡片优化 */
  .v-card.pa-4 {
    padding: 16px !important;
    border-radius: 12px;
  }
  
  /* 表单字段优化 */
  .v-text-field,
  .v-textarea {
    margin-bottom: 16px !important;
  }
  
  /* 复选框优化 */
  .v-checkbox {
    margin-bottom: 20px !important;
  }
  
  /* 按钮优化 */
  .v-btn {
    min-height: 44px;
    font-size: 0.875rem;
  }
  
  /* 提示信息卡片优化 */
  .v-card.pa-3 {
    padding: 12px !important;
  }
  
  .v-card.pa-3 .v-card-title {
    font-size: 1rem !important;
    margin-bottom: 8px;
  }
  
  .v-card.pa-3 .v-card-text {
    font-size: 0.75rem !important;
    line-height: 1.4;
  }
}
</style>