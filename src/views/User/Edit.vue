<template>
  <div class="user-edit">
    <h1>编辑个人资料</h1>
    
    <form @submit.prevent="saveProfile">
      <div class="form-row">
        <div class="form-group">
          <label>用户名</label>
          <input v-model="form.username" type="text" required>
        </div>
        
        <div class="form-group">
          <label>邮箱</label>
          <input v-model="form.email" type="email" required>
        </div>
      </div>
      
      <div class="form-group">
        <label>个人简介</label>
        <textarea v-model="form.bio" rows="4"></textarea>
      </div>
      
      <div class="avatar-section">
        <h3>头像设置</h3>
        <div class="current-avatar">
          <img :src="currentAvatar" alt="当前头像">
        </div>
        <div class="avatar-options">
          <div v-for="avatar in avatarOptions" :key="avatar" class="avatar-option">
            <img 
              :src="avatar" 
              alt="头像选项"
              :class="{ selected: form.avatar === avatar }"
              @click="form.avatar = avatar"
            >
          </div>
        </div>
      </div>
      
      <div v-if="error" class="error-message">{{ error }}</div>
      <div v-if="success" class="success-message">{{ success }}</div>
      
      <div class="form-actions">
        <button type="submit" :disabled="loading">保存修改</button>
        <router-link to="/user/profile" class="cancel-btn">取消</router-link>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { updateUser } from '@/api/user';

const router = useRouter();
const authStore = useAuthStore();
const user = computed(() => authStore.user!);

const form = ref({
  username: '',
  email: '',
  bio: '',
  avatar: ''
});

const currentAvatar = computed(() => form.value.avatar || user.value.avatar);
const avatarOptions = ref([
  '/avatars/default.png',
  '/avatars/avatar1.png',
  '/avatars/avatar2.png',
  '/avatars/avatar3.png',
  '/avatars/avatar4.png',
  '/avatars/avatar5.png'
]);

const loading = ref(false);
const error = ref('');
const success = ref('');

// 初始化表单
const initForm = () => {
  form.value = {
    username: user.value.username,
    email: user.value.email,
    bio: user.value.bio || '',
    avatar: user.value.avatar
  };
};

// 保存资料
const saveProfile = async () => {
  error.value = '';
  success.value = '';
  loading.value = true;
  
  try {
    // 更新用户信息
    const updatedUser = await updateUser(user.value.id, {
      username: form.value.username,
      email: form.value.email,
      avatar: form.value.avatar,
      bio: form.value.bio
    });
    
    if (updatedUser) {
      // 更新store中的用户信息
      authStore.user = {
        ...user.value,
        ...updatedUser
      };
      
      success.value = '资料更新成功！';
      
      // 2秒后跳转到个人主页
      setTimeout(() => {
        router.push('/user/profile');
      }, 2000);
    }
  } catch (err) {
    error.value = (err as Error).message;
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  initForm();
});
</script>

<style scoped>
.user-edit {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.form-group {
  flex: 1;
  min-width: 250px;
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
}

.form-group input, .form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

.avatar-section {
  margin: 30px 0;
}

.current-avatar {
  margin: 15px 0;
}

.current-avatar img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-options {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-top: 15px;
}

.avatar-option img {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  object-fit: cover;
  cursor: pointer;
  border: 2px solid transparent;
}

.avatar-option img.selected {
  border-color: #42b983;
}

.error-message {
  color: #ff4444;
  margin: 15px 0;
  padding: 10px;
  border: 1px solid #ffcccc;
  border-radius: 4px;
}

.success-message {
  color: #42b983;
  margin: 15px 0;
  padding: 10px;
  border: 1px solid #ccffcc;
  border-radius: 4px;
}

.form-actions {
  display: flex;
  gap: 15px;
  margin-top: 30px;
}

.form-actions button {
  padding: 10px 20px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.form-actions button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.cancel-btn {
  padding: 10px 20px;
  background: #f5f5f5;
  color: #333;
  text-decoration: none;
  border-radius: 4px;
  font-size: 16px;
}
</style>