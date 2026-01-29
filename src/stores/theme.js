import { ref } from "vue"
import { defineStore } from "pinia"

const useThemeStore = defineStore('theme', () => {
  const isLight = ref(false)

  const setTheme = (theme) => {
    isLight.value = theme

    // 获取到最大的HTML元素，也就是index.html的标签
    const root = document.documentElement

    if(theme) {
      root.setAttribute('data-theme', 'light')
      // // * data-*属性是开发者自定义属性，通过setAttribute方法来设置自定义属性以及附带值给标签元素
    } else {
      root.setAttribute('data-theme', 'dark')
    }
  }

  return {isLight, setTheme}
},{
  persist: true
})

export { useThemeStore }
