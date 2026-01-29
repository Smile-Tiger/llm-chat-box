export const messageHandler = {
  // 格式化消息
  formatMessage(role, content, reasoning_content = '', files = []) {
    return {
      id: Date.now(),
      role,
      content,
      reasoning_content, //ai推理过后的内容
      files,  //相关联的文件
      completion_tokens: 0,
      speed: 0,
      loading: false,
    }
  },

  // 处理流式响应
  async handleStreamResponse(response, updateCallback) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()// 解码流(将二进制数据解码为字符串)
    let accumulatedContent = ''
    let accumulatedReasoning = '' // 追加推理内容
    let startTime = Date.now()

    while (true) {
      const { done, value } = await reader.read() // reader参数调用read方法解构获得done和value参数
      if (done) break // 其中done参数是判断请求是否读取完成,如果完成则跳出循环

      const chunk = decoder.decode(value) // 将流数据解码为字符串
      const lines = chunk.split('\n').filter((line) => line.trim() !== '') // 其实从这可知,每个chunk解码过后有一个换行符,将其分割重组数组进行筛选

      for (const line of lines) {
        if (line === 'data: [DONE]') continue
        if (line.startsWith('data: ')) {
          const data = JSON.parse(line.slice(5)) // 将JSON格式的字符串，解析成对象或者数组，这里是解析成对象
          const content = data.choices[0].delta.content || ''
          const reasoning = data.choices[0].delta.reasoning_content || ''

          accumulatedContent += content
          accumulatedReasoning += reasoning

          // 通过回调更新消息
          updateCallback(
            accumulatedContent,
            accumulatedReasoning,
            data.usage?.completion_tokens || 0,
            ((data.usage?.completion_tokens || 0) / ((Date.now() - startTime) / 1000)).toFixed(2),
          )
        }
      }
    }
  },

  // 处理非流式响应
  handleNormalResponse(response, updateCallback) {
    updateCallback(
      response.choices[0].message.content,
      response.choices[0].message.reasoning_content || '',
      response.usage.completion_tokens,
      response.speed,
    )
  },

  // 统一的响应处理函数
  async handleResponse(response, isStream, updateCallback) {
    if (isStream) {
      await this.handleStreamResponse(response, updateCallback)
    } else {
      this.handleNormalResponse(response, updateCallback)
    }
  },
}
