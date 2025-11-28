<template>
  <div class="user-profile">
    <div class="profile-header">
      <div class="avatar-container">
        <img :src="user.avatar" alt="头像" class="avatar">
        <button @click="showAvatarUpload = true" class="change-avatar-btn">更换头像</button>
      </div>
      <div class="user-info">
        <h2>{{ user.username }}</h2>
        <p><strong>QID:</strong> {{ user.qid }}</p>
        <p><strong>用户组:</strong> {{ getUserGroupName(user.group_id) }}</p>
        <p><strong>注册时间:</strong> {{ formatDate(user.created_at) }}</p>
        <p><strong>状态:</strong> {{ user.is_banned ? '已封禁' : '正常' }}</p>
      </div>
    </div>
    
    <div class="profile-actions">
      <router-link to="/user/edit" class="edit-btn">编辑资料</router-link>
      <button @click="showChangePassword = true" class="password-btn">修改密码</button>
    </div>
    
    <!-- 修改密码弹窗 -->
    <div v-if="showChangePassword" class="modal-overlay">
      <div class="modal">
        <h3>修改密码</h3>
        <form @submit.prevent="changePassword">
          <div class="form-group">
            <label>当前密码</label>
            <input v-model="currentPassword" type="password" required>
          </div>
          <div class="form-group">
            <label>新密码</label>
            <input v-model="newPassword" type="password" required>
          </div>
          <div class="form-group">
            <label>确认新密码</label>
            <input v-model="confirmPassword" type="password" required>
          </div>
          <div v-if="passwordError" class="error-message">{{ passwordError }}</div>
          <div class="form-actions">
            <button type="submit" :disabled="loading">保存</button>
            <button type="button" @click="showChangePassword = false">取消</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { getGroups } from '@/api/user';
import { updateUser } from '@/api/user';
import { verifyPassword, encryptPassword } from '@/utils/helpers';

const authStore = useAuthStore();
const user = computed(() => authStore.user!);

const groups = ref([]);
const showChangePassword = ref(false);
const showAvatarUpload = ref(false);
const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const passwordError = ref('');
const loading = ref(false);

// 获取用户组信息
const fetchGroups = async () => {
  groups.value = await getGroups();
};

// 获取用户组名称
const getUserGroupName = (groupId: string) => {
  const group = groups.value.find(g => g.id === groupId);
  return group?.name || '未知';
};

// 格式化日期
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString();
};

// 修改密码
const changePassword = async () => {
  passwordError.value = '';
  
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = '两次输入的密码不一致';
    return;
  }
  
  if (newPassword.value.length < 6) {
    passwordError.value = '密码长度不能少于6位';
    return;
  }
  
  // 验证当前密码
  if (!verifyPassword(currentPassword.value, user.value.password)) {
    passwordError.value = '当前密码不正确';
    return;
  }
  
  loading.value = true;
  
  try {
    await updateUser(user.value.id, {
      password: encryptPassword(newPassword.value)
    });
    
    // 更新本地存储的用户信息
    authStore.user = {
      ...user.value,
      password: encryptPassword(newPassword.value)
    };
    
    showChangePassword.value = false;
    alert('密码修改成功，请重新登录');
    await authStore.logout();
  } catch (error) {
    passwordError.value = (error as Error).message;
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchGroups();
});
</script>

<style scoped>
.user-profile {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.profile-header {
  display: flex;
  gap: 30px;
  margin-bottom: 30px;
  align-items: center;
  flex-wrap: wrap;
}

.avatar-container {
  text-align: center;
}

.avatar {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #eee;
}

.change-avatar-btn {
  margin-top: 10px;
  padding: 6px 12px;
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.user-info p {
  margin: 10px 0;
  font-size: 16px;
}

.profile-actions {
  display: flex;
  gap: 15px;
}

.edit-btn, .password-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  text-decoration: none;
}

.edit-btn {
  background: #42b983;
  color: white;
}

.password-btn {
  background: #2c3e50;
  color: white;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal {
  background: white;
  padding: 30px;
  border-radius: 8px;
  width: 100%;
  max-width: 400px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.error-message {
  color: #ff4444;
  margin-bottom: 15px;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.form-actions button {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.form-actions button[type="submit"] {
  background: #42b983;
  color: white;
}
</style>