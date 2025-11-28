<template>
  <div id="app">
    <!-- 导航栏 -->
    <nav class="navbar">
      <div class="container">
        <router-link to="/" class="logo">影视系统</router-link>

        <div class="nav-links">
          <router-link to="/movies">影视列表</router-link>

          <template v-if="authStore.isAuthenticated">
            <router-link to="/user/profile">个人中心</router-link>
            <template v-if="authStore.user?.group_id === '1'">
              <router-link to="/admin">管理后台</router-link>
            </template>
            <button @click="logout">退出登录</button>
          </template>

          <template v-else>
            <router-link to="/login">登录</router-link>
            <router-link to="/register">注册</router-link>
          </template>
        </div>
      </div>
    </nav>

    <!-- 主要内容 -->
    <main class="container">
      <router-view />
    </main>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <p>&copy; {{ new Date().getFullYear() }} 影视系统 - 仅供学习使用</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

// 退出登录
const logout = async () => {
  await authStore.logout()
  window.location.href = '/'
}

// 初始化用户信息
onMounted(() => {
  if (!authStore.isAuthenticated) {
    authStore.fetchCurrentUser()
  }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.6;
  color: #333;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 导航栏 */
.navbar {
  background-color: #2c3e50;
  color: white;
  padding: 15px 0;
}

.navbar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 20px;
  font-weight: bold;
  color: white;
  text-decoration: none;
}

.nav-links {
  display: flex;
  gap: 20px;
  align-items: center;
}

.nav-links a {
  color: white;
  text-decoration: none;
}

.nav-links button {
  background: none;
  color: white;
  border: none;
  cursor: pointer;
  font-size: 16px;
}

/* 主要内容 */
main {
  padding: 30px 0;
  min-height: calc(100vh - 150px);
}

/* 页脚 */
.footer {
  background-color: #f5f5f5;
  padding: 20px 0;
  text-align: center;
  color: #666;
}
</style>
