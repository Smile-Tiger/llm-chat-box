import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSettingStore = defineStore(
  'llm-setting',
  () => {
    const settings = ref({
      model: 'deepseek-ai/DeepSeek-R1',
      apiKey: '',
      stream: true,
      maxTokens: 4096,
      temperature: 0.1, // 控制回复的随机性：取值范围 0~1，0 表示回复更固定/保守，1 表示更随机/有创意，0.7 是中等灵活度
      topP: 0.7, // 核采样参数：取值范围 0~1，0.7 表示只从累计概率达 70% 的候选词中选，平衡回复的多样性和相关性
      topK: 50, // Top-K 采样参数：只考虑概率最高的前 50 个候选词，减少低概率词的出现，提升回复质量
    })

    return {
      settings,
    }
  },
  {
    persist: true,
  },
)

export const modelOptions = [
  {
    label: 'DeepSeek-R1',
    value: 'deepseek-ai/DeepSeek-R1',
    maxTokens: 16384,
  },
  {
    label: 'DeepSeek-V3',
    value: 'deepseek-ai/DeepSeek-V3',
    maxTokens: 4096,
  },
  {
    label: 'DeepSeek-V2.5',
    value: 'deepseek-ai/DeepSeek-V2.5',
    maxTokens: 4096,
  },
  {
    label: 'Qwen2.5-72B-Instruct-128K',
    value: 'Qwen/Qwen2.5-72B-Instruct-128K',
    maxTokens: 4096,
  },
  {
    label: 'QwQ-32B-Preview',
    value: 'Qwen/QwQ-32B-Preview',
    maxTokens: 8192,
  },
  {
    label: 'glm-4-9b-chat',
    value: 'THUDM/glm-4-9b-chat',
    maxTokens: 4096,
  },
  {
    label: 'glm-4-9b-chat(Pro)',
    value: 'Pro/THUDM/glm-4-9b-chat',
    maxTokens: 4096,
  },
]
