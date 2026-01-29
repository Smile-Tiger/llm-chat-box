import { useSettingStore } from '@/stores/setting'

const API_BASE_URL = 'https://api.siliconflow.cn/v1'

export const createChatCompletion = async (messages) => {
  const settingStore = useSettingStore()
  const payload = {
    model: settingStore.settings.model,
    messages,
    stream: settingStore.settings.stream,
    max_tokens: settingStore.settings.maxTokens,
    temperature: settingStore.settings.temperature,
    top_p: settingStore.settings.topP,
    top_k: settingStore.settings.topK,
  }

  //设置请求方法,设置请求头的内容(header)以及请求体(body)
  const options = {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${settingStore.settings.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload) // 将字符串转化为JSON格式的字符串
  }

  // 流式请求代码
  // 使用浏览器内置API fetch 来实现 stream 流式请求。
  try {
    const startTime = Date.now() // 记录开始时间
    const response = await fetch(`${API_BASE_URL}/chat/completions`, options)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    // 从 Pinia 状态管理中获取用户设置，判断是否启用流式响应。
    if (settingStore.settings.stream) {

      return response // 直接返回响应对象以支持流式读取

    } else {
      // 处理非流式响应
      const data = await response.json() // 将响应体解析为json格式
      const duration = (Date.now() - startTime) / 1000 // 使用本地计时,记录请求耗时
      data.speed = (data.usage.completion_tokens / duration).toFixed(2) // 计算每秒生成的内容长度(令牌数)，保留2位小数
      return data
    }
  } catch (error) {
    console.error('Chat API Error:', error)
    throw error
  }
}
