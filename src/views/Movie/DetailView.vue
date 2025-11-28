<template>
  <div class="movie-detail">
    <div v-if="movieStore.loading" class="loading">加载中...</div>
    <div v-else-if="!movieStore.currentMovie" class="not-found">影视不存在</div>

    <div v-else class="movie-content">
      <div class="movie-header">
        <img :src="movieStore.currentMovie.thumbnail" alt="封面" class="movie-thumbnail" />
        <div class="movie-info">
          <h1>{{ movieStore.currentMovie.title }}</h1>
          <p class="year">年代: {{ movieStore.currentMovie.year }}</p>
          <div class="description">{{ movieStore.currentMovie.description }}</div>
        </div>
      </div>

      <!-- 播放器 -->
      <VideoPlayer :movie="movieStore.currentMovie" />

      <!-- 评论区 -->
      <div class="comments-section">
        <h3>评论区</h3>

        <!-- 添加评论 -->
        <div class="add-comment" v-if="authStore.isAuthenticated">
          <textarea v-model="commentContent" placeholder="写下你的评论..." rows="3"></textarea>
          <button @click="submitComment" :disabled="!commentContent.trim()">提交评论</button>
        </div>

        <!-- 评论列表 -->
        <div class="comments-list">
          <div v-if="movieStore.comments.length === 0" class="no-comments">暂无评论</div>

          <div v-for="comment in movieStore.comments" :key="comment.id" class="comment-item">
            <div class="comment-header">
              <span class="username">{{ comment.username }}</span>
              <span class="time">{{ formatTime(comment.created_at) }}</span>
              <button
                v-if="authStore.user?.id === comment.user_id || authStore.user?.group_id === '1'"
                @click="deleteComment(comment.id)"
                class="delete-btn"
              >
                删除
              </button>
            </div>
            <div class="comment-content">{{ comment.content }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useMovieStore } from '@/stores/movie'
import { useAuthStore } from '@/stores/auth'
import VideoPlayer from '@/components/player/VideoPlayer.vue'

const route = useRoute()
const movieStore = useMovieStore()
const authStore = useAuthStore()
const commentContent = ref('')

// 获取影视详情
const fetchMovie = async () => {
  const id = route.params.id as string
  await movieStore.fetchMovieById(id)
}

// 提交评论
const submitComment = async () => {
  if (!commentContent.value.trim() || !authStore.user) return

  try {
    await movieStore.addComment({
      movie_id: route.params.id as string,
      user_id: authStore.user.id,
      username: authStore.user.username,
      content: commentContent.value.trim(),
    })
    commentContent.value = ''
  } catch (error) {
    alert('评论失败: ' + (error as Error).message)
  }
}

// 删除评论
const deleteComment = async (id: string) => {
  if (confirm('确定删除这条评论吗？')) {
    try {
      await movieStore.deleteComment(id)
    } catch (error) {
      alert('删除失败: ' + (error as Error).message)
    }
  }
}

// 格式化时间
const formatTime = (timeStr: string) => {
  return new Date(timeStr).toLocaleString()
}

// 初始化
fetchMovie()
</script>

<style scoped>
.movie-detail {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.movie-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.movie-thumbnail {
  width: 200px;
  height: auto;
  border-radius: 8px;
}

.movie-info {
  flex: 1;
}

.movie-info h1 {
  margin-top: 0;
}

.year {
  color: #666;
  font-size: 16px;
}

.description {
  margin: 10px 0;
  line-height: 1.6;
}

.comments-section {
  margin-top: 30px;
}

.add-comment {
  margin-bottom: 20px;
}

.add-comment textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
}

.add-comment button {
  margin-top: 10px;
  padding: 8px 16px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.add-comment button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.comment-item {
  padding: 15px;
  border-bottom: 1px solid #eee;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.username {
  font-weight: bold;
}

.time {
  color: #999;
  font-size: 12px;
}

.delete-btn {
  color: #ff4444;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 12px;
}

.loading,
.not-found,
.no-comments {
  text-align: center;
  padding: 50px;
  color: #666;
}
</style>
