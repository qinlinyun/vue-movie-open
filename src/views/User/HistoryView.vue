<template>
  <div class="watch-history-container">
    <div class="history-header">
      <h1>我的观看历史</h1>
      <button @click="clearAllHistory" class="clear-btn">清空历史</button>
    </div>
    
    <div v-if="loading" class="loading-spinner">
      <div class="spinner"></div>
      <p>加载历史记录中...</p>
    </div>
    
    <div v-if="!loading && watchHistory.length === 0" class="empty-history">
      <div class="empty-icon">📺</div>
      <h3>暂无观看历史</h3>
      <p>开始观看视频，记录将显示在这里</p>
      <router-link to="/movies" class="browse-btn">浏览影片</router-link>
    </div>
    
    <div v-if="watchHistory.length > 0" class="history-grid">
      <!-- 按影片分组显示 -->
      <div v-for="(movieGroup, index) in groupedHistory" :key="index" class="history-group">
        <div class="movie-header">
          <img :src="movieGroup.thumbnail" alt="封面" class="movie-poster">
          <div class="movie-info">
            <h3 class="movie-title">{{ movieGroup.title }}</h3>
            <span class="watch-count">观看了 {{ movieGroup.episodes.length }} 集</span>
          </div>
        </div>
        
        <div class="episodes-list">
          <div v-for="episode in movieGroup.episodes" :key="episode.episodeIndex" class="episode-item">
            <div class="episode-info">
              <span class="episode-name">{{ episode.episodeName }}</span>
              <span class="progress-text">{{ formatProgress(episode.position, episode.duration) }}</span>
            </div>
            
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                :style="{ width: `${calculateProgress(episode.position, episode.duration)}%` }"
              ></div>
            </div>
            
            <div class="episode-actions">
              <button @click="resumePlay(episode)" class="resume-btn">继续观看</button>
              <button @click="removeEpisode(episode)" class="remove-btn">移除</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { getMovieById } from '@/api/movie';
import type { Movie } from '@/types';

const router = useRouter();
const authStore = useAuthStore();
const loading = ref(false);
const watchHistory = ref([]);
const moviesCache = ref({});

// 加载观看历史
const loadWatchHistory = async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }
  
  loading.value = true;
  
  try {
    const episodeHistoryKey = `episode_history_${authStore.user.id}`;
    const episodeHistory = localStorage.getItem(episodeHistoryKey);
    
    if (episodeHistory) {
      watchHistory.value = JSON.parse(episodeHistory);
      
      // 加载影片信息
      for (const item of watchHistory.value) {
        if (!moviesCache.value[item.movieId]) {
          const movie = await getMovieById(item.movieId);
          if (movie) {
            moviesCache.value[item.movieId] = movie;
          }
        }
      }
    }
  } catch (error) {
    console.error('加载观看历史失败:', error);
  } finally {
    loading.value = false;
  }
};

// 按影片分组的历史记录
const groupedHistory = computed(() => {
  const groups = {};
  
  watchHistory.value.forEach(item => {
    const movie = moviesCache.value[item.movieId];
    if (!movie) return;
    
    if (!groups[item.movieId]) {
      groups[item.movieId] = {
        id: item.movieId,
        title: movie.title,
        thumbnail: movie.thumbnail,
        episodes: []
      };
    }
    
    groups[item.movieId].episodes.push(item);
  });
  
  // 转换为数组并按最后播放时间排序
  return Object.values(groups).sort((a, b) => {
    const aLastPlayed = a.episodes[0]?.lastPlayed || '';
    const bLastPlayed = b.episodes[0]?.lastPlayed || '';
    return new Date(bLastPlayed).getTime() - new Date(aLastPlayed).getTime();
  });
});

// 计算播放进度百分比
const calculateProgress = (position: number, duration: number) => {
  if (!duration || position >= duration) return 100;
  return Math.min(100, Math.round((position / duration) * 100));
};

// 格式化进度文本
const formatProgress = (position: number, duration: number) => {
  if (!duration) return '未开始';
  if (position >= duration) return '已看完';
  
  const positionMinutes = Math.floor(position / 60);
  const durationMinutes = Math.floor(duration / 60);
  return `${positionMinutes} / ${durationMinutes} 分钟`;
};

// 继续播放
const resumePlay = (episode: any) => {
  router.push({
    name: 'movieDetail',
    params: { id: episode.movieId },
    query: { resume: episode.episodeIndex }
  });
  
  // 存储要恢复的位置
  sessionStorage.setItem('resumePosition_' + episode.movieId + '_' + episode.episodeIndex, episode.position.toString());
};

// 移除单集记录
const removeEpisode = (episode: any) => {
  const episodeHistoryKey = `episode_history_${authStore.user.id}`;
  let episodeHistory = localStorage.getItem(episodeHistoryKey) ? 
    JSON.parse(localStorage.getItem(episodeHistoryKey)!) : [];
  
  // 过滤掉要移除的记录
  episodeHistory = episodeHistory.filter(
    (item: any) => !(item.movieId === episode.movieId && item.episodeIndex === episode.episodeIndex)
  );
  
  // 更新localStorage
  localStorage.setItem(episodeHistoryKey, JSON.stringify(episodeHistory));
  
  // 同时更新影片级别的历史记录
  const movieHistoryKey = `watch_history_${authStore.user.id}_${episode.movieId}`;
  const movieHistory = localStorage.getItem(movieHistoryKey);
  
  if (movieHistory) {
    const history = JSON.parse(movieHistory);
    delete history[`episode_${episode.episodeIndex}`];
    
    // 如果没有更多集的记录，删除整个影片记录
    if (Object.keys(history).length === 0) {
      localStorage.removeItem(movieHistoryKey);
    } else {
      localStorage.setItem(movieHistoryKey, JSON.stringify(history));
    }
  }
  
  // 更新本地状态
  watchHistory.value = episodeHistory;
};

// 清空所有历史
const clearAllHistory = () => {
  if (!confirm('确定要清空所有观看历史吗？此操作不可恢复！')) return;
  
  const episodeHistoryKey = `episode_history_${authStore.user.id}`;
  localStorage.removeItem(episodeHistoryKey);
  
  // 也清空所有影片级别的历史记录
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith(`watch_history_${authStore.user.id}_`)) {
      localStorage.removeItem(key);
    }
  });
  
  watchHistory.value = [];
};

onMounted(() => {
  loadWatchHistory();
});
</script>

<style scoped>
.watch-history-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.clear-btn {
  padding: 8px 16px;
  background: #ff4444;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 0;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #42b983;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-history {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 5rem;
  margin-bottom: 20px;
  opacity: 0.3;
}

.empty-history h3 {
  font-size: 1.5rem;
  color: #555;
  margin-bottom: 10px;
}

.empty-history p {
  color: #999;
  margin-bottom: 30px;
}

.browse-btn {
  display: inline-block;
  padding: 10px 20px;
  background: #42b983;
  color: white;
  text-decoration: none;
  border-radius: 8px;
}

.history-grid {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.history-group {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 15px rgba(0,0,0,0.08);
}

.movie-header {
  display: flex;
  padding: 15px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
}

.movie-poster {
  width: 80px;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
}

.movie-info {
  margin-left: 15px;
  flex: 1;
}

.movie-title {
  margin: 0 0 5px 0;
  font-size: 1.2rem;
  color: #2c3e50;
}

.watch-count {
  color: #888;
  font-size: 0.9rem;
}

.episodes-list {
  padding: 15px;
}

.episode-item {
  padding: 15px 0;
  border-bottom: 1px solid #eee;
}

.episode-item:last-child {
  border-bottom: none;
}

.episode-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.episode-name {
  font-weight: 500;
}

.progress-text {
  color: #888;
  font-size: 0.9rem;
}

.progress-bar {
  height: 6px;
  background: #eee;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 10px;
}

.progress-fill {
  height: 100%;
  background: #42b983;
  border-radius: 3px;
  transition: width 0.3s;
}

.episode-actions {
  display: flex;
  gap: 10px;
}

.resume-btn {
  padding: 6px 12px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.remove-btn {
  padding: 6px 12px;
  background: transparent;
  color: #999;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.remove-btn:hover {
  color: #ff4444;
  border-color: #ff4444;
}
</style>