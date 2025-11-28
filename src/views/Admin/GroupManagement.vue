<template>
  <div class="admin-groups">
    <h2>用户组管理</h2>
    
    <div class="groups-table">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>名称</th>
            <th>Key</th>
            <th>域名</th>
            <th>用户数量</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="group in groups" :key="group.id">
            <td>{{ group.id }}</td>
            <td>{{ group.name }}</td>
            <td>{{ group.key }}</td>
            <td>{{ group.domain }}</td>
            <td>{{ getUserCount(group.id) }}</td>
            <td class="actions">
              <button @click="editGroup(group)">编辑</button>
              <button 
                @click="deleteGroup(group.id)" 
                class="delete"
                :disabled="group.id === '1' || group.id === '2'"
              >
                {{ group.id === '1' || group.id === '2' ? '系统组' : '删除' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- 用户组编辑弹窗 -->
    <div v-if="currentGroup" class="modal-overlay">
      <div class="modal">
        <h3>{{ isNewGroup ? '添加用户组' : '编辑用户组' }}</h3>
        <form @submit.prevent="saveGroup">
          <div class="form-group">
            <label>组名称</label>
            <input v-model="groupForm.name" type="text" required>
          </div>
          <div class="form-group">
            <label>组Key</label>
            <input v-model="groupForm.key" type="text" required>
          </div>
          <div class="form-group">
            <label>域名</label>
            <input v-model="groupForm.domain" type="text" required placeholder="https://example.com">
          </div>
          <div class="form-actions">
            <button type="submit">保存</button>
            <button type="button" @click="closeModal">取消</button>
          </div>
        </form>
      </div>
    </div>
    
    <button class="add-btn" @click="addGroup">添加用户组</button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getGroups, addGroup, updateGroup, deleteGroup } from '@/api/user';
import { getUsers } from '@/api/user';
import type { Group, User } from '@/types';

const groups = ref<Group[]>([]);
const users = ref<User[]>([]);
const currentGroup = ref<Group | null>(null);
const isNewGroup = ref(false);
const groupForm = ref({
  name: '',
  key: '',
  domain: ''
});

// 获取用户组列表
const fetchGroups = async () => {
  groups.value = await getGroups();
};

// 获取用户列表
const fetchUsers = async () => {
  users.value = await getUsers();
};

// 获取用户组用户数量
const getUserCount = (groupId: string) => {
  return users.value.filter(user => user.group_id === groupId).length;
};

// 编辑用户组
const editGroup = (group: Group) => {
  isNewGroup.value = false;
  currentGroup.value = group;
  groupForm.value = {
    name: group.name,
    key: group.key,
    domain: group.domain
  };
};

// 添加用户组
const addGroup = () => {
  isNewGroup.value = true;
  currentGroup.value = null;
  groupForm.value = {
    name: '',
    key: '',
    domain: ''
  };
};

// 保存用户组
const saveGroup = async () => {
  try {
    if (isNewGroup.value) {
      // 添加新用户组
      await addGroup({
        id: '',
        name: groupForm.value.name,
        key: groupForm.value.key,
        domain: groupForm.value.domain
      });
    } else {
      // 更新用户组
      await updateGroup(currentGroup.value!.id, {
        name: groupForm.value.name,
        key: groupForm.value.key,
        domain: groupForm.value.domain
      });
    }
    fetchGroups();
    closeModal();
  } catch (error) {
    alert('操作失败: ' + (error as Error).message);
  }
};

// 删除用户组
const deleteGroup = async (id: string) => {
  if (id === '1' || id === '2') {
    alert('系统默认用户组不能删除');
    return;
  }
  
  if (getUserCount(id) > 0) {
    alert('该用户组下还有用户，不能删除');
    return;
  }
  
  if (confirm('确定删除该用户组吗？')) {
    try {
      await deleteGroup(id);
      fetchGroups();
    } catch (error) {
      alert('删除失败: ' + (error as Error).message);
    }
  }
};

// 关闭弹窗
const closeModal = () => {
  currentGroup.value = null;
};

// 初始化
onMounted(async () => {
  await Promise.all([fetchGroups(), fetchUsers()]);
});
</script>

<style scoped>
.admin-groups {
  padding: 20px;
}

.groups-table {
  margin: 20px 0;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

th {
  background-color: #f5f5f5;
}

.actions {
  display: flex;
  gap: 8px;
}

.actions button {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.delete {
  background-color: #ff4444;
  color: white;
}

.delete:disabled {
  background-color: #ccc;
  cursor: not-allowed;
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
  padding: 20px;
  border-radius: 8px;
  width: 500px;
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
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.form-actions button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.form-actions button[type="submit"] {
  background: #42b983;
  color: white;
}

.add-btn {
  padding: 8px 16px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>