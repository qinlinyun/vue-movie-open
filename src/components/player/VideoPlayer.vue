<template>
  <div class="video-player-container">
    <!-- 自定义播放器 -->
    <div v-if="movie.custom_player_url" class="custom-player">
      <iframe 
        :src="movie.custom_player_url" 
        frameborder="0" 
        width="100%" 
        height="500px"
        allowfullscreen
      ></iframe>
    </div>
    
    <!-- Video.js播放器 -->
    <div v-else>
      <video
        id="video-player"
        class="video-js vjs-big-play-centered vjs-fluid"
        controls
        preload="auto"
        :poster="movie.thumbnail"
      >
        <source :src="currentPlayUrl" type="application/x-mpegURL">
        您的浏览器不支持HLS播放，请升级浏览器
      </video>
      
      <!-- 集数选择 -->
      <div v-if="episodes.length > 1" class="episodes-selector">
        <h4>选择集数:</h4>
        <div class="episodes-buttons">
          <button
            v-for="(episode, index) in episodes"
            :key="index"
            @click="selectEpisode(index)"
            :class="{ active: currentEpisodeIndex === index }"
          >
            {{ episode.name }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import { useAuthStore } from '@/stores/auth';
import { getGroups } from '@/api/user';
import { parseEpisodes, buildPlayUrl } from '@/utils/helpers';
import type { Movie } from '@/types';

const props = defineProps<{
  movie: Movie;
}>();

const authStore = useAuthStore();
const episodes = ref(parseEpisodes(props.movie.episodes));
const currentEpisodeIndex = ref(0);
const currentPlayUrl = ref('');
let player: videojs.Player | null = null;

// 获取用户组域名
const getGroupDomain = async () => {
  if (!authStore.user) return '';
  const groups = await getGroups();
  const userGroup = groups.find(g => g.id === authStore.user?.group_id);
  return userGroup?.domain || 'https://default.example.com';
};

// 构建播放URL
const buildUrl = async () => {
  if (episodes.value.length === 0) return;
  
  const domain = await getGroupDomain();
  const currentEpisode = episodes.value[currentEpisodeIndex.value];
  currentPlayUrl.value = buildPlayUrl(currentEpisode.path, domain);
  
  // 更新播放器源
  if (player) {
    player.src({
      src: currentPlayUrl.value,
      type: 'application/x-mpegURL'
    });
    player.load();
  }
};

// 选择集数
const selectEpisode = (index: number) => {
  currentEpisodeIndex.value = index;
  buildUrl();
};

// 初始化播放器
const initPlayer = () => {
  const videoElement = document.getElementById('video-player');
  if (videoElement && !player) {
    player = videojs(videoElement, {
      autoplay: false,
      controls: true,
      responsive: true,
      fluid: true,
      playbackRates: [0.5, 1, 1.25, 1.5, 2],
      sources: [{
        src: currentPlayUrl.value,
        type: 'application/x-mpegURL'
      }]
    });
  }
};

// 监听剧集切换事件
const handleEpisodeEvent = (e: any) => {
  selectEpisode(e.detail);
};

// 监听movie变化
watch(() => props.movie, () => {
  episodes.value = parseEpisodes(props.movie.episodes);
  currentEpisodeIndex.value = 0;
  buildUrl();
}, { immediate: true });

onMounted(async () => {
  await buildUrl();
  if (!props.movie.custom_player_url) {
    initPlayer();
  }
  
  // 监听外部剧集切换事件
  window.addEventListener('playEpisode', handleEpisodeEvent);
});

// 组件卸载时销毁播放器
onUnmounted(() => {
  if (player) {
    player.dispose();
    player = null;
  }
  window.removeEventListener('playEpisode', handleEpisodeEvent);
});
</script>

<style scoped>
.video-player-container {
  background: #000;
  border-radius: 8px;
  overflow: hidden;
}

.episodes-selector {
  background: #1a1a1a;
  padding: 15px;
}

.episodes-selector h4 {
  color: white;
  margin: 0 0 10px 0;
  font-size: 1rem;
}

.episodes-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.episodes-buttons button {
  padding: 6px 12px;
  border: 1px solid #333;
  border-radius: 4px;
  background: #2a2a2a;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.episodes-buttons button:hover {
  background: #3a3a3a;
}

.episodes-buttons button.active {
  background: #42b983;
  border-color: #42b983;
  color: white;
}

.custom-player {
  width: 100%;
  height: 500px;
}
</style>