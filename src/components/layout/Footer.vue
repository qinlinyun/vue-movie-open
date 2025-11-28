<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-brand">
          <div class="logo">
            <span class="logo-icon">🎬</span>
            <span class="logo-text">影视平台</span>
          </div>
          <p class="brand-desc">
            提供高质量的影视资源，享受精彩的观影体验
          </p>
        </div>
        
        <div class="footer-links">
          <div class="footer-link-group">
            <h4 class="link-title">快速链接</h4>
            <router-link to="/" class="footer-link">首页</router-link>
            <router-link to="/movies" class="footer-link">影片列表</router-link>
            <router-link to="/user/profile" class="footer-link">个人中心</router-link>
          </div>
          
          <div class="footer-link-group">
            <h4 class="link-title">用户服务</h4>
            <a href="#" class="footer-link">帮助中心</a>
            <a href="#" class="footer-link">隐私政策</a>
            <a href="#" class="footer-link">用户协议</a>
          </div>
          
          <div class="footer-link-group">
            <h4 class="link-title">联系我们</h4>
            <a href="#" class="footer-link">邮箱：support@example.com</a>
            <a href="#" class="footer-link">微信：movieplatform</a>
            <a href="#" class="footer-link">QQ：123456789</a>
          </div>
        </div>
      </div>
      
      <div class="footer-bottom">
        <p>© {{ new Date().getFullYear() }} 影视平台. 保留所有权利.</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
// 页脚组件逻辑
</script>

<style scoped>
.footer {
  background-color: var(--text-color);
  color: white;
  padding: 50px 0 20px;
  margin-top: 50px;
}

.footer-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 40px;
  margin-bottom: 40px;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 1.25rem;
}

.logo-icon {
  font-size: 1.5rem;
}

.brand-desc {
  color: var(--text-muted);
  line-height: 1.8;
}

.footer-links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
}

.link-title {
  font-size: 1rem;
  margin-bottom: 15px;
  position: relative;
  padding-bottom: 8px;
}

.link-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 30px;
  height: 2px;
  background-color: var(--primary-color);
}

.footer-link {
  display: block;
  color: var(--text-muted);
  margin-bottom: 10px;
}

.footer-link:hover {
  color: var(--primary-color);
}

.footer-bottom {
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
  color: var(--text-muted);
}

/* 响应式样式 */
@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  
  .footer {
    padding: 30px 0 20px;
  }
}