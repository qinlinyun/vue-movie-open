<template>
  <div class="movie-list-page container">
    <div class="page-header">
      <h1 class="page-title">影视列表</h1>
      
      <div class="search-filter">
        <div class="search-box">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="搜索影片..."
            @input="filterMovies"
            class="search-input"
          >
          <button class="search-btn">
            <i class="search-icon">🔍</i>
          </button>
        </div>
        
        <select class="filter-select" v-model="yearFilter" @change="filterMovies">
          <option value="">全部年份</option>
          <option v-for="year in uniqueYears" :key="year" :value="year">
            {{ year }}
          </option>
        </select>
      </div>
    </div>
    
    <div v-if="movieStore.loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    
    <div v-else>
      <div class="movies-grid">
        <div 
          v-for="movie in filteredMovies" 
          :key="movie.id" 
          class="movie-card fade-in"
          :style="{ animationDelay: `${index * 0.1}s` }"
        >
          <router-link :to="`/movies/${movie.id}`" class="card-link">
            <div class="card-image">
              <img :src="movie.thumbnail" :alt="movie.title" class="movie-poster">
              <div class="card-overlay">
                <div class="overlay-content">
                  <span class="play-icon">▶</span>
                  <span class="view-details">查看详情</span>
                </div>
              </div>
              <div class="year-badge">{{ movie.year }}</div>
            </div>
            
            <div class="card-content">
              <h3 class="movie-title">{{ movie.title }}</h3>
              <p class="movie-desc">{{ truncateDescription(movie.description) }}</p>
              <div class="card-meta">
                <span class="episodes-count">{{ countEpisodes(movie.episodes) }} 集</span>
                <span class="update-time">更新于 {{ formatDate(movie.updated_at) }}</span>
              </div>
            </div>
          </router-link>
        </div>
      </div>
      
      <div v-if="filteredMovies.length === 0" class="empty-state">
        <div class="empty-icon">📁</div>
        <h3>没有找到相关影片</h3>
        <p>尝试使用其他关键词搜索</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useMovieStore } from '@/stores/movie';

const movieStore = useMovieStore();
const searchQuery = ref('');
const yearFilter = ref('');
const filteredMovies = ref([]);
let index = 0;

// 获取影视列表
const fetchMovies = async () => {
  await movieStore.fetchMovies();
  filterMovies();
};

// 过滤影片
const filterMovies = () => {
  let results = [...movieStore.movies];
  
  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    results = results.filter(movie => 
      movie.title.toLowerCase().includes(query) || 
      movie.description.toLowerCase().includes(query)
    );
  }
  
  // 年份过滤
  if (yearFilter.value) {
    results = results.filter(movie => movie.year === yearFilter.value);
  }
  
  filteredMovies.value = results;
};

// 获取唯一年份
const uniqueYears = computed(() => {
  const years = movieStore.movies.map(movie => movie.year);
  return [...new Set(years)].sort((a, b) => b.localeCompare(a));
});

// 截断描述
const truncateDescription = (description: string) => {
  if (description.length > 100) {
    return description.substring(0, 100) + '...';
  }
  return description;
};

// 计算集数
const countEpisodes = (episodes: string) => {
  return episodes ? episodes.split('|').length : 0;
};

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString();
};

onMounted(() => {
  fetchMovies();
});
</script>

<style scoped>
.movie-list-page {
  padding: 20px 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 20px;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-color);
  position: relative;
  padding-bottom: 10px;
}

.page-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 50px;
  height: 3px;
  background-color: var(--primary-color);
  border-radius: 3px;
}

.search-filter {
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
}

.search-box {
  display: flex;
  align-items: center;
}

.search-input {
  padding: 12px 15px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md) 0 0 var(--radius-md);
  font-size: 1rem;
  width: 250px;
  outline: none;
  transition: var(--transition);
}

.search-input:focus {
  border-color: var(--primary-color);
}

.search-btn {
  padding: 12px 15px;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  cursor: pointer;
}

.filter-select {
  padding: 12px 15px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background-color: white;
  outline: none;
}

.movies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 30px;
}

.movie-card {
  background-color: var(--card-bg);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  transition: var(--transition);
  height: 100%;
  display: flex;
  flex-direction: column;
}

.movie-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-lg);
}

.card-link {
  display: flex;
  flex-direction: column;
  height: 100%;
  color: inherit;
}

.card-image {
  position: relative;
  overflow: hidden;
  aspect-ratio: 2/3;
}

.movie-poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: var(--transition);
}

.movie-card:hover .movie-poster {
  transform: scale(1.05);
}

.card-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: var(--transition);
}

.movie-card:hover .card-overlay {
  opacity: 1;
}

.overlay-content {
  text-align: center;
  color: white;
}

.play-icon {
  display: inline-block;
  width: 60px;
  height: 60px;
  line-height: 60px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  font-size: 24px;
  margin-bottom: 10px;
}

.view-details {
  font-size: 0.9rem;
}

.year-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
}

.card-content {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.movie-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 10px;
  color: var(--text-color);
}

.movie-desc {
  color: var(--text-light);
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 15px;
  flex: 1;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 0;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border-color);
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 20px;
  opacity: 0.3;
}

/* 响应式样式 */
@media (max-width: 992px) {
  .movies-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .search-filter {
    width: 100%;
  }
  
  .search-input {
    width: 100%;
  }
}

@media (max-width: 576px) {
  .movies-grid {
    grid-template-columns: 1fr;
  }
  
  .search-filter {
    flex-direction: column;
    gap: 10px;
  }
  
  .filter-select {
    width: 100%;
  }
}
</style>