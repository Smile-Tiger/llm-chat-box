<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Search, ChatLineRound, Document, Setting } from '@element-plus/icons-vue'
import SearchDialog from '@/components/SearchDialog.vue'
import ChangeTheme from '@/components/ChangeTheme.vue'

// 导入全局样式（包含主题变量）
import '@/assets/styles/global.scss'

// 搜索相关状态
const searchText = ref('')
const showSearchDialog = ref(false)

/**
 * 处理搜索框点击
 */
const handleSearchClick = () => {
  showSearchDialog.value = true
}

/**
 * 处理点击遮罩层关闭对话框
 * @param {Event} event - 点击事件
 */
const handleOverlayClick = (event) => {
  // 只有当点击的是遮罩层本身时才关闭对话框
  if (event.target.classList.contains('search-dialog-overlay')) {
    showSearchDialog.value = false
  }
}

/**
 * 处理点击外部关闭对话框
 * @param {Event} event - 点击事件
 */
const handleClickOutside = (event) => {
  const searchDialog = document.querySelector('.search-dialog')
  if (
    searchDialog && // 条件1：对话框元素存在
    !searchDialog.contains(event.target) && // 条件2：点击的元素不在对话框内部
    !event.target.closest('.search-container') // 条件3：点击的元素不在搜索框内部
  ) {
    showSearchDialog.value = false // 关闭对话框
  }
}

/**
 * 处理快捷键
 * @param {KeyboardEvent} event - 键盘事件
 */
const handleKeydown = (event) => {
  // ESC 关闭对话框
  if (event.key === 'Escape') {
    showSearchDialog.value = false
  }
  // Cmd/Ctrl + K 打开对话框
  if ((event.metaKey || event.ctrlKey) && (event.key === 'k' || event.key === 'K')) {
    event.preventDefault()
    showSearchDialog.value = true
  }
}

// 组件挂载时
onMounted(() => {
  // 添加事件监听器
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeydown)
  // 监听主题变化事件
})

// 组件卸载时
onUnmounted(() => {
  // 移除事件监听器
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="home-page">
    <!-- Nav导航栏 -->
    <header class="header">
      <div class="header-left">
        <span class="logo-text">LLM Chat</span>
      </div>
      <div class="header-right">
        <ChangeTheme />
        <!-- 这里利用handleSearchClick函数来触发搜索对话框的显示 -->
        <div class="search-container" @click="handleSearchClick">
          <div class="search-input">
            <el-icon class="search-icon"><Search /></el-icon>
            <input type="text" placeholder="搜索" readonly v-model="searchText" />
            <div class="shortcut-key">⌘ K</div>
          </div>
        </div>

        <a href="https://github.com/Solomon-He/LLM-chat" target="_blank" class="github-link">
          <img src="@/assets/photo/github.png" alt="GitHub" class="github-icon" />
        </a>
      </div>
    </header>

    <!-- 添加主体内容 -->
    <main class="main-content">
      <div class="hero-section">
        <h1 class="title">欢迎使用 LLM Chat</h1>
        <p class="description">一个强大的 AI 聊天助手，基于大语言模型，为您提供智能对话体验</p>
        <div class="features">
          <!-- + 这里我可以增加鼠标移动过来显示点击图案 -->
          <div class="feature-item">
            <el-icon class="feature-icon"><ChatLineRound /></el-icon>
            <h3>智能对话</h3>
            <p>自然流畅的对话体验，理解上下文</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon"><Document /></el-icon>
            <h3>文件支持</h3>
            <p>支持多种格式文件上传，增强信息输入</p>
            <p class="note">注意：由于接口限制，后台无法读取到文件内容</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon"><Setting /></el-icon>
            <h3>个性化设置</h3>
            <p>可自定义的对话参数，满足不同场景需求</p>
            <p class="note" style="color: #3f7af1">支持 deepseek_r1 模型</p>
          </div>
        </div>

        <!-- * 声明式导航 -->
        <router-link to="/chat" class="start-button">
          <span class="mirror-text">开始对话</span>
          <div class="liquid"></div>
        </router-link>
      </div>
    </main>

    <!-- 搜索对话框（Vue3的一个组件，用于完成显示和隐藏的） -->
    <Transition name="fade">
      <!-- 这个类名是判断你是否点击了遮罩，点击是由浅入深，意思是如果点击container里面的元素包括本身，console.log是不会包括父标签的 -->
      <div v-if="showSearchDialog" class="search-dialog-overlay" @click="handleOverlayClick">
        <!-- 这个类名是修饰对话框的样式 -->
        <div class="search-dialog-container">
          <SearchDialog />
        </div>
      </div>
    </Transition>
  </div>
</template>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh; // 确保页面至少占满整个视口高度
  background-color: var(--bg-primary); // 使用主题变量：主要背景色
  color: var(--text-primary); // 使用主题变量：主要文字色
  transition: background-color 0.3s ease, color 0.3s ease; // 添加过渡效果
}

.header {
  height: 64px; // 固定头部高度
  padding: 0 32px; // 左右内边距
  display: flex; // 使用弹性布局
  align-items: center; // 垂直居中
  justify-content: space-between; // 两端对齐
  border-bottom: 1px solid var(--border-color); // 使用主题变量：边框颜色
  background-color: var(--header-bg); // 使用主题变量：头部背景色
  transition: background-color 0.3s ease, border-color 0.3s ease; // 添加过渡效果

  .header-left {
    flex-shrink: 0; // 防止logo被压缩
    .logo-text {
      font-size: 20px;
      font-weight: 600;
      color: var(--text-primary); // 使用主题变量：主要文字色
      cursor: pointer;
      user-select: none;
      white-space: nowrap; // 防止文字换行
      transition: color 0.3s ease; // 添加过渡效果
    }
  }

  .header-right {
    display: flex; // 使用弹性布局
    align-items: center; // 垂直居中对齐
    gap: 16px; // 子元素之间的间距
    flex: 1; // 占据剩余空间
    justify-content: flex-end; // 右对齐

    .search-container {
      flex: 1; // 搜索框容器占据剩余空间
      max-width: 280px; // 最大宽度限制
      min-width: 40px; // 减小最小宽度
      margin-left: 16px; // 与logo保持距离

      .search-input {
        display: flex; // 搜索框内部使用弹性布局
        align-items: center; // 搜索框内部元素垂直居中

        width: 100%; // 搜索框宽度填充容器
        height: 32px; // 搜索框固定高度
        padding: 0 12px; // 左右内边距
        border-radius: 6px; // 圆角边框
        background-color: var(--input-bg); // 使用主题变量：输入框背景色
        border: 1px solid var(--input-border); // 使用主题变量：输入框边框色
        transition: background-color 0.3s ease, border-color 0.3s ease; // 添加过渡效果

        .search-icon {
          flex-shrink: 0; // 防止图标被压缩
          font-size: 14px; // 搜索图标大小
          color: var(--text-secondary); // 使用主题变量：次要文字色
          margin-right: 8px; // 图标右侧间距
          transition: color 0.3s ease; // 添加过渡效果
        }

        input {
          flex: 1; // 输入框占据剩余空间
          width: 0; // 添加这行，强制输入框从0开始计算宽度
          min-width: 0; // 防止输入框溢出
          border: none; // 移除输入框边框
          outline: none; // 移除输入框轮廓
          background: none; // 移除输入框背景
          font-size: 13px; // 输入框字体大小
          color: var(--text-primary); // 使用主题变量：主要文字色

          &::placeholder {
            color: var(--text-secondary); // 使用主题变量：次要文字色
          }
        }

        .shortcut-key {
          flex-shrink: 0; // 防止快捷键被压缩
          font-size: 12px; // 快捷键文本大小
          color: var(--text-primary); // 使用主题变量：主要文字色
          background-color: var(--bg-secondary); // 使用主题变量：次要背景色
          padding: 2px 4px; // 快捷键内边距
          border-radius: 4px; // 快捷键圆角
          border: 1.5px solid var(--border-color); // 使用主题变量：边框颜色
          transition: all 0.3s ease; // 添加过渡效果
        }
      }
    }

    .github-link {
      display: flex; // 使用弹性布局
      align-items: center; // 垂直居中对齐
      height: 32px; // 与搜索框保持相同高度
      flex-shrink: 0; // 防止github图标被压缩
    }

    .github-icon {
      width: 22px; // 图标宽度
      height: 22px; // 图标高度
      cursor: pointer; // 鼠标指针样式
      opacity: 1; // 不透明度
      transition: opacity 0.3s ease; // 添加过渡效果
      color: var(--github-icon);

      &:hover {
        opacity: 0.8; // 悬停时降低不透明度
      }
    }
  }
}

.main-content {
  padding: 80px 20px;
  max-width: 1200px;
  margin: 0 auto;

  .hero-section {
    text-align: center;

    .title {
      font-size: 48px;
      font-weight: 700;
      color: var(--text-primary); // 使用主题变量：主要文字色
      margin-bottom: 24px;
      transition: color 0.3s ease; // 添加过渡效果
    }

    .description {
      font-size: 20px;
      color: var(--text-secondary); // 使用主题变量：次要文字色
      max-width: 600px;
      margin: 0 auto 64px;
      line-height: 1.5;
      transition: color 0.3s ease; // 添加过渡效果
    }

    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 40px;
      margin-bottom: 64px;

      .feature-item {
        padding: 32px;
        background: var(--bg-secondary); // 使用主题变量：次要背景色
        border-radius: 12px;
        box-shadow: 0 4px 12px var(--shadow); // 使用主题变量：阴影
        transition: transform 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease; // 添加过渡效果

        &:hover {
          transform: translateY(-4px);
          background-color: var(--hover-bg); // 使用主题变量：悬停背景色
        }

        .feature-icon {
          font-size: 32px;
          color: var(--text-primary); // 使用主题变量：主要文字色
          margin-bottom: 20px;
          transition: color 0.3s ease; // 添加过渡效果
        }

        h3 {
          font-size: 20px;
          font-weight: 600;
          color: var(--text-primary); // 使用主题变量：主要文字色
          margin-bottom: 12px;
          transition: color 0.3s ease; // 添加过渡效果
        }

        p {
          font-size: 16px;
          color: var(--text-secondary); // 使用主题变量：次要文字色
          line-height: 1.5;
          transition: color 0.3s ease; // 添加过渡效果
        }

        .note {
          font-size: 12px;
          color: var(--text-secondary); // 使用主题变量：次要文字色
          margin-top: 8px;
          font-style: italic;
          transition: color 0.3s ease; // 添加过渡效果
        }
      }
    }

    .start-button {
      position: relative;
      display: inline-block;
      padding: 20px 40px;
      font-size: 18px;
      font-weight: 600;
      color: #fff;
      background: var(--button-bg); // 使用主题变量：按钮背景色
      border-radius: 12px;
      text-decoration: none;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 6px 30px -10px rgba(0, 0, 0, 0.2);

      // 方案3: 镜面文字
      .mirror-text {
        position: relative;
        z-index: 1;
        color: rgba(255, 255, 255, 0.9);
        font-weight: 700;
        text-transform: uppercase;
        background: linear-gradient(
          180deg,
          rgba(255, 255, 255, 1) 0%,
          rgba(255, 255, 255, 0.8) 50%,
          rgba(255, 255, 255, 0.6) 100%
        );
        background-clip: text;
        -webkit-background-clip: text;
        color: transparent;
        -webkit-text-fill-color: transparent;
        filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.3));
      }

      // 发光效果
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.3), transparent);
        transition: 0.3s ease;
      }

      // 液体效果
      .liquid {
        position: absolute;
        top: -80px;
        left: 0;
        width: 200px;
        height: 200px;
        background: rgba(255, 255, 255, 0.2);
        box-shadow: inset 0 0 50px rgba(0, 0, 0, 0.3);
        transition: 0.3s;

        &::before,
        &::after {
          content: '';
          position: absolute;
          width: 200%;
          height: 200%;
          top: 0;
          left: 50%;
          transform: translate(-50%, -75%);
          background: #fff;
        }

        &::before {
          border-radius: 45%;
          animation: animate 5s linear infinite;
        }

        &::after {
          border-radius: 40%;
          animation: animate 10s linear infinite;
        }
      }

      span {
        position: relative;
        z-index: 1;
      }

      // 悬停效果
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.3);

        &::before {
          left: 100%;
        }

        .liquid {
          top: -120px;
        }

        .mirror-text {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 1) 0%,
            rgba(255, 255, 255, 0.9) 50%,
            rgba(255, 255, 255, 0.7) 100%
          );
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          -webkit-text-fill-color: transparent;
        }
      }

      // 点击效果
      &:active {
        transform: scale(0.98) translateY(0);
        box-shadow: 0 5px 20px -10px rgba(0, 0, 0, 0.2);
      }
    }

    // 液体动画
    @keyframes animate {
      0% {
        transform: translate(-50%, -75%) rotate(0deg);
      }
      100% {
        transform: translate(-50%, -75%) rotate(360deg);
      }
    }
  }
}

.search-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: center;
  z-index: 1000;
  transition: background-color 0.3s ease; // 添加过渡效果
}

.search-dialog-container {
  margin-top: 15vh;
  width: 640px;
}

// 过渡动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
