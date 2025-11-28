<template>
  <div class="admin-users">
    <h2>用户管理</h2>

    <div class="users-table">
      <table>
        <thead>
          <tr>
            <th>QID</th>
            <th>用户名</th>
            <th>邮箱</th>
            <th>用户组</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>{{ user.qid }}</td>
            <td>{{ user.username }}</td>
            <td>{{ user.email }}</td>
            <td>{{ getGroupName(user.group_id) }}</td>
            <td :class="{ banned: user.is_banned }">
              {{ user.is_banned ? '已封禁' : '正常' }}
            </td>
            <td class="actions">
              <button @click="editUser(user)">编辑</button>
              <button
                @click="toggleBan(user)"
                :class="{ ban: !user.is_banned, unban: user.is_banned }"
              >
                {{ user.is_banned ? '解封' : '封禁' }}
              </button>
              <button @click="deleteUser(user.id)" class="delete">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 用户编辑弹窗 -->
    <div v-if="currentUser" class="modal-overlay">
      <div class="modal">
        <h3>{{ isNewUser ? '添加用户' : '编辑用户' }}</h3>
        <form @submit.prevent="saveUser">
          <div class="form-group">
            <label>用户名</label>
            <input v-model="userForm.username" type="text" required />
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <input v-model="userForm.email" type="email" required />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input
              v-model="userForm.password"
              type="password"
              :placeholder="isNewUser ? '必填' : '留空则不修改'"
            />
          </div>
          <div class="form-group">
            <label>用户组</label>
            <select v-model="userForm.group_id">
              <option v-for="group in groups" :key="group.id" :value="group.id">
                {{ group.name }}
              </option>
            </select>
          </div>
          <div class="form-actions">
            <button type="submit">保存</button>
            <button type="button" @click="closeModal">取消</button>
          </div>
        </form>
      </div>
    </div>

    <button class="add-btn" @click="addUser">添加用户</button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getUsers, updateUser, deleteUser, getGroups } from '@/api/user'
import { generateQID } from '@/utils/helpers'
import type { User, Group } from '@/types'

const users = ref<User[]>([])
const groups = ref<Group[]>([])
const currentUser = ref<User | null>(null)
const isNewUser = ref(false)
const userForm = ref({
  username: '',
  email: '',
  password: '',
  group_id: '',
})

// 获取用户列表
const fetchUsers = async () => {
  users.value = await getUsers()
}

// 获取用户组列表
const fetchGroups = async () => {
  groups.value = await getGroups()
}

// 获取用户组名称
const getGroupName = (groupId: string) => {
  const group = groups.value.find((g) => g.id === groupId)
  return group?.name || '未知'
}

// 编辑用户
const editUser = (user: User) => {
  isNewUser.value = false
  currentUser.value = user
  userForm.value = {
    username: user.username,
    email: user.email,
    password: '',
    group_id: user.group_id,
  }
}

// 添加用户
const addUser = () => {
  isNewUser.value = true
  currentUser.value = null
  userForm.value = {
    username: '',
    email: '',
    password: '',
    group_id: groups.value.length ? groups.value[1].id : '', // 默认注册用户组
  }
}

// 保存用户
const saveUser = async () => {
  try {
    if (isNewUser.value) {
      // 添加新用户
      const newUser = {
        id: '',
        qid: generateQID(),
        username: userForm.value.username,
        password: userForm.value.password,
        email: userForm.value.email,
        avatar: '/avatars/default.png',
        group_id: userForm.value.group_id,
        is_banned: false,
        created_at: new Date().toISOString(),
      }
      await import('@/api/auth').then((api) => api.register(newUser))
    } else {
      // 更新用户
      const updateData: Partial<User> = {
        username: userForm.value.username,
        email: userForm.value.email,
        group_id: userForm.value.group_id,
      }
      if (userForm.value.password) {
        updateData.password = userForm.value.password
      }
      await updateUser(currentUser.value!.id, updateData)
    }
    fetchUsers()
    closeModal()
  } catch (error) {
    alert('操作失败: ' + (error as Error).message)
  }
}

// 封禁/解封用户
const toggleBan = async (user: User) => {
  try {
    await updateUser(user.id, { is_banned: !user.is_banned })
    user.is_banned = !user.is_banned
  } catch (error) {
    alert('操作失败: ' + (error as Error).message)
  }
}

// 删除用户
const deleteUser = async (id: string) => {
  if (confirm('确定删除该用户吗？')) {
    try {
      await deleteUser(id)
      fetchUsers()
    } catch (error) {
      alert('删除失败: ' + (error as Error).message)
    }
  }
}

// 关闭弹窗
const closeModal = () => {
  currentUser.value = null
}

// 初始化
onMounted(async () => {
  await Promise.all([fetchUsers(), fetchGroups()])
})
</script>

<style scoped>
.admin-users {
  padding: 20px;
}

.users-table {
  margin: 20px 0;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

th {
  background-color: #f5f5f5;
}

.banned {
  color: #ff4444;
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

.ban {
  background-color: #ff4444;
  color: white;
}

.unban {
  background-color: #42b983;
  color: white;
}

.delete {
  background-color: #999;
  color: white;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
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

.form-group input,
.form-group select {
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

.form-actions button[type='submit'] {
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
