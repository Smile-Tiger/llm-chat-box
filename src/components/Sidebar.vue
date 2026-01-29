<script setup>
import { Plus } from '@element-plus/icons-vue'
import { useChatStore } from '@/stores/chat'
import DialogEdit from '@/components/DialogEdit.vue'
import { ref } from 'vue'

// 侧边栏打开部分
const props = defineProps({
  isVisible: Boolean,
})

const emit = defineEmits(['toggle'])

const toggle = () => {
  emit('toggle')
}

// 创建新对话部分
const chatStore = useChatStore()

const handleNewChat = () => {
  chatStore.createConversation()
  emit('toggle')
}

const handleSwitchChat = (conversationId) => {
  chatStore.switchConversation(conversationId)
}

// 编辑部分
const dialogEdit = ref(null)
</script>

<template>
  <el-menu class="sidebar" :class="{ visible: props.isVisible }">
    <!-- 顶部区域 -->
    <div class="sidebar-content">
      <div class="sidebar-header">
        <div class="logo-section">
          <div class="logo">LLM Chat</div>
          <button class="action-btn" @click="toggle">
            <img src="@/assets/photo/弹出框.png" alt="" />
          </button>
        </div>
      </div>

      <!-- 新对话区域 -->
      <div class="new-chat">
        <el-button class="new-chat-btn" :icon="Plus" @click="handleNewChat">新对话</el-button>
      </div>

      <!-- 历史对话区域 -->
      <div class="history-chat">
        <span class="history-chat-title">历史对话</span>

        <div
          class="history-chat-list"
          v-for="conversation in chatStore.conversations"
          :key="conversation.id"
          @click="handleSwitchChat(conversation.id)"
          :class="{ active: conversation.id === chatStore.currentConversationId }"
        >
          <div class="history-content">
            <img src="@/assets/photo/对话.png" alt="" />
            <span>{{
              conversation.title.length > 4
                ? conversation.title.slice(0, 4) + '...'
                : conversation.title
            }}</span>
          </div>
          <div class="history-actions">
            <button class="action-btn" @click.stop="dialogEdit.openDialog(conversation.id, 'edit')">
              <img src="@/assets/photo/编辑.png" alt="edit" />
            </button>
            <button
              class="action-btn"
              @click.stop="dialogEdit.openDialog(conversation.id, 'delete')"
            >
              <img src="@/assets/photo/删除.png" alt="delete" />
            </button>
          </div>
        </div>
      </div>

      <DialogEdit ref="dialogEdit" />
    </div>
  </el-menu>
</template>

<style lang="scss" scoped>
.sidebar {
  width: 0;
  height: 100vh;
  background-color: var(--bg-secondary);
  border-right: 0.125rem solid var(--border-color);
  display: flex;
  flex-direction: column;
  transition: 0.3s ease;
  overflow: hidden;

  &.visible {
    width: 18.75rem;
  }

  .sidebar-content {
    width: 18.75rem;
  }

  .sidebar-header {
    padding: 1rem;
    padding-top: 0.7rem;
    border-bottom: 0.0625rem solid var(--border-color);
    display: flex;
    flex-direction: column;
    gap: 1rem;

    .logo-section {
      display: flex;
      justify-content: space-between;
      .logo {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--text-color-primary);
      }
      .action-btn {
        width: 2rem;
        height: 2rem;
        padding: 0;
        border: none;
        background: none;
        cursor: pointer;
        border-radius: 0.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;

        img {
          width: 1.4rem;
          height: 1.4rem;
          opacity: 1;
          transition: filter 0.3s;
        }

        &:hover {
          background-color: var(--hover-bg);
          box-shadow: 0 0.125rem 0.25rem var(--shadow);
        }
      }
    }
  }

  .new-chat {
    padding: 1.25rem;
    display: flex;
    justify-content: center;
    align-items: center;

    .new-chat-btn {
      /* 基础尺寸设置 */
      font-size: 0.8rem;
      width: 12.5rem;
      height: 2rem;
      padding: 0rem 0.5rem;
      /* 文字垂直居中对齐 */
      display: inline-flex; /* 使用 flex 布局 */
      align-items: center; /* 垂直居中对齐 */
      line-height: 1; /* 重置行高 */
      /* 圆角设置 - 添加胶囊形状 */
      border-radius: 9999px; /* 使用较大的值来确保完全的胶囊形状 */
      /* 未选中状态 */
      border: 0.0625rem solid var(--button-bg);
      background-color: var(--sidebar-bg);
      color: var(--button-bg);
      /* 鼠标悬停效果 */
      &:hover {
        background-color: var(--button-bg);
        border-color: var(--button-bg);
        color: var(--button-text);
      }
      /* 图标样式 */
      :deep(.el-icon) {
        margin-right: 0.25rem;
        font-size: 0.875rem;
      }
    }
  }

  .history-chat {
    .history-chat-title {
      font-size: 0.8rem;
      color: var(--text-color-secondary);
      padding: 1rem;
    }

    .history-chat-list {
      display: flex; /* 使用 flex 布局 */
      align-items: center; /* 垂直居中对齐 */
      justify-content: space-between; /* 两端对齐，中间留空 */
      padding: 0.5rem 1rem; /* 内边距：上下 8px，左右 16px */
      cursor: pointer; /* 鼠标指针样式为手型 */
      transition: all 0.3s ease; /* 所有属性过渡动画 */
      border-left: 0.1875rem solid transparent; /* 左侧透明边框 */
      border-radius: 0.25rem; /* 圆角边框 */

      .history-content {
        display: flex;
        align-items: center;
        gap: 0.5rem; /* 元素间距 8px */

        img {
          width: 1rem; /* 图标宽度 16px */
          height: 1rem; /* 图标高度 16px */
          transition: all 0.3s ease; /* 图标过渡动画 */
        }

        span {
          font-size: 0.875rem; /* 文字大小 14px */
          color: var(--text-color-primary); /* 文字颜色：深灰色 */
          transition: all 0.3s ease; /* 文字过渡动画 */
        }
      }

      .history-actions {
        display: flex; /* 使用 flex 布局 */
        gap: 0.4rem; /* 按钮间距 4px */
        transition: opacity 0.3s ease; /* 透明度过渡动画 */

        .action-btn {
          width: 0.9rem; /* 按钮宽度 16px */
          height: 0.9rem; /* 按钮高度 16px */
          padding: 0;
          border: none;
          background: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 1;
          transition: filter 0.3s;

          img {
            width: 100%;
            height: 100%;
          }

          &:hover {
            filter: brightness(0.6);
          }
        }
      }

      &:hover {
        background-color: var(--hover-bg);
        box-shadow: 0 0.125rem 0.25rem var(--shadow);
      }

      /* 高亮效果 */
      &.active {
        background-color: rgba(63, 122, 241, 0.1);
        border-left-color: var(--button-bg);
        box-shadow: 0 0.125rem 0.5rem rgba(63, 122, 241, 0.2);

        .history-content {
          span {
            color: var(--button-bg);
            font-weight: 500;
          }

          img {
            filter: brightness(0.6) saturate(2);
          }
        }
      }
    }
  }
}
</style>
