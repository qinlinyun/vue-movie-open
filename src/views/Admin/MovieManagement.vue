<template>
  <div class="admin-movies">
    <h2>影视管理</h2>
    
    <div class="movies-table">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>标题</th>
            <th>年代</th>
            <th>集数</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="movie in movieStore.movies" :key="movie.id">
            <td>{{ movie.id }}</td>
            <td>{{ movie.title }}</td>
            <td>{{ movie.year }}</td>
            <td>{{ countEpisodes(movie.episodes) }}</td>
            <td class="actions">
              <button @click="editMovie(movie)">编辑</button>
              <button @click="deleteMovie(movie.id)" class="delete">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- 影视编辑弹窗 -->
    <div v-if="currentMovie || isNewMovie" class="modal-overlay">
      <div class="modal">
        <h3>{{ isNewMovie ? '添加影视' : '编辑影视' }}</h3>
        <form @submit.prevent="saveMovie">
          <div class="form-group">
            <label>标题</label>
            <input v-model="movieForm.title" type="text" required>
          </div>
          <div class="form-group">
            <label>年代</label>
            <input v-model="movieForm.year" type="text" required>
          </div>
          <div class="form-group">
            <label>简介</label>
            <textarea v-model="movieForm.description" rows="4" required></textarea>
          </div>
          <div class="form-group">
            <label>集数配置</label>
            <div class="episodes-help">
              格式: 第一集$/path1|第二集$/path2 (每行一个)
            </div>
            <textarea 
              v-model="episodesText" 
              rows="6"
              placeholder="第一集$/videos/ep1.m3u8
第二集$/videos/ep2.m3u8"
            ></textarea>
          </div>
          <div class="form-group">
            <label>缩略图URL</label>
            <input v-model="movieForm.thumbnail" type="text" required>
          </div>
          <div class="form-group">
            <label>自定义播放器URL (可选)</label>
            <input v-model="movieForm.custom_player_url" type="text">
          </div>
          <div class="form-actions">
            <button type="submit">保存</button>
            <button type="button" @click="closeModal">取消</button>
          </div>
        </form>
      </div>
    </div>
    
    <button class="add-btn" @click="addMovie">添加影视</button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useMovieStore } from '@/stores/movie';

const movieStore = useMovieStore();
const currentMovie = ref(null);
const isNewMovie = ref(false);
const movieForm = ref({
  title: '',
  description: '',
  year: '',
  episodes: '',
  thumbnail: '',
  custom_player_url: ''
});
const episodesText = ref('');

// 计算集数数量
const countEpisodes = (episodesStr) => {
  return episodesStr ? episodesStr.split('|').length : 0;
};

// 监听episodesText变化，更新到form
watch(episodesText, (value) => {
  if (value) {
    // 将换行转换为|分隔
    movieForm.value.episodes = value.split('\n')
      .map(line => line.trim())
      .filter(line => line)
      .join('|');
  } else {
    movieForm.value.episodes = '';
  }
});

// 编辑影视
const editMovie = (movie) => {
  isNewMovie.value = false;
  currentMovie.value = movie;
  movieForm.value = { ...movie };
  
  // 将|分隔转换为换行
  episodesText.value = movie.episodes ? movie.episodes.split('|').join('\n') : '';
};

// 添加影视
const addMovie = () => {
  isNewMovie.value = true;
  currentMovie.value = null;
  movieForm.value = {
    title: '',
    description: '',
    year: new Date().getFullYear().toString(),
    episodes: '',
    thumbnail: '/thumbnails/default.jpg',
    custom_player_url: ''
  };
  episodesText.value = '';
};

// 保存影视
const saveMovie = async () => {
  try {
    if (isNewMovie.value) {
      await movieStore.addMovie(movieForm.value);
    } else {
      await movieStore.updateMovie(currentMovie.value.id, movieForm.value);
    }
    closeModal();
  } catch (error) {
    alert('操作失败: ' + (error as Error).message);
  }
};

// 删除影视
const deleteMovie = async (id) => {
  if (confirm('确定删除该影视吗？')) {
    try {
      await movieStore.deleteMovie(id);
    } catch (error) {
      alert('删除失败: ' + (error as Error).message);
    }
  }
};

// 关闭弹窗
const closeModal = () => {
  currentMovie.value = null;
  isNewMovie.value = false;
};

// 初始化加载影视列表
movieStore.fetchMovies();
</script>

<style scoped>
.admin-movies {
  padding: 20px;
}

.movies-table {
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
  overflow-y: auto;
  padding: 20px;
}

.modal {
  background: white;
  padding: 30px;
  border-radius: 8px;
  width: 100%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
}

.form-group input, .form-group textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.episodes-help {
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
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