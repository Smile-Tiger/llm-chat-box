<script setup>
import ChatInput from '@/components/ChatInput.vue'
import ChatMessage from '@/components/ChatMessage.vue'
import { Plus } from '@element-plus/icons-vue'
import { computed, ref, watch, nextTick, onMounted } from 'vue'
import { useChatStore } from '@/stores/chat'
import { messageHandler } from '@/utils/messageHandler'
import { createChatCompletion } from '@/utils/api'
import { useSettingStore } from '@/stores/setting'
import SettingsPanel from '@/components/SettingsPanel.vue'
import Sidebar from '@/components/Sidebar.vue'
import DialogEdit from '@/components/DialogEdit.vue'
import { useRouter } from 'vue-router'
import ChangeTheme from '@/components/ChangeTheme.vue'

import '@/assets/styles/global.scss'

// 获取聊天消息
const chatStore = useChatStore()
const currentMessages = computed(() => chatStore.currentMessages)
const isLoading = computed(() => chatStore.isLoading)
const settingStore = useSettingStore()

// 获取消息容器
const messagesContainer = ref(null)
// 监听消息变化，滚动到底部
watch(
  currentMessages,
  () => {
    nextTick(() => {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    })
  },
  { deep: true }
)

onMounted(() => {
  // 每次页面刷新时，将消息容器滚动到底部
  nextTick(() => {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  })
  // 当没有对话时，默认新建一个对话
  if (chatStore.conversations.length === 0) {
    chatStore.createConversation()
  }
})

// 发送消息
const handleSend = async (messageContent) => {
  try {
    // 添加用户消息
    chatStore.addMessage(
      messageHandler.formatMessage('user', messageContent.text, '', messageContent.files)
    )
    // 添加空的助手消息
    chatStore.addMessage(messageHandler.formatMessage('assistant', '', ''))

    // 设置loading状态
    chatStore.setIsLoading(true)
    const lastMessage = chatStore.getLastMessage()
    lastMessage.loading = true

    // 调用API获取回复
    const messages = chatStore.currentMessages.map(({ role, content }) => ({ role, content }))
    const response = await createChatCompletion(messages)

    // 使用封装的响应处理函数
    await messageHandler.handleResponse(
      response,
      settingStore.settings.stream,
      (content, reasoning_content, tokens, speed) => {
        chatStore.updateLastMessage(content, reasoning_content, tokens, speed)
      }
      // 这里应该反过来看，每次执行解析结束后，进行回调，将新的值传递给这里的形参中，然后再在updateLastMessage更新最后一条信息，形成打印机效果
    )
  } catch (error) {
    console.error('Failed to send message:', error)
    chatStore.updateLastMessage('抱歉，发生了一些错误，请稍后重试。')
  } finally {
    // 重置loading状态
    chatStore.setIsLoading(false)
    const lastMessage = chatStore.getLastMessage()
    lastMessage.loading = false
  }
}

// 重新生成的处理函数
const handleRegenerate = async () => {
  try {
    // 获取最后一条用户消息
    const lastUserMessage = chatStore.currentMessages[chatStore.currentMessages.length - 2]
    // 使用 splice 删除最后两个元素
    chatStore.currentMessages.splice(-2, 2)
    await handleSend({ text: lastUserMessage.content, files: lastUserMessage.files })
  } catch (error) {
    console.error('Failed to regenerate message:', error)
  }
}

// 添加抽屉引用
const settingDrawer = ref(null)
// 添加弹出框引用

// 添加新建对话的处理函数
const handleNewChat = () => {
  chatStore.createConversation()
}

// 获取当前对话标题
const currentTitle = computed(() => chatStore.currentConversation?.title || 'LLM Chat')
// 格式化标题
const formatTitle = (title) => {
  return title.length > 4 ? title.slice(0, 4) + '...' : title
}

// 添加对话框组件
const dialogEdit = ref(null)

// 获取路由实例
const router = useRouter()

// 处理返回首页
const handleBack = async () => {
  router.push('/')
}

//+ 侧边栏
const isVisible = ref(false)
const toggle = () => {
  isVisible.value = !isVisible.value
  console.log(isVisible.value)
}
</script>

<template>
  <!-- 聊天容器 -->
  <div class="chat-container">
    <div class="chat-container-left">
      <Sidebar :is-visible="isVisible" @toggle="toggle" />
    </div>
    <div class="chat-container-right">
      <!-- 聊天头部 -->
      <div class="chat-header">
        <div class="header-left">
          <button class="action-btn" @click="toggle" v-if="!isVisible">
            <img src="@/assets/photo/弹出框.png" alt="" />
          </button>
          <el-button class="new-chat-btn" :icon="Plus" @click="handleNewChat">新对话</el-button>
          <div class="divider"></div>
          <div class="title-wrapper">
            <h1 class="chat-title">{{ formatTitle(currentTitle) }}</h1>
            <button
              class="edit-btn"
              @click="dialogEdit.openDialog(chatStore.currentConversationId, 'edit')"
            >
              <img src="@/assets/photo/编辑.png" alt="edit" />
            </button>
          </div>
        </div>

        <div class="header-right">
          <ChangeTheme />
          <el-tooltip content="设置" placement="top">
            <button class="action-btn" @click="settingDrawer.openDrawer()">
              <img src="@/assets/photo/设置.png" alt="settings" />
            </button>
          </el-tooltip>
          <el-tooltip content="回到首页" placement="top">
            <button class="action-btn" @click="handleBack">
              <img src="@/assets/photo/返回.png" alt="back" />
            </button>
          </el-tooltip>
        </div>
      </div>

      <!-- 消息容器，显示对话消息 -->
      <div class="messages-container" ref="messagesContainer">
        <template v-if="currentMessages.length > 0">
          <chat-message
            v-for="(message, index) in currentMessages"
            :key="message.id"
            :message="message"
            :is-last-assistant-message="
              index === currentMessages.length - 1 && message.role === 'assistant'
            "
            @regenerate="handleRegenerate"
          />
        </template>
        <div v-else class="empty-state">
          <div class="empty-content">
            <img src="@/assets/photo/对话.png" alt="chat" class="empty-icon" />
            <h2>开始对话吧</h2>
            <p>有什么想和我聊的吗？</p>
          </div>
        </div>
      </div>

      <!-- 聊天输入框 -->
      <div class="chat-input-container">
        <chat-input :loading="isLoading" @send="handleSend" />
      </div>

      <!-- 设置面板 -->
      <SettingsPanel ref="settingDrawer" />

      <!-- 添加对话框组件 -->
      <DialogEdit ref="dialogEdit" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* 定义聊天容器的样式，占据整个视口高度，使用flex布局以支持列方向的布局 */
.chat-container {
  display: flex;
}

.chat-container-right {
  height: 100vh;
  display: flex;
  flex-direction: column;
  width: 100%;
}

/* 设置聊天头部的样式，包括对齐方式和背景色等 */
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: var(--bg-color);
  border-bottom: 1px solid var(--border-color);

  .header-left {
    display: flex;
    align-items: center;
    gap: 1rem;

    .action-btn {
      width: 2rem;
      height: 2rem;
      padding: 0;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 4px;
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
        box-shadow: 0 2px 4px var(--shadow);
      }
    }

    .new-chat-btn {
      /* 基础尺寸设置 */
      font-size: 0.8rem;
      height: 2rem;
      padding: 0rem 0.5rem;

      /* 文字垂直居中对齐 */
      display: inline-flex; /* 使用 flex 布局 */
      align-items: center; /* 垂直居中对齐 */
      line-height: 1; /* 重置行高 */

      /* 圆角设置 - 添加胶囊形状 */
      border-radius: 9999px; /* 使用较大的值来确保完全的胶囊形状 */

      /* 未选中状态 */
      border: 1px solid var(--button-bg);
      background-color: var(--bg-color);
      color: var(--button-bg);

      /* 鼠标悬停效果 */
      &:hover {
        background-color: var(--button-bg);
        border-color: var(--button-bg);
        color: var(--button-text);
      }

      /* 图标样式 */
      :deep(.el-icon) {
        margin-right: 4px;
        font-size: 0.875rem;
      }
    }

    /* 添加分隔线样式 */
    .divider {
      height: 1.5rem; /* 设置分隔线高度 */
      width: 1px; /* 设置分隔线宽度 */
      background-color: var(--border-color); /* 设置分隔线颜色 */
      margin: 0 0.2rem; /* 设置左右间距 */
    }

    .title-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .chat-title {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 500;
        color: var(--text-color-primary);
      }

      .edit-btn {
        opacity: 0;
        width: 0.9rem;
        height: 0.9rem;
        padding: 0;
        border: none;
        background: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: opacity 0.3s ease;

        img {
          width: 100%;
          height: 100%;
        }
      }

      &:hover {
        .edit-btn {
          opacity: 1;
        }
      }
    }
  }

  .header-right {
    display: flex;
    gap: 0.5rem;

    .action-btn {
      width: 2rem;
      height: 2rem;
      padding: 0;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;

      img {
        width: 1.25rem;
        height: 1.25rem;
        opacity: 1;
        transition: filter 0.3s;
      }

      &:hover {
        background-color: var(--hover-bg);
        box-shadow: 0 2px 4px var(--shadow);

        img {
          filter: brightness(0.8);
        }
      }
    }
  }
}

/* 定义消息容器的样式 */
.messages-container {
  flex: 1; /* 占据剩余空间 */
  overflow-y: auto; /* 垂直方向可滚动 */
  padding: 0.6rem; /* 四周内边距 */
  background-color: var(--bg-color-secondary); /* 使用主题变量设置背景色 */

  /* 设置最大宽度和居中对齐，与输入框保持一致 */
  max-width: 796px; /* 设置最大宽度 */
  min-width: 0; /* 设置最小宽度 */
  margin: 0 auto; /* 水平居中 */
  width: 100%; /* 在最大宽度范围内占满宽度 */

  /* 自定义滚动条样式 */
  &::-webkit-scrollbar {
    width: 6px; /* 滚动条宽度 */
  }

  &::-webkit-scrollbar-thumb {
    background-color: var(--border-color); /* 滚动条滑块颜色 */
    border-radius: 3px; /* 滚动条滑块圆角 */
  }

  &::-webkit-scrollbar-track {
    background-color: var(--bg-color-secondary); /* 滚动条轨道颜色 */
  }
}

/* 设置空状态时的样式，占据全部高度，居中对齐内容 */
.empty-state {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;

  .empty-content {
    text-align: center;

    .empty-icon {
      width: 64px;
      height: 64px;
      opacity: 0.6;
      margin-bottom: 1.5rem;
    }

    h2 {
      font-size: 1.5rem;
      font-weight: 500;
      color: var(--text-color-primary);
      margin-bottom: 0.5rem;
    }

    p {
      font-size: 1rem;
      color: var(--text-color-secondary);
      margin: 0;
    }
  }
}

/* 添加输入框容器样式 */
.chat-input-container {
  position: sticky; /* 使用粘性定位，当滚动到底部时固定位置 */
  bottom: 0; /* 固定在底部 */
  left: 0; /* 左边缘对齐 */
  right: 0; /* 右边缘对齐 */
  background-color: var(--bg-color); /* 使用主题变量设置背景色 */
  z-index: 10; /* 设置层级，确保输入框始终显示在其他内容之上 */
  padding: 0.6rem; /* 添加内边距，让输入框与边缘保持距离 */
  // padding-top: 0; /* 移除顶部内边距，只保留底部和左右的间距 */

  /* 添加最大宽度和居中对齐 */
  max-width: 796px; /* 设置最大宽度 */
  margin: 0 auto; /* 水平居中 */
  width: 100%; /* 在最大宽度范围内占满宽度 */
}
</style>
