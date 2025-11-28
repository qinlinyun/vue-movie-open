<template>
  <div class="admin-dashboard">
    <h1>管理员控制台</h1>
    
    <div class="stats-grid">
      <div class="stat-card">
        <h3>用户总数</h3>
        <p class="stat-value">{{ stats.users }}</p>
        <router-link to="/admin/users">管理用户</router-link>
      </div>
      
      <div class="stat-card">
        <h3>影片总数</h3>
        <p class="stat-value">{{ stats.movies }}</p>
        <router-link to="/admin/movies">管理影片</router-link>
      </div>
      
      <div class="stat-card">
        <h3>用户组数量</h3>
        <p class="stat-value">{{ stats.groups }}</p>
        <router-link to="/admin/groups">管理用户组</router-link>
      </div>
    </div>
    
    <div class="recent-activity">
      <h2>最近活动</h2>
      <div class="activity-list">
        <div class="activity-item">
          <span class="activity-date">刚刚</span>
          <span class="activity-content">管理员登录系统</span>
        </div>
        <div class="activity-item">
          <span class="activity-date">今天 10:23</span>
          <span class="activity-content">添加了新影片 "测试影片"</span>
        </div>
        <div class="activity-item">
          <span class="activity-date">昨天 15:47</span>
          <span class="activity-content">创建了新用户组 "VIP用户"</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getUsers } from '@/api/user';
import { getMovies } from '@/api/movie';
import { getGroups } from '@/api/user';

const stats = ref({
  users: 0,
  movies: 0,
  groups: 0
});

// 获取统计数据
const fetchStats = async () => {
  const [users, movies, groups] = await Promise.all([
    getUsers(),
    getMovies(),
    getGroups()
  ]);
  
  stats.value = {
    users: users.length,
    movies: movies.length,
    groups: groups.length
  };
};

onMounted(() => {
  fetchStats();
});
</script>

<style scoped>
.admin-dashboard {
  padding: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin: 30px 0;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.stat-card h3 {
  margin: 0 0 10px;
  color: #555;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  margin: 10px 0;
  color: #42b983;
}

.stat-card a {
  display: inline-block;
  margin-top: 15px;
  color: #42b983;
  text-decoration: none;
}

.recent-activity {
  margin-top: 40px;
}

.activity-list {
  margin-top: 15px;
}

.activity-item {
  display: flex;
  justify-content: space-between;
  padding: 15px;
  border-bottom: 1px solid #eee;
}

.activity-date {
  color: #999;
}

.activity-content {
  color: #555;
}
</style>