import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import HomeView from '@/views/HomeView.vue';

// 懒加载组件
const LoginView = () => import('@/views/Auth/Login.vue');
const RegisterView = () => import('@/views/Auth/Register.vue');
const MovieListView = () => import('@/views/Movie/ListView.vue');
const MovieDetailView = () => import('@/views/Movie/DetailView.vue');
const UserProfileView = () => import('@/views/User/Profile.vue');
const UserEditView = () => import('@/views/User/Edit.vue');
const UserHistoryView = () => import('@/views/User/HistoryView.vue'); // 添加这行
const AdminDashboardView = () => import('@/views/Admin/Dashboard.vue');
const AdminUserManagementView = () => import('@/views/Admin/UserManagement.vue');
const AdminMovieManagementView = () => import('@/views/Admin/MovieManagement.vue');
const AdminGroupManagementView = () => import('@/views/Admin/GroupManagement.vue');

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guest: true }
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { guest: true }
    },
    {
      path: '/movies',
      name: 'movieList',
      component: MovieListView
    },
    {
      path: '/movies/:id',
      name: 'movieDetail',
      component: MovieDetailView,
      meta: { requiresAuth: true }
    },
    {
      path: '/user/profile',
      name: 'userProfile',
      component: UserProfileView,
      meta: { requiresAuth: true }
    },
    {
      path: '/user/edit',
      name: 'userEdit',
      component: UserEditView,
      meta: { requiresAuth: true }
    },
    {
      path: '/user/history', // 添加历史记录路由
      name: 'userHistory',
      component: UserHistoryView,
      meta: { requiresAuth: true }
    },
    {
      path: '/admin',
      name: 'adminDashboard',
      component: AdminDashboardView,
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/admin/users',
      name: 'adminUserManagement',
      component: AdminUserManagementView,
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/admin/movies',
      name: 'adminMovieManagement',
      component: AdminMovieManagementView,
      meta: { requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/admin/groups',
      name: 'adminGroupManagement',
      component: AdminGroupManagementView,
      meta: { requiresAuth: true, requiresAdmin: true }
    }
  ]
});

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  
  // 如果未加载用户信息，尝试获取
  if (!authStore.isAuthenticated && !authStore.loading) {
    await authStore.fetchCurrentUser();
  }
  
  // 需要登录的路由
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    // 安全处理redirect参数
    const redirectPath = to.fullPath !== '/' ? to.fullPath : undefined;
    next({ 
      name: 'login', 
      query: redirectPath ? { redirect: redirectPath } : {} 
    });
  }
  // 需要管理员权限的路由
  else if (to.meta.requiresAdmin && authStore.user?.group_id !== '1') {
    next({ name: 'home' });
  }
  // 已登录用户访问登录/注册页
  else if ((to.meta.guest && authStore.isAuthenticated)) {
    next({ name: 'home' });
  }
  else {
    next();
  }
});

export default router;