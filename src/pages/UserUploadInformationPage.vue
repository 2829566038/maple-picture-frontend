<template>
  <div id="userUploadInfoPage">
    <a-card class="profile-card" :bordered="false">
      <!-- 标题区域 -->
      <div class="header-section">
        <h2 class="title">修改个人信息</h2>
        <div class="desc">更新您的头像、昵称和个人简介</div>
      </div>

      <a-divider />

      <a-form :model="formState" :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }" @finish="handleSubmit">
        <!-- 头像上传 -->
        <a-form-item label="头像">
          <div class="avatar-upload-wrapper">
            <a-upload
              list-type="picture-card"
              :show-upload-list="false"
              :custom-request="handleAvatarUpload"
              :before-upload="beforeAvatarUpload"
              class="avatar-uploader"
            >
              <div v-if="avatarUrl" class="avatar-preview">
                <img :src="avatarUrl" alt="avatar" class="avatar-img" />
              </div>
              <div v-else class="avatar-placeholder">
                <loading-outlined v-if="avatarLoading" class="loading-icon"></loading-outlined>
                <UserOutlined v-else class="placeholder-icon"></UserOutlined>
                <div class="upload-hint">点击上传头像</div>
              </div>
            </a-upload>
          </div>
        </a-form-item>

        <!-- 昵称 -->
        <a-form-item label="昵称" name="userName">
          <a-input
            v-model:value="formState.userName"
            placeholder="请输入您的昵称"
            size="large"
            class="custom-input"
          />
        </a-form-item>

        <!-- 个人简介 -->
        <a-form-item label="个人简介" name="userProfile">
          <a-textarea
            v-model:value="formState.userProfile"
            placeholder="简单介绍一下自己..."
            :rows="4"
            class="custom-textarea"
          />
        </a-form-item>

        <!-- 提交按钮 -->
        <a-form-item :wrapper-col="{ span: 20, offset: 4 }">
          <div class="btn-group">
            <a-button type="primary" html-type="submit" :loading="submitLoading" size="large" class="save-btn">
              保存修改
            </a-button>
            <a-button @click="handleReset" size="large" class="reset-btn">
              重置
            </a-button>
          </div>
        </a-form-item>
      </a-form>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { UserOutlined, LoadingOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { UploadProps } from 'ant-design-vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { uploadAvatarUsingPost, updateUserUsingPost } from '@/api/userController.ts'
import { useRouter } from 'vue-router'

const loginUserStore = useLoginUserStore()
const router = useRouter()

// 头像加载状态
const avatarLoading = ref<boolean>(false)
// 提交加载状态
const submitLoading = ref<boolean>(false)
// 当前头像 URL
const avatarUrl = ref<string>('')

// 表单数据
const formState = reactive<API.UserEditRequest>({
  userName: '',
  userProfile: '',
})

// 页面加载时初始化数据
onMounted(() => {
  const loginUser = loginUserStore.loginUser
  avatarUrl.value = loginUser.userAvatar || ''
  formState.userName = loginUser.userName || ''
  formState.userProfile = loginUser.userProfile || ''
})

/**
 * 头像上传前校验
 */
const beforeAvatarUpload = (file: UploadProps['fileList'][number]) => {
  const isImage = file.type?.startsWith('image/')
  if (!isImage) {
    message.error('只能上传图片文件')
    return false
  }
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    message.error('图片大小不能超过10MB')
    return false
  }
  return true
}

/**
 * 上传头像
 */
const handleAvatarUpload = async ({ file }: any) => {
  avatarLoading.value = true
  try {
    const res = await uploadAvatarUsingPost({}, file)
    if (res.data.code === 0 && res.data.data) {
      avatarUrl.value = res.data.data
      formState.userAvatar = res.data.data
      message.success('头像上传成功')
      await loginUserStore.fetchLoginUser()
    } else {
      message.error('头像上传失败，' + res.data.message)
    }
  } catch (error) {
    message.error('头像上传失败')
  } finally {
    avatarLoading.value = false
  }
}

/**
 * 保存修改
 */
const handleSubmit = async () => {
  submitLoading.value = true
  try {
    const res = await updateUserUsingPost(formState)
    if (res.data.code === 0) {
      message.success('修改成功')
      await loginUserStore.fetchLoginUser()
      router.push('/')
    } else {
      message.error('修改失败，' + res.data.message)
    }
  } catch (error) {
    message.error('修改失败')
  } finally {
    submitLoading.value = false
  }
}

/**
 * 重置表单
 */
const handleReset = () => {
  const loginUser = loginUserStore.loginUser
  avatarUrl.value = loginUser.userAvatar || ''
  formState.userName = loginUser.userName || ''
  formState.userProfile = loginUser.userProfile || ''
}
</script>

<style scoped>
#userUploadInfoPage {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 40px 20px;
}

/* 卡片样式 */
.profile-card {
  max-width: 600px;
  margin: 0 auto;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  background: white;
  padding: 32px;
}

/* 标题区域 */
.header-section {
  text-align: center;
  margin-bottom: 24px;
}

.title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.desc {
  font-size: 14px;
  color: #999;
}

/* 头像上传区域 */
.avatar-upload-wrapper {
  display: flex;
  justify-content: center;
}

.avatar-uploader {
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-preview {
  width: 200px;
  height: 150px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;
}

.avatar-preview:hover {
  border-color: #1890ff;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 200px;
  height: 150px;
  border-radius: 8px;
  border: 2px dashed #d9d9d9;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.3s ease;
}

.avatar-placeholder:hover {
  border-color: #1890ff;
  background: #f0f9ff;
}

.placeholder-icon {
  font-size: 48px;
  color: #ccc;
  margin-bottom: 8px;
}

.loading-icon {
  font-size: 48px;
  color: #1890ff;
}

.upload-hint {
  font-size: 13px;
  color: #999;
}

/* 输入框美化 */
.custom-input,
.custom-textarea {
  transition: all 0.3s ease;
}

/* 按钮组 */
.btn-group {
  display: flex;
  gap: 12px;
}

.save-btn {
  min-width: 140px;
}

.reset-btn {
  min-width: 100px;
}
</style>
