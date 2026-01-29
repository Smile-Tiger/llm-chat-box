<script setup>
import { Sunny, Moon } from '@element-plus/icons-vue'
import { useThemeStore } from '@/stores/theme'
import { onMounted } from 'vue';

const themeStore = useThemeStore()

// // 定义主题类型
// const THEMES = {
//   LIGHT: 'light',
//   DARK: 'dark',
// }

// // 本地存储键名
// const THEME_STORAGE_KEY = 'user-theme-preference'

// // 当前主题状态
// const isLight = ref(true)

// /**
//  * 从本地存储加载主题设置
//  */
// const loadThemeFromStorage = () => {
//     // 尝试从localStorage读取主题设置
//     const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
//     if (savedTheme) {
//       // 如果存在保存的主题设置，应用它
//       const isLightTheme = savedTheme === THEMES.LIGHT
//       isLight.value = isLightTheme
//       setTheme(isLightTheme)
//     }
// }

// /**
//  * 保存主题设置到本地存储
//  * @param {string} theme - 主题类型
//  */
// const saveThemeToStorage = (theme) => {
//     // 尝试将主题设置保存到localStorage
//     localStorage.setItem(THEME_STORAGE_KEY, theme)
// }

// /**
//  * 设置主题
//  * @param {boolean} light - 是否为浅色主题
//  */
// const setTheme = (light) => {
//   // 更新组件状态
//   isLight.value = light

//   // 获取文档根元素
//   const root = document.documentElement // 得到html标签元素

//   if (light) {
//     // 设置为浅色主题
//     root.setAttribute('data-theme', THEMES.LIGHT)
//     // 保存主题设置到本地存储
//     saveThemeToStorage(THEMES.LIGHT)
//     // * data-*属性是开发者自定义属性，通过setAttribute方法来设置自定义属性以及附带值给标签元素
//   } else {
//     // 设置为深色主题
//     root.setAttribute('data-theme', THEMES.DARK)
//     // 保存主题设置到本地存储
//     saveThemeToStorage(THEMES.DARK)
//   }
// }

// // 组件挂载时加载主题设置
// onMounted(() => {
//   loadThemeFromStorage()
// })
onMounted(() => {
  themeStore.setTheme(themeStore.isLight)
})

</script>

<template>
  <div class="change-theme">
    <!-- 主题切换开关 -->
    <el-switch
      v-model="themeStore.isLight"
      inline-prompt
      :active-icon="Sunny"
      :inactive-icon="Moon"
      @change="themeStore.setTheme"
    />
    <!-- 由于themeStore属性是会通过pinia存储，刷新页面后获取了isLight的值，此时需要加载主题设置，否则会出现主题切换后刷新页面后主题丢失的问题 -->
  </div>
</template>

<style scoped lang="scss">
</style>
