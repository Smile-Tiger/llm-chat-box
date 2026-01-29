<script setup>
import { ref, watch, nextTick, onMounted } from 'vue'
import ChatMessage from './ChatMessage.vue'
import { messageHandler } from '@/utils/messageHandler'
import { createChatCompletion } from '@/utils/api'
import { useSettingStore } from '@/stores/setting'

const searchText = ref('') // 提问的内容
const messages = ref([])
const isLoading = ref(false)
const settingStore = useSettingStore()

// 模拟一个初始的 AI 消息
const aiMessage = 'Hi, 我是你的AI小助手，有什么问题都可以问我！'

// 模拟建议的提示词
const suggestedPrompts = [
  '如何快速上手Vue3框架',
  '入职字节跳动难吗？',
  '前端如何实现弹性布局',
  '喝酒脸红是会喝酒的表现吗？',
]

// 获取消息容器
const messagesContainer = ref(null)

// 监听消息变化，滚动到底部
watch(
  messages,
  () => {
    nextTick(() => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
        // scrollHeights 是聊天记录的高度，scrollTop是聊天窗口的高度
        //* 为了保持聊天的内容在底部，需要将scrollTop设置为scrollHeights
      }
    })
  },
  { deep: true },
)

// 处理发送消息
const handleSend = async () => {
  if (!searchText.value.trim() || isLoading.value) return
  // 判断输入内容是否为空以及是否正在启动着对话

  try {
    // 设置loading状态
    isLoading.value = true

    // 添加用户消息
    messages.value.push(messageHandler.formatMessage('user', searchText.value.trim()))
    messages.value.push(messageHandler.formatMessage('assistant', '', '')) // 添加空的 reasoning_content

    // 获取最后一条消息（上面push两次，最后一条信息是assistant的空消息）
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.loading = true

    // 清空输入框
    searchText.value = ''

    // 调用API获取回复
    const messagesForAPI = messages.value.map(({ role, content }) => ({ role, content })) // 箭头后面的对象用括号包裹，是防止误以为代码块
    const response = await createChatCompletion(messagesForAPI)

    // 使用封装的响应处理函数
    await messageHandler.handleResponse(
      response,
      settingStore.settings.stream,
      (content, reasoning_content, tokens, speed) => {
        // 添加 reasoning_content 参数
        lastMessage.content = content
        lastMessage.reasoning_content = reasoning_content // 更新 reasoning_content
        lastMessage.completion_tokens = tokens
        lastMessage.speed = speed
      },
    )
  } catch (error) {
    console.error('Failed to send message:', error)
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.content = '抱歉，发生了一些错误，请稍后重试。'
  } finally {
    // 重置loading状态
    isLoading.value = false
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.loading = false
  }
}

// 处理重新生成
const handleRegenerate = async () => {
  try {
    isLoading.value = true

    // 获取最后一条用户消息
    const lastUserMessage = messages.value[messages.value.length - 2]
    // 删除最后两条消息（用户消息和AI回复）

    messages.value.splice(-2, 2)
    // * 这里的数组语法相当于splice(messages.value.length - 2, 2)省略前面的参数，如果length是 < 2，索引自动从0开始

    // 重新发送最后一条用户消息，但使用新的 id
    const newUserMessage = {
      ...messageHandler.formatMessage('user', lastUserMessage.content)
    }
    messages.value.push(newUserMessage)
    messages.value.push({
      ...messageHandler.formatMessage('assistant', '', '') // 添加空的 reasoning_content
    })

    // 获取最后一条消息
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.loading = true

    // 调用API获取回复
    const messagesForAPI = messages.value.map(({ role, content }) => ({ role, content }))
    const response = await createChatCompletion(messagesForAPI)

    // 使用封装的响应处理函数
    await messageHandler.handleResponse(
      response,
      settingStore.settings.stream,
      (content, reasoning_content, tokens, speed) => {
        // 添加 reasoning_content 参数
        lastMessage.content = content
        lastMessage.reasoning_content = reasoning_content // 更新 reasoning_content
        lastMessage.completion_tokens = tokens
        lastMessage.speed = speed
      },
    )
  } catch (error) {
    console.error('Failed to regenerate message:', error)
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.content = '抱歉，发生了一些错误，请稍后重试。'
  } finally {
    const lastMessage = messages.value[messages.value.length - 1]
    isLoading.value = false
    lastMessage.loading = false
  }
}

//+ 优化input的自动聚焦问题
const searchInput = ref(null)
onMounted(() => {
  // 组件挂载后，手动聚焦输入框
  if (searchInput.value) {
    searchInput.value.focus()
  }
  console.log(searchInput.value)
})
</script>

<template>
  <div class="search-dialog">

    <div class="search-header">
      <div class="search-input">
        <input
          ref="searchInput"
          type="text"
          v-model="searchText"
          placeholder="提问"
          autofocus
          @keydown.enter.prevent="handleSend"
        />
        <!-- @keydown这个监听，意思是用handleSend这个方法替代浏览器的默认行为 -->
        <button class="action-btn" @click="handleSend" :disabled="isLoading">
          <img src="@/assets/photo/回车.png" alt="enter" />
        </button>
      </div>
    </div>

    <!-- 对话内容部分 -->
    <div class="dialog-content" ref="messagesContainer">
      <template v-if="messages.length === 0">
        <!-- 初始 AI 消息 -->
        <div class="initial-message">
          {{ aiMessage }}
        </div>

        <!-- 建议提示词 -->
        <div class="suggested-prompts">
          <div class="prompt-title">建议提示词</div>
          <div class="prompt-list">
            <button
              v-for="prompt in suggestedPrompts"
              :key="prompt"
              class="prompt-item"
              @click="searchText = prompt"
            >
              {{ prompt }}
            </button>
          </div>
        </div>
      </template>

      <template v-else>
        <!-- 对话消息列表 -->
        <ChatMessage
          v-for="(message, index) in messages"
          :key="message.id"
          :message="message"
          :is-last-assistant-message="index === messages.length - 1 && message.role === 'assistant'"
          @regenerate="handleRegenerate"
        />
      </template>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.search-dialog {
  max-width: 640px; // 设置最大宽度
  min-width: 320px; // 设置最小宽度
  max-height: 600px;
  background: var(--bg-primary);
  border-radius: 8px;
  box-shadow: 0 4px 12px var(--shadow);
  overflow: hidden;
  display: flex; // 使用弹性布局
  flex-direction: column; // 垂直排列

  .search-header {
    flex-shrink: 0; // 防止头部压缩
    padding: 12px;
    border-bottom: 1px solid var(--border-color);

    .search-input {
      width: 100%;
      height: 40px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      position: relative;

      input {
        flex: 1; // 输入框占据剩余空间
        height: 100%;
        border: none;
        outline: none;
        background: none;
        font-size: 1rem;
        color: var(--text-primary);
        padding-right: 40px;

        &::placeholder {
          color: var(--text-secondary);
        }
      }

      .action-btn {
        position: absolute;
        right: 8px;
        top: 50%;
        transform: translateY(-50%);
        width: 28px;
        height: 28px;
        border: none;
        background: none;
        padding: 0;
        cursor: pointer;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background-color 0.3s;

        img {
          width: 16px;
          height: 16px;
        }

        &:hover {
          background-color: var(--hover-bg);
        }
      }
    }
  }

  .dialog-content {
    flex: 1; // 对话内容区域占据剩余空间
    padding: 12px;
    overflow-y: auto; // 允许垂直滚动
    display: flex;
    flex-direction: column;
    gap: 16px;

    .initial-message {
      padding: 12px 12px;
      color: var(--text-primary);
      font-size: 14px;
      line-height: 1.5;
      display: flex;
      align-items: center;
    }

    .suggested-prompts {
      margin-top: 24px;
      display: flex;
      flex-direction: column;
      gap: 12px;

      .prompt-title {
        padding-left: 12px;
        font-size: 12px;
        color: var(--text-secondary);
      }

      .prompt-list {
        display: flex;
        flex-direction: column;
        gap: 8px;

        .prompt-item {
          text-align: left;
          padding: 8px 12px;
          background: none;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          color: var(--text-primary);
          cursor: pointer;
          transition: background-color 0.3s;
          display: flex;
          align-items: center;

          &:hover {
            background-color: var(--hover-bg);
          }
        }
      }
    }
  }
}
</style>
