<template>
  <div class="home">
    <div class="hero">
      <h1>欢迎来到影视系统</h1>
      <p>享受您的观影体验</p>
      <router-link to="/movies" class="btn">浏览影视</router-link>
    </div>
    
    <div class="featured">
      <h2>热门推荐</h2>
      <div class="movies-grid">
        <div v-for="movie in featuredMovies" :key="movie.id" class="movie-card">
          <router-link :to="`/movies/${movie.id}`">
            <img :src="movie.thumbnail" :alt="movie.title" class="movie-poster">
            <h3>{{ movie.title }}</h3>
            <p class="year">{{ movie.year }}</p>
          </router-link>
        </div>
        <div v-if="featuredMovies.length === 0" class="no-movies">
          暂无推荐影片，请登录后浏览更多内容
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useMovieStore } from '@/stores/movie';

const movieStore = useMovieStore();
const featuredMovies = movieStore.movies.slice(0, 6);

onMounted(() => {
  if (movieStore.movies.length === 0) {
    movieStore.fetchMovies();
  }
});
</script>

<style scoped>
.home {
  padding: 20px 0;
}

.hero {
  text-align: center;
  padding: 60px 20px;
  background: linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%);
  color: white;
  border-radius: 10px;
  margin-bottom: 40px;
}

.hero h1 {
  font-size: 3rem;
  margin-bottom: 20px;
}

.hero p {
  font-size: 1.2rem;
  margin-bottom: 30px;
}

.btn {
  display: inline-block;
  padding: 12px 24px;
  background: #42b983;
  color: white;
  text-decoration: none;
  border-radius: 4px;
  font-weight: bold;
}

.featured {
  margin-top: 40px;
}

.movies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.movie-card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.3s;
}

.movie-card:hover {
  transform: translateY(-5px);
}

.movie-poster {
  width: 100%;
  height: 300px;
  object-fit: cover;
}

.movie-card h3 {
  padding: 10px;
  font-size: 1rem;
  margin: 0;
}

.year {
  padding: 0 10px 10px;
  color: #666;
  font-size: 0.9rem;
  margin: 0;
}

.no-movies {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
  color: #666;
}
</style>