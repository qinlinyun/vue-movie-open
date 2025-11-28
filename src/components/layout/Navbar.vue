<template>
  <nav class="navbar">
    <div class="container">
      <div class="navbar-content">
        <router-link to="/" class="logo">
          <span class="logo-icon">🎬</span>
          <span class="logo-text">影视平台</span>
        </router-link>
        
        <div class="nav-links">
          <router-link to="/" class="nav-link" :class="{ active: $route.name === 'home' }">
            首页
          </router-link>
          <router-link to="/movies" class="nav-link" :class="{ active: $route.name === 'movieList' }">
            影片列表
          </router-link>
          
          <template v-if="authStore.isAuthenticated">
            <router-link to="/user/history" class="nav-link" :class="{ active: $route.name === 'userHistory' }">
              观看历史
            </router-link>
            <router-link to="/user/profile" class="nav-link" :class="{ active: $route.name === 'userProfile' }">
              个人中心
            </router-link>
            
            <template v-if="authStore.user?.group_id === '1'">
              <router-link to="/admin" class="nav-link admin-link" :class="{ active: $route.name === 'adminDashboard' }">
                管理后台
              </router-link>
            </template>
            
            <button @click="authStore.logout()" class="logout-btn">
              退出登录
            </button>
          </template>
          
          <template v-else>
            <router-link to="/login" class="login-btn">
              登录
            </router-link>
            <router-link to="/register" class="register-btn">
              注册
            </router-link>
          </template>
        </div>
        
        <button class="mobile-menu-btn" @click="toggleMobileMenu">
          <span class="hamburger"></span>
        </button>
      </div>
      
      <!-- 移动端菜单 -->
      <div class="mobile-menu" :class="{ open: mobileMenuOpen }">
        <div class="mobile-menu-content">
          <router-link to="/" class="mobile-nav-link" @click="closeMobileMenu">
            首页
          </router-link>
          <router-link to="/movies" class="mobile-nav-link" @click="closeMobileMenu">
            影片列表
          </router-link>
          
          <template v-if="authStore.isAuthenticated">
            <router-link to="/user/history" class="mobile-nav-link" @click="closeMobileMenu">
              观看历史
            </router-link>
            <router-link to="/user/profile" class="mobile-nav-link" @click="closeMobileMenu">
              个人中心
            </router-link>
            
            <template v-if="authStore.user?.group_id === '1'">
              <router-link to="/admin" class="mobile-nav-link" @click="closeMobileMenu">
                管理后台
              </router-link>
            </template>
            
            <button @click="logoutAndClose" class="mobile-logout-btn">
              退出登录
            </button>
          </template>
          
          <template v-else>
            <router-link to="/login" class="mobile-nav-link" @click="closeMobileMenu">
              登录
            </router-link>
            <router-link to="/register" class="mobile-nav-link" @click="closeMobileMenu">
              注册
            </router-link>
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const mobileMenuOpen = ref(false);

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value;
};

const closeMobileMenu = () => {
  mobileMenuOpen.value = false;
};

const logoutAndClose = () => {
  authStore.logout();
  closeMobileMenu();
};
</script>

<style scoped>
.navbar {
  background-color: white;
  box-shadow: var(--shadow-sm);
  padding: 15px 0;
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-color);
  font-weight: 700;
  font-size: 1.25rem;
}

.logo-icon {
  font-size: 1.5rem;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-link {
  color: var(--text-color);
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  position: relative;
}

.nav-link.active {
  color: var(--primary-color);
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background-color: var(--primary-color);
  border-radius: 2px;
}

.nav-link:hover {
  background-color: var(--bg-color);
}

.admin-link {
  color: var(--primary-color);
  font-weight: 500;
}

.login-btn, .register-btn {
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  font-weight: 500;
}

.login-btn {
  color: var(--text-color);
}

.register-btn {
  background-color: var(--primary-color);
  color: white;
}

.register-btn:hover {
  background-color: var(--primary-dark);
}

.logout-btn {
  background-color: transparent;
  border: 1px solid var(--danger-color);
  color: var(--danger-color);
  padding: 8px 16px;
  border-radius: var(--radius-sm);
}

.logout-btn:hover {
  background-color: var(--danger-color);
  color: white;
}

.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
}

.hamburger {
  display: block;
  width: 24px;
  height: 2px;
  background-color: var(--text-color);
  position: relative;
}

.hamburger::before, .hamburger::after {
  content: '';
  position: absolute;
  width: 24px;
  height: 2px;
  background-color: var(--text-color);
  left: 0;
}

.hamburger::before {
  top: -8px;
}

.hamburger::after {
  bottom: -8px;
}

.mobile-menu {
  display: none;
  background-color: white;
  margin-top: 15px;
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.mobile-menu.open {
  display: block;
}

.mobile-menu-content {
  display: flex;
  flex-direction: column;
}

.mobile-nav-link {
  padding: 15px 20px;
  color: var(--text-color);
  border-bottom: 1px solid var(--border-color);
}

.mobile-nav-link:last-child {
  border-bottom: none;
}

.mobile-nav-link:hover {
  background-color: var(--bg-color);
}

.mobile-logout-btn {
  padding: 15px 20px;
  background: none;
  border: none;
  text-align: left;
  color: var(--danger-color);
  font-size: inherit;
}

/* 响应式样式 */
@media (max-width: 992px) {
  .nav-links {
    display: none;
  }
  
  .mobile-menu-btn {
    display: block;
  }
}

@media (max-width: 576px) {
  .logo-text {
    display: none;
  }
}